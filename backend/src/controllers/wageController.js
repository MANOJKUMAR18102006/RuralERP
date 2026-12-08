import Artisan from '../models/Artisan.js';
import ProductionTask from '../models/ProductionTask.js';
import Attendance from '../models/Attendance.js';
import WageRecord from '../models/WageRecord.js';

export const calculateWages = async (req, res) => {
  try {
    const { artisanId, periodStart, periodEnd } = req.body;
    if (!artisanId) {
      return res.status(400).json({ success: false, message: 'Artisan ID is required.' });
    }

    const artisan = await Artisan.findOne({ _id: artisanId, cluster: req.clusterId });
    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    let totalAmount = 0;
    let unitsOrDays = 0;
    let taskIds = [];
    let attendanceIds = [];

    if (artisan.wageType === 'PIECE_RATE') {
      const eligibleTasks = await ProductionTask.find({
        cluster: req.clusterId,
        artisan: artisan._id,
        isApproved: true,
        isPaid: false,
      });

      if (eligibleTasks.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No unpaid approved tasks found for this piece-rate artisan.',
        });
      }

      for (const t of eligibleTasks) {
        const rate = t.wagePerUnit || artisan.wageRate || 0;
        totalAmount += t.completedQuantity * rate;
        unitsOrDays += t.completedQuantity;
        taskIds.push(t._id);
      }

      await ProductionTask.updateMany({ _id: { $in: taskIds } }, { isPaid: true });
    } else {
      const query = {
        cluster: req.clusterId,
        artisan: artisan._id,
        isVerified: true,
        isPaid: false,
        status: { $in: ['PRESENT', 'HALF_DAY'] },
      };
      if (periodStart && periodEnd) {
        query.date = { $gte: periodStart, $lte: periodEnd };
      }

      const eligibleAttendance = await Attendance.find(query);
      if (eligibleAttendance.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No unpaid verified attendance records found for this artisan.',
        });
      }

      for (const a of eligibleAttendance) {
        if (artisan.wageType === 'HOURLY') {
          totalAmount += (a.workingHours || 8) * (artisan.wageRate || 0);
          unitsOrDays += a.workingHours || 8;
        } else {
          const factor = a.status === 'HALF_DAY' ? 0.5 : 1;
          totalAmount += factor * (artisan.wageRate || 0);
          unitsOrDays += factor;
        }
        attendanceIds.push(a._id);
      }

      await Attendance.updateMany({ _id: { $in: attendanceIds } }, { isPaid: true });
    }

    const wageRecord = await WageRecord.create({
      artisan: artisan._id,
      wageType: artisan.wageType,
      periodStart: periodStart || '',
      periodEnd: periodEnd || '',
      unitsOrDays,
      totalAmount,
      taskIds,
      attendanceIds,
      status: 'CALCULATED',
      calculatedBy: req.user._id,
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Wages calculated and locked against double payment.',
      wageRecord,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to calculate wages.' });
  }
};

export const listWageRecords = async (req, res) => {
  try {
    const { artisanId } = req.query;
    const query = { cluster: req.clusterId };
    if (artisanId) query.artisan = artisanId;

    const records = await WageRecord.find(query)
      .populate('artisan', 'name specialization wageType')
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, records });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch wages.' });
  }
};

export const markWagePaid = async (req, res) => {
  try {
    const record = await WageRecord.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!record) {
      return res.status(404).json({ success: false, message: 'Wage record not found.' });
    }

    record.status = 'PAID';
    record.paidAt = new Date();
    await record.save();

    return res.status(200).json({ success: true, message: 'Wage marked as paid.', wageRecord: record });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to mark wage paid.' });
  }
};
