const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  orderNumber: { type: String, default: () => "ORD-" + Date.now().toString().slice(-6) },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
  items: [{
    medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
    medicineName: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    subtotal: { type: Number, required: true }
  }],
  deliveryType: { type: String, enum: ["pickup", "home_delivery"], default: "home_delivery" },
  deliveryAddress: {
    address: { type: String, default: "" },
    village: { type: String, default: "" },
    district: { type: String, default: "Meerut" },
    state: { type: String, default: "Uttar Pradesh" },
    pincode: { type: String, default: "250001" },
    phone: { type: String, default: "" }
  },
  prescriptionRef: { type: mongoose.Schema.Types.ObjectId, ref: "Prescription" },
  itemsTotal: { type: Number, required: true },
  deliveryFee: { type: Number, default: 0 },
  totalAmount: { type: Number, required: true },
  paymentStatus: { type: String, enum: ["pending", "paid", "refunded"], default: "paid" },
  payment: { type: mongoose.Schema.Types.ObjectId, ref: "Payment" },
  orderStatus: {
    type: String,
    enum: ["placed", "accepted", "packed", "out_for_delivery", "delivered", "rejected"],
    default: "placed"
  },
  statusTimeline: [{
    status: { type: String },
    timestamp: { type: Date, default: Date.now },
    note: { type: String }
  }]
}, { timestamps: true });

module.exports = mongoose.model("Order", OrderSchema);
