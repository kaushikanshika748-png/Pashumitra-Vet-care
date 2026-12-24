const mongoose = require("mongoose");

const PaymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" },
  order: { type: mongoose.Schema.Types.ObjectId, ref: "Order" },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  transactionId: { type: String, required: true, default: () => "TXN-" + Math.random().toString(36).substring(2, 10).toUpperCase() },
  paymentMethod: { type: String, enum: ["upi", "card", "netbanking", "demo_pay"], default: "demo_pay" },
  paymentGateway: { type: String, default: "Pashumitra Demo Gateway (Razorpay/UPI Mode)" },
  status: { type: String, enum: ["pending", "success", "failed"], default: "success" },
  metadata: { type: Object, default: {} }
}, { timestamps: true });

module.exports = mongoose.model("Payment", PaymentSchema);
