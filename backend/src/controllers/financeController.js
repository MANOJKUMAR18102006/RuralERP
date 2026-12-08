import Payment from '../models/Payment.js';
import Expense from '../models/Expense.js';
import FinancialTransaction from '../models/FinancialTransaction.js';
import WageRecord from '../models/WageRecord.js';
import Order from '../models/Order.js';
import PurchaseOrder from '../models/PurchaseOrder.js';
import { recordAuditLog } from './auditController.js';

export const getFinancialDashboard = async (req, res) => {
  try {
    const [orders, expenses, purchases, wages] = await Promise.all([
      Order.find({ cluster: req.clusterId, status: { $ne: 'CANCELLED' } }),
      Expense.find({ cluster: req.clusterId }),
      PurchaseOrder.find({ cluster: req.clusterId, status: { $ne: 'CANCELLED' } }),
      WageRecord.find({ cluster: req.clusterId }),
    ]);

    // Do not treat unpaid orders as received revenue
    const cashReceived = orders
      .filter((o) => o.paymentStatus === 'PAID')
      .reduce((s, o) => s + o.totalAmount, 0);

    const outstandingCustomerPayments = orders
      .filter((o) => o.paymentStatus !== 'PAID')
      .reduce((s, o) => s + o.totalAmount, 0);

    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalPurchases = purchases.reduce((s, p) => s + p.totalAmount, 0);

    const pendingWages = wages
      .filter((w) => w.status === 'CALCULATED')
      .reduce((s, w) => s + w.totalAmount, 0);

    const paidWages = wages
      .filter((w) => w.status === 'PAID')
      .reduce((s, w) => s + w.totalAmount, 0);

    const netOperatingBalance = cashReceived - (totalExpenses + paidWages + totalPurchases);

    // Expense category breakdown
    const catMap = new Map();
    for (const e of expenses) {
      catMap.set(e.category, (catMap.get(e.category) || 0) + e.amount);
    }
    const expenseBreakdown = Array.from(catMap.entries()).map(([category, amount]) => ({
      category,
      amount,
    }));

    return res.status(200).json({
      success: true,
      dashboard: {
        cashReceived,
        outstandingCustomerPayments,
        totalExpenses,
        totalPurchases,
        pendingWages,
        paidWages,
        netOperatingBalance,
        expenseBreakdown,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load financial dashboard.',
    });
  }
};

export const listPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ cluster: req.clusterId })
      .populate('artisan', 'name specialization')
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load payments.' });
  }
};

export const recordWagePayment = async (req, res) => {
  try {
    const { wageRecordId, paymentMethod, transactionRef } = req.body;
    if (!wageRecordId) {
      return res.status(400).json({ success: false, message: 'Wage record ID is required.' });
    }

    const wage = await WageRecord.findOne({ _id: wageRecordId, cluster: req.clusterId });
    if (!wage) {
      return res.status(404).json({ success: false, message: 'Wage record not found.' });
    }

    if (wage.status === 'PAID') {
      return res.status(400).json({
        success: false,
        message: 'This wage record has already been paid. Duplicate payment prevented.',
      });
    }

    const payment = await Payment.create({
      artisan: wage.artisan,
      wageRecord: wage._id,
      approvedWorkRef: `WAGE-${wage._id.toString().slice(-6).toUpperCase()}`,
      amount: wage.totalAmount,
      paymentMethod: paymentMethod || 'BANK_TRANSFER',
      status: 'COMPLETED',
      transactionRef: transactionRef || '',
      createdBy: req.user._id,
      cluster: req.clusterId,
    });

    wage.status = 'PAID';
    wage.paidAt = new Date();
    await wage.save();

    await FinancialTransaction.create({
      type: 'WAGE_PAYMENT',
      amount: -wage.totalAmount,
      referenceType: 'PAYMENT',
      referenceId: payment._id.toString(),
      description: `Artisan wage payment (${wage.wageType})`,
      performedBy: req.user._id,
      cluster: req.clusterId,
    });

    await recordAuditLog({
      cluster: req.clusterId,
      user: req.user,
      action: 'RECORD_PAYMENT',
      entity: 'Payment',
      entityId: payment._id.toString(),
      summary: `Paid ₹${wage.totalAmount} (${wage.wageType})`,
    });

    return res.status(201).json({
      success: true,
      message: 'Wage payment recorded successfully.',
      payment,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Duplicate payment prevented for this wage record.',
      });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to record payment.' });
  }
};

export const listExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({ cluster: req.clusterId }).sort({ date: -1 });
    return res.status(200).json({ success: true, expenses });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load expenses.' });
  }
};

export const createExpense = async (req, res) => {
  try {
    const { category, description, amount, date, reference } = req.body;
    if (!description || !amount || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Description and a positive amount are required.',
      });
    }

    const expense = await Expense.create({
      category: category || 'OTHER',
      description: description.trim(),
      amount: Number(amount),
      date: date || new Date(),
      reference: reference || '',
      createdBy: req.user._id,
      cluster: req.clusterId,
    });

    await FinancialTransaction.create({
      type: 'EXPENSE',
      amount: -Number(amount),
      referenceType: 'EXPENSE',
      referenceId: expense._id.toString(),
      description: `${expense.category}: ${expense.description}`,
      performedBy: req.user._id,
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Expense recorded.',
      expense,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to record expense.' });
  }
};

export const listTransactions = async (req, res) => {
  try {
    const transactions = await FinancialTransaction.find({ cluster: req.clusterId })
      .populate('performedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(100);
    return res.status(200).json({ success: true, transactions });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load transactions.' });
  }
};
