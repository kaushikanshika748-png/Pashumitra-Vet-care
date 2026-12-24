import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  PhoneOff,
  FileText,
  Plus,
  Trash2,
  CheckCircle,
  QrCode,
  Calendar,
  User,
  Activity,
  Send,
  MessageSquare
} from "lucide-react";

export default function TeleConsultationRoom({ consultationId, setActiveTab }) {
  const [consultation, setConsultation] = useState(null);
  const [previousCases, setPreviousCases] = useState([]);
  const [loading, setLoading] = useState(true);

  // Call Controls
  const [videoOn, setVideoOn] = useState(true);
  const [audioOn, setAudioOn] = useState(true);
  const [callDuration, setCallDuration] = useState(0);

  // Doctor Notes
  const [chiefComplaints, setChiefComplaints] = useState("");
  const [clinicalObservations, setClinicalObservations] = useState("");
  const [notes, setNotes] = useState("");

  // Prescription Generator
  const [diagnosis, setDiagnosis] = useState("Bovine Acute Mastitis");
  const [instructions, setInstructions] = useState("Complete full antibiotic course. Clean udder with warm antiseptic.");
  const [medications, setMedications] = useState([
    { medicineName: "Amoxicillin Bolus 1500mg", dosage: "1 Bolus", frequency: "Twice daily", durationDays: 5, instructions: "After morning and evening milking" },
    { medicineName: "Meloxicam Injection 5mg/ml", dosage: "15 ml", frequency: "Once daily", durationDays: 3, instructions: "Intramuscular injection" }
  ]);
  const [newMedName, setNewMedName] = useState("");

  // Live Chat inside Call
  const [chatMessages, setChatMessages] = useState([
    { sender: "Doctor", text: "Namaste Ramesh ji! How is Ganga's appetite today?" },
    { sender: "Animal Owner", text: "Doctor saheb, fever seems lower today but milk has some clots." }
  ]);
  const [chatInput, setChatInput] = useState("");

  const [prescriptionCreated, setPrescriptionCreated] = useState(null);

  useEffect(() => {
    loadConsultation();
    const timer = setInterval(() => setCallDuration((d) => d + 1), 1000);
    return () => clearInterval(timer);
  }, [consultationId]);

  const loadConsultation = async () => {
    try {
      // If no ID passed, fetch first booking's consultation as demo fallback
      let id = consultationId;
      if (!id) {
        const books = await api.getMyBookings();
        if (books.bookings?.length && books.bookings[0].consultation) {
          id = books.bookings[0].consultation._id || books.bookings[0].consultation;
        }
      }

      if (id) {
        const res = await api.getConsultation(id);
        if (res.success) {
          setConsultation(res.consultation);
          setPreviousCases(res.previousCases || []);
          if (res.consultation.chiefComplaints) setChiefComplaints(res.consultation.chiefComplaints);
          if (res.consultation.clinicalObservations) setClinicalObservations(res.consultation.clinicalObservations);
          if (res.consultation.notes) setNotes(res.consultation.notes);
        }
      }
    } catch (err) {
      console.warn("Tele-consultation error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMedication = () => {
    if (!newMedName.trim()) return;
    setMedications([
      ...medications,
      { medicineName: newMedName, dosage: "1 tab/dose", frequency: "Twice daily", durationDays: 5, instructions: "Post meals" }
    ]);
    setNewMedName("");
  };

  const handleRemoveMedication = (idx) => {
    setMedications(medications.filter((_, i) => i !== idx));
  };

  const handleSendMessage = () => {
    if (!chatInput.trim()) return;
    setChatMessages([...chatMessages, { sender: "Doctor", text: chatInput }]);
    setChatInput("");
  };

  const handleEndAndPrescribe = async () => {
    try {
      const res = await api.createPrescription({
        consultationId: consultation?._id || consultationId,
        medications,
        diagnosis,
        instructions
      });

      if (res.success) {
        setPrescriptionCreated(res.prescription);
      }
    } catch (err) {
      alert("Prescription error: " + err.message);
    }
  };

  const formatSeconds = (sec) => {
    const mins = Math.floor(sec / 60);
    const s = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 text-xs sm:text-sm">
      
      {/* Top Session Bar */}
      <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-3xl shadow-xl flex flex-wrap items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
          <div>
            <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
              Live Secure Tele-Consultation
            </span>
            <h2 className="text-lg sm:text-xl font-black">
              Dr. {consultation?.vet?.name || "Anjali Singh"} ↔ Patient: {consultation?.animal?.name || "Ganga (Cow)"}
            </h2>
            <p className="text-xs text-slate-400">Owner: {consultation?.owner?.name || "Ramesh Kumar"} (Daurala, Meerut)</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Call Duration</span>
            <span className="font-mono text-base font-bold text-emerald-400">{formatSeconds(callDuration)}</span>
          </div>

          <button
            onClick={() => setActiveTab("dashboard")}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl flex items-center gap-1.5 transition text-xs"
          >
            <PhoneOff className="w-4 h-4" /> Exit Room
          </button>
        </div>
      </div>

      {/* Main Split Interface: Video & History Left, Notes & Prescription Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Columns: Video Stream & Chat */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Simulated Video Window */}
          <div className="relative bg-slate-950 rounded-3xl overflow-hidden shadow-xl aspect-video border border-slate-800 flex flex-col justify-between p-4">
            
            {/* Top Video Overlay */}
            <div className="flex items-center justify-between text-white z-10">
              <span className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md text-[11px] font-semibold border border-slate-700">
                HD Encrypted Stream (P2P WebRTC Demo)
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-[10px] font-bold">Connected</span>
            </div>

            {/* Video Content Placeholder / Feed */}
            <div className="absolute inset-0 flex items-center justify-center">
              {videoOn ? (
                <div className="text-center text-slate-400 space-y-2">
                  <div className="text-6xl animate-pulse">🐄</div>
                  <p className="text-xs font-semibold text-slate-300">Live Video Feed: Patient Ganga (Cow)</p>
                  <p className="text-[11px] text-slate-500">Video streaming simulated in browser sandbox</p>
                </div>
              ) : (
                <div className="text-center text-slate-500">
                  <VideoOff className="w-12 h-12 mx-auto mb-2" />
                  <p>Camera is Muted</p>
                </div>
              )}
            </div>

            {/* Picture-in-Picture Doctor Preview */}
            <div className="absolute bottom-4 right-4 w-28 h-24 rounded-2xl bg-slate-800 border-2 border-slate-700 overflow-hidden shadow-lg flex items-center justify-center text-slate-400 text-center p-2 z-10">
              <div>
                <span className="text-xl block">🩺</span>
                <span className="text-[10px] font-bold text-white block">Dr. Anjali</span>
              </div>
            </div>

            {/* Call Action Bar */}
            <div className="z-10 flex justify-center gap-3">
              <button
                onClick={() => setVideoOn(!videoOn)}
                className={`p-3 rounded-full transition cursor-pointer shadow-lg ${
                  videoOn ? "bg-slate-800 text-white hover:bg-slate-700" : "bg-rose-600 text-white"
                }`}
                title="Toggle Video"
              >
                {videoOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
              </button>

              <button
                onClick={() => setAudioOn(!audioOn)}
                className={`p-3 rounded-full transition cursor-pointer shadow-lg ${
                  audioOn ? "bg-slate-800 text-white hover:bg-slate-700" : "bg-rose-600 text-white"
                }`}
                title="Toggle Mic"
              >
                {audioOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Consultation Chat */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col h-64">
            <h4 className="font-bold text-slate-800 text-xs mb-2 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-emerald-600" /> In-Call Consultation Chat
            </h4>

            <div className="flex-1 overflow-y-auto space-y-2 p-2 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.sender === "Doctor" ? "justify-end" : "justify-start"}`}>
                  <div className={`p-2.5 rounded-2xl max-w-[80%] ${
                    msg.sender === "Doctor" ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-800"
                  }`}>
                    <span className="text-[10px] font-bold block opacity-75">{msg.sender}</span>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                placeholder="Type doctor instructions..."
                className="flex-1 p-2 rounded-xl border border-slate-300 text-xs"
              />
              <button
                onClick={handleSendMessage}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

        </div>

        {/* Right 5 Columns: Clinical Notes & Prescription Builder */}
        <div className="lg:col-span-5 space-y-6">
          
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <FileText className="w-4 h-4 text-blue-600" /> Clinical Notes & Rx Builder
            </h3>

            {/* Diagnosis */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">Primary Diagnosis *</label>
              <input
                type="text"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-emerald-800 bg-emerald-50/50"
              />
            </div>

            {/* Clinical Observations */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">Clinical Observations</label>
              <textarea
                rows={2}
                value={clinicalObservations}
                onChange={(e) => setClinicalObservations(e.target.value)}
                placeholder="Swelling in right rear quarter reduced; body temp 101.8 F..."
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            {/* Prescriptions List */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">Medications to Prescribe</label>
              <div className="space-y-2 mb-3">
                {medications.map((med, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-slate-900 block">{med.medicineName}</span>
                      <span className="text-[11px] text-slate-500">{med.dosage} • {med.frequency} • {med.durationDays} days</span>
                    </div>
                    <button
                      onClick={() => handleRemoveMedication(idx)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add Med Line */}
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Albendazole 100ml / Calcium Gel"
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  className="flex-1 p-2 rounded-xl border border-slate-300 text-xs"
                />
                <button
                  type="button"
                  onClick={handleAddMedication}
                  className="px-3 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-xs"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Doctor Advice */}
            <div>
              <label className="font-bold text-slate-700 block mb-1">General Instructions</label>
              <textarea
                rows={2}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
              />
            </div>

            {/* Complete Consultation Button */}
            <button
              onClick={handleEndAndPrescribe}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              Generate Digital Prescription & End Consult
            </button>
          </div>

          {/* Prescription Generated Confirmation Card */}
          {prescriptionCreated && (
            <div className="p-6 rounded-3xl bg-emerald-50 border-2 border-emerald-300 shadow-md text-emerald-900 space-y-3 animate-in fade-in">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-sm flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> Digital Prescription Issued
                </span>
                <span className="font-mono text-xs font-bold bg-emerald-200 px-2 py-0.5 rounded">
                  QR: {prescriptionCreated.qrCodeToken}
                </span>
              </div>
              <p className="text-xs">
                Prescription linked to <strong>{consultation?.animal?.name || "Patient"}</strong>'s health timeline. Animal owner can now order these medicines with verified prescription badge.
              </p>
              <button
                onClick={() => setActiveTab("dashboard")}
                className="w-full py-2 bg-emerald-600 text-white font-bold rounded-xl text-xs"
              >
                Return to Dashboard
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
