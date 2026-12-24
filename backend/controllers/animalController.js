const Animal = require("../models/Animal");
const CaseSheet = require("../models/CaseSheet");
const HealthRecord = require("../models/HealthRecord");
const Prescription = require("../models/Prescription");
const { logAudit } = require("../middleware/audit");

// Create Animal
exports.createAnimal = async (req, res) => {
  try {
    const { name, species, breed, age, gender, tagNumber, photoUrl, location, healthSummary } = req.body;
    const owner = req.user ? req.user._id : null;
    const ownerName = req.user ? req.user.name : (req.body.ownerName || "Farmer");
    const ownerPhone = req.user ? req.user.phone : (req.body.ownerPhone || "");

    const animal = await Animal.create({
      name,
      species,
      breed: breed || "Indigenous",
      age: Number(age) || 2,
      gender: gender || "Female",
      tagNumber: tagNumber || "",
      photoUrl: photoUrl || "",
      owner,
      ownerName,
      ownerPhone,
      location: location || (req.user ? req.user.location : {}),
      healthSummary: healthSummary || "Initial profile registered."
    });

    // Create initial health record entry
    await HealthRecord.create({
      animal: animal._id,
      type: "casesheet",
      title: "Registration & General Health Check",
      description: `Registered with Pashumitra. Baseline health profile established for ${animal.name} (${animal.species}).`,
      vetName: "Pashumitra Tele-Vet System"
    });

    await logAudit("CREATE_ANIMAL", req, animal._id.toString(), { name: animal.name, species: animal.species });

    res.status(201).json({ success: true, animal });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// Get My Animals
exports.getMyAnimals = async (req, res) => {
  try {
    const filter = {};
    if (req.user && req.user.role === "farmer") {
      filter.$or = [{ owner: req.user._id }, { ownerPhone: req.user.phone }];
    } else if (req.query.ownerPhone) {
      filter.ownerPhone = req.query.ownerPhone;
    }

    const animals = await Animal.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: animals.length, animals });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Animal Timeline & Details
exports.getAnimalById = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id).populate("owner", "name email phone");
    if (!animal) return res.status(404).json({ success: false, error: "Animal not found" });

    const caseSheets = await CaseSheet.find({ animal: animal._id }).sort({ visitDate: -1 });
    const healthRecords = await HealthRecord.find({ animal: animal._id }).sort({ date: -1 });
    const prescriptions = await Prescription.find({ animal: animal._id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      animal,
      timeline: {
        caseSheets,
        healthRecords,
        prescriptions
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Animal
exports.updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!animal) return res.status(404).json({ success: false, error: "Animal not found" });
    res.json({ success: true, animal });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
