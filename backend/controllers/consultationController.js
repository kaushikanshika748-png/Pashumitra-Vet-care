const Consultation = require("../models/Consultation");
const Prescription = require("../models/Prescription");
const CaseSheet = require("../models/CaseSheet");
const Animal = require("../models/Animal");

// Get Consultation Room Info
exports.getConsultationById = async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate("vet")
      .populate("owner", "name phone email")
      .populate("animal")
      .populate("prescription")
      .populate("booking");

    if (!consultation) return res.status(404).json({ success: false, error: "Consultation not found" });

    // Also fetch animal previous history
    const previousCases = await CaseSheet.find({ animal: consultation.animal._id }).sort({ visitDate: -1 });

    res.json({
      success: true,
      consultation,
      previousCases
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Consultation (Notes, Observations, Status)
exports.updateConsultation = async (req, res) => {
  try {
    const { status, chiefComplaints, clinicalObservations, notes } = req.body;
    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) return res.status(404).json({ success: false, error: "Consultation not found" });

    if (status) consultation.status = status;
    if (chiefComplaints) consultation.chiefComplaints = chiefComplaints;
    if (clinicalObservations) consultation.clinicalObservations = clinicalObservations;
    if (notes) consultation.notes = notes;

    if (status === "active" && !consultation.startedAt) consultation.startedAt = new Date();
    if (status === "ended") consultation.endedAt = new Date();

    await consultation.save();
    res.json({ success: true, consultation });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// Create Prescription inside Consultation
exports.createConsultationPrescription = async (req, res) => {
  try {
    const { consultationId, medications, diagnosis, instructions } = req.body;
    const consultation = await Consultation.findById(consultationId).populate("animal");
    if (!consultation) return res.status(404).json({ success: false, error: "Consultation not found" });

    const prescription = await Prescription.create({
      animal: consultation.animal._id,
      vet: consultation.vet,
      owner: consultation.owner,
      medications: medications || []
    });

    // Also auto-generate CaseSheet record from this consultation
    const caseSheet = await CaseSheet.create({
      animal: consultation.animal._id,
      vet: consultation.vet,
      vetName: "Consulting Veterinarian",
      diagnosis: diagnosis || "Tele-Consultation Diagnosis",
      prescription: (medications || []).map(m => m.medicineName),
      dosageInstructions: instructions || "",
      notes: consultation.notes || "Tele-consultation session completed.",
      isVerifiedByHuman: true
    });

    prescription.caseSheet = caseSheet._id;
    await prescription.save();

    consultation.prescription = prescription._id;
    consultation.status = "ended";
    consultation.endedAt = new Date();
    await consultation.save();

    res.status(201).json({ success: true, prescription, caseSheet });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
