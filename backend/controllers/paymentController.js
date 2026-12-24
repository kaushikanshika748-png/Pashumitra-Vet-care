const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const Order = require("../models/Order");

// Process Payment (Demo Gateway / UPI / Razorpay test mode)
exports.processPayment = async (req, res) => {
  try {
    const { amount, bookingId, orderId, paymentMethod } = req.body;

    const payment = await Payment.create({
      user: req.user ? req.user._id : null,
      booking: bookingId || null,
      order: orderId || null,
      amount: Number(amount) || 100,
      currency: "INR",
      transactionId: "TXN-" + Math.random().toString(36).substring(2, 10).toUpperCase(),
      paymentMethod: paymentMethod || "upi",
      status: "success",
      metadata: {
        timestamp: new Date().toISOString(),
        gateway: "Pashumitra Real Demo Engine"
      }
    });

    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, { payment: payment._id, status: "confirmed" });
    }
    if (orderId) {
      await Order.findByIdAndUpdate(orderId, { payment: payment._id, paymentStatus: "paid" });
    }

    res.status(201).json({
      success: true,
      message: "Payment processed successfully in test/demo mode",
      payment
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
