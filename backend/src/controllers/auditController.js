import AuditLog from '../models/AuditLog.js';

export const recordAuditLog = async ({ cluster, user, action, entity, entityId = '', summary = '' }) => {
  try {
    await AuditLog.create({
      cluster,
      user: user?._id || user,
      userName: user?.name || 'System',
      action,
      entity,
      entityId: String(entityId),
      summary,
    });
  } catch {
    // Non-blocking audit log
  }
};

export const listAuditLogs = async (req, res) => {
  try {
    const { entity } = req.query;
    const query = { cluster: req.clusterId };
    if (entity && entity !== 'ALL') query.entity = entity;

    const logs = await AuditLog.find(query).sort({ createdAt: -1 }).limit(100);
    return res.status(200).json({ success: true, logs });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
