import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Check, Sparkles, Globe } from "lucide-react";

export default function LanguageSelectorModal() {
  const { language, setLanguage, showLanguageModal, setShowLanguageModal, t } = useLanguage();

  if (!showLanguageModal) return null;

  const languages = [
    { code: "hi", name: "हिन्दी", sub: "Hindi", script: "अ", region: "उत्तर भारत (North India)" },
    { code: "en", name: "English", sub: "English", script: "A", region: "Pan-India / Global" },
    { code: "pa", name: "ਪੰਜਾਬੀ", sub: "Punjabi (Ready)", script: "ੳ", region: "Punjab & Haryana", disabled: true },
    { code: "bn", name: "বাংলা", sub: "Bengali (Ready)", script: "অ", region: "West Bengal & Tripura", disabled: true },
    { code: "mr", name: "मराठी", sub: "Marathi (Ready)", script: "म", region: "Maharashtra", disabled: true },
    { code: "ta", name: "தமிழ்", sub: "Tamil (Ready)", script: "த", region: "Tamil Nadu", disabled: true }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full border border-slate-100 overflow-hidden">
        
        {/* Header Banner */}
        <div className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white p-6 text-center relative">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md mb-3 text-3xl shadow-inner">
            🐾
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">Welcome to Pashumitra</h2>
          <p className="text-emerald-100 text-xs sm:text-sm mt-1 font-medium">
            Your Smart Veterinary Healthcare Companion
          </p>
          <p className="text-[11px] text-emerald-200 mt-2 italic">
            Smart Veterinary Care Platform • Team StellarMinds
          </p>
        </div>

        {/* Prompt */}
        <div className="p-6">
          <div className="text-center mb-5">
            <h3 className="text-base font-bold text-slate-800 flex items-center justify-center gap-2">
              <Globe className="w-4 h-4 text-emerald-600" />
              Select your preferred language / अपनी भाषा चुनें
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Optimized for rural accessibility, voice queries, and field veterinarians.
            </p>
          </div>

          {/* Language Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {languages.map((lang) => {
              const isSelected = language === lang.code;
              return (
                <button
                  key={lang.code}
                  disabled={lang.disabled}
                  onClick={() => setLanguage(lang.code)}
                  className={`relative p-4 rounded-xl border-2 text-left transition-all flex items-center gap-3.5 ${
                    lang.disabled
                      ? "opacity-40 border-slate-200 bg-slate-50 cursor-not-allowed"
                      : isSelected
                      ? "border-emerald-600 bg-emerald-50/70 shadow-sm"
                      : "border-slate-200 hover:border-emerald-300 hover:bg-slate-50 cursor-pointer"
                  }`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-xl shadow-2xs ${
                    isSelected ? "bg-emerald-600 text-white" : "bg-slate-100 text-slate-800"
                  }`}>
                    {lang.script}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-base">{lang.name}</span>
                      {isSelected && <Check className="w-4 h-4 text-emerald-600" />}
                    </div>
                    <span className="text-xs text-slate-500 block leading-tight">{lang.sub}</span>
                    <span className="text-[10px] text-emerald-700 font-medium block mt-0.5">{lang.region}</span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-400">
              ✓ Language preference is automatically saved and can be switched anytime from the header.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
