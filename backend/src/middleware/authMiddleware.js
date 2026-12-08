import User from '../models/User.js';
import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = async (req, res, next) => {
  try {
    let token = req.cookies?.ruralerp_token;

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in.',
      });
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).populate(
      'cluster',
      'name code village district state isActive'
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Contact your cluster administrator.',
      });
    }

    req.user = user;
    req.clusterId = user.cluster?._id?.toString() || user.cluster?.toString();
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Session expired or invalid token.',
    });
  }
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}.`,
      });
    }

    next();
  };
};

export const ensureSameCluster = (targetClusterId, reqClusterId) => {
  if (!targetClusterId || !reqClusterId) return false;
  return targetClusterId.toString() === reqClusterId.toString();
};
