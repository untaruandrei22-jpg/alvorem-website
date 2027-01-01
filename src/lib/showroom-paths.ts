import { projectIds } from "../components/showroom/model.ts";

export const publicOrigin = "https://alvorem.ro";
export const businessPages = {
  "/": "home", "/solutions": "solutions", "/industries": "industries",
  "/business-performance-audit": "audit", "/partnerships": "partnerships", "/pricing": "pricing", "/about": "about",
} as const;
export const distributionPath = "/showroom/distribution";
export const showroomPaths = [
  ...Object.keys(businessPages), "/showroom", "/contact", distributionPath,
  ...projectIds.map(id => `/showroom/${id}`), "/privacy", "/legal",
];
export function businessPage(path: string) {
  return Object.hasOwn(businessPages, path) ? businessPages[path as keyof typeof businessPages] : undefined;
}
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
