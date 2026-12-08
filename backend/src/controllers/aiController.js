import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Inventory from '../models/Inventory.js';
import Artisan from '../models/Artisan.js';
import ProductionPlan from '../models/ProductionPlan.js';
import ProductionTask from '../models/ProductionTask.js';
import Expense from '../models/Expense.js';
import WageRecord from '../models/WageRecord.js';

const AI_URL = () => process.env.AI_SERVICE_URL || 'http://localhost:8000';
const AI_KEY = () => process.env.AI_INTERNAL_KEY || 'ruralerp_internal_ai_key';

const callAIService = async (endpoint, payload) => {
  const res = await fetch(`${AI_URL()}/api/ai${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Internal-Key': AI_KEY(),
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`AI Service error (${res.status}): ${errText}`);
  }
  return res.json();
};

export const getDemandForecast = async (req, res) => {
  try {
    const { productId, periods = 3 } = req.query;
    const orders = await Order.find({ cluster: req.clusterId, status: { $ne: 'CANCELLED' } })
      .select('orderDate createdAt items')
      .lean();

    const formattedOrders = orders.map((o) => ({
      orderDate: o.orderDate || o.createdAt,
      items: (o.items || []).map((i) => ({
        productId: i.product?.toString(),
        quantity: i.quantity,
        subtotal: i.subtotal,
      })),
    }));

    const data = await callAIService('/demand-forecast', {
      orders: formattedOrders,
      productId: productId || null,
      periods: Number(periods) || 3,
    });

    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMaterialPrediction = async (req, res) => {
  try {
    const wastagePct = Number(req.query.wastagePct ?? 5);
    const [orders, products, inventory] = await Promise.all([
      Order.find({ cluster: req.clusterId }).select('status items').lean(),
      Product.find({ cluster: req.clusterId, isArchived: false }).select('requiredMaterials').lean(),
      Inventory.find({ cluster: req.clusterId }).lean(),
    ]);

    const data = await callAIService('/material-prediction', {
      orders,
      products,
      inventory,
      wastagePct,
    });

    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getProductionOptimization = async (req, res) => {
  try {
    const [plans, artisans, tasks] = await Promise.all([
      ProductionPlan.find({ cluster: req.clusterId }).populate('product', 'name').lean(),
      Artisan.find({ cluster: req.clusterId }).lean(),
      ProductionTask.find({ cluster: req.clusterId }).lean(),
    ]);

    const formattedPlans = plans.map((p) => ({
      ...p,
      productName: p.product?.name || '',
    }));

    const data = await callAIService('/production-optimization', {
      plans: formattedPlans,
      artisans,
      tasks,
    });

    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const approveOptimization = async (req, res) => {
  try {
    const { productionPlanId, artisanId, quantity, deadline, wagePerUnit, taskName } = req.body;
    const task = await ProductionTask.create({
      taskName: taskName || 'AI-Recommended Assignment',
      productionPlan: productionPlanId,
      artisan: artisanId,
      requiredQuantity: Number(quantity),
      deadline: deadline || new Date(Date.now() + 7 * 86400000),
      wagePerUnit: Number(wagePerUnit) || 0,
      supervisor: req.user._id,
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'AI assignment approved and Production Task created.',
      task,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getDelayPrediction = async (req, res) => {
  try {
    const [orders, plans, products, inventory] = await Promise.all([
      Order.find({ cluster: req.clusterId }).populate('customer', 'name').lean(),
      ProductionPlan.find({ cluster: req.clusterId }).lean(),
      Product.find({ cluster: req.clusterId, isArchived: false }).select('requiredMaterials').lean(),
      Inventory.find({ cluster: req.clusterId }).lean(),
    ]);

    const materialShortages = await callAIService('/material-prediction', {
      orders,
      products,
      inventory,
      wastagePct: 5,
    });

    const formattedOrders = orders.map((o) => ({
      ...o,
      customerName: o.customer?.name || '',
    }));

    const data = await callAIService('/delay-prediction', {
      orders: formattedOrders,
      plans,
      materialShortages,
    });

    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const askAssistant = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ success: false, message: 'Question is required.' });
    }

    const [orders, inventory, artisans, tasks, expenses, wages] = await Promise.all([
      Order.find({ cluster: req.clusterId, status: { $nin: ['DELIVERED', 'CANCELLED'] } })
        .populate('customer', 'name')
        .select('orderNumber totalAmount status paymentStatus deliveryDeadline')
        .lean(),
      Inventory.find({ cluster: req.clusterId })
        .select('materialName materialCode availableQuantity minimumStockLevel unit')
        .lean(),
      Artisan.find({ cluster: req.clusterId }).select('name specialization availability').lean(),
      ProductionTask.find({ cluster: req.clusterId, status: { $ne: 'COMPLETED' } })
        .select('taskName status deadline')
        .lean(),
      Expense.find({ cluster: req.clusterId }).select('amount category').lean(),
      WageRecord.find({ cluster: req.clusterId }).select('totalAmount status').lean(),
    ]);

    const context = {
      activeOrders: orders.slice(0, 15),
      inventorySummary: {
        totalMaterials: inventory.length,
        lowStockCount: inventory.filter((m) => m.availableQuantity <= m.minimumStockLevel).length,
        lowStockItems: inventory.filter((m) => m.availableQuantity <= m.minimumStockLevel),
      },
      artisansCount: artisans.length,
      pendingTasksCount: tasks.length,
      financeSummary: {
        cashReceived: orders.filter((o) => o.paymentStatus === 'PAID').reduce((s, o) => s + o.totalAmount, 0),
        totalExpenses: expenses.reduce((s, e) => s + e.amount, 0),
        pendingWages: wages.filter((w) => w.status === 'CALCULATED').reduce((s, w) => s + w.totalAmount, 0),
      },
    };

    const data = await callAIService('/assistant', { question, context });
    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
