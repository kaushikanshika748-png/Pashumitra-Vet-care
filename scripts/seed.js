require("dotenv").config({ path: require("path").join(__dirname, "../backend/.env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

// Models
const User = require("../backend/models/User");
const Animal = require("../backend/models/Animal");
const Veterinarian = require("../backend/models/Veterinarian");
const VeterinaryClinic = require("../backend/models/VeterinaryClinic");
const CaseSheet = require("../backend/models/CaseSheet");
const HealthRecord = require("../backend/models/HealthRecord");
const Prescription = require("../backend/models/Prescription");
const Medicine = require("../backend/models/Medicine");
const Supplier = require("../backend/models/Supplier");
const Inventory = require("../backend/models/Inventory");
const Booking = require("../backend/models/Booking");
const Consultation = require("../backend/models/Consultation");
const Order = require("../backend/models/Order");
const Payment = require("../backend/models/Payment");
const Delivery = require("../backend/models/Delivery");
const Notification = require("../backend/models/Notification");
const Disease = require("../backend/models/Disease");
const DiseaseCase = require("../backend/models/DiseaseCase");
const DiseaseAlert = require("../backend/models/DiseaseAlert");
const Manufacturer = require("../backend/models/Manufacturer");
const DemandRecord = require("../backend/models/DemandRecord");
const Forecast = require("../backend/models/Forecast");
const AuditLog = require("../backend/models/AuditLog");

async function runSeed() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pashumitra";
  console.log(`Connecting to MongoDB: ${uri}`);
  await mongoose.connect(uri);

  console.log("Clearing existing collections...");
  await Promise.all([
    User.deleteMany({}),
    Animal.deleteMany({}),
    Veterinarian.deleteMany({}),
    VeterinaryClinic.deleteMany({}),
    CaseSheet.deleteMany({}),
    HealthRecord.deleteMany({}),
    Prescription.deleteMany({}),
    Medicine.deleteMany({}),
    Supplier.deleteMany({}),
    Inventory.deleteMany({}),
    Booking.deleteMany({}),
    Consultation.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    Delivery.deleteMany({}),
    Notification.deleteMany({}),
    Disease.deleteMany({}),
    DiseaseCase.deleteMany({}),
    DiseaseAlert.deleteMany({}),
    Manufacturer.deleteMany({}),
    DemandRecord.deleteMany({}),
    Forecast.deleteMany({}),
    AuditLog.deleteMany({})
  ]);

  console.log("Seeding Demo Users...");
  const salt = await bcrypt.genSalt(10);
  const defaultPassword = await bcrypt.hash("demo123", salt);

  const [userFarmer, userVet, userSupplier, userMfg, userAdmin] = await User.insertMany([
    {
      name: "Ramesh Kumar",
      email: "farmer@pashumitra.in",
      passwordHash: defaultPassword,
      phone: "9876500001",
      role: "farmer",
      languagePreference: "hi",
      isVerified: true,
      location: {
        address: "Village Daurala, Mawana Road",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250221",
        lat: 29.1172,
        lng: 77.7082
      }
    },
    {
      name: "Dr. Anjali Singh",
      email: "vet@pashumitra.in",
      passwordHash: defaultPassword,
      phone: "9876511111",
      role: "vet",
      languagePreference: "en",
      isVerified: true,
      location: {
        address: "Green Cross Veterinary Clinic, Subhash Nagar",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250001",
        lat: 28.9845,
        lng: 77.7064
      }
    },
    {
      name: "Suresh Gupta",
      email: "supplier@pashumitra.in",
      passwordHash: defaultPassword,
      phone: "9876522222",
      role: "supplier",
      languagePreference: "hi",
      isVerified: true,
      location: {
        address: "Kisan AgroVet Medical Store, Delhi Road",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250002",
        lat: 28.9680,
        lng: 77.6920
      }
    },
    {
      name: "Bharat AgroPharma Ltd",
      email: "manufacturer@pashumitra.in",
      passwordHash: defaultPassword,
      phone: "9876533333",
      role: "manufacturer",
      languagePreference: "en",
      isVerified: true,
      location: {
        address: "Industrial Area Phase 2",
        district: "Ghaziabad",
        state: "Uttar Pradesh",
        pincode: "201001",
        lat: 28.6692,
        lng: 77.4538
      }
    },
    {
      name: "Administrator",
      email: "admin@pashumitra.in",
      passwordHash: defaultPassword,
      phone: "9876599999",
      role: "admin",
      languagePreference: "en",
      isVerified: true,
      location: {
        address: "State Veterinary Directorate, Lucknow",
        district: "Lucknow",
        state: "Uttar Pradesh",
        pincode: "226001",
        lat: 26.8467,
        lng: 80.9462
      }
    }
  ]);

  console.log("Seeding Veterinarians & Clinics...");
  const vets = await Veterinarian.insertMany([
    {
      user: userVet._id,
      name: "Dr. Anjali Singh",
      qualification: "B.V.Sc & A.H, M.V.Sc (Medicine)",
      specialization: "Large Animals (Cattle, Buffalo)",
      registrationNumber: "VCI-UP-4821",
      clinicName: "Green Cross Veterinary Care",
      consultationFee: 150,
      experienceYears: 9,
      languagesSpoken: ["Hindi", "English"],
      isVerified: true,
      rating: 4.9,
      availableSlots: ["09:00 AM", "11:00 AM", "03:00 PM", "05:30 PM"],
      consultationTypes: ["online", "clinic", "home"],
      location: {
        address: "Civil Lines, Near University Road",
        district: "Meerut",
        state: "Uttar Pradesh",
        lat: 28.9845,
        lng: 77.7064
      },
      phone: "9876511111"
    },
    {
      user: userVet._id,
      name: "Dr. Rohit Mehta",
      qualification: "B.V.Sc, M.V.Sc (Surgery)",
      specialization: "Small Pets (Dogs, Cats)",
      registrationNumber: "VCI-DEL-1980",
      clinicName: "PetCare Specialty Hospital",
      consultationFee: 200,
      experienceYears: 12,
      languagesSpoken: ["Hindi", "English", "Punjabi"],
      isVerified: true,
      rating: 4.8,
      availableSlots: ["10:30 AM", "01:00 PM", "04:00 PM"],
      consultationTypes: ["online", "clinic"],
      location: {
        address: "Sector 14, Raj Nagar",
        district: "Ghaziabad",
        state: "Uttar Pradesh",
        lat: 28.6850,
        lng: 77.4380
      },
      phone: "9876544444"
    },
    {
      user: userVet._id,
      name: "Dr. Kavita Rao",
      qualification: "B.V.Sc & A.H",
      specialization: "Poultry & Avian",
      registrationNumber: "VCI-HR-3142",
      clinicName: "District Animal Health Center",
      consultationFee: 120,
      experienceYears: 6,
      languagesSpoken: ["Hindi", "English"],
      isVerified: true,
      rating: 4.7,
      availableSlots: ["10:00 AM", "02:00 PM", "04:30 PM"],
      consultationTypes: ["online", "clinic"],
      location: {
        address: "Rohtak Road, Bahadurgarh",
        district: "Jhajjar",
        state: "Haryana",
        lat: 28.6924,
        lng: 76.9240
      },
      phone: "9876555555"
    }
  ]);

  console.log("Seeding Medicines...");
  const medicines = await Medicine.insertMany([
    {
      name: "Amoxicillin Bolus 1500mg",
      brandName: "MoxiVet-1500",
      category: "Antibiotic",
      manufacturer: "Bharat AgroPharma Ltd",
      composition: "Amoxicillin Trihydrate IP 1500mg, Sulbactam 375mg",
      dosageForm: "Bolus",
      packSize: "Strip of 4 Bolus",
      price: 180,
      prescriptionRequired: true,
      usedFor: ["Mastitis", "Bacterial Infection", "Metritis", "Respiratory Infection"],
      targetSpecies: ["Cow", "Buffalo", "Goat", "Sheep"],
      minStockThreshold: 20
    },
    {
      name: "Ivermectin Injection 1%",
      brandName: "Neomec-10ml",
      category: "Antiparasitic",
      manufacturer: "AgroVet Labs",
      composition: "Ivermectin IP 1% w/v",
      dosageForm: "Injection",
      packSize: "10 ml Vial",
      price: 120,
      prescriptionRequired: true,
      usedFor: ["Mange", "Parasitic Infection", "Ticks & Lice", "Gastrointestinal Nematodes"],
      targetSpecies: ["Cow", "Buffalo", "Dog", "Sheep", "Goat"],
      minStockThreshold: 15
    },
    {
      name: "Meloxicam Injection 5mg/ml",
      brandName: "Melonex-30ml",
      category: "Anti-inflammatory",
      manufacturer: "Intas Vet Care",
      composition: "Meloxicam BP 5mg/ml",
      dosageForm: "Injection",
      packSize: "30 ml Vial",
      price: 110,
      prescriptionRequired: true,
      usedFor: ["Fever", "Inflammation", "Mastitis Swelling", "Musculoskeletal Pain"],
      targetSpecies: ["Cow", "Buffalo", "Dog", "Goat", "Horse"],
      minStockThreshold: 25
    },
    {
      name: "Oxytetracycline LA 200mg/ml",
      brandName: "Terramycin-LA 30ml",
      category: "Antibiotic",
      manufacturer: "Pfizer Animal Health",
      composition: "Oxytetracycline Dihydrate 200mg/ml Long Acting",
      dosageForm: "Injection",
      packSize: "30 ml Vial",
      price: 195,
      prescriptionRequired: true,
      usedFor: ["Foot Rot", "Respiratory Infection", "Pneumonia", "Anaplasmosis"],
      targetSpecies: ["Cow", "Buffalo", "Goat", "Sheep", "Pig"],
      minStockThreshold: 20
    },
    {
      name: "Albendazole Oral Suspension 2.5%",
      brandName: "Albomar-100ml",
      category: "Antiparasitic",
      manufacturer: "Virbac Animal Health",
      composition: "Albendazole Micronized 2.5% w/v",
      dosageForm: "Liquid",
      packSize: "100 ml Bottle",
      price: 85,
      prescriptionRequired: false,
      usedFor: ["Deworming", "Roundworms", "Tapeworms", "Flukes"],
      targetSpecies: ["Cow", "Buffalo", "Goat", "Sheep", "Dog"],
      minStockThreshold: 30
    },
    {
      name: "Enrofloxacin 10% Oral Solution",
      brandName: "Enrocin-100ml",
      category: "Antibiotic",
      manufacturer: "Cadila Animal Health",
      composition: "Enrofloxacin 100mg/ml",
      dosageForm: "Liquid",
      packSize: "100 ml Bottle",
      price: 160,
      prescriptionRequired: true,
      usedFor: ["Colibacillosis", "CRD in Poultry", "Enteritis"],
      targetSpecies: ["Poultry", "Goat", "Calf"],
      minStockThreshold: 10
    },
    {
      name: "Calcium Gel with Phosphorus & Vit D3",
      brandName: "Cal-Up Gel 300g",
      category: "Nutritional / Supplement",
      manufacturer: "Bharat AgroPharma Ltd",
      composition: "Ionic Calcium 43.5g, Phosphorus 21.75g, Vit D3 8000 IU",
      dosageForm: "Ointment",
      packSize: "300g Tube",
      price: 240,
      prescriptionRequired: false,
      usedFor: ["Milk Fever", "Hypocalcemia", "Post-calving weakness"],
      targetSpecies: ["Cow", "Buffalo"],
      minStockThreshold: 15
    }
  ]);

  console.log("Seeding Suppliers / Pharmacies...");
  const suppliers = await Supplier.insertMany([
    {
      user: userSupplier._id,
      pharmacyName: "Kisan AgroVet Medical Store",
      licenseNumber: "DL-2026-UP-8921",
      ownerName: "Suresh Gupta",
      phone: "9876522222",
      email: "supplier@pashumitra.in",
      location: {
        address: "Shop 14, Kisan Mandi, Delhi Road",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250002",
        lat: 28.9680,
        lng: 77.6920
      },
      homeDeliveryAvailable: true,
      deliveryRadiusKm: 30,
      deliveryFee: 40,
      minOrderValue: 150,
      estimatedDeliveryHours: 2,
      isVerified: true,
      rating: 4.8
    },
    {
      user: userSupplier._id,
      pharmacyName: "Green Cross Veterinary Pharmacy",
      licenseNumber: "DL-2026-UP-7104",
      ownerName: "Harish Verma",
      phone: "9876566666",
      email: "greencross@pashumitra.in",
      location: {
        address: "Opposite District Vet Hospital, Civil Lines",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250001",
        lat: 28.9890,
        lng: 77.7120
      },
      homeDeliveryAvailable: true,
      deliveryRadiusKm: 25,
      deliveryFee: 30,
      minOrderValue: 200,
      estimatedDeliveryHours: 3,
      isVerified: true,
      rating: 4.9
    },
    {
      user: userSupplier._id,
      pharmacyName: "Dehat Pashu Aushadhalaya",
      licenseNumber: "DL-2026-UP-3312",
      ownerName: "Manoj Chaudhary",
      phone: "9876577777",
      email: "dehat@pashumitra.in",
      location: {
        address: "Near Sugar Mill, Daurala",
        district: "Meerut",
        state: "Uttar Pradesh",
        pincode: "250221",
        lat: 29.1150,
        lng: 77.7050
      },
      homeDeliveryAvailable: true,
      deliveryRadiusKm: 20,
      deliveryFee: 50,
      minOrderValue: 100,
      estimatedDeliveryHours: 4,
      isVerified: true,
      rating: 4.6
    }
  ]);

  console.log("Seeding Inventory for Suppliers...");
  const medByName = (n) => medicines.find(m => m.name.toLowerCase().includes(n.toLowerCase()));

  await Inventory.insertMany([
    // Supplier 1
    { supplier: suppliers[0]._id, medicine: medByName("Amoxicillin")._id, quantity: 45, unitPrice: 175, batchNumber: "AMX-2026-01", isAvailable: true },
    { supplier: suppliers[0]._id, medicine: medByName("Meloxicam")._id, quantity: 38, unitPrice: 105, batchNumber: "MLX-2026-04", isAvailable: true },
    { supplier: suppliers[0]._id, medicine: medByName("Ivermectin")._id, quantity: 28, unitPrice: 115, batchNumber: "IVM-2026-09", isAvailable: true },
    { supplier: suppliers[0]._id, medicine: medByName("Albendazole")._id, quantity: 80, unitPrice: 80, batchNumber: "ALB-2026-03", isAvailable: true },
    { supplier: suppliers[0]._id, medicine: medByName("Calcium")._id, quantity: 20, unitPrice: 235, batchNumber: "CAL-2026-11", isAvailable: true },

    // Supplier 2
    { supplier: suppliers[1]._id, medicine: medByName("Amoxicillin")._id, quantity: 60, unitPrice: 180, batchNumber: "AMX-2026-02", isAvailable: true },
    { supplier: suppliers[1]._id, medicine: medByName("Oxytetracycline")._id, quantity: 22, unitPrice: 190, batchNumber: "OXY-2026-01", isAvailable: true },
    { supplier: suppliers[1]._id, medicine: medByName("Ivermectin")._id, quantity: 18, unitPrice: 120, batchNumber: "IVM-2026-10", isAvailable: true },
    { supplier: suppliers[1]._id, medicine: medByName("Meloxicam")._id, quantity: 4, unitPrice: 110, batchNumber: "MLX-2026-05", isAvailable: true, lowStockAlertTriggered: true },

    // Supplier 3 (Rural)
    { supplier: suppliers[2]._id, medicine: medByName("Oxytetracycline")._id, quantity: 15, unitPrice: 195, batchNumber: "OXY-2026-03", isAvailable: true },
    { supplier: suppliers[2]._id, medicine: medByName("Albendazole")._id, quantity: 95, unitPrice: 82, batchNumber: "ALB-2026-08", isAvailable: true },
    { supplier: suppliers[2]._id, medicine: medByName("Amoxicillin")._id, quantity: 0, unitPrice: 175, batchNumber: "AMX-2026-00", isAvailable: false }
  ]);

  console.log("Seeding Animals for Animal Owner...");
  const animals = await Animal.insertMany([
    {
      name: "Ganga (गौमाता)",
      species: "Cow",
      breed: "Sahiwal Indigenous",
      age: 4,
      gender: "Female",
      tagNumber: "BP-UP-2026-09148",
      owner: userFarmer._id,
      ownerName: userFarmer.name,
      ownerPhone: userFarmer.phone,
      location: userFarmer.location,
      healthSummary: "Recent treatment for Mild Mastitis. Recovered well after Amoxicillin & Meloxicam course."
    },
    {
      name: "Bheema (भैंस)",
      species: "Buffalo",
      breed: "Murrah High-Yielder",
      age: 5,
      gender: "Female",
      tagNumber: "BP-UP-2026-09149",
      owner: userFarmer._id,
      ownerName: userFarmer.name,
      ownerPhone: userFarmer.phone,
      location: userFarmer.location,
      healthSummary: "Routine milk production checkup. Supplemental Calcium Gel prescribed."
    },
    {
      name: "Sheru (शेरू)",
      species: "Dog",
      breed: "Indie Guard",
      age: 3,
      gender: "Male",
      tagNumber: "PET-UP-8812",
      owner: userFarmer._id,
      ownerName: userFarmer.name,
      ownerPhone: userFarmer.phone,
      location: userFarmer.location,
      healthSummary: "Treated for Sarcoptic Mange with Ivermectin. Skin healing smoothly."
    },
    {
      name: "Champa (बकरी)",
      species: "Goat",
      breed: "Jamunapari",
      age: 2,
      gender: "Female",
      tagNumber: "BP-UP-2026-09150",
      owner: userFarmer._id,
      ownerName: userFarmer.name,
      ownerPhone: userFarmer.phone,
      location: userFarmer.location,
      healthSummary: "Dewormed with Albendazole. Vaccinated against PPR."
    }
  ]);

  console.log("Seeding Case Sheets & Health Records...");
  const caseSheets = await CaseSheet.insertMany([
    {
      animal: animals[0]._id,
      vet: vets[0]._id,
      vetName: vets[0].name,
      rawText: "PATIENT: Ganga (Cow, Sahiwal, 4Y). OWNER: Ramesh Kumar. SYMPTOMS: High fever 103.5 F, reduced appetite, udder swelling in right rear quarter. DIAGNOSIS: Acute Bovine Mastitis. PRESCRIPTION: Amoxicillin Bolus 1500mg BD x 5 days, Meloxicam 30ml injection stat.",
      symptoms: ["Fever", "Reduced appetite", "Swelling", "Mastitis symptoms"],
      diagnosis: "Mastitis",
      prescription: ["Amoxicillin Bolus 1500mg", "Meloxicam Injection 5mg/ml"],
      dosageInstructions: "Amoxicillin: 1 bolus twice daily post-milking. Meloxicam: 15ml IM OD x 3 days.",
      sourceImage: "sample_case_mastitis.jpg",
      isVerifiedByHuman: true,
      notes: "Owner advised to ensure post-milking teat dip with 0.5% povidone iodine.",
      visitDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
    },
    {
      animal: animals[2]._id,
      vet: vets[1]._id,
      vetName: vets[1].name,
      rawText: "PATIENT: Sheru (Dog, 3Y). OWNER: Ramesh Kumar. SYMPTOMS: Severe itching, hair loss, skin lesions over muzzle and paws. DIAGNOSIS: Sarcoptic Mange. PRESCRIPTION: Ivermectin Injection 1%.",
      symptoms: ["Itching", "Skin lesions", "Lethargy"],
      diagnosis: "Mange",
      prescription: ["Ivermectin Injection 1%"],
      dosageInstructions: "0.6ml Sub-Cutaneous injection repeat after 14 days.",
      sourceImage: "sample_case_mange.jpg",
      isVerifiedByHuman: true,
      notes: "Avoid contact with other herd animals until lesions scab over.",
      visitDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    },
    {
      animal: animals[3]._id,
      vet: vets[0]._id,
      vetName: vets[0].name,
      rawText: "PATIENT: Champa (Goat, 2Y). OWNER: Ramesh Kumar. SYMPTOMS: Interdigital foul-smelling lesions, severe limping. DIAGNOSIS: Contagious Foot Rot. PRESCRIPTION: Oxytetracycline LA 200mg/ml.",
      symptoms: ["Limping", "Swelling", "Foot sores"],
      diagnosis: "Foot Rot",
      prescription: ["Oxytetracycline LA 200mg/ml"],
      dosageInstructions: "4ml deep IM single dose. Hoof trimming and copper sulfate foot bath.",
      sourceImage: "sample_case_footrot.jpg",
      isVerifiedByHuman: true,
      notes: "Keep flock on dry elevated slatted floor.",
      visitDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000)
    }
  ]);

  // Prescriptions linked to case sheets
  await Prescription.create({
    caseSheet: caseSheets[0]._id,
    animal: animals[0]._id,
    vet: vets[0]._id,
    owner: userFarmer._id,
    medications: [
      { medicineName: "Amoxicillin Bolus 1500mg", dosage: "1 Bolus", frequency: "Twice daily", durationDays: 5, instructions: "After morning and evening milking" },
      { medicineName: "Meloxicam Injection 5mg/ml", dosage: "15 ml", frequency: "Once daily", durationDays: 3, instructions: "Intramuscular injection" }
    ],
    status: "valid"
  });

  console.log("Seeding Bookings & Consultations...");
  const sampleBooking = await Booking.create({
    vet: vets[0]._id,
    animal: animals[0]._id,
    owner: userFarmer._id,
    ownerName: userFarmer.name,
    ownerPhone: userFarmer.phone,
    consultationType: "online",
    date: new Date().toISOString().slice(0, 10),
    slot: "11:00 AM",
    reason: "Follow-up check on Mastitis recovery and milk yield",
    fee: 150,
    status: "confirmed"
  });

  const sampleConsultation = await Consultation.create({
    booking: sampleBooking._id,
    vet: vets[0]._id,
    owner: userFarmer._id,
    animal: animals[0]._id,
    status: "active",
    chiefComplaints: "Owner reports mild swelling reduced by 70%, appetite restored.",
    clinicalObservations: "Normal rumination observed, body temperature 101.8 F normal.",
    notes: "Continue complete course of Amoxicillin to prevent relapse."
  });

  const samplePayment = await Payment.create({
    user: userFarmer._id,
    booking: sampleBooking._id,
    amount: 150,
    currency: "INR",
    transactionId: "TXN-PM-2026-9812",
    paymentMethod: "upi",
    status: "success",
    metadata: { vet: vets[0].name, slot: "11:00 AM" }
  });

  sampleBooking.payment = samplePayment._id;
  sampleBooking.consultation = sampleConsultation._id;
  await sampleBooking.save();

  console.log("Seeding Medicine Orders with Home Delivery & Tracking...");
  const sampleOrder = await Order.create({
    orderNumber: "ORD-894102",
    customer: userFarmer._id,
    customerName: userFarmer.name,
    customerPhone: userFarmer.phone,
    supplier: suppliers[0]._id,
    items: [
      {
        medicine: medByName("Amoxicillin")._id,
        medicineName: "Amoxicillin Bolus 1500mg",
        quantity: 2,
        unitPrice: 175,
        subtotal: 350
      },
      {
        medicine: medByName("Meloxicam")._id,
        medicineName: "Meloxicam Injection 5mg/ml",
        quantity: 1,
        unitPrice: 105,
        subtotal: 105
      }
    ],
    deliveryType: "home_delivery",
    deliveryAddress: {
      address: "House 42, Near Primary School",
      village: "Daurala",
      district: "Meerut",
      state: "Uttar Pradesh",
      pincode: "250221",
      phone: "9876500001"
    },
    itemsTotal: 455,
    deliveryFee: 40,
    totalAmount: 495,
    paymentStatus: "paid",
    orderStatus: "out_for_delivery",
    statusTimeline: [
      { status: "placed", timestamp: new Date(Date.now() - 3 * 3600 * 1000), note: "Order placed & paid online via UPI" },
      { status: "accepted", timestamp: new Date(Date.now() - 2.5 * 3600 * 1000), note: "Accepted by Kisan AgroVet Medical Store" },
      { status: "packed", timestamp: new Date(Date.now() - 1.5 * 3600 * 1000), note: "Packed in temperature-controlled medicine pouch" },
      { status: "out_for_delivery", timestamp: new Date(Date.now() - 30 * 60 * 1000), note: "Rider out on Mawana-Daurala route" }
    ]
  });

  await Delivery.create({
    order: sampleOrder._id,
    supplier: suppliers[0]._id,
    deliveryPersonName: "Pashu Mitra Express (Vikas Kumar)",
    deliveryPersonPhone: "9876543210",
    trackingStatus: "in_transit",
    etaMinutes: 25,
    currentCoords: { lat: 29.0500, lng: 77.7010 }
  });

  console.log("Seeding Disease Cases & Outbreak Surveillance Hotspots...");
  await DiseaseCase.insertMany([
    { diseaseName: "Mastitis", animalSpecies: "Cow", district: "Meerut", state: "Uttar Pradesh", coordinates: { lat: 28.9845, lng: 77.7064 }, caseCount: 14 },
    { diseaseName: "Mastitis", animalSpecies: "Buffalo", district: "Muzaffarnagar", state: "Uttar Pradesh", coordinates: { lat: 29.4727, lng: 77.7085 }, caseCount: 19 },
    { diseaseName: "Mange", animalSpecies: "Dog", district: "Meerut", state: "Uttar Pradesh", coordinates: { lat: 29.0120, lng: 77.6890 }, caseCount: 8 },
    { diseaseName: "Foot Rot", animalSpecies: "Goat", district: "Bulandshahr", state: "Uttar Pradesh", coordinates: { lat: 28.4069, lng: 77.8498 }, caseCount: 11 },
    { diseaseName: "Foot and Mouth Disease", animalSpecies: "Cow", district: "Aligarh", state: "Uttar Pradesh", coordinates: { lat: 27.8974, lng: 78.0880 }, caseCount: 6 },
    { diseaseName: "Respiratory Infection", animalSpecies: "Poultry", district: "Ghaziabad", state: "Uttar Pradesh", coordinates: { lat: 28.6692, lng: 77.4538 }, caseCount: 25 },
    { diseaseName: "Tick-borne Babesiosis", animalSpecies: "Cow", district: "Moradabad", state: "Uttar Pradesh", coordinates: { lat: 28.8386, lng: 78.7733 }, caseCount: 7 }
  ]);

  console.log("Seeding Outbreak Alerts...");
  await DiseaseAlert.insertMany([
    {
      diseaseName: "Bovine Mastitis",
      district: "Meerut & Muzaffarnagar",
      state: "Uttar Pradesh",
      baselineCases: 6,
      recentCases: 33,
      percentageSurge: 450,
      alertLevel: "critical",
      aiConfidence: 94,
      recommendedAction: "Issue advisory to rural milk collection cooperatives for teat disinfection and supply Amoxicillin buffers.",
      isActive: true
    },
    {
      diseaseName: "Canine Sarcoptic Mange",
      district: "Meerut Rural",
      state: "Uttar Pradesh",
      baselineCases: 3,
      recentCases: 11,
      percentageSurge: 266,
      alertLevel: "warning",
      aiConfidence: 88,
      recommendedAction: "Mobilize community dog deworming and anti-parasitic treatment camps.",
      isActive: true
    }
  ]);

  console.log("Seeding Pharma Demand Records & AI Forecasts...");
  await Forecast.insertMany([
    {
      medicineName: "Amoxicillin Bolus 1500mg",
      category: "Antibiotic",
      region: { state: "Uttar Pradesh", district: "Meerut Zone" },
      historicalDemand: [420, 480, 510, 590, 780],
      predictedDemand: 980,
      trendDirection: "increasing",
      confidenceScore: 92,
      recommendations: "Projected 25.6% increase next month due to monsoon mastitis spike. Prioritize bulk manufacturing."
    },
    {
      medicineName: "Ivermectin Injection 1%",
      category: "Antiparasitic",
      region: { state: "Uttar Pradesh", district: "Meerut Zone" },
      historicalDemand: [310, 330, 350, 410, 520],
      predictedDemand: 660,
      trendDirection: "increasing",
      confidenceScore: 89,
      recommendations: "Spike in seasonal external parasites in small ruminants & dogs. Expedite pharmacy stock deliveries."
    },
    {
      medicineName: "Oxytetracycline LA",
      category: "Antibiotic",
      region: { state: "Uttar Pradesh", district: "Western UP" },
      historicalDemand: [250, 240, 260, 255, 270],
      predictedDemand: 285,
      trendDirection: "stable",
      confidenceScore: 95,
      recommendations: "Demand remains steady at typical seasonal baseline. Maintain regular batch schedule."
    }
  ]);

  console.log("Seeding Notifications...");
  await Notification.insertMany([
    {
      recipient: userFarmer._id,
      title: "Tele-Consultation Active",
      message: "Dr. Anjali Singh has opened your consultation room for Ganga (Cow). Click to enter.",
      type: "consultation",
      actionUrl: `/consultation/${sampleConsultation._id}`
    },
    {
      recipient: userFarmer._id,
      title: "Order Dispatched",
      message: "Your medicine order #ORD-894102 is out for home delivery. ETA: 25 mins.",
      type: "order",
      actionUrl: `/orders/${sampleOrder._id}`
    },
    {
      recipient: userVet._id,
      title: "New Appointment Booked",
      message: "Ramesh Kumar booked slot 11:00 AM today for cow follow-up.",
      type: "booking",
      actionUrl: "/vet/appointments"
    }
  ]);

  console.log("=================================================");
  console.log("✓ SEEDING COMPLETED SUCCESSFULLY!");
  console.log("✓ 5 Demo Accounts Created:");
  console.log("   - Animal Owner:       farmer@pashumitra.in       / demo123");
  console.log("   - Veterinarian: vet@pashumitra.in          / demo123");
  console.log("   - Supplier:     supplier@pashumitra.in     / demo123");
  console.log("   - Manufacturer: manufacturer@pashumitra.in / demo123");
  console.log("   - Admin:        admin@pashumitra.in        / demo123");
  console.log("=================================================");

  await mongoose.disconnect();
}

runSeed().catch(err => {
  console.error("Seed error:", err);
  process.exit(1);
});
