const mongoose = require("mongoose");

const VeterinarianSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true },
  qualification: { type: String, default: "B.V.Sc & A.H, M.V.Sc" },
  specialization: {
    type: String,
    default: "General Veterinary Medicine",
    enum: [
      "Large Animals (Cattle, Buffalo)",
      "Small Pets (Dogs, Cats)",
      "Poultry & Avian",
      "Equine & Large Mammals",
      "Surgery & Diagnostics",
      "General Veterinary Medicine"
    ]
  },
  registrationNumber: { type: String, default: "VCI-UP-4821" },
  clinicName: { type: String, default: "Pashu Seva Kendra" },
  consultationFee: { type: Number, default: 150 }, // in INR
  experienceYears: { type: Number, default: 8 },
  languagesSpoken: [{ type: String, default: ["English", "Hindi"] }],
  isVerified: { type: Boolean, default: true },
  rating: { type: Number, default: 4.8 },
  availableSlots: [{ type: String }],
  consultationTypes: [{
    type: String,
    enum: ["online", "clinic", "home"],
    default: ["online", "clinic"]
  }],
  location: {
    address: { type: String, default: "" },
    district: { type: String, default: "Meerut" },
    state: { type: String, default: "Uttar Pradesh" },
    lat: { type: Number, default: 28.9845 },
    lng: { type: Number, default: 77.7064 }
  },
  phone: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Veterinarian", VeterinarianSchema);
