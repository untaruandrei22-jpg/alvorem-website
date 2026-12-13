export const themeStorageKey = "alvorem-theme";
export const darkPreference = "(prefers-color-scheme: dark)";
export const themePreferences = ["system", "light", "dark"] as const;
export type ThemePreference = (typeof themePreferences)[number];

export function themePreference(value?: string | null): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

export const themeBootstrap = `(() => {
  let choice = "system";
  try {
    const saved = localStorage.getItem(${JSON.stringify(themeStorageKey)});
    if (saved === "light" || saved === "dark") choice = saved;
  } catch {}
  const root = document.documentElement;
  root.dataset.themePreference = choice;
  root.dataset.theme = choice === "system" ? (matchMedia(${JSON.stringify(darkPreference)}).matches ? "dark" : "light") : choice;
})();`;
