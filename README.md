# 🐾 Pashumitra (पशुमित्र) — A Friend of Every Family
### Smart Veterinary Monitoring and Medicine Availability System
**Pashumitra Veterinary Platform** | **Domain:** Veterinary Healthcare

---

## 🌟 Executive Summary & Vision

Veterinary healthcare in India is fragmented: paper case sheets get lost, regional disease epidemics go unmonitored until it is too late, and finding life-saving veterinary pharmaceuticals in rural areas is a critical challenge.

**Pashumitra** is an integrated full-stack veterinary ecosystem connecting all five core stakeholders:
$$\text{Animal Owners / Animal Owners} \longleftrightarrow \text{Veterinarians} \longleftrightarrow \text{Pharmacies / Suppliers} \longleftrightarrow \text{Pharmaceutical Manufacturers} \longleftrightarrow \text{Administrator}$$

### 🔗 The Complete Veterinary Value Chain
$$\text{Animal Health Record} \longrightarrow \text{Disease Trends} \longrightarrow \text{Medicine Demand} \longrightarrow \text{Supplier Availability} \longrightarrow \text{Medicine Ordering} \longrightarrow \text{Manufacturer Insights}$$

---

## 🚀 Key Features Implemented

1. **First-Screen Rural Language Selection (i18n):**
   - Welcoming onboarding screen with large touch targets for rural accessibility.
   - Dual complete language engines: **English** and **हिन्दी (Hindi)** with persistent storage.
   - Architecture prepared for Punjabi, Bengali, Marathi, Tamil, and Telugu.

2. **Role-Based Access Control (RBAC) with 5 Dedicated Dashboards:**
   - **👨‍🌾 Animal Owner:** Register cattle/pets, view digital health timelines, book tele-consultations, order medicines with home delivery, interactive symptom triage.
   - **🩺 Veterinarian:** Clinical queue, **OCR Case-Sheet Digitization Studio**, interactive Tele-Consultation Room, digital prescription generator with QR verification.
   - **💊 Pharmacy / Medicine Supplier:** Live stock inventory, automated low-stock warnings, order packing & dispatch tracking, delivery radius configuration.
   - **🏭 Pharmaceutical Manufacturer:** Anonymized disease surveillance, regional demand patterns, **AI-assisted demand forecasting**, actionable batch manufacturing recommendations.
   - **⚙️ Administrator:** Stakeholder verification (approving licensed vets & pharmacies), outbreak alert broadcast management, immutable audit logs.

3. **📷 OCR Case-Sheet Digitization Studio (Core Innovation):**
   - In-browser OCR (Tesseract.js) + server-side clinical NLP entity extraction.
   - Comes with **3 pre-loaded realistic clinical sample case sheets** (Mastitis in Cow, Mange in Dog, Foot Rot in Goat) for zero-risk live judging demonstrations.
   - **Human Verification & Editing Screen**: Clearly labeled *"AI/OCR extracted information — Please verify before saving"*.
   - Automatically synchronizes with the animal's digital health timeline and feeds the real-time disease surveillance database.

4. **🎙️ Voice-First Rural AI Assistant ("Chat with Me"):**
   - Web Speech API integration: Speech-to-Text (Voice input in Hindi `hi-IN` & English `en-IN`) and Text-to-Speech (audio playback).
   - Clinical intent triage: analyzes symptoms (e.g., *"मेरी गाय को बुखार है और खाना नहीं खा रही"*), suggests immediate next steps, and routes users to book consultations or locate pharmacies.
   - Strict medical safety disclaimer: never dispenses unsafe prescription dosages without veterinarian context.

5. **🩺 Live Tele-Consultation Room:**
   - Encrypted WebRTC-style demo video stream & audio controls.
   - In-call live chat and patient history review.
   - Clinical observations editor and instant digital prescription generator with QR code tokens.

6. **🗺️ Live Pharmacy Inventory, Map Discovery & Home Delivery:**
   - Live inventory status: In Stock, Low Stock, or Out of Stock.
   - Distance calculation from owner's village to pharmacy.
   - Choice between **Store Pickup** or **Home Delivery** (capturing village, district, state, PIN code).
   - Real-time inventory deduction upon confirmed order.
   - Order tracking stepper: `Placed -> Accepted -> Packed -> Out for Delivery -> Delivered`.

