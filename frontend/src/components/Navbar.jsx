import React, { useState, useEffect } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { useAuth } from "../contexts/AuthContext";
import { Bell, Globe, User, LogOut, ChevronDown, Stethoscope, Pill, AlertTriangle, MessageSquare, ShieldCheck, Home } from "lucide-react";
import NotificationDropdown from "./NotificationDropdown";

export default function Navbar({ activeTab, setActiveTab }) {
  const { language, setLanguage, t, setShowLanguageModal } = useLanguage();
  const { user, isAuthenticated, logout, demoLogin } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);

  const roleColors = {
    farmer: "bg-emerald-100 text-emerald-800 border-emerald-300",
    vet: "bg-blue-100 text-blue-800 border-blue-300",
    supplier: "bg-amber-100 text-amber-800 border-amber-300",
    manufacturer: "bg-purple-100 text-purple-800 border-purple-300",
    admin: "bg-rose-100 text-rose-800 border-rose-300"
  };

  const roleLabels = {
    farmer: t("roleFarmer"),
    vet: t("roleVet"),
    supplier: t("roleSupplier"),
    manufacturer: t("roleManufacturer"),
    admin: t("roleAdmin")
  };

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab("home")}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white font-bold text-xl shadow-md">
              🐾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-slate-900 tracking-tight">{t("appName")}</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                  Veterinary Care
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden sm:block">Smart Veterinary & Medicine System</p>
            </div>
          </div>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            <button
              onClick={() => setActiveTab("home")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors ${
                activeTab === "home" ? "bg-emerald-50 text-emerald-700 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Home className="w-4 h-4" />
              {t("home")}
            </button>

            <button
              onClick={() => setActiveTab("vets")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors ${
                activeTab === "vets" ? "bg-emerald-50 text-emerald-700 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              {t("findVet")}
            </button>

            <button
              onClick={() => setActiveTab("medicines")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors ${
                activeTab === "medicines" ? "bg-emerald-50 text-emerald-700 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Pill className="w-4 h-4" />
              {t("findMedicine")}
            </button>

            <button
              onClick={() => setActiveTab("surveillance")}
              className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors ${
                activeTab === "surveillance" ? "bg-emerald-50 text-emerald-700 font-semibold" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              {t("diseaseAlerts")}
            </button>

            {isAuthenticated && (
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors ${
                  activeTab === "dashboard" ? "bg-emerald-600 text-white font-semibold shadow-sm" : "text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />
                {t("dashboard")}
              </button>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Language Switcher */}
            <div className="relative">
              <button
                onClick={() => setShowLanguageModal(true)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
                title="Change Language"
              >
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                <span>{language === "hi" ? "हिन्दी" : "English"}</span>
              </button>
            </div>

            {/* Notification Bell */}
            {isAuthenticated && (
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 relative transition"
                  title={t("notifications")}
                >
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                </button>
                {showNotifications && <NotificationDropdown onClose={() => setShowNotifications(false)} />}
              </div>
            )}

            {/* Auth / Demo Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition text-left"
                >
                  <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
                    {user?.name?.charAt(0) || "U"}
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[110px]">{user?.name}</p>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${roleColors[user?.role] || "bg-slate-100"}`}>
                      {roleLabels[user?.role] || user?.role}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="font-bold text-slate-900">{user?.name}</p>
                      <p className="text-slate-500 truncate">{user?.email}</p>
                    </div>
                    <button
                      onClick={() => { setActiveTab("dashboard"); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-50 font-medium text-slate-700 flex items-center gap-2"
                    >
                      <ShieldCheck className="w-4 h-4 text-emerald-600" /> {t("dashboard")}
                    </button>
                    <button
                      onClick={() => { logout(); setShowUserMenu(false); setActiveTab("home"); }}
                      className="w-full text-left px-4 py-2 hover:bg-rose-50 font-medium text-rose-600 flex items-center gap-2 border-t border-slate-100"
                    >
                      <LogOut className="w-4 h-4" /> {t("logout")}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActiveTab("login")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition"
                >
                  {t("login")}
                </button>
                <button
                  onClick={() => setActiveTab("login")}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 shadow-sm transition"
                >
                  {t("demoLogin")}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
