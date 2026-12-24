const mongoose = require("mongoose");

const ForecastSchema = new mongoose.Schema({
  medicineName: { type: String, required: true },
  category: { type: String, default: "Antibiotic" },
  region: {
    state: { type: String, default: "Uttar Pradesh" },
    district: { type: String, default: "Meerut" }
  },
  historicalDemand: [{ type: Number }],
  predictedDemand: { type: Number, required: true },
  trendDirection: { type: String, enum: ["increasing", "stable", "decreasing"], default: "increasing" },
  confidenceScore: { type: Number, default: 89 }, // percentage
  recommendations: { type: String, default: "" },
  generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model("Forecast", ForecastSchema);
