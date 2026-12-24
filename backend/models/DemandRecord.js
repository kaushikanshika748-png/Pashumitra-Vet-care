const mongoose = require("mongoose");

const DemandRecordSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  category: { type: String, default: "Antibiotic" },
  region: {
    district: { type: String, default: "Meerut" },
    state: { type: String, default: "Uttar Pradesh" }
  },
  period: { type: String, required: true }, // e.g., "2026-08"
  unitsDemanded: { type: Number, required: true },
  unitsSupplied: { type: Number, required: true },
  shortageRatio: { type: Number, default: 0.15 } // 15% unmet
}, { timestamps: true });

module.exports = mongoose.model("DemandRecord", DemandRecordSchema);
