import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { Sparkles, Shield, UserCheck } from "lucide-react";

export default function DemoQuickBar({ setActiveTab }) {
  const { demoLogin, user, role } = useAuth();

  const handleQuickLogin = async (targetRole) => {
    try {
      await demoLogin(targetRole);
      setActiveTab("dashboard");
    } catch (err) {
      console.error(err);
    }
  };

  const roles = [
    { role: "farmer", label: "👨‍🌾 Animal Owner", desc: "Animals, Prescriptions & Booking" },
    { role: "vet", label: "🩺 Veterinarian", desc: "OCR Digitization & Tele-Clinic" },
    { role: "supplier", label: "💊 Pharmacy Supplier", desc: "Live Inventory & Delivery" },
    { role: "manufacturer", label: "🏭 Pharma Manufacturer", desc: "Disease Trends & Forecasting" },
    { role: "admin", label: "⚙️ Administrator", desc: "User Verification & Audit Trail" }
  ];

  return (
    <aside aria-label="Demo Bar" className="bg-slate-900 text-white border-b border-slate-800 px-4 py-2 text-xs">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-bold text-amber-400 tracking-wide flex items-center gap-1 uppercase text-[11px]">
            <Sparkles className="w-3.5 h-3.5" /> Pashumitra Demo:
          </span>
          <span className="text-slate-300 hidden md:inline text-[11px]">Click any role to log in with pre-seeded data:</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {roles.map((r) => {
            const isCurrent = user && role === r.role;
            return (
              <button
                key={r.role}
                onClick={() => handleQuickLogin(r.role)}
                className={`px-2.5 py-1 rounded-md font-semibold text-[11px] transition-all flex items-center gap-1 ${
                  isCurrent
                    ? "bg-emerald-500 text-slate-950 shadow-xs ring-1 ring-white"
                    : "bg-slate-800 text-slate-200 hover:bg-slate-700 hover:text-white"
                }`}
                title={r.desc}
              >
                {r.label}
                {isCurrent && <UserCheck className="w-3 h-3 text-slate-950" />}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
