const mongoose = require("mongoose");

const ConsultationSchema = new mongoose.Schema({
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
  vet: { type: mongoose.Schema.Types.ObjectId, ref: "Veterinarian", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  animal: { type: mongoose.Schema.Types.ObjectId, ref: "Animal", required: true },
  callRoomId: { type: String, default: () => "room-" + Math.random().toString(36).substring(2, 9) },
  status: { type: String, enum: ["scheduled", "active", "ended"], default: "scheduled" },
  chiefComplaints: { type: String, default: "" },
  clinicalObservations: { type: String, default: "" },
  notes: { type: String, default: "" },
  prescription: { type: mongoose.Schema.Types.ObjectId, ref: "Prescription" },
  startedAt: { type: Date },
  endedAt: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model("Consultation", ConsultationSchema);
