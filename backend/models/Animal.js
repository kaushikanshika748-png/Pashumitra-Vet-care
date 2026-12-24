const mongoose = require("mongoose");

const AnimalSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  species: {
    type: String,
    required: true,
    enum: ["Cow", "Buffalo", "Goat", "Sheep", "Dog", "Cat", "Poultry", "Horse", "Pig", "Other"],
    default: "Cow"
  },
  breed: { type: String, trim: true, default: "Indigenous" },
  age: { type: Number, default: 2 },
  gender: { type: String, enum: ["Male", "Female", "Unknown"], default: "Female" },
  tagNumber: { type: String, trim: true, default: "" }, // Bharat Pashudhan / RFID / Tag
  photoUrl: { type: String, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  ownerName: { type: String, required: true, trim: true },
  ownerPhone: { type: String, trim: true, default: "" },
  location: {
    address: { type: String, default: "Rural Village" },
    district: { type: String, default: "Meerut" },
    state: { type: String, default: "Uttar Pradesh" },
    lat: { type: Number, default: 28.9845 },
    lng: { type: Number, default: 77.7064 }
  },
  healthSummary: { type: String, default: "Healthy and vaccinated." }
}, { timestamps: true });

AnimalSchema.index({ owner: 1, species: 1 });

module.exports = mongoose.model("Animal", AnimalSchema);
