const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Veterinarian = require("../models/Veterinarian");
const Supplier = require("../models/Supplier");
const Manufacturer = require("../models/Manufacturer");
const { logAudit } = require("../middleware/audit");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "change_this_secret_in_environment", {
    expiresIn: "30d"
  });
};

// Register
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, role, location, languagePreference } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, error: "Please provide name, email, and password" });
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ success: false, error: "User already exists with this email" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      phone: phone || "",
      role: role || "farmer",
      languagePreference: languagePreference || "en",
      location: location || {},
      isVerified: role === "farmer" // farmers auto-verified, vets/suppliers need verification
    });

    // Create companion role profile if applicable
    if (role === "vet") {
      await Veterinarian.create({
        user: user._id,
        name: user.name,
        phone: user.phone,
        specialization: req.body.specialization || "General Veterinary Medicine",
        qualification: req.body.qualification || "B.V.Sc & A.H",
        clinicName: req.body.clinicName || "Veterinary Clinic",
        location: user.location,
        availableSlots: ["09:30 AM", "11:00 AM", "02:30 PM", "04:30 PM"],
        isVerified: true
      });
    } else if (role === "supplier") {
      await Supplier.create({
        user: user._id,
        pharmacyName: req.body.pharmacyName || `${user.name} Medicals`,
        ownerName: user.name,
        phone: user.phone,
        location: user.location,
        homeDeliveryAvailable: true,
        isVerified: true
      });
    } else if (role === "manufacturer") {
      await Manufacturer.create({
        user: user._id,
        companyName: req.body.companyName || `${user.name} Pharmaceuticals`,
        regionsCovered: ["North Zone", "Central Zone"],
        productCategories: ["Antibiotics", "Vaccines", "Antiparasitic"]
      });
    }

    await logAudit("USER_REGISTER", req, user._id.toString(), { email: user.email, role: user.role });

    res.status(201).json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        languagePreference: user.languagePreference,
        isVerified: user.isVerified,
        location: user.location
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: "Please provide email and password" });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ success: false, error: "Invalid email or password" });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, error: "Invalid email or password" });
    }

    await logAudit("USER_LOGIN", req, user._id.toString(), { role: user.role });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        languagePreference: user.languagePreference,
        isVerified: user.isVerified,
        location: user.location
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Demo quick-login
exports.demoLogin = async (req, res) => {
  try {
    const { role } = req.body;
    const validRoles = ["farmer", "vet", "supplier", "manufacturer", "admin"];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ success: false, error: "Invalid role for demo login" });
    }

    const user = await User.findOne({ role });
    if (!user) {
      return res.status(404).json({ success: false, error: `No seeded demo account for role: ${role}. Run seed script.` });
    }

    await logAudit("DEMO_LOGIN", req, user._id.toString(), { role });

    res.json({
      success: true,
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        languagePreference: user.languagePreference,
        isVerified: user.isVerified,
        location: user.location
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Get current user profile
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-passwordHash");
    let companion = null;
    if (user.role === "vet") {
      companion = await Veterinarian.findOne({ user: user._id });
    } else if (user.role === "supplier") {
      companion = await Supplier.findOne({ user: user._id });
    } else if (user.role === "manufacturer") {
      companion = await Manufacturer.findOne({ user: user._id });
    }

    res.json({ success: true, user, companion });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update profile / language
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, languagePreference, location } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, error: "User not found" });

    if (name) user.name = name;
    if (phone) user.phone = phone;
    if (languagePreference) user.languagePreference = languagePreference;
    if (location) user.location = { ...user.location, ...location };

    await user.save();
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};
