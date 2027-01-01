const pages = new Set(["/", "/showroom", "/about", "/contact", "/solutions", "/industries", "/business-performance-audit", "/partnerships", "/pricing", "/privacy", "/legal", "/robots.txt", "/sitemap.xml"]);
const showcase = /^\/showroom\/(executive|procurement|migration|monitoring|matching|finance|distribution)$/;

export function canServeShowroom(pathname, method) {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/api/showroom-contact") return method === "POST";
  if (method !== "GET" && method !== "HEAD") return false;
  const localized = path === "/ro" || path.startsWith("/ro/");
  const page = localized ? path.slice(3) || "/" : path;
  if (localized && (page === "/robots.txt" || page === "/sitemap.xml")) return false;
  return page !== "/ro" && (pages.has(page) || showcase.test(page));
}
