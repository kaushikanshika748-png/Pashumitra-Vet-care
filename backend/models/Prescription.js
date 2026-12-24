const mongoose = require("mongoose");

const PrescriptionSchema = new mongoose.Schema({
  caseSheet: { type: mongoose.Schema.Types.ObjectId, ref: "CaseSheet" },
  animal: { type: mongoose.Schema.Types.ObjectId, ref: "Animal", required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: "Veterinarian" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  medications: [{
    medicineName: { type: String, required: true },
    dosage: { type: String, default: "1 tab BD" },
    frequency: { type: String, default: "Twice daily" },
    durationDays: { type: Number, default: 5 },
    instructions: { type: String, default: "Post meals" }
  }],
  qrCodeToken: { type: String, default: () => Math.random().toString(36).substring(2, 10).toUpperCase() },
  validUntil: { type: Date, default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  status: { type: String, enum: ["valid", "dispensed", "expired"], default: "valid" }
}, { timestamps: true });

module.exports = mongoose.model("Prescription", PrescriptionSchema);
