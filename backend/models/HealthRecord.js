const mongoose = require("mongoose");

const HealthRecordSchema = new mongoose.Schema({
  animal: { type: mongoose.Schema.Types.ObjectId, ref: "Animal", required: true },
  type: {
    type: String,
    enum: ["casesheet", "vaccination", "lab_report", "prescription", "vet_note"],
    default: "casesheet"
  },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  date: { type: Date, default: Date.now },
  vetName: { type: String, default: "" },
  attachments: [{ type: String }],
  status: { type: String, default: "Active" }
}, { timestamps: true });

module.exports = mongoose.model("HealthRecord", HealthRecordSchema);
