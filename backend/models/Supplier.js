const mongoose = require("mongoose");

const SupplierSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  pharmacyName: { type: String, required: true },
  licenseNumber: { type: String, default: "DL-2026-VET-9021" },
  ownerName: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  location: {
    address: { type: String, required: true },
    district: { type: String, default: "Meerut" },
    state: { type: String, default: "Uttar Pradesh" },
    pincode: { type: String, default: "250001" },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true }
  },
  homeDeliveryAvailable: { type: Boolean, default: true },
  deliveryRadiusKm: { type: Number, default: 25 },
  deliveryFee: { type: Number, default: 40 },
  minOrderValue: { type: Number, default: 200 },
  estimatedDeliveryHours: { type: Number, default: 3 },
  isVerified: { type: Boolean, default: true },
  rating: { type: Number, default: 4.7 }
}, { timestamps: true });

module.exports = mongoose.model("Supplier", SupplierSchema);
