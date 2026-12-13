"use client";

import { useSyncExternalStore } from "react";
import { darkPreference, themePreference, themePreferences, themeStorageKey, type ThemePreference } from "@/lib/appearance";
import type { Locale } from "./model";
import style from "./showroom.module.css";

const themeChanged = "alvorem-themechange";

function currentPreference() {
  return themePreference(document.documentElement.dataset.themePreference);
}

function applyTheme(preference: ThemePreference, systemDark: boolean) {
  const root = document.documentElement;
  root.dataset.themePreference = preference;
  root.dataset.theme = preference === "system" ? (systemDark ? "dark" : "light") : preference;
}

function subscribe(notify: () => void) {
  const system = window.matchMedia(darkPreference);
  const systemChanged = () => applyTheme(currentPreference(), system.matches);
  const storageChanged = (event: StorageEvent) => {
    if (event.key !== themeStorageKey && event.key !== null) return;
    applyTheme(themePreference(event.newValue), system.matches);
    notify();
  };
  window.addEventListener(themeChanged, notify);
  window.addEventListener("storage", storageChanged);
  system.addEventListener("change", systemChanged);
  systemChanged();
  return () => {
    window.removeEventListener(themeChanged, notify);
    window.removeEventListener("storage", storageChanged);
    system.removeEventListener("change", systemChanged);
  };
}

const serverPreference = () => null;
const choices = {
  en: { label: "Color theme", system: "System", light: "Light", dark: "Dark" },
  ro: { label: "Temă de culoare", system: "Sistem", light: "Luminoasă", dark: "Întunecată" },
};

export function ThemeSelector({ locale }: { locale: Locale }) {
  const preference = useSyncExternalStore(subscribe, currentPreference, serverPreference);
  const copy = choices[locale];

  function choose(value: string) {
    const next = themePreference(value);
    applyTheme(next, window.matchMedia(darkPreference).matches);
    try { window.localStorage.setItem(themeStorageKey, next); } catch { /* The active tab still follows the selection. */ }
    window.dispatchEvent(new Event(themeChanged));
  }

  return (
    <div className={style.themeControl}>
      <svg className={style.themeSun} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
      </svg>
      <svg className={style.themeMoon} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M20.9 14.4a9 9 0 0 1-11.3-11.3 9 9 0 1 0 11.3 11.3Z" />
      </svg>
      <select aria-label={copy.label} title={copy.label} value={preference ?? "system"} disabled={preference === null}
        onChange={(event) => choose(event.currentTarget.value)} data-theme-select>
        {themePreferences.map(value => <option key={value} value={value}>{copy[value]}</option>)}
      </select>
    </div>
  );
}
