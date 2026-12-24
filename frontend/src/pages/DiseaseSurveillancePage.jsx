import React, { useState, useEffect } from "react";
import { api } from "../services/api";
import { useLanguage } from "../contexts/LanguageContext";
import {
  AlertTriangle,
  Activity,
  MapPin,
  TrendingUp,
  ShieldAlert,
  Calendar,
  Sparkles,
  Info
} from "lucide-react";

export default function DiseaseSurveillancePage() {
  const { t, language } = useLanguage();
  const [alerts, setAlerts] = useState([]);
  const [surveillance, setSurveillance] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [alertRes, survRes] = await Promise.all([
        api.getOutbreakAlerts(),
        api.getDiseaseSurveillance()
      ]);

      if (alertRes.success) setAlerts(alertRes.alerts);
      if (survRes.success) setSurveillance(survRes);
    } catch (err) {
      console.warn(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-xs sm:text-sm">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-red-900 via-rose-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-2 text-rose-300 text-xs font-bold uppercase tracking-wider mb-1">
          <ShieldAlert className="w-4 h-4" /> Animal Disease Surveillance System
        </div>
        <h1 className="text-2xl sm:text-3xl font-black">
          {language === "hi" ? "रोग निगरानी एवं प्रकोप चेतावनी प्रणाली" : "Disease Surveillance & Outbreak Alert System"}
        </h1>
        <p className="text-xs text-rose-100 mt-1 max-w-2xl leading-relaxed">
          Automated anomaly detection comparing rolling 7-day disease incidence against historical 30-day baseline to predict and mitigate epidemic surges.
        </p>

        {/* Prototype Disclaimer */}
        <div className="mt-4 inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-black/30 border border-white/10 text-rose-200 text-[11px]">
          <Info className="w-3.5 h-3.5 text-amber-400" />
          <span>Analytics-assisted surveillance for veterinary health authorities (Not an official gazette declaration)</span>
        </div>
      </div>

      {/* Active Outbreak Alerts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-rose-600" />
            Active Regional Outbreak Warnings ({alerts.length})
          </h2>
          <span className="text-xs text-slate-500 font-medium">Auto-generated via statistical anomaly detection</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((al) => (
            <div
              key={al._id}
              className="p-6 rounded-3xl bg-white border-2 border-rose-200 shadow-sm hover:shadow-md transition space-y-3 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 px-3 py-1 bg-rose-600 text-white font-bold text-[10px] uppercase rounded-bl-xl tracking-wider">
                {al.alertLevel} Alert
              </div>

              <div>
                <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-600" /> {al.district}, {al.state}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">{al.diseaseName}</h3>
              </div>

              {/* Anomaly Surge Indicator */}
              <div className="grid grid-cols-3 gap-2 bg-rose-50 p-3 rounded-2xl text-center">
                <div>
                  <span className="text-[10px] text-rose-700 font-semibold block uppercase">Baseline</span>
                  <span className="font-bold text-slate-800 text-sm">{al.baselineCases} cases</span>
                </div>
                <div>
                  <span className="text-[10px] text-rose-700 font-semibold block uppercase">Recent (7d)</span>
                  <span className="font-bold text-rose-700 text-sm">{al.recentCases} cases</span>
                </div>
                <div>
                  <span className="text-[10px] text-rose-700 font-semibold block uppercase">Surge Spike</span>
                  <span className="font-black text-rose-900 text-sm">+{al.percentageSurge}%</span>
                </div>
              </div>

              <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <span className="font-bold block text-slate-900 mb-0.5">🛡️ Recommended Veterinary Action:</span>
                {al.recommendedAction}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-100">
                <span>AI Confidence: <strong className="text-emerald-700">{al.aiConfidence}%</strong></span>
                <span>Generated: {new Date(al.generatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Disease Hotspots & Species Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Hotspots List */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-rose-600" /> Recent Field Case Hotspots
          </h3>
          <p className="text-xs text-slate-500">Live reporting from veterinary hospitals and field clinicians</p>

          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {surveillance?.hotspots?.map((hp, idx) => (
              <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-800">{hp.diseaseName}</span>
                  <p className="text-xs text-slate-500">Species: {hp.animalSpecies} • Location: {hp.district}, {hp.state}</p>
                </div>
                <div className="text-right">
                  <span className="font-black text-rose-600">{hp.caseCount} cases</span>
                  <span className="text-[10px] text-slate-400 block">{new Date(hp.reportDate).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Species Breakdown */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-600" /> Cases by Animal Species
          </h3>
          <p className="text-xs text-slate-500">Distribution of infections across domestic livestock & pets</p>

          <div className="space-y-3">
            {surveillance?.speciesBreakdown?.map((sp, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span>{sp._id || "Other"}</span>
                  <span>{sp.count} cases</span>
                </div>
                <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-600 h-2.5 rounded-full"
                    style={{ width: `${Math.min(100, (sp.count / 40) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
