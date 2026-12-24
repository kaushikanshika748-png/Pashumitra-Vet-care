const mongoose = require("mongoose");

const CaseSheetSchema = new mongoose.Schema({
  animal: { type: mongoose.Schema.Types.ObjectId, ref: "Animal", required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: "Veterinarian" },
  vetName: { type: String, default: "Registered Vet" },
  rawText: { type: String, default: "" },
  symptoms: [{ type: String }],
  diagnosis: { type: String, required: true },
  prescription: [{ type: String }],
  dosageInstructions: { type: String, default: "" },
  sourceImage: { type: String, default: "" },
  isVerifiedByHuman: { type: Boolean, default: true },
  notes: { type: String, default: "" },
  visitDate: { type: Date, default: Date.now }
}, { timestamps: true });

CaseSheetSchema.index({ diagnosis: 1, visitDate: -1 });

module.exports = mongoose.model("CaseSheet", CaseSheetSchema);
