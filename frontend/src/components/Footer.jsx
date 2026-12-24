import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { Heart, ShieldCheck, PhoneCall } from "lucide-react";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 mt-20 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 text-white font-bold text-lg mb-2">
              <span>🐾 {t("appName")}</span>
            </div>
            <p className="text-slate-400 max-w-sm mb-4 leading-relaxed">
              {t("subTitle")}
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-slate-800 text-emerald-400 font-mono text-[11px] border border-slate-700">
              <ShieldCheck className="w-3.5 h-3.5" /> Smart Veterinary Care Platform
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Ecosystem Links</h4>
            <ul className="space-y-2 text-slate-400">
              <li>{t("roleFarmer")}</li>
              <li>{t("roleVet")}</li>
              <li>{t("roleSupplier")}</li>
              <li>{t("roleManufacturer")}</li>
              <li>{t("roleAdmin")}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold mb-3 uppercase tracking-wider text-[11px]">Emergency Support</h4>
            <p className="text-slate-400 mb-2">Rural Veterinary Helpline & Mobile Camp Coordination:</p>
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <PhoneCall className="w-4 h-4" /> 1800-VET-CARE (Demo)
            </div>
            <p className="text-[10px] text-slate-500 mt-3">
              Pashumitra • Integrated Veterinary Care Platform
            </p>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center text-slate-500 text-[11px] gap-2">
          <p>© 2026 Pashumitra. Built for connected veterinary care.</p>
          <p className="flex items-center gap-1">
            Empowering rural livestock healthcare with <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> & AI
          </p>
        </div>
      </div>
    </footer>
  );
}
