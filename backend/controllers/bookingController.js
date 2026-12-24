const Booking = require("../models/Booking");
const Consultation = require("../models/Consultation");
const Payment = require("../models/Payment");
const Veterinarian = require("../models/Veterinarian");
const Animal = require("../models/Animal");
const Notification = require("../models/Notification");
const { logAudit } = require("../middleware/audit");

// Create Booking with double-booking check & demo payment
exports.createBooking = async (req, res) => {
  try {
    const { vetId, animalId, date, slot, reason, consultationType, paymentMethod } = req.body;

    if (!vetId || !animalId || !date || !slot) {
      return res.status(400).json({ success: false, error: "Please provide vet, animal, date, and slot" });
    }

    const vet = await Veterinarian.findById(vetId);
    if (!vet) return res.status(404).json({ success: false, error: "Veterinarian not found" });

    const animal = await Animal.findById(animalId);
    if (!animal) return res.status(404).json({ success: false, error: "Animal not found" });

    // Validate double booking
    const existing = await Booking.findOne({
      vet: vetId,
      date,
      slot,
      status: { $in: ["pending", "confirmed", "in_consultation"] }
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        error: `Slot '${slot}' on ${date} is already booked for Dr. ${vet.name}. Please choose another slot.`
      });
    }

    // Create Booking
    const booking = await Booking.create({
      vet: vetId,
      animal: animalId,
      owner: req.user ? req.user._id : null,
      ownerName: req.user ? req.user.name : (req.body.ownerName || "Pet Owner"),
      ownerPhone: req.user ? req.user.phone : (req.body.ownerPhone || "9876500000"),
      consultationType: consultationType || "online",
      date,
      slot,
      reason: reason || "General checkup",
      fee: vet.consultationFee || 150,
      status: "confirmed"
    });

    // Create Consultation Room record
    const consultation = await Consultation.create({
      booking: booking._id,
      vet: vet._id,
      owner: req.user ? req.user._id : null,
      animal: animal._id,
      status: "scheduled"
    });

    // Create Demo Payment record
    const payment = await Payment.create({
      user: req.user ? req.user._id : vet.user,
      booking: booking._id,
      amount: booking.fee,
      currency: "INR",
      paymentMethod: paymentMethod || "demo_pay",
      status: "success",
      metadata: { vetName: vet.name, consultationType: booking.consultationType }
    });

    booking.payment = payment._id;
    booking.consultation = consultation._id;
    await booking.save();

    // Notify User
    if (req.user) {
      await Notification.create({
        recipient: req.user._id,
        title: "Appointment Confirmed",
        message: `Your appointment with Dr. ${vet.name} for ${animal.name} on ${date} at ${slot} is confirmed.`,
        type: "booking",
        actionUrl: `/consultation/${consultation._id}`
      });
    }

    await logAudit("CREATE_BOOKING", req, booking._id.toString(), {
      vetId,
      animalId,
      date,
      slot
    });

    res.status(201).json({
      success: true,
      booking: await booking.populate(["vet", "animal", "payment", "consultation"])
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Bookings
exports.getMyBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.user) {
      if (req.user.role === "farmer") {
        filter.$or = [{ owner: req.user._id }, { ownerPhone: req.user.phone }];
      } else if (req.user.role === "vet") {
        const vet = await Veterinarian.findOne({ user: req.user._id });
        if (vet) filter.vet = vet._id;
      }
    } else if (req.query.ownerPhone) {
      filter.ownerPhone = req.query.ownerPhone;
    }

    const bookings = await Booking.find(filter)
      .populate("vet")
      .populate("animal")
      .populate("payment")
      .populate("consultation")
      .sort({ date: -1, slot: -1 });

    res.json({ success: true, count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Booking Status
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate(["vet", "animal"]);

    if (!booking) return res.status(404).json({ success: false, error: "Booking not found" });

    res.json({ success: true, booking });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
