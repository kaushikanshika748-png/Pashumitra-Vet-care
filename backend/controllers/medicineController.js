const Medicine = require("../models/Medicine");

// Get All Medicines (with search, category, disease filter)
exports.getMedicines = async (req, res) => {
  try {
    const { search, category, disease } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (disease) filter.usedFor = new RegExp(disease, "i");
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { brandName: new RegExp(search, "i") },
        { usedFor: new RegExp(search, "i") },
        { targetSpecies: new RegExp(search, "i") }
      ];
    }

    const medicines = await Medicine.find(filter).sort({ name: 1 });
    res.json({ success: true, count: medicines.length, medicines });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Medicine by ID
exports.getMedicineById = async (req, res) => {
  try {
    const medicine = await Medicine.findById(req.params.id);
    if (!medicine) return res.status(404).json({ success: false, error: "Medicine not found" });
    res.json({ success: true, medicine });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Create Medicine (Admin)
exports.createMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.create(req.body);
    res.status(201).json({ success: true, medicine });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
