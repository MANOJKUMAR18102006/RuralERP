import Notification from '../models/Notification.js';

export const createNotification = async ({ cluster, type, title, message, targetRole = 'ALL' }) => {
  try {
    await Notification.create({ cluster, type, title, message, targetRole });
  } catch {
    // Non-blocking notification creation
  }
};

export const listNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({
      cluster: req.clusterId,
      $or: [{ targetRole: 'ALL' }, { targetRole: req.user.role }],
    })
      .sort({ createdAt: -1 })
      .limit(30);

    return res.status(200).json({ success: true, notifications });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    await Notification.findOneAndUpdate(
      { _id: req.params.id, cluster: req.clusterId },
      { isRead: true }
    );
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const markAllNotificationsRead = async (req, res) => {
  try {
    await Notification.updateMany({ cluster: req.clusterId, isRead: false }, { isRead: true });
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
