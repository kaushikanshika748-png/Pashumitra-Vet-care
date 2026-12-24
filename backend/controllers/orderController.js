const Order = require("../models/Order");
const Inventory = require("../models/Inventory");
const Delivery = require("../models/Delivery");
const Payment = require("../models/Payment");
const Notification = require("../models/Notification");
const DemandRecord = require("../models/DemandRecord");
const { logAudit } = require("../middleware/audit");

// Create Order (with stock deduction, delivery fee, payment record)
exports.createOrder = async (req, res) => {
  try {
    const {
      supplierId,
      items,
      deliveryType,
      deliveryAddress,
      prescriptionRef,
      paymentMethod
    } = req.body;

    if (!supplierId || !items || !items.length) {
      return res.status(400).json({ success: false, error: "Supplier and cart items are required" });
    }

    // Validate inventory availability & calculate totals
    let itemsTotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const inv = await Inventory.findOne({ supplier: supplierId, medicine: item.medicineId }).populate("medicine");
      if (!inv || inv.quantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: `Insufficient stock for ${inv ? inv.medicine.name : "requested medicine"}. Available: ${inv ? inv.quantity : 0}`
        });
      }

      const subtotal = inv.unitPrice * item.quantity;
      itemsTotal += subtotal;
      validatedItems.push({
        medicine: inv.medicine._id,
        medicineName: inv.medicine.name,
        quantity: item.quantity,
        unitPrice: inv.unitPrice,
        subtotal
      });
    }

    // Delivery fee
    const deliveryFee = deliveryType === "home_delivery" ? 40 : 0;
    const totalAmount = itemsTotal + deliveryFee;

    // Create Order
    const order = await Order.create({
      customer: req.user ? req.user._id : null,
      customerName: req.user ? req.user.name : (req.body.customerName || "Customer"),
      customerPhone: req.user ? req.user.phone : (req.body.customerPhone || "9876543210"),
      supplier: supplierId,
      items: validatedItems,
      deliveryType: deliveryType || "home_delivery",
      deliveryAddress: deliveryAddress || {},
      prescriptionRef: prescriptionRef || null,
      itemsTotal,
      deliveryFee,
      totalAmount,
      paymentStatus: "paid",
      orderStatus: "placed",
      statusTimeline: [
        { status: "placed", timestamp: new Date(), note: "Order placed and payment confirmed." }
      ]
    });

    // Create Payment record
    const payment = await Payment.create({
      user: req.user ? req.user._id : null,
      order: order._id,
      amount: totalAmount,
      currency: "INR",
      paymentMethod: paymentMethod || "demo_pay",
      status: "success",
      metadata: { orderNumber: order.orderNumber }
    });
    order.payment = payment._id;
    await order.save();

    // Deduct stock from Inventory in real time!
    for (const item of items) {
      await Inventory.findOneAndUpdate(
        { supplier: supplierId, medicine: item.medicineId },
        { $inc: { quantity: -item.quantity } }
      );

      // Log demand for Pharma Market Intelligence
      await DemandRecord.create({
        medicineName: item.medicineName || "Veterinary Medicine",
        unitsDemanded: item.quantity,
        unitsSupplied: item.quantity,
        period: new Date().toISOString().slice(0, 7)
      });
    }

    // Create Delivery tracking record
    if (deliveryType === "home_delivery") {
      await Delivery.create({
        order: order._id,
        supplier: supplierId,
        trackingStatus: "assigned",
        etaMinutes: 45
      });
    }

    // Notify Supplier & Customer
    if (req.user) {
      await Notification.create({
        recipient: req.user._id,
        title: "📦 Medicine Order Placed",
        message: `Order #${order.orderNumber} placed successfully. Amount: ₹${order.totalAmount}.`,
        type: "order",
        actionUrl: `/orders/${order._id}`
      });
    }

    await logAudit("CREATE_ORDER", req, order._id.toString(), {
      orderNumber: order.orderNumber,
      totalAmount
    });

    res.status(201).json({ success: true, order, payment });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get Orders (for Customer or Supplier)
exports.getOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.user) {
      if (req.user.role === "farmer") {
        filter.$or = [{ customer: req.user._id }, { customerPhone: req.user.phone }];
      } else if (req.user.role === "supplier") {
        const sup = await Supplier.findOne({ user: req.user._id });
        if (sup) filter.supplier = sup._id;
      }
    } else if (req.query.supplierId) {
      filter.supplier = req.query.supplierId;
    }

    const orders = await Order.find(filter)
      .populate("supplier")
      .populate("items.medicine")
      .populate("payment")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: orders.length, orders });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Order Status (placed -> accepted -> packed -> out_for_delivery -> delivered)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, error: "Order not found" });

    order.orderStatus = status;
    order.statusTimeline.push({
      status,
      timestamp: new Date(),
      note: note || `Order updated to ${status}`
    });

    await order.save();

    // Also update Delivery tracker if exists
    if (status === "out_for_delivery") {
      await Delivery.findOneAndUpdate({ order: order._id }, { trackingStatus: "in_transit" });
    } else if (status === "delivered") {
      await Delivery.findOneAndUpdate({ order: order._id }, { trackingStatus: "delivered" });
    }

    res.json({ success: true, order });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
  }
};

// Get Order By ID (Order Tracking)
exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("supplier")
      .populate("items.medicine")
      .populate("payment");

    if (!order) return res.status(404).json({ success: false, error: "Order not found" });

    const delivery = await Delivery.findOne({ order: order._id });

    res.json({ success: true, order, delivery });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