7. **💳 Real Demo Payment System:**
   - UPI QR code simulation & test payment mode.
   - Real MongoDB `Payment` records with unique transaction IDs (`TXN-...`).

8. **📊 Disease Surveillance & Outbreak Alert System:**
   - Automated anomaly detection comparing rolling 7-day cases against a 30-day baseline.
   - Broadcasts alerts with percentage surge (e.g. *Bovine Mastitis: +450% surge in Meerut Zone*).
   - Field case hotspot mapping.

---

## 🛠️ Technology Stack

| Layer | Technologies Used |
|---|---|
| **Frontend** | React 18, Vite, Tailwind CSS, Lucide React, Leaflet & OpenStreetMap, Recharts, Canvas Confetti, Web Speech API |
| **Backend** | Node.js (v24), Express.js, JWT Authentication, bcryptjs password hashing, Multer file upload |
| **Database** | MongoDB & Mongoose ODM (24 relational collections with timestamps & indexes) |
| **AI / NLP** | Client-side OCR (Tesseract.js), Node.js Clinical Entity Parser, Standalone Python OCR (`ai/ocr/ocr_extract.py`) |
| **Testing** | Automated full-stack verification script (`scripts/verify_flow.js`) |

---

## 📁 Project Directory Structure

```
pashumitra/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection handler
│   ├── controllers/              # 16 REST API controllers
│   ├── middleware/
│   │   ├── auth.js               # JWT verification & RBAC
│   │   └── audit.js              # Audit log writer
│   ├── models/                   # 24 Mongoose schemas
│   ├── routes/
│   │   └── api.js                # Unified REST API router
│   ├── uploads/                  # Case sheet image uploads
│   ├── .env                      # Environment config
│   ├── package.json              # Backend dependencies
│   ├── seed.js                   # Database seed runner
│   └── server.js                 # Express server & static SPA host
├── frontend/
│   ├── src/
│   │   ├── components/           # Navbar, Footer, DemoQuickBar, FloatingChatbot, etc.
│   │   ├── contexts/             # AuthContext, LanguageContext
│   │   ├── i18n/                 # English & Hindi translation dictionaries
│   │   ├── pages/                # LandingPage, Dashboards, TeleConsultation, etc.
│   │   ├── services/             # api.js fetch client
│   │   ├── App.jsx               # Main SPA router
│   │   └── main.jsx              # Vite React entry point
│   ├── index.html                # Leaflet & Google Fonts
│   ├── package.json              # Frontend dependencies
│   ├── tailwind.config.js        # Custom theme colors & typography
│   └── vite.config.js            # Vite bundler & proxy
├── scripts/
│   ├── seed.js                   # Master Indian veterinary demo seeder
│   └── verify_flow.js            # 15-step automated full-stack verification test
├── ai/
│   └── ocr/
│       └── ocr_extract.py        # Standalone Python OCR & NLP script
└── README.md                     # This documentation file
```

---

## ⚙️ Installation & Setup Guide

### 1. Prerequisites
- **Node.js** (v18 or higher; tested on Node v24)
- **MongoDB** running locally on default port `27017`

### 2. Configure Environment
A `.env` file is already pre-configured in `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/pashumitra
JWT_SECRET=change_this_secret_in_environment
NODE_ENV=production
```

### 3. Seed Database with Realistic Demo Data
From `pashumitra/backend`:
```bash
npm run seed
```
This populates animals, veterinarians, clinics, medicines, live pharmacy inventories, case sheets, bookings, and active outbreak alerts.

### 4. Run the Full-Stack Application
Start the backend server (which also serves the production React frontend):
```bash
cd backend
node server.js
```
Open your browser and navigate to:
👉 **`http://localhost:5000`**

*(Optional Development Mode: you can also run `npm run dev` inside `frontend/` to run Vite on `http://localhost:5173`)*

---

