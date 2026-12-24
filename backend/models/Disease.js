const mongoose = require("mongoose");

const DiseaseSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  localNames: {
    hi: { type: String, default: "" },
    pa: { type: String, default: "" }
  },
  scientificName: { type: String, default: "" },
  affectedSpecies: [{ type: String }],
  symptoms: [{ type: String }],
  severity: { type: String, enum: ["mild", "moderate", "severe", "critical"], default: "moderate" },
  standardTreatments: [{ type: String }],
  isNotifiable: { type: Boolean, default: false } // Government surveillance mandatory
}, { timestamps: true });

module.exports = mongoose.model("Disease", DiseaseSchema);
