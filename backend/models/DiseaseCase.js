const mongoose = require("mongoose");

const DiseaseCaseSchema = new mongoose.Schema({
  disease: { type: mongoose.Schema.Types.ObjectId, ref: "Disease" },
  diseaseName: { type: String, required: true },
  animalSpecies: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  coordinates: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  caseCount: { type: Number, default: 1 },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  reportDate: { type: Date, default: Date.now }
}, { timestamps: true });

DiseaseCaseSchema.index({ diseaseName: 1, district: 1, reportDate: -1 });

module.exports = mongoose.model("DiseaseCase", DiseaseCaseSchema);
