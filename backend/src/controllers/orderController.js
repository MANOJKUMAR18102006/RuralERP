import Order, { ORDER_STATUSES, PAYMENT_STATUSES } from '../models/Order.js';
import Product from '../models/Product.js';
import Inventory from '../models/Inventory.js';
import { createNotification } from './notificationController.js';
import { recordAuditLog } from './auditController.js';

const computeMaterialRequirements = async (items, clusterId) => {
  const productIds = items.map((i) => i.product._id || i.product);
  const products = await Product.find({ _id: { $in: productIds }, cluster: clusterId }).populate(
    'requiredMaterials.material'
  );
  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const materialNeeds = new Map();

  for (const item of items) {
    const prod = productMap.get((item.product._id || item.product).toString());
    if (!prod || !prod.requiredMaterials) continue;

    for (const reqMat of prod.requiredMaterials) {
      if (!reqMat.material) continue;
      const matId = reqMat.material._id.toString();
      const needed = reqMat.quantityPerUnit * item.quantity;
      const existing = materialNeeds.get(matId);
      if (existing) {
        existing.required += needed;
      } else {
        materialNeeds.set(matId, {
          materialId: matId,
          materialName: reqMat.material.materialName,
          materialCode: reqMat.material.materialCode,
          unit: reqMat.material.unit,
          available: reqMat.material.availableQuantity,
          required: needed,
        });
      }
    }
  }

  const requirements = Array.from(materialNeeds.values()).map((m) => ({
    ...m,
    shortfall: Math.max(0, m.required - m.available),
    feasible: m.available >= m.required,
  }));

  return {
    feasible: requirements.every((r) => r.feasible),
    requirements,
  };
};

export const listOrders = async (req, res) => {
  try {
    const { search, status, priority } = req.query;
    const query = { cluster: req.clusterId };

    if (status && status !== 'ALL') query.status = status;
    if (priority && priority !== 'ALL') query.priority = priority;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ orderNumber: regex }];
    }

    const orders = await Order.find(query)
      .populate('customer', 'name phone customerType')
      .populate('items.product', 'name sku unit')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch orders.',
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, cluster: req.clusterId })
      .populate('customer', 'name phone email address customerType')
      .populate('items.product', 'name sku unit sellingPrice')
      .populate('createdBy', 'name role');

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    const feasibility = await computeMaterialRequirements(order.items, req.clusterId);

    return res.status(200).json({
      success: true,
      order,
      feasibility,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch order details.',
    });
  }
};

export const createOrder = async (req, res) => {
  try {
    const { customer, items, deliveryDeadline, priority, notes } = req.body;

    if (!customer || !Array.isArray(items) || items.length === 0 || !deliveryDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Customer, at least one product item, and delivery deadline are required.',
      });
    }

    const productIds = items.map((i) => i.product);
    const products = await Product.find({ _id: { $in: productIds }, cluster: req.clusterId });
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    let totalAmount = 0;
    const formattedItems = [];

    for (const item of items) {
      const prod = productMap.get(item.product);
      if (!prod) {
        return res.status(400).json({
          success: false,
          message: 'One or more selected products do not belong to your cluster.',
        });
      }
      const qty = Number(item.quantity);
      const unitPrice = item.unitPrice !== undefined ? Number(item.unitPrice) : prod.sellingPrice;
      const subtotal = qty * unitPrice;
      totalAmount += subtotal;
      formattedItems.push({
        product: prod._id,
        quantity: qty,
        unitPrice,
        subtotal,
      });
    }

    const count = await Order.countDocuments({ cluster: req.clusterId });
    const orderNumber = `ORD-${new Date().getFullYear()}-${String(count + 1001).padStart(4, '0')}`;

    const order = await Order.create({
      orderNumber,
      customer,
      items: formattedItems,
      totalAmount,
      deliveryDeadline,
      priority: priority || 'MEDIUM',
      notes: notes || '',
      cluster: req.clusterId,
      createdBy: req.user._id,
    });

    const populated = await Order.findById(order._id)
      .populate('customer', 'name phone')
      .populate('items.product', 'name sku unit');

    await createNotification({
      cluster: req.clusterId,
      type: 'NEW_ORDER',
      title: 'New Customer Order',
      message: `Order ${order.orderNumber} created for ₹${order.totalAmount}.`,
    });
    await recordAuditLog({
      cluster: req.clusterId,
      user: req.user,
      action: 'CREATE_ORDER',
      entity: 'Order',
      entityId: order.orderNumber,
      summary: `Created order ${order.orderNumber} (₹${order.totalAmount})`,
    });

    return res.status(201).json({
      success: true,
      message: 'Order created successfully.',
      order: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create order.',
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const order = await Order.findOne({ _id: req.params.id, cluster: req.clusterId });

    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (status && ORDER_STATUSES.includes(status)) {
      if (
        (status === 'CONFIRMED' || status === 'IN_PRODUCTION') &&
        order.status === 'PENDING'
      ) {
        const feasibility = await computeMaterialRequirements(order.items, req.clusterId);
        if (!feasibility.feasible) {
          const missing = feasibility.requirements
            .filter((r) => !r.feasible)
            .map((r) => `${r.materialName} (short ${r.shortfall} ${r.unit})`)
            .join(', ');

          return res.status(400).json({
            success: false,
            message: `Insufficient raw materials to confirm order: ${missing}`,
            feasibility,
          });
        }
      }
      order.status = status;
    }

    if (paymentStatus && PAYMENT_STATUSES.includes(paymentStatus)) {
      order.paymentStatus = paymentStatus;
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Order updated successfully.',
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update order.',
    });
  }
};
