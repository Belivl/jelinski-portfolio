import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { translations } from "./translations";
import type { Language } from "./translations";
import { detectBrowserLanguage } from "./languageDetection";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations.en;
  /** The other language to offer in the language bar, or null once the visitor has chosen. */
  suggestedLanguage: Language | null;
  /** Keep the current language and hide the language bar for good. */
  dismissSuggestion: () => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Detection runs once per page load; a saved choice always wins over it.
  const [initial] = useState(() => {
    const saved = localStorage.getItem("language");
    if (saved === "en" || saved === "pl") return { language: saved as Language, suggest: null };
    return detectBrowserLanguage();
  });
  const [language, setLanguageState] = useState<Language>(initial.language);
  const [suggestedLanguage, setSuggestedLanguage] = useState<Language | null>(initial.suggest);

  // Keep <html lang> in step with the UI language (screen readers, hyphenation, translate prompts).
  // The only place that sets it (Helmet's htmlAttributes removes the attribute under React 19).
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    localStorage.setItem("language", lang);
    setLanguageState(lang);
    setSuggestedLanguage(null);
  };

  const dismissSuggestion = () => setLanguage(language);

  const value = {
    language,
    setLanguage,
    t: translations[language],
    suggestedLanguage,
    dismissSuggestion,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
