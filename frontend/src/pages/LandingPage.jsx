import React, { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import {
  Stethoscope,
  Pill,
  Camera,
  MessageSquare,
  Calendar,
  Activity,
  PlusCircle,
  Truck,
  ShieldCheck,
  TrendingUp,
  Award,
  Users,
  MapPin,
  ChevronRight,
  Sparkles
} from "lucide-react";

export default function LandingPage({ setActiveTab }) {
  const { t, language } = useLanguage();
  const { isAuthenticated, user, demoLogin } = useAuth();
  const [stats, setStats] = useState({
    animals: 4,
    caseSheets: 3,
    vets: 3,
    suppliers: 3,
    orders: 1,
    alerts: 2
  });

  useEffect(() => {
    api.getStats()
      .then((res) => {
        if (res.success) setStats(res.stats);
      })
      .catch((err) => console.warn(err));
  }, []);

  const quickActions = [
    { id: "farmer-add", icon: PlusCircle, label: t("qaAddAnimal"), desc: "Register cow, buffalo, pet, goat", color: "from-emerald-500 to-teal-600", action: () => { if (isAuthenticated) { setActiveTab("dashboard"); } else { setActiveTab("login"); } } },
    { id: "find-vet", icon: Stethoscope, label: t("qaFindVet"), desc: "Registered vets & tele-consultation", color: "from-blue-500 to-indigo-600", action: () => setActiveTab("vets") },
    { id: "ocr-upload", icon: Camera, label: t("qaUploadCase"), desc: "OCR digitization of case sheets", color: "from-amber-500 to-orange-600", action: () => { demoLogin("vet"); setActiveTab("dashboard"); } },
    { id: "find-medicine", icon: Pill, label: t("qaFindMedicine"), desc: "Check live stock on map", color: "from-rose-500 to-pink-600", action: () => setActiveTab("medicines") },
    { id: "order-medicine", icon: Truck, label: t("qaOrderMedicine"), desc: "Home delivery & store pickup", color: "from-cyan-500 to-blue-600", action: () => setActiveTab("medicines") },
    { id: "chat-ai", icon: MessageSquare, label: t("qaChatWithMe"), desc: "Voice-first rural AI assistant", color: "from-purple-500 to-violet-600", action: () => { const btn = document.querySelector('button[title*="Chat"]'); if (btn) btn.click(); } },
    { id: "book-consult", icon: Calendar, label: t("qaBookConsult"), desc: "Instant tele-consultation slots", color: "from-teal-500 to-emerald-600", action: () => setActiveTab("vets") },
    { id: "disease-alerts", icon: Activity, label: t("qaHealthInsights"), desc: "Surveillance & outbreak alerts", color: "from-red-500 to-orange-600", action: () => setActiveTab("surveillance") }
  ];

  return (
    <div className="space-y-16 pb-12">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-emerald-900 via-slate-900 to-slate-950 text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 rounded-b-3xl shadow-xl">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-semibold text-xs mb-6 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              Smart Veterinary Care Platform
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight sm:leading-none">
              <span className="text-white">Pashumitra</span>{" "}
              <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
                पशुमित्र
              </span>
            </h1>

            <p className="mt-4 text-lg sm:text-xl text-slate-300 font-medium leading-relaxed">
              {t("tagline")}
            </p>

            <p className="mt-2 text-sm text-slate-400 max-w-xl mx-auto">
              Connecting Animal Owners ↔ Veterinarians ↔ Pharmacies ↔ Manufacturers ↔ Admin into an integrated digital veterinary ecosystem.
            </p>

            {/* Hero CTAs */}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setActiveTab("vets")}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition flex items-center gap-2 cursor-pointer"
              >
                <Stethoscope className="w-4 h-4" />
                {t("qaFindVet")}
              </button>

              <button
                onClick={() => setActiveTab("medicines")}
                className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 font-bold text-sm transition flex items-center gap-2 cursor-pointer"
              >
                <Pill className="w-4 h-4 text-emerald-400" />
                {t("qaFindMedicine")}
              </button>

              <button
                onClick={() => { demoLogin("farmer"); setActiveTab("dashboard"); }}
                className="px-6 py-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-300 font-bold text-sm transition flex items-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                {t("demoLogin")}
              </button>
            </div>
          </div>

          {/* Live Platform KPI Metrics */}
          <div className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: "Animals Registered", value: `${stats.animals}+`, icon: "🐄" },
              { label: "Case Sheets Digitized", value: `${stats.caseSheets}+`, icon: "📋" },
              { label: "Registered Doctors", value: `${stats.vets}`, icon: "🩺" },
              { label: "Active Pharmacies", value: `${stats.suppliers}`, icon: "💊" },
              { label: "Orders Fulfilled", value: `${stats.orders}`, icon: "📦" },
              { label: "Active Outbreak Alerts", value: `${stats.alerts}`, icon: "⚠️" }
            ].map((stat, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center backdrop-blur-xs">
                <span className="text-2xl block mb-1">{stat.icon}</span>
                <span className="text-xl sm:text-2xl font-black text-white">{stat.value}</span>
                <p className="text-[11px] text-slate-400 font-medium leading-tight mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Action Navigation Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-900">
            {language === "hi" ? "त्वरित कार्य (Quick Actions)" : "Quick Services"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Tap any service to interact directly with the veterinary platform
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <div
                key={qa.id}
                onClick={qa.action}
                className="group relative bg-white rounded-2xl p-5 border border-slate-200 shadow-2xs hover:shadow-lg hover:border-emerald-400 transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${qa.color} text-white flex items-center justify-center shadow-md mb-3 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-700 transition-colors">
                    {qa.label}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {qa.desc}
                  </p>
                </div>
                <div className="mt-4 flex items-center text-xs font-bold text-emerald-600 gap-1 group-hover:translate-x-1 transition-transform">
                  <span>Open</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* The Veterinary Value Chain Infographic */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 to-emerald-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl border border-emerald-900">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-800">
              Integrated Veterinary Care & Medicine Network
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-3">
              {t("valueChainTitle")}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2">
              {t("valueChainSub")}
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 relative">
            {[
              { step: "1", title: t("vcStep1"), icon: "🐾", desc: "Digital animal profile & OCR case sheets" },
              { step: "2", title: t("vcStep2"), icon: "📈", desc: "Real-time diagnosis aggregation by district" },
              { step: "3", title: t("vcStep3"), icon: "💊", desc: "Prescription-driven medicine demand modeling" },
              { step: "4", title: t("vcStep4"), icon: "🗺️", desc: "Live supplier inventory on interactive map" },
              { step: "5", title: t("vcStep5"), icon: "📦", desc: "Pickup or home delivery with live tracker" },
              { step: "6", title: t("vcStep6"), icon: "🏭", desc: "AI demand forecast & production advisory" }
            ].map((vc, idx) => (
              <div key={idx} className="bg-white/5 border border-white/10 rounded-2xl p-4 text-center relative flex flex-col justify-between hover:bg-white/10 transition">
                <div className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 font-black text-xs flex items-center justify-center mx-auto mb-2">
                  {vc.step}
                </div>
                <div className="text-2xl mb-1">{vc.icon}</div>
                <h4 className="font-bold text-xs text-white mb-1">{vc.title}</h4>
                <p className="text-[10px] text-slate-400 leading-snug">{vc.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stakeholder Value Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-900">
            {language === "hi" ? "हितधारक लाभ (Stakeholder Benefits)" : "Ecosystem Stakeholders"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Built for rural livestock owners, licensed veterinarians, and the pharmaceutical industry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:border-emerald-400 transition">
            <div className="text-3xl mb-3">👨‍🌾</div>
            <h3 className="font-bold text-slate-900 text-base mb-1">{t("roleFarmer")}</h3>
            <ul className="text-xs text-slate-600 space-y-2 mt-3">
              <li>✓ Instant tele-consultations from home</li>
              <li>✓ Check nearby medicine stock on map</li>
              <li>✓ Order medicines with home delivery</li>
              <li>✓ Hindi voice AI assistant for quick triage</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:border-blue-400 transition">
            <div className="text-3xl mb-3">🩺</div>
            <h3 className="font-bold text-slate-900 text-base mb-1">{t("roleVet")}</h3>
            <ul className="text-xs text-slate-600 space-y-2 mt-3">
              <li>✓ OCR digitization of paper case sheets</li>
              <li>✓ Digital health record timeline for patients</li>
              <li>✓ Conduct online tele-consultations</li>
              <li>✓ Issue QR-coded digital prescriptions</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:border-amber-400 transition">
            <div className="text-3xl mb-3">💊</div>
            <h3 className="font-bold text-slate-900 text-base mb-1">{t("roleSupplier")}</h3>
            <ul className="text-xs text-slate-600 space-y-2 mt-3">
              <li>✓ Real-time inventory & low-stock alerts</li>
              <li>✓ Manage home delivery & pickup orders</li>
              <li>✓ Live visibility to animal owners & vets within 30km</li>
              <li>✓ Local disease demand pattern tracking</li>
            </ul>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-2xs hover:border-purple-400 transition">
            <div className="text-3xl mb-3">🏭</div>
            <h3 className="font-bold text-slate-900 text-base mb-1">{t("roleManufacturer")}</h3>
            <ul className="text-xs text-slate-600 space-y-2 mt-3">
              <li>✓ Anonymized disease surveillance trends</li>
              <li>✓ AI-assisted medicine demand forecasting</li>
              <li>✓ District-level shortage ratio intelligence</li>
              <li>✓ Optimize production batches to prevent stockouts</li>
            </ul>
          </div>
        </div>
      </section>

    </div>
  );
}
