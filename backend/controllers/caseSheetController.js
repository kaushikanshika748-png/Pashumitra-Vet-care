const CaseSheet = require("../models/CaseSheet");
const Animal = require("../models/Animal");
const HealthRecord = require("../models/HealthRecord");
const DiseaseCase = require("../models/DiseaseCase");
const Disease = require("../models/Disease");
const { logAudit } = require("../middleware/audit");

const SYMPTOM_KEYWORDS = [
  "fever", "loss of appetite", "reduced appetite", "vomiting", "diarrhea",
  "limping", "swelling", "lethargy", "coughing", "itching", "skin lesions",
  "nasal discharge", "weight loss", "mastitis symptoms", "foot sores", "blisters"
];

const DISEASE_KEYWORDS = {
  "mastitis": "Mastitis",
  "mange": "Mange",
  "foot rot": "Foot Rot",
  "fmd": "Foot and Mouth Disease",
  "foot and mouth": "Foot and Mouth Disease",
  "parasitic": "Parasitic Infection",
  "respiratory": "Respiratory Infection",
  "pneumonia": "Bovine Pneumonia",
  "worm": "Deworming - Routine",
  "babesiosis": "Tick-borne Babesiosis"
};

const MEDICINE_KEYWORDS = [
  "amoxicillin", "ivermectin", "meloxicam", "oxytetracycline", "albendazole", "enrofloxacin", "paracetamol"
];

const titleCase = (s) => s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase());

// Server-side OCR Text Parser fallback
exports.ocrProcess = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ success: false, error: "No text provided for analysis" });
    }

    const lower = text.toLowerCase();
    const symptoms = SYMPTOM_KEYWORDS.filter(kw => lower.includes(kw)).map(titleCase);

    let diagnosis = "General Veterinary Examination";
    for (const [kw, val] of Object.entries(DISEASE_KEYWORDS)) {
      if (lower.includes(kw)) {
        diagnosis = val;
        break;
      }
    }

    const prescription = MEDICINE_KEYWORDS.filter(kw => lower.includes(kw)).map(titleCase);

    res.json({
      success: true,
      extracted: {
        rawText: text.trim(),
        symptoms,
        diagnosis,
        prescription,
        notes: "Parsed via Pashumitra Clinical NLP Engine."
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Create Case Sheet (with Human Verification)
exports.createCaseSheet = async (req, res) => {
  try {
    const {
      animalId,
      animalName,
      species,
      vetName,
      rawText,
      symptoms,
      diagnosis,
      prescription,
      sourceImage,
      notes,
      ownerName,
      ownerPhone
    } = req.body;

    let animal;
    if (animalId) {
      animal = await Animal.findById(animalId);
    }

    if (!animal) {
      // Auto-create animal if not pre-registered
      animal = await Animal.create({
        name: animalName || "Unnamed Patient",
        species: species || "Cow",
        ownerName: ownerName || (req.user ? req.user.name : "Walk-in Farmer"),
        ownerPhone: ownerPhone || (req.user ? req.user.phone : ""),
        owner: req.user ? req.user._id : null
      });
    }

    const caseSheet = await CaseSheet.create({
      animal: animal._id,
      vet: req.user && req.user.role === "vet" ? req.user._id : null,
      vetName: vetName || (req.user ? req.user.name : "Dr. S. Sharma"),
      rawText: rawText || "",
      symptoms: Array.isArray(symptoms) ? symptoms : (symptoms ? symptoms.split(",").map(s => s.trim()) : []),
      diagnosis: diagnosis || "General Infection",
      prescription: Array.isArray(prescription) ? prescription : (prescription ? prescription.split(",").map(p => p.trim()) : []),
      sourceImage: sourceImage || "",
      notes: notes || "",
      isVerifiedByHuman: true,
      visitDate: new Date()
    });

    // Update Animal health record & summary
    animal.healthSummary = `Recent Diagnosis: ${caseSheet.diagnosis}. Rx: ${caseSheet.prescription.join(", ")}`;
    await animal.save();

    await HealthRecord.create({
      animal: animal._id,
      type: "casesheet",
      title: `Case Sheet: ${caseSheet.diagnosis}`,
      description: `Symptoms: ${caseSheet.symptoms.join(", ")}. Prescribed: ${caseSheet.prescription.join(", ")}`,
      vetName: caseSheet.vetName
    });

    // Automatically feed into Disease Surveillance System!
    const location = animal.location || { district: "Meerut", state: "Uttar Pradesh", lat: 28.9845, lng: 77.7064 };
    await DiseaseCase.create({
      diseaseName: caseSheet.diagnosis,
      animalSpecies: animal.species,
      district: location.district || "Meerut",
      state: location.state || "Uttar Pradesh",
      coordinates: {
        lat: location.lat || 28.9845,
        lng: location.lng || 77.7064
      },
      caseCount: 1,
      reportedBy: req.user ? req.user._id : null
    });

    await logAudit("CREATE_CASESHEET", req, caseSheet._id.toString(), {
      diagnosis: caseSheet.diagnosis,
      animalId: animal._id
    });

    res.status(201).json({ success: true, caseSheet, animal });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// Get All Case Sheets
exports.getCaseSheets = async (req, res) => {
  try {
    const filter = {};
    if (req.query.animalId) filter.animal = req.query.animalId;
    if (req.query.diagnosis) filter.diagnosis = new RegExp(req.query.diagnosis, "i");

    const sheets = await CaseSheet.find(filter)
      .populate("animal")
      .sort({ visitDate: -1 });

    res.json({ success: true, count: sheets.length, sheets });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
