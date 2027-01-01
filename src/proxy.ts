import { NextResponse, type NextRequest } from "next/server";
import { isPublicHost, localeHeader, nonceHeader, prefersRomanian, publicOrigin, retiredTarget, showroomHost, showroomPath } from "./lib/showroom-paths";
import { securityHeaders, showroomCsp } from "./lib/showroom-security";
import { publicShowroomConfigured } from "./lib/showroom-release-settings";

export function proxy(request: NextRequest) {
  const host = showroomHost(request.headers.get("host"));
  const publicHost = isPublicHost(host);
  const publicReady = publicHost && publicShowroomConfigured();
  const devReady = !publicHost && (process.env.B2B_SHOWROOM_DEV === "1" || (process.env.B2B_SHOWROOM_DEV === undefined && process.env.NODE_ENV === "development"));
  const incoming = new Headers(request.headers);
  incoming.delete(localeHeader);
  incoming.delete(nonceHeader);
  if (!publicReady && !devReady) return NextResponse.next({ request: { headers: incoming } });

  const path = request.nextUrl.pathname;
  const origin = publicReady ? publicOrigin : `${request.nextUrl.protocol}//${request.headers.get("host")}`;
  const moved = (to: string) => NextResponse.redirect(new URL(to + request.nextUrl.search, origin), { status: 307, headers: { "Cache-Control": "private, no-store" } });
  const retired = retiredTarget(path);
  if (retired) return moved(retired);
  if (path === "/" && !request.headers.has("rsc") && prefersRomanian(request.headers.get("accept-language"), request.headers.get("referer"), request.headers.get("host"))) return moved("/ro");
  const route = showroomPath(path);
  const metadata = ["/robots.txt", "/sitemap.xml", "/api/showroom-contact"].includes(path);
  if (!route && !metadata && !path.startsWith("/_next/") && !path.includes(".")) {
    return new NextResponse(null, { status: 404, headers: { "X-Robots-Tag": "noindex, nofollow" } });
  }
  if (!route && !metadata) return NextResponse.next({ request: { headers: incoming } });

  if (publicReady && host === "www.alvorem.ro") return NextResponse.redirect(new URL(path + request.nextUrl.search, publicOrigin), 308);
  const nonce = crypto.randomUUID().replaceAll("-", "");
  const csp = showroomCsp(nonce, process.env.NODE_ENV === "development");
  incoming.set(nonceHeader, nonce);
  incoming.set("Content-Security-Policy", csp);
  if (route && (publicReady || devReady)) incoming.set(localeHeader, route.locale);

  const response = NextResponse.next({ request: { headers: incoming } });
  for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  if (!publicReady || process.env.B2B_SHOWROOM_INDEX !== "1") response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  if (publicReady || request.nextUrl.protocol === "https:") response.headers.set("Strict-Transport-Security", "max-age=31536000");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.svg|icon.svg|showroom-tech/|showroom-social-).*)"],
};
