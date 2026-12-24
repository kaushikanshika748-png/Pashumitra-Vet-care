const Supplier = require("../models/Supplier");
const Inventory = require("../models/Inventory");
const Medicine = require("../models/Medicine");

// Get All Suppliers
exports.getSuppliers = async (req, res) => {
  try {
    const suppliers = await Supplier.find({ isVerified: true });
    res.json({ success: true, count: suppliers.length, suppliers });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Search Suppliers with Live Stock for a given medicine + calculate distance
exports.searchSuppliersForMedicine = async (req, res) => {
  try {
    const { medicineName, lat, lng } = req.query;
    if (!medicineName) {
      return res.status(400).json({ success: false, error: "Please provide a medicine name" });
    }

    const medicine = await Medicine.findOne({ name: new RegExp(medicineName, "i") });
    if (!medicine) {
      return res.json({ success: true, count: 0, medicine: null, suppliers: [] });
    }

    // Find inventory entries where quantity > 0
    const inventories = await Inventory.find({
      medicine: medicine._id,
      quantity: { $gt: 0 }
    }).populate("supplier");

    const userLat = lat ? parseFloat(lat) : 28.9845;
    const userLng = lng ? parseFloat(lng) : 77.7064;

    const results = inventories.map(inv => {
      const sup = inv.supplier;
      const dLat = (sup.location.lat - userLat) * 111;
      const dLng = (sup.location.lng - userLng) * 111 * Math.cos(userLat * Math.PI / 180);
      const distanceKm = Math.round(Math.sqrt(dLat * dLat + dLng * dLng) * 10) / 10;

      return {
        supplierId: sup._id,
        pharmacyName: sup.pharmacyName,
        ownerName: sup.ownerName,
        phone: sup.phone,
        location: sup.location,
        distanceKm,
        stockQuantity: inv.quantity,
        unitPrice: inv.unitPrice,
        batchNumber: inv.batchNumber,
        expiryDate: inv.expiryDate,
        homeDeliveryAvailable: sup.homeDeliveryAvailable,
        deliveryRadiusKm: sup.deliveryRadiusKm,
        deliveryFee: sup.deliveryFee,
        estimatedDeliveryHours: sup.estimatedDeliveryHours,
        canDeliver: distanceKm <= sup.deliveryRadiusKm
      };
    });

    results.sort((a, b) => a.distanceKm - b.distanceKm);

    res.json({
      success: true,
      count: results.length,
      medicine: {
        id: medicine._id,
        name: medicine.name,
        category: medicine.category,
        prescriptionRequired: medicine.prescriptionRequired,
        packSize: medicine.packSize
      },
      suppliers: results
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Supplier Profile
exports.updateSupplierProfile = async (req, res) => {
  try {
    const supplier = await Supplier.findOneAndUpdate(
      { user: req.user._id },
      req.body,
      { new: true }
    );
    if (!supplier) return res.status(404).json({ success: false, error: "Supplier profile not found" });
    res.json({ success: true, supplier });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
