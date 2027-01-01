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
  const systemChanged = () => { applyTheme(currentPreference(), system.matches); notify(); };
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

function saveTheme(value: string) {
  const next = themePreference(value);
  applyTheme(next, window.matchMedia(darkPreference).matches);
  try { window.localStorage.setItem(themeStorageKey, next); } catch { /* The active tab still follows the selection. */ }
  window.dispatchEvent(new Event(themeChanged));
}

/** What is on screen now, and a switch to the other appearance. Null until the browser has started. */
export function useTheme() {
  const shown = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark" ? "dark" : "light", serverPreference);
  return { shown, toggle: () => saveTheme(shown === "dark" ? "light" : "dark") };
}

export function ThemeSelector({ locale }: { locale: Locale }) {
  const preference = useSyncExternalStore(subscribe, currentPreference, serverPreference);
  const copy = choices[locale];

  const choose = saveTheme;

  const icons = {
    light: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    dark: <path d="M20.9 14.4a9 9 0 0 1-11.3-11.3 9 9 0 1 0 11.3 11.3Z" />,
    system: <path d="M4 5h16v11H4zM9 20h6m-3-4v4" />,
  };
  const icon = (value: ThemePreference) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[value]}
    </svg>
  );

  return (
    <>
      <div className={style.themeControl}>
        {icon(preference ?? "system")}
        <select aria-label={copy.label} title={copy.label} value={preference ?? "system"} disabled={preference === null}
          onChange={(event) => choose(event.currentTarget.value)} data-theme-select>
          {themePreferences.map(value => <option key={value} value={value}>{copy[value]}</option>)}
        </select>
      </div>
      <div className={style.themeSegments} role="group" aria-label={copy.label} data-theme-segments>
        <span aria-hidden="true" data-choice={preference ?? "system"} />
        {(["light", "dark", "system"] as const).map(value => (
          <button type="button" key={value} aria-label={copy[value]} title={copy[value]} aria-pressed={(preference ?? "system") === value}
            disabled={preference === null} onClick={() => choose(value)}>
            {icon(value)}
          </button>
        ))}
      </div>
    </>
  );
}
