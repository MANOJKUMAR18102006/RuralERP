import Artisan from '../models/Artisan.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import ProductionTask from '../models/ProductionTask.js';
import Attendance from '../models/Attendance.js';
import WageRecord from '../models/WageRecord.js';

export const listArtisans = async (req, res) => {
  try {
    const { search, skill, availability } = req.query;
    const query = { cluster: req.clusterId };

    if (availability && availability !== 'ALL') query.availability = availability;
    if (skill) query.skills = { $in: [new RegExp(skill.trim(), 'i')] };
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { phone: regex }, { specialization: regex }];
    }

    const artisans = await Artisan.find(query).sort({ name: 1 });
    return res.status(200).json({ success: true, artisans });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch artisans.' });
  }
};

export const getArtisanById = async (req, res) => {
  try {
    const artisan = await Artisan.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const [tasks, wages] = await Promise.all([
      ProductionTask.find({ artisan: artisan._id, cluster: req.clusterId })
        .populate('productionPlan', 'planNumber')
        .sort({ createdAt: -1 }),
      WageRecord.find({ artisan: artisan._id, cluster: req.clusterId }).sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      success: true,
      artisan,
      tasks,
      wages,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to fetch artisan.' });
  }
};

export const createArtisan = async (req, res) => {
  try {
    const {
      userId,
      name,
      phone,
      email,
      address,
      skills,
      experienceYears,
      specialization,
      wageType,
      wageRate,
      availability,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: 'Artisan name and phone are required.' });
    }

    const artisan = await Artisan.create({
      user: userId || undefined,
      name: name.trim(),
      phone: phone.trim(),
      email: email || '',
      address: address || '',
      skills: Array.isArray(skills) ? skills : [],
      experienceYears: Number(experienceYears) || 0,
      specialization: specialization || 'Handloom Weaving',
      wageType: wageType || 'PIECE_RATE',
      wageRate: Number(wageRate) || 0,
      availability: availability || 'AVAILABLE',
      cluster: req.clusterId,
    });

    return res.status(201).json({
      success: true,
      message: 'Artisan registered successfully.',
      artisan,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to register artisan.' });
  }
};

export const updateArtisan = async (req, res) => {
  try {
    const artisan = await Artisan.findOne({ _id: req.params.id, cluster: req.clusterId });
    if (!artisan) {
      return res.status(404).json({ success: false, message: 'Artisan not found.' });
    }

    const fields = [
      'name',
      'phone',
      'email',
      'address',
      'skills',
      'experienceYears',
      'specialization',
      'wageType',
      'wageRate',
      'availability',
    ];
    fields.forEach((f) => {
      if (req.body[f] !== undefined) artisan[f] = req.body[f];
    });

    await artisan.save();
    return res.status(200).json({ success: true, message: 'Artisan updated.', artisan });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Failed to update artisan.' });
  }
};

export const getMyArtisanDashboard = async (req, res) => {
  try {
    let artisan = await Artisan.findOne({ user: req.user._id, cluster: req.clusterId });
    if (!artisan) {
      const profile = await ArtisanProfile.findOne({ user: req.user._id, cluster: req.clusterId });
      artisan = await Artisan.create({
        user: req.user._id,
        name: req.user.name,
        phone: req.user.phone || '0000000000',
        email: req.user.email || '',
        specialization: profile?.craftType || 'Handloom Weaving',
        skills: profile?.skills || [],
        experienceYears: profile?.experienceYears || 0,
        wageType: 'PIECE_RATE',
        wageRate: profile?.dailyWageRate || 0,
        cluster: req.clusterId,
      });
    }

    const [tasks, attendance, wages] = await Promise.all([
      ProductionTask.find({ artisan: artisan._id, cluster: req.clusterId })
        .populate('productionPlan', 'planNumber')
        .sort({ deadline: 1 }),
      Attendance.find({ artisan: artisan._id, cluster: req.clusterId })
        .sort({ date: -1 })
        .limit(30),
      WageRecord.find({ artisan: artisan._id, cluster: req.clusterId }).sort({ createdAt: -1 }),
    ]);

    const totalEarned = wages.reduce((sum, w) => sum + w.totalAmount, 0);
    const totalPaid = wages
      .filter((w) => w.status === 'PAID')
      .reduce((sum, w) => sum + w.totalAmount, 0);

    return res.status(200).json({
      success: true,
      artisan,
      tasks,
      attendance,
      wages,
      summary: {
        assignedCount: tasks.filter((t) => t.status !== 'COMPLETED').length,
        completedCount: tasks.filter((t) => t.status === 'COMPLETED').length,
        totalEarned,
        totalPaid,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load artisan dashboard.',
    });
  }
};
