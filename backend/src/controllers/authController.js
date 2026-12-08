import crypto from 'crypto';
import User, { USER_ROLES } from '../models/User.js';
import Cluster from '../models/Cluster.js';
import ArtisanProfile from '../models/ArtisanProfile.js';
import { signAccessToken, setAuthCookie, clearAuthCookie } from '../utils/jwt.js';

const sanitizeUser = (userDoc, artisanProfile = null) => {
  const obj = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  if (artisanProfile) {
    obj.artisanProfile = artisanProfile;
  }
  return obj;
};

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      phone,
      role,
      clusterName,
      clusterCode,
      village,
      district,
      state,
      craftType,
      skills,
      experienceYears,
      villageUnit,
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      });
    }

    let cluster = null;
    let assignedRole = USER_ROLES.includes(role) ? role : 'CLUSTER_ADMIN';

    if (clusterCode) {
      const normalizedCode = clusterCode.toUpperCase().trim();
      cluster = await Cluster.findOne({ code: normalizedCode });

      if (!cluster && clusterName) {
        cluster = await Cluster.create({
          name: clusterName.trim(),
          code: normalizedCode,
          village: village || '',
          district: district || '',
          state: state || '',
        });
        assignedRole = 'CLUSTER_ADMIN';
      } else if (!cluster) {
        return res.status(404).json({
          success: false,
          message: 'Cluster code not found. Provide a cluster name to create a new cluster.',
        });
      }
    } else if (clusterName) {
      const generatedCode =
        clusterName
          .replace(/[^a-zA-Z0-9]/g, '')
          .slice(0, 6)
          .toUpperCase() +
        '-' +
        Math.floor(100 + Math.random() * 900);

      cluster = await Cluster.create({
        name: clusterName.trim(),
        code: generatedCode,
        village: village || '',
        district: district || '',
        state: state || '',
      });
      assignedRole = 'CLUSTER_ADMIN';
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please provide either a Cluster Name or an existing Cluster Code.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
      role: assignedRole,
      cluster: cluster._id,
    });

    if (assignedRole === 'CLUSTER_ADMIN' && !cluster.admin) {
      cluster.admin = user._id;
      await cluster.save();
    }

    let artisanProfile = null;
    if (assignedRole === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.create({
        user: user._id,
        cluster: cluster._id,
        craftType: craftType || 'Handloom Weaving',
        skills: Array.isArray(skills) ? skills : [],
        experienceYears: Number(experienceYears) || 0,
        villageUnit: villageUnit || '',
      });
    }

    const populatedUser = await User.findById(user._id).populate(
      'cluster',
      'name code village district state'
    );

    const token = signAccessToken({
      userId: user._id,
      role: user.role,
      clusterId: cluster._id,
    });

    setAuthCookie(res, token);

    return res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      user: sanitizeUser(populatedUser, artisanProfile),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Registration failed.',
    });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('cluster', 'name code village district state isActive');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Contact your cluster administrator.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    user.lastLoginAt = new Date();
    await user.save({ validateBeforeSave: false });

    let artisanProfile = null;
    if (user.role === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.findOne({ user: user._id });
    }

    const token = signAccessToken({
      userId: user._id,
      role: user.role,
      clusterId: user.cluster?._id || user.cluster,
    });

    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: sanitizeUser(user, artisanProfile),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Login failed.',
    });
  }
};

export const logout = (req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

export const getMe = async (req, res) => {
  try {
    let artisanProfile = null;
    if (req.user.role === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.findOne({ user: req.user._id });
    }

    return res.status(200).json({
      success: true,
      user: sanitizeUser(req.user, artisanProfile),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load profile.',
    });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const { name, phone, craftType, skills, experienceYears, villageUnit } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    await user.save();

    let artisanProfile = null;
    if (user.role === 'ARTISAN') {
      artisanProfile = await ArtisanProfile.findOneAndUpdate(
        { user: user._id },
        {
          ...(craftType !== undefined && { craftType }),
          ...(skills !== undefined && { skills }),
          ...(experienceYears !== undefined && { experienceYears: Number(experienceYears) || 0 }),
          ...(villageUnit !== undefined && { villageUnit }),
        },
        { new: true, upsert: true }
      );
    }

    const updated = await User.findById(user._id).populate(
      'cluster',
      'name code village district state'
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: sanitizeUser(updated, artisanProfile),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile.',
    });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'New password must be at least 6 characters.',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to change password.',
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, password reset instructions have been prepared.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    return res.status(200).json({
      success: true,
      message: 'Password reset token generated. Check your email or use the reset flow.',
      ...(process.env.NODE_ENV !== 'production' && { resetToken: rawToken }),
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to process forgot password request.',
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Reset token and new password are required.',
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters.',
      });
    }

    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token.',
      });
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password has been reset successfully. You can now sign in.',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to reset password.',
    });
  }
};
