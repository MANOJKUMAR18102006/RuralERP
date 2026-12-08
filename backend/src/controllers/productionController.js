import ProductionPlan, { PLAN_STATUSES } from '../models/ProductionPlan.js';
import ProductionTask, { TASK_STATUSES } from '../models/ProductionTask.js';
import Order from '../models/Order.js';
import Artisan from '../models/Artisan.js';

// --- Production Plans ---
export const listPlans = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { cluster: req.clusterId };
    if (status && status !== 'ALL' && PLAN_STATUSES.includes(status)) {
      query.status = status;
    }

    const plans = await ProductionPlan.find(query)
      .populate('order', 'orderNumber deliveryDeadline status')
      .populate('product', 'name sku unit')
      .populate('supervisor', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, plans });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch plans.' });
  }
};

export const createPlan = async (req, res) => {
  try {
    const { orderId, productId, requiredQuantity, plannedStartDate, expectedCompletionDate, priority, supervisorId } =
      req.body;

    if (!orderId || !productId || !requiredQuantity || !plannedStartDate || !expectedCompletionDate) {
      return res.status(400).json({
        success: false,
        message: 'Order, product, quantity, start date, and expected completion date are required.',
      });
    }

    const order = await Order.findOne({ _id: orderId, cluster: req.clusterId });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found in your cluster.' });
    }

    if (order.status === 'PENDING' || order.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'Production plans can only be created from confirmed orders.',
      });
    }

    const count = await ProductionPlan.countDocuments({ cluster: req.clusterId });
    const planNumber = `PLAN-${new Date().getFullYear()}-${String(count + 101).padStart(4, '0')}`;

    const plan = await ProductionPlan.create({
      planNumber,
      order: order._id,
      product: productId,
      requiredQuantity: Number(requiredQuantity),
      plannedStartDate,
      expectedCompletionDate,
      priority: priority || order.priority || 'MEDIUM',
      supervisor: supervisorId || req.user._id,
      cluster: req.clusterId,
    });

    if (order.status === 'CONFIRMED') {
      order.status = 'IN_PRODUCTION';
      await order.save();
    }

    const populated = await ProductionPlan.findById(plan._id)
      .populate('order', 'orderNumber')
      .populate('product', 'name sku unit')
      .populate('supervisor', 'name');

    return res.status(201).json({
      success: true,
      message: 'Production plan created successfully.',
      plan: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to create plan.' });
  }
};

export const updatePlanStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const plan = await ProductionPlan.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Production plan not found.' });
    }

    if (status && PLAN_STATUSES.includes(status)) {
      plan.status = status;
      if (status === 'COMPLETED') {
        plan.actualCompletionDate = new Date();
      }
      await plan.save();
    }

    return res.status(200).json({ success: true, message: 'Plan status updated.', plan });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to update plan.' });
  }
};

// --- Production Tasks ---
export const listTasks = async (req, res) => {
  try {
    const { status, planId, artisanId } = req.query;
    const query = { cluster: req.clusterId };
    if (status && status !== 'ALL' && TASK_STATUSES.includes(status)) query.status = status;
    if (planId) query.productionPlan = planId;
    if (artisanId) query.artisan = artisanId;

    const tasks = await ProductionTask.find(query)
      .populate('productionPlan', 'planNumber status')
      .populate('artisan', 'name specialization wageType wageRate')
      .populate('supervisor', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, tasks });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch tasks.' });
  }
};

