const Inventory = require("../models/Inventory");
const Supplier = require("../models/Supplier");
const Medicine = require("../models/Medicine");
const Notification = require("../models/Notification");

// Get Supplier Inventory
exports.getMyInventory = async (req, res) => {
  try {
    let supplierId = req.query.supplierId;
    if (!supplierId && req.user && req.user.role === "supplier") {
      const supplier = await Supplier.findOne({ user: req.user._id });
      if (supplier) supplierId = supplier._id;
    }

    if (!supplierId) {
      // Return first supplier for demo fallback
      const sup = await Supplier.findOne();
      if (sup) supplierId = sup._id;
    }

    const inventory = await Inventory.find({ supplier: supplierId })
      .populate("medicine")
      .sort({ quantity: 1 });

    res.json({ success: true, count: inventory.length, inventory });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update/Add Stock
exports.updateStock = async (req, res) => {
  try {
    const { supplierId, medicineId, quantity, unitPrice, batchNumber, expiryDate } = req.body;

    let inventoryItem = await Inventory.findOne({ supplier: supplierId, medicine: medicineId });

    if (inventoryItem) {
      if (quantity !== undefined) inventoryItem.quantity = Number(quantity);
      if (unitPrice !== undefined) inventoryItem.unitPrice = Number(unitPrice);
      if (batchNumber) inventoryItem.batchNumber = batchNumber;
      if (expiryDate) inventoryItem.expiryDate = expiryDate;
      inventoryItem.isAvailable = inventoryItem.quantity > 0;
      await inventoryItem.save();
    } else {
      inventoryItem = await Inventory.create({
        supplier: supplierId,
        medicine: medicineId,
        quantity: Number(quantity) || 0,
        unitPrice: Number(unitPrice) || 100,
        batchNumber: batchNumber || "BT-2026-N1",
        expiryDate: expiryDate || new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
        isAvailable: Number(quantity) > 0
      });
    }

    // Check low stock
    const medicine = await Medicine.findById(medicineId);
    if (medicine && inventoryItem.quantity <= medicine.minStockThreshold) {
      inventoryItem.lowStockAlertTriggered = true;
      await inventoryItem.save();

      const supplier = await Supplier.findById(supplierId);
      if (supplier && supplier.user) {
        await Notification.create({
          recipient: supplier.user,
          title: "⚠️ Low Stock Alert",
          message: `${medicine.name} is running low! Current stock: ${inventoryItem.quantity} units (Threshold: ${medicine.minStockThreshold}).`,
          type: "inventory",
          actionUrl: "/supplier/inventory"
        });
      }
    }

    res.json({ success: true, inventoryItem });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};
