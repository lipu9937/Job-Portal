import { AuditLog } from '../models/AuditLog.js';

export async function audit(req, action, entityType, entityId, changes) {
  try {
    await AuditLog.create({
      adminId: req.user?._id,
      adminEmail: req.user?.email,
      action,
      entityType,
      entityId: entityId ? String(entityId) : undefined,
      changes,
    });
  } catch (err) {
    console.error('Audit log failed:', err.message);
  }
}
