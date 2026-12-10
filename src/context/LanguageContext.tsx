"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";

export type Language = "vi" | "en";

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "vi",
  setLang: () => {},
  toggleLang: () => {},
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = "vi";
  }, []);

  return (
    <LanguageContext.Provider
      value={{
        lang: "vi",
        setLang: () => {},
        toggleLang: () => {},
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
