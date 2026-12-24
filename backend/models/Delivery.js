const mongoose = require("mongoose");

const DeliverySchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
  deliveryPersonName: { type: String, default: "Pashu Mitra Express" },
  deliveryPersonPhone: { type: String, default: "9876543210" },
  trackingStatus: {
    type: String,
    enum: ["assigned", "picked_up", "in_transit", "delivered"],
    default: "assigned"
  },
  etaMinutes: { type: Number, default: 45 },
  currentCoords: {
    lat: { type: Number, default: 28.9845 },
    lng: { type: Number, default: 77.7064 }
  }
}, { timestamps: true });

module.exports = mongoose.model("Delivery", DeliverySchema);
