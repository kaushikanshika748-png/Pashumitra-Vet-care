const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  vet: { type: mongoose.Schema.Types.ObjectId, ref: "Veterinarian", required: true },
  animal: { type: mongoose.Schema.Types.ObjectId, ref: "Animal", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  ownerName: { type: String, required: true },
  ownerPhone: { type: String, required: true },
  consultationType: { type: String, enum: ["online", "clinic", "home"], default: "online" },
  date: { type: String, required: true }, // Format: YYYY-MM-DD
  slot: { type: String, required: true }, // e.g. "10:00 AM"
  reason: { type: String, required: true },
  fee: { type: Number, default: 150 },
  status: {
    type: String,
    enum: ["pending", "confirmed", "in_consultation", "completed", "cancelled"],
    default: "confirmed"
  },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
  consultation: { type: mongoose.Schema.Types.ObjectId, ref: "Consultation" }
}, { timestamps: true });

BookingSchema.index({ vet: 1, date: 1, slot: 1 }, { unique: false });

module.exports = mongoose.model("Booking", BookingSchema);
