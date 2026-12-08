import QualityInspection from '../models/QualityInspection.js';
import FinishedGoods from '../models/FinishedGoods.js';
import ProductionPlan from '../models/ProductionPlan.js';
import Order from '../models/Order.js';

export const listInspections = async (req, res) => {
  try {
    const inspections = await QualityInspection.find({ cluster: req.clusterId })
      .populate('productionPlan', 'planNumber')
      .populate('product', 'name sku unit')
      .populate('inspector', 'name')
      .sort({ createdAt: -1 });

    const totalInspected = inspections.reduce((s, i) => s + i.inspectedQuantity, 0);
    const totalRejected = inspections.reduce((s, i) => s + i.rejectedQuantity, 0);
    const rejectionRate =
      totalInspected > 0 ? Number(((totalRejected / totalInspected) * 100).toFixed(2)) : 0;

    return res.status(200).json({
      success: true,
      inspections,
      summary: { totalInspected, totalRejected, rejectionRate },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load inspections.' });
  }
};

export const createInspection = async (req, res) => {
  try {
    const {
      productionPlanId,
      inspectedQuantity,
      approvedQuantity,
      rejectedQuantity,
      defectCategory,
      defectDescription,
      remarks,
    } = req.body;

    const inspQty = Number(inspectedQuantity);
    const appQty = Number(approvedQuantity);
    const rejQty = Number(rejectedQuantity);

    if (!productionPlanId || !inspQty || appQty + rejQty !== inspQty) {
      return res.status(400).json({
        success: false,
        message: 'Approved + Rejected quantity must equal Inspected quantity.',
      });
    }

    const plan = await ProductionPlan.findOne({ _id: productionPlanId, cluster: req.clusterId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Production plan not found.' });
    }

    let status = 'APPROVED';
    if (appQty === 0) status = 'REJECTED';
    else if (rejQty > 0) status = 'PARTIALLY_APPROVED';

    const count = await QualityInspection.countDocuments({ cluster: req.clusterId });
    const inspectionNumber = `QC-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const inspection = await QualityInspection.create({
      inspectionNumber,
      productionPlan: plan._id,
      product: plan.product,
      inspectedQuantity: inspQty,
      approvedQuantity: appQty,
      rejectedQuantity: rejQty,
      defectCategory: defectCategory || '',
      defectDescription: defectDescription || '',
      remarks: remarks || '',
      inspector: req.user._id,
      status,
      cluster: req.clusterId,
    });

    // Only approved quantities become available as finished goods
    if (appQty > 0) {
      await FinishedGoods.findOneAndUpdate(
        { cluster: req.clusterId, product: plan.product },
        { $inc: { availableQuantity: appQty } },
        { upsert: true, new: true }
      );
    }

    const populated = await QualityInspection.findById(inspection._id)
      .populate('productionPlan', 'planNumber')
      .populate('product', 'name sku unit');

    return res.status(201).json({
      success: true,
      message: 'Quality inspection recorded and approved stock updated.',
      inspection: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to record inspection.' });
  }
};

export const listFinishedGoods = async (req, res) => {
  try {
    const goods = await FinishedGoods.find({ cluster: req.clusterId })
      .populate('product', 'name sku category unit sellingPrice')
      .sort({ updatedAt: -1 });

    return res.status(200).json({ success: true, finishedGoods: goods });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load finished goods.' });
  }
};

export const dispatchOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.orderId, cluster: req.clusterId }).populate(
      'items.product',
      'name sku'
    );
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }

    if (order.status === 'DELIVERED') {
      return res.status(400).json({ success: false, message: 'Order is already delivered.' });
    }

    // Verify available approved finished goods for every item
    for (const item of order.items) {
      const fg = await FinishedGoods.findOne({
        cluster: req.clusterId,
        product: item.product._id,
      });
      const available = fg ? fg.availableQuantity : 0;
      if (available < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Insufficient approved finished goods for ${item.product.name}. Available: ${available}, Required: ${item.quantity}.`,
        });
      }
    }

    // Deduct finished goods
    for (const item of order.items) {
      await FinishedGoods.findOneAndUpdate(
        { cluster: req.clusterId, product: item.product._id },
        {
          $inc: {
            availableQuantity: -item.quantity,
            deliveredQuantity: item.quantity,
          },
        }
      );
    }

    order.status = 'DELIVERED';
    await order.save();

    return res.status(200).json({
      success: true,
      message: 'Order dispatched and finished goods updated.',
      order,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to dispatch order.' });
  }
};
