import ProductionPlan from '../models/ProductionPlan.js';
import QualityInspection from '../models/QualityInspection.js';
import WageRecord from '../models/WageRecord.js';
import Attendance from '../models/Attendance.js';
import Inventory from '../models/Inventory.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import FinancialTransaction from '../models/FinancialTransaction.js';

export const getReport = async (req, res) => {
  try {
    const { type = 'production', startDate, endDate } = req.query;
    const dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate + 'T23:59:59.999Z');
    }

    const baseQuery = { cluster: req.clusterId, ...dateFilter };
    let rows = [];

    switch (type) {
      case 'production':
        rows = await ProductionPlan.find(baseQuery)
          .populate('product', 'name sku')
          .populate('order', 'orderNumber')
          .lean();
        break;
      case 'quality':
        rows = await QualityInspection.find(baseQuery)
          .populate('product', 'name sku')
          .populate('productionPlan', 'planNumber')
          .lean();
        break;
      case 'wages':
        rows = await WageRecord.find(baseQuery).populate('artisan', 'name specialization').lean();
        break;
      case 'attendance':
        rows = await Attendance.find({ cluster: req.clusterId })
          .populate('artisan', 'name')
          .sort({ date: -1 })
          .lean();
        break;
      case 'inventory':
        rows = await Inventory.find({ cluster: req.clusterId }).lean();
        break;
      case 'purchases':
        rows = await PurchaseOrder.find(baseQuery).populate('supplier', 'name').lean();
        break;
      case 'finance':
        rows = await FinancialTransaction.find(baseQuery).lean();
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid report type.' });
    }

    return res.status(200).json({ success: true, type, rows });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to generate report.' });
  }
};
