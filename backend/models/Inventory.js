const mongoose = require("mongoose");

const InventorySchema = new mongoose.Schema({
  supplier: { type: mongoose.Schema.Types.ObjectId, ref: "Supplier", required: true },
  medicine: { type: mongoose.Schema.Types.ObjectId, ref: "Medicine", required: true },
  quantity: { type: Number, required: true, default: 0, min: 0 },
  batchNumber: { type: String, default: "BT-2026-X1" },
  expiryDate: { type: Date, default: () => new Date(Date.now() + 365 * 24 * 60 * 60 * 1000) },
  unitPrice: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
  lowStockAlertTriggered: { type: Boolean, default: false }
}, { timestamps: true });

InventorySchema.index({ supplier: 1, medicine: 1 }, { unique: true });

module.exports = mongoose.model("Inventory", InventorySchema);
