import Attendance, { ATTENDANCE_STATUSES } from '../models/Attendance.js';

export const listAttendance = async (req, res) => {
  try {
    const { date, artisanId } = req.query;
    const query = { cluster: req.clusterId };
    if (date) query.date = date;
    if (artisanId) query.artisan = artisanId;

    const records = await Attendance.find(query)
      .populate('artisan', 'name specialization phone')
      .sort({ date: -1, createdAt: -1 });

    return res.status(200).json({ success: true, records });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to load attendance.' });
  }
};

export const markAttendance = async (req, res) => {
  try {
    const { artisanId, date, checkInTime, checkOutTime, status, workingHours } = req.body;
    if (!artisanId || !date) {
      return res.status(400).json({ success: false, message: 'Artisan and date are required.' });
    }

    const existing = await Attendance.findOne({
      cluster: req.clusterId,
      artisan: artisanId,
      date,
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Attendance already recorded for this artisan on this date.',
      });
    }

    const record = await Attendance.create({
      artisan: artisanId,
      date,
      checkInTime: checkInTime || '09:00',
      checkOutTime: checkOutTime || '17:00',
      status: ATTENDANCE_STATUSES.includes(status) ? status : 'PRESENT',
      workingHours: workingHours !== undefined ? Number(workingHours) : 8,
      cluster: req.clusterId,
    });

    const populated = await Attendance.findById(record._id).populate('artisan', 'name specialization');

    return res.status(201).json({
      success: true,
      message: 'Attendance recorded.',
      record: populated,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Duplicate attendance record for this artisan and date.',
      });
    }
    return res.status(500).json({ success: false, message: error.message || 'Failed to mark attendance.' });
  }
};

export const getMonthlySummary = async (req, res) => {
  try {
    const { month } = req.query; // YYYY-MM
    const prefix = month || new Date().toISOString().slice(0, 7);

    const records = await Attendance.find({
      cluster: req.clusterId,
      date: { $regex: `^${prefix}` },
    }).populate('artisan', 'name');

    const summaryMap = new Map();
    for (const r of records) {
      const id = r.artisan?._id?.toString();
      if (!id) continue;
      if (!summaryMap.has(id)) {
        summaryMap.set(id, {
          artisanId: id,
          name: r.artisan.name,
          present: 0,
          absent: 0,
          leave: 0,
          totalHours: 0,
        });
      }
      const entry = summaryMap.get(id);
      if (r.status === 'PRESENT' || r.status === 'HALF_DAY') entry.present += 1;
      if (r.status === 'ABSENT') entry.absent += 1;
      if (r.status === 'LEAVE') entry.leave += 1;
      entry.totalHours += r.workingHours || 0;
    }

    return res.status(200).json({
      success: true,
      month: prefix,
      summary: Array.from(summaryMap.values()),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to compute summary.' });
  }
};
