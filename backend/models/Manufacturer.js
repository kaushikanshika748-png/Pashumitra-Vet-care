const mongoose = require("mongoose");

const ManufacturerSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  companyName: { type: String, required: true },
  licenseNumber: { type: String, default: "MFG-VET-IND-1049" },
  regionsCovered: [{ type: String }],
  productCategories: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model("Manufacturer", ManufacturerSchema);
