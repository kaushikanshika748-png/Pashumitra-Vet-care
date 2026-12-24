import React, { useState } from "react";
import { useAuth } from "./contexts/AuthContext";
import { useLanguage } from "./contexts/LanguageContext";

// Components
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import DemoQuickBar from "./components/DemoQuickBar";
import FloatingChatbot from "./components/FloatingChatbot";
import LanguageSelectorModal from "./components/LanguageSelectorModal";

// Pages
import LandingPage from "./pages/LandingPage";
import FindVetPage from "./pages/FindVetPage";
import MedicineSearchPage from "./pages/MedicineSearchPage";
import DiseaseSurveillancePage from "./pages/DiseaseSurveillancePage";
import LoginPage from "./pages/LoginPage";
import FarmerDashboard from "./pages/FarmerDashboard";
import VetDashboard from "./pages/VetDashboard";
import SupplierDashboard from "./pages/SupplierDashboard";
import ManufacturerDashboard from "./pages/ManufacturerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import TeleConsultationRoom from "./pages/TeleConsultationRoom";

export default function App() {
  const { user, isAuthenticated, role } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("home");
  const [selectedConsultationId, setSelectedConsultationId] = useState(null);

  const renderDashboardByRole = () => {
    if (!isAuthenticated) {
      return <LoginPage setActiveTab={setActiveTab} />;
    }

    switch (role) {
      case "farmer":
        return (
          <FarmerDashboard
            setActiveTab={setActiveTab}
            setSelectedConsultationId={setSelectedConsultationId}
          />
        );
      case "vet":
        return (
          <VetDashboard
            setActiveTab={setActiveTab}
            setSelectedConsultationId={setSelectedConsultationId}
          />
        );
      case "supplier":
        return <SupplierDashboard setActiveTab={setActiveTab} />;
      case "manufacturer":
        return <ManufacturerDashboard setActiveTab={setActiveTab} />;
      case "admin":
        return <AdminDashboard setActiveTab={setActiveTab} />;
      default:
        return (
          <FarmerDashboard
            setActiveTab={setActiveTab}
            setSelectedConsultationId={setSelectedConsultationId}
          />
        );
    }
  };

  const renderCurrentPage = () => {
    switch (activeTab) {
      case "home":
        return <LandingPage setActiveTab={setActiveTab} />;
      case "vets":
        return <FindVetPage setActiveTab={setActiveTab} />;
      case "medicines":
        return <MedicineSearchPage setActiveTab={setActiveTab} />;
      case "surveillance":
        return <DiseaseSurveillancePage setActiveTab={setActiveTab} />;
      case "login":
        return <LoginPage setActiveTab={setActiveTab} />;
      case "dashboard":
        return renderDashboardByRole();
      case "consultation":
        return (
          <TeleConsultationRoom
            consultationId={selectedConsultationId}
            setActiveTab={setActiveTab}
          />
        );
      default:
        return <LandingPage setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-emerald-500 selection:text-white">
      {/* 1-Click Judge Demo Bar */}
      <DemoQuickBar setActiveTab={setActiveTab} />

      {/* Main Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Dynamic Page Content */}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>

      {/* Voice-First Floating AI Assistant */}
      <FloatingChatbot setActiveTab={setActiveTab} />

      {/* First Screen Language Selector Modal */}
      <LanguageSelectorModal />

      {/* Healthcare & Team Footer */}
      <Footer />
    </div>
  );
}
