const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  phone: { type: String, trim: true, default: "" },
  role: {
    type: String,
    enum: ["farmer", "vet", "supplier", "manufacturer", "admin"],
    default: "farmer",
    required: true
  },
  languagePreference: {
    type: String,
    enum: ["en", "hi", "pa", "bn", "mr", "ta", "te"],
    default: "en"
  },
  isVerified: { type: Boolean, default: false },
  location: {
    address: { type: String, default: "" },
    district: { type: String, default: "" },
    state: { type: String, default: "" },
    pincode: { type: String, default: "" },
    lat: { type: Number, default: 28.6139 },
    lng: { type: Number, default: 77.2090 }
  },
  avatar: { type: String, default: "" }
}, { timestamps: true });

UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model("User", UserSchema);
