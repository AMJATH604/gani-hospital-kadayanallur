"use client";

import { useState, useCallback } from "react";

type Locale = "en" | "ta";

interface LanguageToggleProps {
  className?: string;
  variant?: "light" | "dark";
}

/**
 * Language toggle — a segmented pill showing both languages.
 * Active language is highlighted; both are always readable.
 */
export default function LanguageToggle({
  className = "",
  variant = "light",
}: LanguageToggleProps) {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("gani-lang") as Locale) || "en";
    }
    return "en";
  });

  const toggle = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocale(next);
      localStorage.setItem("gani-lang", next);
      document.documentElement.setAttribute("data-lang", next);
      window.dispatchEvent(new CustomEvent("langchange", { detail: next }));
    },
    [locale]
  );

  const isDark = variant === "dark";

  return (
    <div
      className={`inline-flex items-center rounded-full text-xs font-semibold overflow-hidden border ${
        isDark ? "border-white/25 bg-white/10" : "border-border bg-card"
      } ${className}`}
    >
      <button
        onClick={() => toggle("en")}
        className={`px-2.5 py-1 transition-colors ${
          locale === "en"
            ? isDark
              ? "bg-white text-primary-dark"
              : "bg-primary text-white"
            : isDark
            ? "text-white/70 hover:text-white"
            : "text-muted hover:text-foreground"
        }`}
        aria-label="Switch to English"
      >
        EN
      </button>
      <button
        onClick={() => toggle("ta")}
        className={`px-2.5 py-1 transition-colors ${
          locale === "ta"
            ? isDark
              ? "bg-white text-primary-dark"
              : "bg-primary text-white"
            : isDark
            ? "text-white/70 hover:text-white"
            : "text-muted hover:text-foreground"
        }`}
        aria-label="Switch to Tamil"
      >
        தமிழ்
      </button>
    </div>
  );
}
