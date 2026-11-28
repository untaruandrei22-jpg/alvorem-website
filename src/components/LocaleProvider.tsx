"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type Locale = "en" | "ro";

type LocaleContextValue = {
  locale: Locale;
  routeLocale?: Locale;
  setLocale: (locale: Locale) => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);
const STORAGE_KEY = "alvorem-locale";

export function LocaleProvider({ children, routeLocale }: { children: React.ReactNode; routeLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    if (routeLocale) {
      document.documentElement.lang = routeLocale;
      document.documentElement.dataset.locale = routeLocale;
      return;
    }
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "en" || stored === "ro") {
        // The server-safe initial locale is English; hydrate the persisted browser preference after mount.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLocaleState(stored);
        document.documentElement.lang = stored;
        document.documentElement.dataset.locale = stored;
        return;
      }
    } catch {
      // Keep English as the safe default when storage is unavailable.
    }

    document.documentElement.lang = "en";
    document.documentElement.dataset.locale = "en";
  }, [routeLocale]);

  function setLocale(nextLocale: Locale) {
    setLocaleState(nextLocale);
    document.documentElement.lang = nextLocale;
    document.documentElement.dataset.locale = nextLocale;

    try {
      window.localStorage.setItem(STORAGE_KEY, nextLocale);
    } catch {
      // Language switching still works for the current session.
    }
  }

  const value = useMemo(() => ({ locale: routeLocale ?? locale, routeLocale, setLocale }), [locale, routeLocale]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }
  return context;
}
