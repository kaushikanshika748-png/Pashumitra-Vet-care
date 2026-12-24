const mongoose = require("mongoose");

const DiseaseAlertSchema = new mongoose.Schema({
  diseaseName: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  baselineCases: { type: Number, default: 5 },
  recentCases: { type: Number, default: 18 },
  percentageSurge: { type: Number, default: 260 }, // % spike
  alertLevel: { type: String, enum: ["watch", "warning", "critical"], default: "warning" },
  aiConfidence: { type: Number, default: 92 }, // %
  recommendedAction: { type: String, default: "Deploy mobile veterinary teams and verify vaccine stock." },
  isActive: { type: Boolean, default: true },
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("DiseaseAlert", DiseaseAlertSchema);
