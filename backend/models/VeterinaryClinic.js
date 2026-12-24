const mongoose = require("mongoose");

const VeterinaryClinicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: "Veterinarian" },
  address: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, required: true },
  phone: { type: String },
  facilities: [{ type: String }],
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  }
}, { timestamps: true });

module.exports = mongoose.model("VeterinaryClinic", VeterinaryClinicSchema);
