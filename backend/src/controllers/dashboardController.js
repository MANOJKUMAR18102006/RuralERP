import Order from '../models/Order.js';
import Artisan from '../models/Artisan.js';
import ProductionTask from '../models/ProductionTask.js';
import Inventory from '../models/Inventory.js';

export const getAdminDashboard = async (req, res) => {
  try {
    const [orders, artisans, tasks, materials] = await Promise.all([
      Order.find({ cluster: req.clusterId })
        .populate('customer', 'name')
        .populate('items.product', 'name')
        .sort({ createdAt: -1 }),
      Artisan.find({ cluster: req.clusterId }),
      ProductionTask.find({ cluster: req.clusterId }),
      Inventory.find({ cluster: req.clusterId }),
    ]);

    const totalOrders = orders.length;
    const activeArtisans = artisans.filter((a) => a.availability !== 'INACTIVE').length;
    const pendingTasks = tasks.filter((t) => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS').length;
    const lowStockMaterials = materials.filter((m) => m.availableQuantity <= m.minimumStockLevel);
    const paidRevenue = orders
      .filter((o) => o.paymentStatus === 'PAID')
      .reduce((s, o) => s + o.totalAmount, 0);
    const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
    const completionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

    return res.status(200).json({
      success: true,
      metrics: {
        totalOrders,
        activeArtisans,
        pendingTasks,
        lowStockCount: lowStockMaterials.length,
        monthlyRevenue: paidRevenue,
        completionRate,
      },
      recentOrders: orders.slice(0, 6).map((o) => ({
        id: o.orderNumber,
        customer: o.customer?.name || '—',
        product: o.items?.[0]?.product?.name || 'Multiple',
        quantity: `${o.items?.reduce((s, i) => s + i.quantity, 0) || 0} pcs`,
        deadline: new Date(o.deliveryDeadline).toLocaleDateString('en-IN'),
        amount: `₹${Number(o.totalAmount).toLocaleString('en-IN')}`,
        status: o.status,
      })),
      lowStockAlerts: lowStockMaterials.slice(0, 5).map((m) => ({
        id: m._id,
        material: m.materialName,
        available: `${m.availableQuantity} ${m.unit}`,
        threshold: `${m.minimumStockLevel} ${m.unit}`,
        severity: m.availableQuantity === 0 ? 'Critical' : 'Low',
      })),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
