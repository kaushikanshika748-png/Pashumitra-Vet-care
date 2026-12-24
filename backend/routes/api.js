const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");

const { protect, authorize, optionalAuth } = require("../middleware/auth");

// Controllers
const authCtrl = require("../controllers/authController");
const animalCtrl = require("../controllers/animalController");
const caseSheetCtrl = require("../controllers/caseSheetController");
const vetCtrl = require("../controllers/vetController");
const bookingCtrl = require("../controllers/bookingController");
const consultationCtrl = require("../controllers/consultationController");
const medicineCtrl = require("../controllers/medicineController");
const supplierCtrl = require("../controllers/supplierController");
const inventoryCtrl = require("../controllers/inventoryController");
const orderCtrl = require("../controllers/orderController");
const paymentCtrl = require("../controllers/paymentController");
const diseaseCtrl = require("../controllers/diseaseController");
const analyticsCtrl = require("../controllers/analyticsController");
const chatCtrl = require("../controllers/chatController");
const notificationCtrl = require("../controllers/notificationController");
const adminCtrl = require("../controllers/adminController");

// Multer Storage Configuration for Image Uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "../uploads")),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || ".jpg";
    cb(null, `casesheet-${Date.now()}-${Math.random().toString(36).substring(7)}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"), false);
    }
    cb(null, true);
  }
});

// 1. File Upload Route
router.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, error: "No image uploaded" });
  res.status(201).json({
    success: true,
    filename: req.file.filename,
    url: `/uploads/${req.file.filename}`
  });
});

// 2. Auth Routes
router.post("/auth/register", authCtrl.register);
router.post("/auth/login", authCtrl.login);
router.post("/auth/demo-login", authCtrl.demoLogin);
router.get("/auth/me", protect, authCtrl.getMe);
router.put("/auth/profile", protect, authCtrl.updateProfile);

// 3. Animal Routes
router.post("/animals", optionalAuth, animalCtrl.createAnimal);
router.get("/animals", optionalAuth, animalCtrl.getMyAnimals);
router.get("/animals/:id", animalCtrl.getAnimalById);
router.put("/animals/:id", optionalAuth, animalCtrl.updateAnimal);

// 4. Case Sheets & OCR
router.post("/cases", optionalAuth, caseSheetCtrl.createCaseSheet);
router.get("/cases", caseSheetCtrl.getCaseSheets);
router.post("/cases/ocr-process", caseSheetCtrl.ocrProcess);

// 5. Veterinarians
router.get("/vets", vetCtrl.getVets);
router.get("/vets/:id", vetCtrl.getVetById);

// 6. Bookings
router.post("/bookings", optionalAuth, bookingCtrl.createBooking);
router.get("/bookings", optionalAuth, bookingCtrl.getMyBookings);
router.patch("/bookings/:id", optionalAuth, bookingCtrl.updateBookingStatus);

// 7. Tele-Consultation
router.get("/consultations/:id", consultationCtrl.getConsultationById);
router.patch("/consultations/:id", optionalAuth, consultationCtrl.updateConsultation);
router.post("/consultations/prescription", optionalAuth, consultationCtrl.createConsultationPrescription);

// 8. Medicines
router.get("/medicines", medicineCtrl.getMedicines);
router.get("/medicines/:id", medicineCtrl.getMedicineById);
router.post("/medicines", protect, authorize("admin"), medicineCtrl.createMedicine);

// 9. Suppliers & Live Pharmacy Search
router.get("/suppliers", supplierCtrl.getSuppliers);
router.get("/suppliers/search", supplierCtrl.searchSuppliersForMedicine);
router.put("/suppliers/profile", protect, authorize("supplier"), supplierCtrl.updateSupplierProfile);

// 10. Inventory
router.get("/inventory", optionalAuth, inventoryCtrl.getMyInventory);
router.post("/inventory/update", optionalAuth, inventoryCtrl.updateStock);

// 11. Orders & Delivery Tracking
router.post("/orders", optionalAuth, orderCtrl.createOrder);
router.get("/orders", optionalAuth, orderCtrl.getOrders);
router.get("/orders/:id", orderCtrl.getOrderById);
router.patch("/orders/:id/status", optionalAuth, orderCtrl.updateOrderStatus);

// 12. Payment Demo
router.post("/payments/process", optionalAuth, paymentCtrl.processPayment);

// 13. Disease Surveillance & Outbreak Alerts
router.get("/diseases/surveillance", diseaseCtrl.getDiseaseSurveillance);
router.get("/diseases/alerts", diseaseCtrl.getOutbreakAlerts);
router.post("/diseases/report", optionalAuth, diseaseCtrl.reportDiseaseCase);

// 14. Analytics & Manufacturer Intelligence & Forecasting
router.get("/analytics/stats", analyticsCtrl.getPlatformStats);
router.get("/analytics/manufacturer", analyticsCtrl.getManufacturerIntelligence);
router.get("/analytics/forecast", analyticsCtrl.getDemandForecast);

// 15. AI Assistant "Chat with Me"
router.post("/chat", chatCtrl.sendMessage);

// 16. Notifications
router.get("/notifications", protect, notificationCtrl.getMyNotifications);
router.patch("/notifications/:id/read", protect, notificationCtrl.markAsRead);

// 17. Admin Management & Audit Logs
router.get("/admin/users", protect, authorize("admin"), adminCtrl.getUsers);
router.patch("/admin/users/:id/verify", protect, authorize("admin"), adminCtrl.verifyUser);
router.get("/admin/audit-logs", protect, authorize("admin"), adminCtrl.getAuditLogs);
router.patch("/admin/alerts/:id/toggle", protect, authorize("admin"), adminCtrl.toggleAlert);

module.exports = router;
