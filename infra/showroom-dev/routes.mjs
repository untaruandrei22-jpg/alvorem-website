const pages = new Set(["/", "/showroom", "/about", "/contact"]);
const showcase = /^\/showroom\/(executive|procurement|migration|monitoring|matching|finance)$/;

export function canServeShowroom(pathname, method) {
  const path = pathname.replace(/\/$/, "") || "/";
  return pages.has(path) || showcase.test(path) ||
    (path === "/api/showroom-contact" && method === "POST");
}
