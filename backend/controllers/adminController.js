const User = require("../models/User");
const Veterinarian = require("../models/Veterinarian");
const Supplier = require("../models/Supplier");
const AuditLog = require("../models/AuditLog");
const DiseaseAlert = require("../models/DiseaseAlert");

// Get All Users (Admin)
exports.getUsers = async (req, res) => {
  try {
    const { role } = req.query;
    const filter = {};
    if (role) filter.role = role;

    const users = await User.find(filter).select("-passwordHash").sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Verify User (Vet or Supplier)
exports.verifyUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    user.isVerified = req.body.isVerified !== undefined ? req.body.isVerified : !user.isVerified;
    await user.save();

    if (user.role === "vet") {
      await Veterinarian.findOneAndUpdate({ user: user._id }, { isVerified: user.isVerified });
    } else if (user.role === "supplier") {
      await Supplier.findOneAndUpdate({ user: user._id }, { isVerified: user.isVerified });
    }

    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// Get Audit Logs (Admin)
exports.getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(50);
    res.json({ success: true, count: logs.length, logs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Toggle Alert (Admin)
exports.toggleAlert = async (req, res) => {
  try {
    const alert = await DiseaseAlert.findById(req.params.id);
    if (!alert) return res.status(404).json({ success: false, error: "Alert not found" });
    alert.isActive = !alert.isActive;
    await alert.save();
    res.json({ success: true, alert });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
