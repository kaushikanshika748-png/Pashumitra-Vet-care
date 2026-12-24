import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { api } from "../services/api";
import {
  Plus,
  Stethoscope,
  Pill,
  Calendar,
  Clock,
  ChevronRight,
  Sparkles,
  FileText,
  Activity,
  AlertCircle,
  Truck,
  CheckCircle2,
  Video
} from "lucide-react";

export default function FarmerDashboard({ setActiveTab, setSelectedConsultationId }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [animals, setAnimals] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddAnimal, setShowAddAnimal] = useState(false);
  const [selectedAnimalTimeline, setSelectedAnimalTimeline] = useState(null);
  const [showSymptomChecker, setShowSymptomChecker] = useState(false);

  // New Animal Form
  const [newName, setNewName] = useState("");
  const [newSpecies, setNewSpecies] = useState("Cow");
  const [newBreed, setNewBreed] = useState("Sahiwal");
  const [newAge, setNewAge] = useState(3);
  const [newTag, setNewTag] = useState("");

  // Symptom Wizard
  const [symptomSpecies, setSymptomSpecies] = useState("Cow");
  const [symptomList, setSymptomList] = useState(["Fever"]);
  const [symptomResult, setSymptomResult] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [animRes, bookRes, ordRes] = await Promise.all([
        api.getMyAnimals(user?.phone || "9876500001"),
        api.getMyBookings(),
        api.getOrders()
      ]);

      if (animRes.success) setAnimals(animRes.animals);
      if (bookRes.success) setBookings(bookRes.bookings);
      if (ordRes.success) setOrders(ordRes.orders);
    } catch (err) {
      console.warn("Animal Owner dashboard load err:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddAnimal = async (e) => {
    e.preventDefault();
    try {
      const res = await api.createAnimal({
        name: newName,
        species: newSpecies,
        breed: newBreed,
        age: Number(newAge),
        tagNumber: newTag,
        ownerName: user?.name || "Ramesh Kumar",
        ownerPhone: user?.phone || "9876500001"
      });
      if (res.success) {
        setAnimals([res.animal, ...animals]);
        setShowAddAnimal(false);
        setNewName("");
        setNewTag("");
      }
    } catch (err) {
      alert(err.message || "Failed to add animal");
    }
  };

  const openAnimalTimeline = async (animal) => {
    try {
      const res = await api.getAnimalById(animal._id);
      if (res.success) {
        setSelectedAnimalTimeline(res);
      }
    } catch (err) {
      alert("Error loading timeline: " + err.message);
    }
  };

  const runSymptomTriage = () => {
    let condition = "Possible Mild Seasonal Infection";
    let urgency = "Moderate";
    let advice = "Monitor temperature twice daily. Keep in shaded ventilated shed with fresh water.";

    if (symptomList.includes("Fever") && (symptomList.includes("Udder Swelling") || symptomList.includes("Mastitis symptoms"))) {
      condition = "Acute Bovine Mastitis (थानैला)";
      urgency = "High";
      advice = "Immediate veterinarian consultation required. Antibiotic course (Amoxicillin) & anti-inflammatory (Meloxicam) needed.";
    } else if (symptomList.includes("Skin lesions") || symptomList.includes("Itching")) {
      condition = "Sarcoptic / Demodectic Mange (खाज-खुजली)";
      urgency = "Moderate";
      advice = "Isolate from herd. Anti-parasitic treatment (Ivermectin) recommended.";
    } else if (symptomList.includes("Limping") || symptomList.includes("Foot sores")) {
      condition = "Contagious Foot Rot (खुरपका/खुर सड़न)";
      urgency = "High";
      advice = "Hoof cleaning, copper sulfate bath, and long-acting Oxytetracycline prescribed by doctor.";
    }

    setSymptomResult({ condition, urgency, advice });
  };

  const speciesIcons = {
    Cow: "🐄",
    Buffalo: "🐃",
    Goat: "🐐",
    Sheep: "🐑",
    Dog: "🐕",
    Cat: "🐈",
    Poultry: "🐓",
    Other: "🐾"
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
            <span>👨‍🌾 {t("roleFarmer")}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            {language === "hi" ? `नमस्ते, ${user?.name || "किसान भाई"}!` : `Welcome, ${user?.name || "Animal Owner"}!`}
          </h1>
          <p className="text-xs text-emerald-100 mt-1 max-w-xl">
            Manage your livestock health records, consult verified veterinarians, and order medicines directly to your village.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setShowAddAnimal(true)}
            className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 font-bold text-xs shadow-md hover:bg-emerald-50 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-600" />
            {t("registerNewAnimal")}
          </button>

          <button
            onClick={() => setShowSymptomChecker(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-700/80 hover:bg-emerald-700 text-white font-bold text-xs border border-emerald-500/40 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Activity className="w-4 h-4 text-amber-300" />
            {t("symptomAssistant")}
          </button>
        </div>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">My Animals</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{animals.length}</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Cattle, pets & small ruminants</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Active Consultations</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{bookings.length}</p>
          <span className="text-[11px] text-blue-600 font-semibold">Online & Clinic slots</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Medicine Orders</span>
          <p className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">{orders.length}</p>
          <span className="text-[11px] text-purple-600 font-semibold">Home delivery tracking</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs">
          <span className="text-slate-400 text-xs font-bold uppercase">Emergency Support</span>
          <p className="text-2xl sm:text-3xl font-black text-emerald-600 mt-1">24/7</p>
          <span className="text-[11px] text-slate-500 font-semibold">Verified Doctors on call</span>
        </div>
      </div>

      {/* Animals Section */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <span>🐾</span> {t("myAnimals")}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any animal to view their digital health history and past prescriptions.
            </p>
          </div>
          <button
            onClick={() => setShowAddAnimal(true)}
            className="px-3 py-1.5 rounded-lg border border-emerald-600 text-emerald-700 hover:bg-emerald-50 text-xs font-bold transition flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Add Animal
          </button>
        </div>

        {animals.length === 0 ? (
          <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <p className="text-slate-500">No animals registered yet. Click "Register New Animal" to start.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {animals.map((a) => (
              <div
                key={a._id}
                onClick={() => openAnimalTimeline(a)}
                className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:border-emerald-500 hover:shadow-md transition cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">{speciesIcons[a.species] || "🐾"}</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      {a.species}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-2">{a.name}</h3>
                  <p className="text-xs text-slate-500">{a.breed} • {a.age} yrs • {a.gender}</p>
                  {a.tagNumber && (
                    <span className="inline-block mt-2 font-mono text-[10px] bg-slate-200 px-2 py-0.5 rounded text-slate-700">
                      🏷️ {a.tagNumber}
                    </span>
                  )}
                  <p className="text-xs text-slate-600 mt-3 line-clamp-2 italic bg-white p-2 rounded-lg border border-slate-100">
                    "{a.healthSummary || "Regular checkup passed."}"
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-xs font-bold text-emerald-700">
                  <span>Digital Health Timeline</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Consultations & Orders Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Upcoming Consultations */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-600" /> {t("upcomingConsultations")}
              </h3>
              <button
                onClick={() => setActiveTab("vets")}
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                + Book New Vet
              </button>
            </div>

            {bookings.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No active consultations booked.</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-bold text-slate-900 block">{b.vet?.name || "Dr. Anjali Singh"}</span>
                      <p className="text-xs text-slate-500">Patient: {b.animal?.name || "Animal"} • Reason: {b.reason}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-600">
                        <span className="flex items-center gap-1 font-semibold text-emerald-700">
                          <Calendar className="w-3 h-3" /> {b.date}
                        </span>
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <Clock className="w-3 h-3" /> {b.slot}
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200 block mb-2 text-center">
                        {b.status}
                      </span>
                      {b.consultation && (
                        <button
                          onClick={() => {
                            setSelectedConsultationId(b.consultation._id || b.consultation);
                            setActiveTab("consultation");
                          }}
                          className="px-3 py-1 rounded-lg bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition flex items-center gap-1 shadow-xs"
                        >
                          <Video className="w-3 h-3" /> Join Call
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Medicine Orders */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Truck className="w-4 h-4 text-purple-600" /> {t("myOrders")}
              </h3>
              <button
                onClick={() => setActiveTab("medicines")}
                className="text-xs font-bold text-emerald-600 hover:underline"
              >
                + Find Medicines
              </button>
            </div>

            {orders.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No medicine orders placed yet.</p>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div key={ord._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900">Order #{ord.orderNumber}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-purple-100 text-purple-800">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Pharmacy: {ord.supplier?.pharmacyName || "Local AgroVet"} • Delivery: {ord.deliveryType === "home_delivery" ? "Home Delivery" : "Store Pickup"}
                    </p>
                    <div className="mt-2 text-xs text-slate-700">
                      {ord.items?.map((it, i) => (
                        <span key={i} className="inline-block bg-white border border-slate-200 px-2 py-0.5 rounded-md mr-1.5 text-[11px]">
                          {it.medicineName} x{it.quantity}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
                      <span className="text-slate-500">Total: ₹{ord.totalAmount} (Paid)</span>
                      <span className="text-purple-700 font-bold text-[11px]">
                        {ord.orderStatus === "out_for_delivery" ? "🛵 Rider Out for Delivery" : "📦 Being Processed"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Digital Health Record Timeline Modal */}
      {selectedAnimalTimeline && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">
            <div className="p-6 bg-gradient-to-r from-emerald-800 to-teal-800 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{speciesIcons[selectedAnimalTimeline.animal.species] || "🐾"}</span>
                <div>
                  <h3 className="text-lg font-bold">{selectedAnimalTimeline.animal.name} — Health Timeline</h3>
                  <p className="text-xs text-emerald-200">
                    {selectedAnimalTimeline.animal.species} • {selectedAnimalTimeline.animal.breed} • Owner: {selectedAnimalTimeline.animal.ownerName}
                  </p>
                </div>
              </div>
              <button onClick={() => setSelectedAnimalTimeline(null)} className="text-white text-xl font-bold">×</button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
                <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wide">Current Health Summary</h4>
                <p className="text-xs text-emerald-800 mt-1">{selectedAnimalTimeline.animal.healthSummary}</p>
              </div>

              <div>
                <h4 className="font-bold text-slate-800 text-sm mb-4">Chronological Case History & Prescriptions</h4>
                <div className="space-y-4 border-l-2 border-emerald-500 pl-4 ml-2">
                  {selectedAnimalTimeline.timeline.caseSheets.length === 0 ? (
                    <p className="text-xs text-slate-400">No previous case sheets digitized yet.</p>
                  ) : (
                    selectedAnimalTimeline.timeline.caseSheets.map((cs) => (
                      <div key={cs._id} className="relative bg-slate-50 border border-slate-200 p-4 rounded-2xl">
                        <div className="absolute -left-[23px] top-4 w-3 h-3 rounded-full bg-emerald-600 ring-4 ring-white" />
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="font-bold text-slate-800">{new Date(cs.visitDate).toLocaleDateString()}</span>
                          <span>Attending: {cs.vetName}</span>
                        </div>
                        <p className="font-bold text-emerald-800 text-sm mt-1">Diagnosis: {cs.diagnosis}</p>
                        {cs.symptoms?.length > 0 && (
                          <p className="text-xs text-slate-600 mt-1">Symptoms: {cs.symptoms.join(", ")}</p>
                        )}
                        <div className="mt-2 bg-white p-2.5 rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-700 block mb-1">Prescribed Medicines:</span>
                          <div className="flex flex-wrap gap-1">
                            {cs.prescription?.map((p, i) => (
                              <span key={i} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold text-[11px]">
                                💊 {p}
                              </span>
                            ))}
                          </div>
                          {cs.dosageInstructions && (
                            <p className="text-[11px] text-slate-500 mt-1.5 italic">Dosage: {cs.dosageInstructions}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Register Animal Modal */}
      {showAddAnimal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6">
            <h3 className="text-lg font-bold text-slate-900 mb-1">🐾 Register Animal / Pet</h3>
            <p className="text-xs text-slate-500 mb-4">Add your cow, buffalo, goat, or pet to get a digital health record.</p>

            <form onSubmit={handleAddAnimal} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Animal Name / Tag</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ganga / Moti / Sheru"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Species</label>
                  <select
                    value={newSpecies}
                    onChange={(e) => setNewSpecies(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="Cow">Cow (गाय)</option>
                    <option value="Buffalo">Buffalo (भैंस)</option>
                    <option value="Goat">Goat (बकरी)</option>
                    <option value="Sheep">Sheep (भेड़)</option>
                    <option value="Dog">Dog (कुत्ता)</option>
                    <option value="Cat">Cat (बिल्ली)</option>
                    <option value="Poultry">Poultry (मुर्गी)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Breed</label>
                  <input
                    type="text"
                    placeholder="e.g. Sahiwal / Murrah"
                    value={newBreed}
                    onChange={(e) => setNewBreed(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Age (Years)</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Bharat Pashudhan Tag #</label>
                  <input
                    type="text"
                    placeholder="e.g. BP-UP-2026"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddAnimal(false)}
                  className="px-4 py-2 rounded-xl text-slate-600 hover:bg-slate-100 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700"
                >
                  Save Animal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Symptom Checker Wizard Modal */}
      {showSymptomChecker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 text-xs sm:text-sm">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Activity className="w-5 h-5 text-emerald-600" /> {t("symptomAssistant")}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Select what symptoms your animal is showing to receive automated triage guidance:
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Species</label>
                <div className="flex gap-2">
                  {["Cow", "Buffalo", "Goat", "Dog"].map((sp) => (
                    <button
                      key={sp}
                      onClick={() => setSymptomSpecies(sp)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold ${
                        symptomSpecies === sp ? "bg-emerald-600 text-white border-emerald-600" : "border-slate-300 bg-slate-50"
                      }`}
                    >
                      {speciesIcons[sp]} {sp}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Select Symptoms Observed</label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    "Fever", "Loss of appetite", "Udder Swelling", "Limping",
                    "Skin lesions", "Itching", "Nasal discharge", "Vomiting", "Diarrhea"
                  ].map((sym) => {
                    const active = symptomList.includes(sym);
                    return (
                      <button
                        key={sym}
                        onClick={() => {
                          if (active) setSymptomList(symptomList.filter(s => s !== sym));
                          else setSymptomList([...symptomList, sym]);
                        }}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                          active
                            ? "bg-emerald-100 text-emerald-900 border-emerald-400 font-bold"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        {sym}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                onClick={runSymptomTriage}
                className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition"
              >
                Analyze Symptoms & Get Guidance
              </button>

              {symptomResult && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-amber-900 text-sm">Condition: {symptomResult.condition}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900 uppercase">
                      Urgency: {symptomResult.urgency}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1">{symptomResult.advice}</p>
                  <button
                    onClick={() => { setShowSymptomChecker(false); setActiveTab("vets"); }}
                    className="mt-3 w-full py-2 rounded-lg bg-emerald-700 text-white font-bold text-xs"
                  >
                    Consult Registered Veterinarian Now →
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setShowSymptomChecker(false)}
                className="px-4 py-1.5 rounded-lg text-slate-500 font-bold hover:bg-slate-100 text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
