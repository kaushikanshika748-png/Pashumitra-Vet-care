import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import { LogIn, UserPlus, Sparkles, Shield, UserCheck, ArrowRight } from "lucide-react";

export default function LoginPage({ setActiveTab }) {
  const { login, register, demoLogin, loading } = useAuth();
  const { t, language } = useLanguage();

  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("farmer");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isRegister) {
        await register({ name, email, password, phone, role });
      } else {
        await login(email, password);
      }
      setActiveTab("dashboard");
    } catch (err) {
      setError(err.message || "Authentication failed");
    }
  };

  const handleDemo = async (roleName) => {
    setError("");
    try {
      await demoLogin(roleName);
      setActiveTab("dashboard");
    } catch (err) {
      setError(err.message || "Demo login failed");
    }
  };

  const demoAccounts = [
    { role: "farmer", label: "👨‍🌾 Animal Owner", email: "farmer@pashumitra.in", desc: "View cattle, book vet, order medicines" },
    { role: "vet", label: "🩺 Veterinarian", email: "vet@pashumitra.in", desc: "OCR digitization, tele-consultation, prescriptions" },
    { role: "supplier", label: "💊 Pharmacy / Supplier", email: "supplier@pashumitra.in", desc: "Live stock inventory, home delivery orders" },
    { role: "manufacturer", label: "🏭 Pharma Manufacturer", email: "manufacturer@pashumitra.in", desc: "Disease trends & AI demand forecasting" },
    { role: "admin", label: "⚙️ System Administrator", email: "admin@pashumitra.in", desc: "User verification, disease alerts & audit logs" }
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        
        {/* Left Column: Form */}
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-wider mb-2">
            <Shield className="w-4 h-4" /> Pashumitra Secure Access
          </div>

          <h2 className="text-2xl font-black text-slate-900">
            {isRegister ? "Create Pashumitra Account" : "Sign in to your Account"}
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Access animal healthcare, live medicine search, and tele-consultations.
          </p>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
            {isRegister && (
              <>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Ramesh Kumar / Dr. Anjali Singh"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile Phone (10 digits)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 9876500001"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Select Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 bg-white"
                  >
                    <option value="farmer">Animal Owner</option>
                    <option value="vet">Veterinarian (Doctor)</option>
                    <option value="supplier">Pharmacy / Medicine Supplier</option>
                    <option value="manufacturer">Pharmaceutical Manufacturer</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-sm shadow-md hover:from-emerald-700 hover:to-teal-700 transition flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isRegister ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
              {loading ? "Processing..." : isRegister ? "Create Account" : "Sign In"}
            </button>

            <div className="pt-3 text-center">
              <button
                type="button"
                onClick={() => { setIsRegister(!isRegister); setError(""); }}
                className="text-emerald-700 font-bold hover:underline"
              >
                {isRegister ? "Already have an account? Sign In" : "New to Pashumitra? Register Now"}
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: 1-Click Demo Accounts */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-3xl p-8 border border-slate-800 shadow-xl">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" /> Pashumitra Demo Hub
          </div>

          <h3 className="text-xl font-black text-white">
            1-Click Demo Logins
          </h3>
          <p className="text-xs text-slate-400 mt-1 mb-6">
            Use the pre-configured demo accounts — jump straight into any stakeholder dashboard with preloaded realistic data:
          </p>

          <div className="space-y-3">
            {demoAccounts.map((item) => (
              <button
                key={item.role}
                onClick={() => handleDemo(item.role)}
                className="w-full p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 text-left transition flex items-center justify-between group cursor-pointer"
              >
                <div>
                  <span className="font-bold text-sm text-emerald-300 group-hover:text-white transition">
                    {item.label}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.desc}</p>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 block">Login: {item.email} (demo123)</span>
                </div>
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-slate-950 transition">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-400 text-center">
            Password for all seeded accounts is <code className="text-emerald-400">demo123</code>
          </div>
        </div>

      </div>
    </div>
  );
}
