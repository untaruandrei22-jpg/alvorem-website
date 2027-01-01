import { projectIds } from "../components/showroom/model.ts";

export const publicOrigin = "https://alvorem.ro";
export const businessPages = {
  "/": "home", "/how-we-work": "how", "/examples": "examples", "/pricing": "pricing",
  "/one": "one", "/ask": "ask", "/accountants": "accountants", "/about": "about",
} as const;
export type BusinessPage = (typeof businessPages)[keyof typeof businessPages];
/** Pages of the previous site. Old links keep working and land on the closest new page. */
export const retiredPages: Readonly<Record<string, string>> = {
  "/solutions": "/how-we-work", "/business-performance-audit": "/how-we-work",
  "/industries": "/examples", "/partnerships": "/accountants",
};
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

/** Short address used in LinkedIn posts; always opens in Romanian. */
export const linkedInPath = "/intreaba";

export function retiredTarget(pathname: string) {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  if (path === linkedInPath || path === `/ro${linkedInPath}`) return localizedPath("/ask", "ro");
  const locale = path.startsWith("/ro/") ? "ro" : "en";
  const base = locale === "ro" ? path.slice(3) : path;
  return Object.hasOwn(retiredPages, base) ? localizedPath(retiredPages[base], locale) : null;
}

/** First visit to alvorem.ro from a browser set to Romanian. Links inside the site never trigger it. */
export function prefersRomanian(acceptLanguage: string | null, referer: string | null, host: string | null) {
  if (!/^\s*ro\b/i.test(acceptLanguage ?? "")) return false;
  try { return !referer || new URL(referer).host !== host; } catch { return true; }
}

export function showroomHost(host: string | null) {
  return (host ?? "").trim().toLowerCase().split(":")[0].replace(/\.$/, "");
}

export function isPublicHost(host: string) {
  return host === "alvorem.ro" || host === "www.alvorem.ro";
}
