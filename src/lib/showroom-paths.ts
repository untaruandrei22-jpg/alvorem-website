import { projectIds } from "../components/showroom/model.ts";

export const publicOrigin = "https://alvorem.ro";
export const showroomPaths = ["/", "/showroom", "/about", "/contact", ...projectIds.map(id => `/showroom/${id}`), "/privacy", "/legal"];
const paths = new Set(showroomPaths);
export type ShowroomLocale = "en" | "ro";
export const localeHeader = "x-alvorem-showroom-locale";
export const nonceHeader = "x-alvorem-showroom-nonce";

export function showroomPath(pathname: string) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const locale = path === "/ro" || path.startsWith("/ro/") ? "ro" : "en";
  const base = locale === "ro" ? path.slice(3) || "/" : path;
  return paths.has(base) ? { locale, base } as const : null;
}

export function localizedPath(path: string, locale: ShowroomLocale) {
  if (locale === "en") return path;
  if (path === "/") return "/ro";
  return path.startsWith("/?") ? `/ro${path.slice(1)}` : `/ro${path}`;
}

export function showroomHost(host: string | null) {
  return (host ?? "").trim().toLowerCase().split(":")[0].replace(/\.$/, "");
}

export function isPublicHost(host: string) {
  return host === "alvorem.ro" || host === "www.alvorem.ro";
}
