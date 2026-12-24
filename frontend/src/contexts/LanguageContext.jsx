import React, { createContext, useContext, useState, useEffect } from "react";
import { translations } from "../i18n/translations";

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguageState] = useState(() => {
    return localStorage.getItem("pashumitra_lang") || "en";
  });

  const [hasChosenLanguage, setHasChosenLanguage] = useState(() => {
    return !!localStorage.getItem("pashumitra_lang_selected");
  });

  const [showLanguageModal, setShowLanguageModal] = useState(!hasChosenLanguage);

  const setLanguage = (lang) => {
    setLanguageState(lang);
    setHasChosenLanguage(true);
    localStorage.setItem("pashumitra_lang", lang);
    localStorage.setItem("pashumitra_lang_selected", "true");
    setShowLanguageModal(false);
  };

  const t = (key) => {
    const langDict = translations[language] || translations.en;
    return langDict[key] || translations.en[key] || key;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        showLanguageModal,
        setShowLanguageModal
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
