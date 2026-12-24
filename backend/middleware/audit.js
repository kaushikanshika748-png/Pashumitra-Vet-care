const AuditLog = require("../models/AuditLog");

const logAudit = async (action, req, targetResource = "", details = {}) => {
  try {
    const performedBy = req.user ? req.user._id : null;
    const performedByName = req.user ? `${req.user.name} (${req.user.role})` : "Guest/System";
    const ipAddress = req.ip || req.connection.remoteAddress || "127.0.0.1";

    await AuditLog.create({
      action,
      performedBy,
      performedByName,
      targetResource,
      ipAddress,
      details
    });
  } catch (err) {
    console.warn("Audit log writing error:", err.message);
  }
};

module.exports = { logAudit };
