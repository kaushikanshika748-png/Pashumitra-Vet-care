import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import {
  Stethoscope,
  MapPin,
  Calendar,
  Clock,
  Star,
  Phone,
  ShieldCheck,
  Search,
  CheckCircle2,
  Video,
  Building,
  Home,
  QrCode,
  CreditCard
} from "lucide-react";

export default function FindVetPage({ setActiveTab }) {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  const [vets, setVets] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [specialization, setSpecialization] = useState("");
  const [consultationType, setConsultationType] = useState("");

  // Booking Modal State
  const [selectedVet, setSelectedVet] = useState(null);
  const [selectedAnimalId, setSelectedAnimalId] = useState("");
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().slice(0, 10));
  const [bookingSlot, setBookingSlot] = useState("10:00 AM");
  const [bookingReason, setBookingReason] = useState("General consultation");
  const [bookingType, setBookingType] = useState("online");
  const [bookingSuccess, setBookingSuccess] = useState(null);
  const [bookingError, setBookingError] = useState("");

  useEffect(() => {
    loadVets();
    loadAnimals();
  }, [specialization, consultationType]);

  const loadVets = async () => {
    try {
      const res = await api.getVets({
        specialization,
        consultationType,
        search
      });
      if (res.success) setVets(res.vets);
    } catch (err) {
      console.warn("Vets load error:", err);
    } finally {
      setLoading(false);
    }
  };

  const loadAnimals = async () => {
    try {
      const res = await api.getMyAnimals(user?.phone || "9876500001");
      if (res.success) {
        setAnimals(res.animals);
        if (res.animals.length) setSelectedAnimalId(res.animals[0]._id);
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const handleOpenBooking = (vet) => {
    setSelectedVet(vet);
    setBookingSlot(vet.availableSlots?.[0] || "10:00 AM");
    setBookingSuccess(null);
    setBookingError("");
  };

  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setBookingError("");

    if (!selectedAnimalId) {
      setBookingError("Please select an animal or register one first.");
      return;
    }

    try {
      const res = await api.createBooking({
        vetId: selectedVet._id,
        animalId: selectedAnimalId,
        date: bookingDate,
        slot: bookingSlot,
        reason: bookingReason,
        consultationType: bookingType,
        paymentMethod: "demo_pay"
      });

      if (res.success) {
        setBookingSuccess(res.booking);
      }
    } catch (err) {
      setBookingError(err.message || "Slot unavailable or booking conflict.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-teal-800 via-emerald-800 to-teal-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1">
          <Stethoscope className="w-4 h-4" /> Pashumitra Verified Veterinarians
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {language === "hi" ? "पशु चिकित्सक खोजें एवं परामर्श बुक करें" : "Find Registered Veterinarians & Book Consultation"}
        </h1>
        <p className="text-xs text-emerald-100 mt-1 max-w-xl">
          Connect with licensed VCI veterinary practitioners for cattle, dairy buffaloes, pets, and poultry.
        </p>

        {/* Filter Bar */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadVets()}
              placeholder="Search by Doctor, Clinic, or District (e.g. Meerut)..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white text-slate-900 placeholder-slate-400 text-xs border border-transparent focus:outline-none focus:border-emerald-400"
            />
          </div>

          <select
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            className="p-2.5 rounded-xl bg-white text-slate-900 text-xs border border-transparent focus:outline-none focus:border-emerald-400"
          >
            <option value="">All Specializations</option>
            <option value="Large Animals (Cattle, Buffalo)">Large Animals (Cattle, Buffalo)</option>
            <option value="Small Pets (Dogs, Cats)">Small Pets (Dogs, Cats)</option>
            <option value="Poultry & Avian">Poultry & Avian</option>
            <option value="General Veterinary Medicine">General Veterinary</option>
          </select>

          <select
            value={consultationType}
            onChange={(e) => setConsultationType(e.target.value)}
            className="p-2.5 rounded-xl bg-white text-slate-900 text-xs border border-transparent focus:outline-none focus:border-emerald-400"
          >
            <option value="">All Consultation Modes</option>
            <option value="online">Online Video Call</option>
            <option value="clinic">Clinic Visit</option>
            <option value="home">Home / Farm Visit</option>
          </select>
        </div>
      </div>

      {/* Veterinarians List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-slate-400">Loading veterinarians...</div>
        ) : vets.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">No veterinarians found matching your filter.</div>
        ) : (
          vets.map((v) => (
            <div
              key={v._id}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-emerald-400 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-slate-900 text-base">{v.name}</h3>
                      <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" title="VCI Verified" />
                    </div>
                    <p className="text-xs text-slate-500">{v.qualification}</p>
                  </div>
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 text-amber-800 text-[11px] font-bold">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                    <span>{v.rating}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <span className="inline-block px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-800 font-bold text-[11px] border border-blue-200">
                    {v.specialization}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" /> {v.clinicName}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" /> {v.location?.address || `${v.location?.district}, ${v.location?.state}`}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" /> {v.experienceYears} Years Experience • Reg: {v.registrationNumber}
                  </p>
                </div>

                {/* Available Consultation Modes */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Modes:</span>
                  {v.consultationTypes?.map((ct) => (
                    <span key={ct} className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700 capitalize">
                      {ct}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase block">Consultation Fee</span>
                  <span className="font-extrabold text-slate-900 text-base">₹{v.consultationFee}</span>
                </div>

                <button
                  onClick={() => handleOpenBooking(v)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition flex items-center gap-1 cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5" /> Book Appointment
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking Modal with Demo Payment */}
      {selectedVet && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-xs sm:text-sm">
            
            {!bookingSuccess ? (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">Book Consultation</h3>
                    <p className="text-xs text-slate-500">Dr. {selectedVet.name} • {selectedVet.specialization}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedVet(null)}
                    className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                  >
                    ×
                  </button>
                </div>

                {bookingError && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {bookingError}
                  </div>
                )}

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Animal Patient *</label>
                  {animals.length === 0 ? (
                    <p className="text-rose-600 text-xs">No registered animals found. Please add an animal first.</p>
                  ) : (
                    <select
                      value={selectedAnimalId}
                      onChange={(e) => setSelectedAnimalId(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    >
                      {animals.map((a) => (
                        <option key={a._id} value={a._id}>
                          {a.name} ({a.species} - {a.breed})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Consultation Mode</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["online", "clinic", "home"].map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setBookingType(mode)}
                        className={`p-2 rounded-xl border text-center capitalize font-bold text-xs transition ${
                          bookingType === mode ? "bg-emerald-600 text-white border-emerald-600" : "bg-slate-50 text-slate-700 border-slate-200"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Date</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Available Slot</label>
                    <select
                      value={bookingSlot}
                      onChange={(e) => setBookingSlot(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                    >
                      {selectedVet.availableSlots?.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Chief Reason for Consultation</label>
                  <textarea
                    rows={2}
                    value={bookingReason}
                    onChange={(e) => setBookingReason(e.target.value)}
                    placeholder="e.g. Fever, decreased milk production, swelling..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                {/* Demo Payment Fee Box */}
                <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-800">Fee Amount</span>
                    <p className="text-base font-black text-emerald-900">₹{selectedVet.consultationFee}</p>
                  </div>
                  <div className="text-right text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5" /> Demo Instant Payment
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedVet(null)}
                    className="px-4 py-2 rounded-xl text-slate-500 font-bold hover:bg-slate-100"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-md transition flex items-center gap-1.5"
                  >
                    Pay ₹{selectedVet.consultationFee} & Confirm Slot
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto shadow-md">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-black text-emerald-900">Appointment Confirmed!</h3>
                <p className="text-xs text-slate-600">
                  Your appointment with <strong>Dr. {selectedVet.name}</strong> for <strong>{bookingDate} at {bookingSlot}</strong> is booked and payment recorded in MongoDB.
                </p>

                <div className="pt-4 flex flex-col gap-2">
                  <button
                    onClick={() => {
                      setSelectedVet(null);
                      setActiveTab("dashboard");
                    }}
                    className="w-full py-2.5 bg-emerald-600 text-white font-bold rounded-xl text-xs"
                  >
                    View in My Consultations Dashboard
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
