"use client";

import { createContext, useContext, useEffect, useState } from "react";

const Ctx = createContext(null);

export function LangThemeProvider({ children }) {
  const [lang, setLang] = useState("en");

  useEffect(() => {
    const saved = window.localStorage.getItem("apk_lang");
    if (saved) setLang(saved);
  }, []);

  const toggleLang = () =>
    setLang((l) => {
      const next = l === "en" ? "hi" : "en";
      window.localStorage.setItem("apk_lang", next);
      return next;
    });

  return <Ctx.Provider value={{ lang, toggleLang }}>{children}</Ctx.Provider>;
}

export function useLangTheme() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useLangTheme must be used within LangThemeProvider");
  return ctx;
}
