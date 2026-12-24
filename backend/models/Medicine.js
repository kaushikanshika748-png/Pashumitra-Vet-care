const mongoose = require("mongoose");

const MedicineSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true },
  brandName: { type: String, default: "" },
  category: {
    type: String,
    enum: ["Antibiotic", "Antiparasitic", "Anti-inflammatory", "Antifungal", "Vaccine", "Nutritional / Supplement", "Antiseptic / Topical", "Other"],
    default: "Antibiotic"
  },
  manufacturer: { type: String, required: true },
  composition: { type: String, default: "" },
  dosageForm: { type: String, enum: ["Tablet", "Bolus", "Injection", "Liquid", "Ointment", "Powder"], default: "Bolus" },
  packSize: { type: String, default: "Strip of 4" },
  price: { type: Number, required: true, default: 120 }, // MRP in INR
  prescriptionRequired: { type: Boolean, default: true },
  usedFor: [{ type: String }],
  targetSpecies: [{ type: String }],
  minStockThreshold: { type: Number, default: 15 }
}, { timestamps: true });

MedicineSchema.index({ name: "text", usedFor: "text", category: "text" });

module.exports = mongoose.model("Medicine", MedicineSchema);
