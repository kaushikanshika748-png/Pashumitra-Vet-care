const DiseaseCase = require("../models/DiseaseCase");
const DiseaseAlert = require("../models/DiseaseAlert");
const Disease = require("../models/Disease");
const CaseSheet = require("../models/CaseSheet");

// Get Aggregated Disease Surveillance
exports.getDiseaseSurveillance = async (req, res) => {
  try {
    // 1. By Diagnosis
    const diseaseBreakdown = await CaseSheet.aggregate([
      { $match: { diagnosis: { $ne: null, $ne: "" } } },
      { $group: { _id: "$diagnosis", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // 2. By Species
    const speciesBreakdown = await DiseaseCase.aggregate([
      { $group: { _id: "$animalSpecies", count: { $sum: "$caseCount" } } },
      { $sort: { count: -1 } }
    ]);

    // 3. By District / Region
    const districtBreakdown = await DiseaseCase.aggregate([
      { $group: { _id: "$district", count: { $sum: "$caseCount" } } },
      { $sort: { count: -1 } }
    ]);

    // 4. Hotspots (coordinates for map)
    const hotspots = await DiseaseCase.find().sort({ reportDate: -1 }).limit(50);

    res.json({
      success: true,
      diseaseBreakdown,
      speciesBreakdown,
      districtBreakdown,
      hotspots
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Outbreak Alerts
exports.getOutbreakAlerts = async (req, res) => {
  try {
    const alerts = await DiseaseAlert.find({ isActive: true }).sort({ generatedAt: -1 });
    res.json({ success: true, count: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Report Disease Case
exports.reportDiseaseCase = async (req, res) => {
  try {
    const diseaseCase = await DiseaseCase.create({
      ...req.body,
      reportedBy: req.user ? req.user._id : null
    });
    res.status(201).json({ success: true, diseaseCase });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
