import { NextResponse, type NextRequest } from "next/server";
import { isPublicHost, localeHeader, nonceHeader, publicOrigin, showroomHost, showroomPath } from "./lib/showroom-paths";
import { securityHeaders, showroomCsp } from "./lib/showroom-security";
import { publicShowroomConfigured, runtimeSetting } from "./lib/showroom-runtime-settings";

export function proxy(request: NextRequest) {
  const host = showroomHost(request.headers.get("host"));
  const publicHost = isPublicHost(host);
  const publicReady = publicHost && publicShowroomConfigured();
  const devReady = !publicHost && (runtimeSetting("B2B_SHOWROOM_DEV") === "1" || (runtimeSetting("B2B_SHOWROOM_DEV") === undefined && process.env.NODE_ENV === "development"));
  const incoming = new Headers(request.headers);
  incoming.delete(localeHeader);
  incoming.delete(nonceHeader);
  if (!publicReady && !devReady) return NextResponse.next({ request: { headers: incoming } });

  const path = request.nextUrl.pathname;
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
  if (route && (publicReady || route.locale === "ro" || route.base === "/privacy" || route.base === "/legal")) incoming.set(localeHeader, route.locale);

  const response = NextResponse.next({ request: { headers: incoming } });
  for (const [name, value] of Object.entries(securityHeaders)) response.headers.set(name, value);
  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("Cache-Control", "private, no-store");
  if (!publicReady || runtimeSetting("B2B_SHOWROOM_INDEX") !== "1") response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  if (publicReady || request.nextUrl.protocol === "https:") response.headers.set("Strict-Transport-Security", "max-age=31536000");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.svg|icon.svg|showroom-tech/|showroom-social-).*)"],
};