## 🔑 Pre-Seeded Demo Accounts

Use the pre-configured demo accounts, **1-Click Demo Login** is available directly in the top bar and on the login page:

| Role | Email | Password | Key Demo Features |
|---|---|---|---|
| **👨‍🌾 Animal Owner** | `farmer@pashumitra.in` | `demo123` | Cattle health timeline, tele-consultation, medicine ordering |
| **🩺 Veterinarian** | `vet@pashumitra.in` | `demo123` | OCR case-sheet digitization studio, video clinic, prescription issuer |
| **💊 Pharmacy Supplier** | `supplier@pashumitra.in` | `demo123` | Live stock editor, low-stock alerts, order dispatching |
| **🏭 Pharma Manufacturer** | `manufacturer@pashumitra.in` | `demo123` | Anonymized disease surveillance, AI demand forecast, batch advisory |
| **⚙️ Administrator** | `admin@pashumitra.in` | `demo123` | Stakeholder verification approvals, outbreak alert broadcaster, audit logs |

---

## 🏆 Recommended 2-Minute Product Demo Flow

1. **Language Onboarding:** Open `http://localhost:5000`. Show the welcoming language selector modal. Select **हिन्दी (Hindi)** to demonstrate rural accessibility, then switch to English.
2. **Veterinarian OCR Digitization:**
   - In the top demo bar, click **🩺 Veterinarian**.
   - Under *OCR Case-Sheet Digitization Studio*, click **Sample 1: Bovine Mastitis**.
   - Watch the OCR extraction progress bar read the scanned case sheet.
   - Highlight the **Human Verification & Review Screen** (*"AI/OCR extracted information — Please verify before saving"*).
   - Click **Save Verified Case Sheet to Database**. Notice the confirmation that the animal's timeline and disease surveillance aggregates are updated in MongoDB.
3. **Live Pharmacy Stock & Ordering:**
   - Click **Find Medicine** in the top navbar.
   - Notice **Amoxicillin Bolus** showing live inventory across nearby pharmacies with distance (e.g. *Green Cross Pharmacy, 2.4 km away, 60 in stock*).
   - Click **Order Now**. Select **Home Delivery**, enter village address, and click **Demo Instant Pay & Confirm Order**.
   - Confetti celebrates the confirmed order. Notice the live order status stepper (`Placed -> Packing -> Dispatched`).
4. **Supplier Inventory Deduct:**
   - In the top demo bar, click **💊 Pharmacy Supplier**.
   - Show the live inventory table: notice the stock quantity was automatically decremented in real-time in MongoDB!
   - Under *Incoming Orders*, click **Mark Packed** and **Dispatch for Delivery**.
5. **Manufacturer Market Intelligence:**
   - In the top demo bar, click **🏭 Pharma Manufacturer**.
   - Show the **Disease Trends Bar Chart** and **Prescription Share Pie Chart**.
   - Show the **AI-Assisted Demand Forecast Table** with validated confidence scores and concrete batch production advice (e.g. *Increase Amoxicillin production by 25% for Northern distribution centers*).
6. **Voice-First AI Assistant:**
   - Click the floating **🐾 Chat with Me** button in the bottom right.
   - Tap the microphone button and speak a question in Hindi or English (e.g. *"मेरी गाय को बुखार है"* or *"Find medicine for foot rot"*).
   - Listen to the spoken voice response and show the emergency veterinary disclaimer.
7. **Animal Health Timeline:**
   - In the top demo bar, click **👨‍🌾 Animal Owner**.
   - Under *My Animals*, click **Ganga (Cow)** and show the complete digital chronological timeline with past diagnoses, prescriptions, and veterinarian notes.

---

## 🧪 Automated Testing

Run the end-to-end API test script anytime:
```bash
node scripts/verify_flow.js
```
This tests all 15 core functional flows (Auth, Animals, OCR, Prescriptions, Bookings, Orders, Stock Deduction, Surveillance, Forecasting, and AI Assistant) against the running server.

---

## 👥 Team StellarMinds (Pashumitra)
*Dedicated to transforming Indian livestock healthcare through smart digital connectivity.*