export const createTask = async (req, res) => {
  try {
    const { taskName, productionPlanId, artisanId, requiredQuantity, deadline, wagePerUnit, agreedWage } =
      req.body;

    if (!taskName || !productionPlanId || !artisanId || !requiredQuantity || !deadline) {
      return res.status(400).json({
        success: false,
        message: 'Task name, production plan, artisan, quantity, and deadline are required.',
      });
    }

    const plan = await ProductionPlan.findOne({ _id: productionPlanId, cluster: req.clusterId });
    if (!plan) {
      return res.status(404).json({ success: false, message: 'Production plan not found.' });
    }

    const artisan = await Artisan.findOne({ _id: artisanId, cluster: req.clusterId });
    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const task = await ProductionTask.create({
      taskName: taskName.trim(),
      productionPlan: plan._id,
      artisan: artisan._id,
      requiredQuantity: Number(requiredQuantity),
      deadline,
      wagePerUnit: Number(wagePerUnit) || artisan.wageRate || 0,
      agreedWage: Number(agreedWage) || 0,
      supervisor: req.user._id,
      cluster: req.clusterId,
    });

    if (plan.status === 'PLANNED') {
      plan.status = 'IN_PROGRESS';
      await plan.save();
    }

    const populated = await ProductionTask.findById(task._id)
      .populate('productionPlan', 'planNumber')
      .populate('artisan', 'name specialization');

    return res.status(201).json({
      success: true,
      message: 'Task assigned successfully.',
      task: populated,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to assign task.' });
  }
};

export const updateTaskProgress = async (req, res) => {
  try {
    const { completedQuantity, status } = req.body;
    const task = await ProductionTask.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    if (req.user.role === 'ARTISAN') {
      const artisan = await Artisan.findOne({ user: req.user._id, cluster: req.clusterId });
      if (!artisan || artisan._id.toString() !== task.artisan.toString()) {
        return res.status(403).json({
          success: false,
          message: 'You can only update your own assigned tasks.',
        });
      }
    }

    if (completedQuantity !== undefined) {
      task.completedQuantity = Math.min(task.requiredQuantity, Math.max(0, Number(completedQuantity)));
    }
    if (status && TASK_STATUSES.includes(status)) {
      task.status = status;
    }

    await task.save();

    // Update parent plan completedQuantity
    const allTasks = await ProductionTask.find({ productionPlan: task.productionPlan });
    const totalCompleted = allTasks.reduce((sum, t) => sum + t.completedQuantity, 0);
    await ProductionPlan.findByIdAndUpdate(task.productionPlan, { completedQuantity: totalCompleted });

    return res.status(200).json({
      success: true,
      message: 'Task progress updated.',
      task,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to update task.' });
  }
};

export const approveTask = async (req, res) => {
  try {
    const task = await ProductionTask.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    task.status = 'COMPLETED';
    task.isApproved = true;
    task.approvedBy = req.user._id;
    task.approvedAt = new Date();
    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task approved for wage calculation.',
      task,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to approve task.' });
  }
};

export const reassignTask = async (req, res) => {
  try {
    const { newArtisanId, reason } = req.body;
    const task = await ProductionTask.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found.' });
    }

    const newArtisan = await Artisan.findOne({ _id: newArtisanId, cluster: req.clusterId });
    if (!newArtisan) {
      return res.status(404).json({ success: false, message: 'Target artisan not found.' });
    }

    task.reassignmentHistory.push({
      fromArtisan: task.artisan,
      toArtisan: newArtisan._id,
      reason: reason || 'Reassigned by supervisor',
      reassignedBy: req.user._id,
    });
    task.artisan = newArtisan._id;
    await task.save();

    return res.status(200).json({
      success: true,
      message: 'Task reassigned with audit trail.',
      task,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to reassign task.' });
  }
};

export const getProductionTracking = async (req, res) => {
  try {
    const [plans, tasks] = await Promise.all([
      ProductionPlan.find({ cluster: req.clusterId }),
      ProductionTask.find({ cluster: req.clusterId }),
    ]);

    const now = new Date();
    const activePlans = plans.filter((p) => p.status === 'PLANNED' || p.status === 'IN_PROGRESS').length;
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t) => t.status === 'COMPLETED').length;
    const pendingTasks = tasks.filter((t) => t.status === 'ASSIGNED' || t.status === 'IN_PROGRESS').length;
    const delayedTasks = tasks.filter(
      (t) => t.status !== 'COMPLETED' && new Date(t.deadline) < now
    ).length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return res.status(200).json({
      success: true,
      tracking: {
        activePlans,
        totalTasks,
        completedTasks,
        pendingTasks,
        delayedTasks,
        completionRate,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load tracking.' });
  }
};
