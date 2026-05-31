"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type Lang = "ta" | "en";

interface LangContextType {
  lang: Lang;
  toggleLang: () => void;
  t: (ta: string, en: string) => string;
}

const LangContext = createContext<LangContextType>({
  lang: "ta",
  toggleLang: () => {},
  t: (ta) => ta,
});

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("murugan-lang") as Lang;
    if (saved === "en" || saved === "ta") setLang(saved);
  }, []);

  function toggleLang() {
    setLang((prev) => {
      const next = prev === "ta" ? "en" : "ta";
      localStorage.setItem("murugan-lang", next);
      return next;
    });
  }

  function t(ta: string, en: string) {
    return lang === "ta" ? ta : en;
  }

  return (
    <LangContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  return useContext(LangContext);
}
