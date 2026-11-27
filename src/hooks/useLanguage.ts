"use client";

import { useState, useEffect, useCallback } from "react";

type Locale = "en" | "ta";

/**
 * Hook to subscribe to language changes.
 * Returns current locale and a helper to pick between en/ta strings.
 */
export function useLanguage() {
  const [locale, setLocale] = useState<Locale>("en");

  useEffect(() => {
    // Read initial value
    const stored = localStorage.getItem("gani-lang") as Locale | null;
    const docLang = document.documentElement.getAttribute("data-lang") as Locale | null;
    const initial = stored || docLang || "en";
    setLocale(initial);

    // Listen for toggle events from LanguageToggle component
    const handler = (e: Event) => {
      const lang = (e as CustomEvent<Locale>).detail;
      setLocale(lang);
    };
    window.addEventListener("langchange", handler);
    return () => window.removeEventListener("langchange", handler);
  }, []);

  /**
   * Pick the right string based on current locale.
   * t("Hello", "வணக்கம்") → returns Tamil text if locale is "ta"
   */
  const t = useCallback(
    (en: string, ta?: string) => {
      if (locale === "ta" && ta) return ta;
      return en;
    },
    [locale]
  );

  return { locale, t };
}
