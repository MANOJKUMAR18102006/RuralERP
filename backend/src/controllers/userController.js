import User, { USER_ROLES } from '../models/User.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import { ensureSameCluster } from '../middleware/authMiddleware.js';

export const listUsers = async (req, res) => {
  try {
    const { search, role, status } = req.query;
    const query = { cluster: req.clusterId, _id: { $ne: req.user._id } };

    if (role && role !== 'ALL' && USER_ROLES.includes(role)) {
      query.role = role;
    }

    if (status === 'ACTIVE') query.isActive = true;
    if (status === 'INACTIVE') query.isActive = false;

    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const users = await User.find(query).sort({ createdAt: -1 }).lean();

    const artisanIds = users.filter((u) => u.role === 'ARTISAN').map((u) => u._id);
    const profiles = await ArtisanProfile.find({ user: { $in: artisanIds } }).lean();
    const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

    const enriched = users.map((u) => ({
      ...u,
      artisanProfile: profileMap.get(u._id.toString()) || null,
    }));

    return res.status(200).json({
      success: true,
      users: enriched,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch users.',
    });
  }
};

export const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      craftType,
      skills,
      experienceYears,
      villageUnit,
      dailyWageRate,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (!USER_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user role.',
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
      role,
      cluster: req.clusterId,
    });

    let artisanProfile = null;
    if (role === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.create({
        user: user._id,
        cluster: req.clusterId,
        craftType: craftType || 'Handloom Weaving',
        skills: Array.isArray(skills) ? skills : [],
        experienceYears: Number(experienceYears) || 0,
        villageUnit: villageUnit || '',
        dailyWageRate: Number(dailyWageRate) || 0,
      });
    }

    const safeUser = user.toObject();
    delete safeUser.password;

    return res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user: { ...safeUser, artisanProfile },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create user.',
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      role,
      isActive,
      craftType,
      skills,
      experienceYears,
      villageUnit,
      dailyWageRate,
    } = req.body;

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!ensureSameCluster(targetUser.cluster, req.clusterId)) {
      return res.status(403).json({
        success: false,
        message: 'Cross-cluster access denied.',
      });
    }

    if (name !== undefined) targetUser.name = name.trim();
    if (phone !== undefined) targetUser.phone = phone.trim();
    if (role !== undefined && USER_ROLES.includes(role)) targetUser.role = role;
    if (isActive !== undefined) targetUser.isActive = Boolean(isActive);

    await targetUser.save();

    let artisanProfile = null;
    if (targetUser.role === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.findOneAndUpdate(
        { user: targetUser._id },
        {
          cluster: req.clusterId,
          ...(craftType !== undefined && { craftType }),
          ...(skills !== undefined && { skills }),
          ...(experienceYears !== undefined && { experienceYears: Number(experienceYears) || 0 }),
          ...(villageUnit !== undefined && { villageUnit }),
          ...(dailyWageRate !== undefined && { dailyWageRate: Number(dailyWageRate) || 0 }),
        },
        { new: true, upsert: true }
      );
    }

    const safeUser = targetUser.toObject();
    delete safeUser.password;

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: { ...safeUser, artisanProfile },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update user.',
    });
  }
};

export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (id === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own account.',
      });
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (!ensureSameCluster(targetUser.cluster, req.clusterId)) {
      return res.status(403).json({
        success: false,
        message: 'Cross-cluster access denied.',
      });
    }

    targetUser.isActive = !targetUser.isActive;
    await targetUser.save();

    const safeUser = targetUser.toObject();
    delete safeUser.password;

    return res.status(200).json({
      success: true,
      message: `User ${targetUser.isActive ? 'activated' : 'deactivated'} successfully.`,
      user: safeUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to toggle user status.',
    });
  }
};
