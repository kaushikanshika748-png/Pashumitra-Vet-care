const CaseSheet = require("../models/CaseSheet");
const DiseaseCase = require("../models/DiseaseCase");
const DemandRecord = require("../models/DemandRecord");
const Forecast = require("../models/Forecast");
const Animal = require("../models/Animal");
const Veterinarian = require("../models/Veterinarian");
const Supplier = require("../models/Supplier");
const Order = require("../models/Order");
const DiseaseAlert = require("../models/DiseaseAlert");

// Platform Stats
exports.getPlatformStats = async (req, res) => {
  try {
    const [animals, caseSheets, vets, suppliers, orders, alerts] = await Promise.all([
      Animal.countDocuments(),
      CaseSheet.countDocuments(),
      Veterinarian.countDocuments(),
      Supplier.countDocuments(),
      Order.countDocuments(),
      DiseaseAlert.countDocuments({ isActive: true })
    ]);

    res.json({
      success: true,
      stats: {
        animals,
        caseSheets,
        vets,
        suppliers,
        orders,
        alerts
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Pharma Market Intelligence
exports.getManufacturerIntelligence = async (req, res) => {
  try {
    // 1. Disease Trends
    const diseaseTrends = await CaseSheet.aggregate([
      { $match: { diagnosis: { $ne: null, $ne: "" } } },
      { $group: { _id: "$diagnosis", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]);

    // 2. Prescribed Medicines Demand
    const medicineDemand = await CaseSheet.aggregate([
      { $unwind: "$prescription" },
      { $group: { _id: "$prescription", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 }
    ]);

    // 3. Regional Demand by District
    const regionalDemand = await DiseaseCase.aggregate([
      { $group: { _id: "$district", totalCases: { $sum: "$caseCount" } } },
      { $sort: { totalCases: -1 } },
      { $limit: 6 }
    ]);

    // 4. Production Priority Recommendations
    const recommendations = [
      {
        priority: "High",
        target: "Amoxicillin & Meloxicam",
        reason: "Surge in Bovine Mastitis cases across Meerut & Muzaffarnagar districts.",
        recommendedAction: "Increase production batch size by 25% for Northern Distribution Centers."
      },
      {
        priority: "High",
        target: "Ivermectin 1% Injectable",
        reason: "Canine Mange and Parasitic infections spiking by 32% this month.",
        recommendedAction: "Ensure adequate buffer inventory in rural veterinary pharmacies."
      },
      {
        priority: "Medium",
        target: "Oxytetracycline LA",
        reason: "Monsoon Foot Rot in goats and cattle remains steady.",
        recommendedAction: "Maintain production equilibrium with standard quarterly targets."
      }
    ];

    res.json({
      success: true,
      diseaseTrends,
      medicineDemand,
      regionalDemand,
      recommendations
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// AI Demand Forecasting
exports.getDemandForecast = async (req, res) => {
  try {
    const forecasts = await Forecast.find().sort({ predictedDemand: -1 });

    res.json({
      success: true,
      count: forecasts.length,
      forecasts,
      note: "AI-assisted demand forecast based on multi-district disease incidence and veterinary prescription rates."
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
