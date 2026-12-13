"use client";

import Link from "next/link";
import { useLangTheme } from "./LangThemeProvider";
import { useStats } from "./stats";

const TICKER =
  "🚩 Is double texting a red flag?  •  🍛 Biryani without aloo?  •  🎬 Rewatch or something new?  •  💬 Voice notes: yes or crime?  •  ";

export default function Header() {
  const { lang, toggleLang } = useLangTheme();
  const { votes } = useStats();

  return (
    <>
      <div className="ticker" aria-hidden="true">
        <div>{TICKER.repeat(4)}</div>
      </div>
      <header className="wrap site-head">
        <Link href="/" className="logo">
          Aapko Kya
          <br />
          <b>Lagta Hai?</b>
        </Link>
        <div className="head-tools">
          <span className="pill">🔥 {votes} streak</span>
          <button className="pill" onClick={toggleLang} aria-label="Switch question language">
            {lang === "en" ? "हिंदी" : "English"}
          </button>
        </div>
      </header>
    </>
  );
}
