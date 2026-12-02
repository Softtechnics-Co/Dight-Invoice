import AuditLog from "../models/AuditLog.js";

// Audit entry save karta hai. Fail ho to bhi main operation nahi rukta.
export async function logAudit(req, action, entity, entityId, summary = "") {
  try {
    await AuditLog.create({
      actor: req.user?.id,
      actorName: req.user?.name || "",
      action,
      entity,
      entityId: entityId ? String(entityId) : "",
      summary: String(summary).slice(0, 500),
    });
  } catch (err) {
    console.error("audit log failed:", err.message);
  }
}
