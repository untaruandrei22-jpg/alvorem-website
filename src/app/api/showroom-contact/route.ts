import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createLocalContactLimiter, handleShowroomContact } from "@/lib/showroom-contact";
import { contactOriginHeader } from "@/lib/showroom-contact-options";
import { gmailTransport } from "@/lib/showroom-mail";
import { showroomMode } from "@/lib/showroom-dev";
import { publicOrigin } from "@/lib/showroom-paths";
import { securityHeaders } from "@/lib/showroom-security";
import { contactUsesRealDelivery } from "@/lib/showroom-release-settings";

type RateLimit = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = { SHOWROOM_CONTACT_LIMIT?: RateLimit; B2B_GMAIL_CLIENT_ID?: string; B2B_GMAIL_CLIENT_SECRET?: string; B2B_GMAIL_REFRESH_TOKEN?: string };
const localLimit = createLocalContactLimiter();

export async function POST(request: Request) {
  const mode = await showroomMode();
  if (!mode) return new Response(null, { status: 404 });

  let bindings: Bindings | undefined;
  try {
    bindings = getCloudflareContext().env as Bindings;
  } catch {
    // next start uses the local limiter for DEV only.
  }
  const localUrl = new URL(request.url);
  localUrl.host = request.headers.get("host") ?? localUrl.host;
  const origin = mode === "public" ? publicOrigin : bindings ? request.headers.get(contactOriginHeader) ?? "" : localUrl.origin;
  const { B2B_GMAIL_CLIENT_ID: clientId, B2B_GMAIL_CLIENT_SECRET: clientSecret, B2B_GMAIL_REFRESH_TOKEN: refreshToken } = bindings ?? {};
  const live = contactUsesRealDelivery();
  const delivery = live && clientId && clientSecret && refreshToken
    ? { transport: gmailTransport({ clientId, clientSecret, refreshToken }), simulated: false }
    : live || mode === "public" ? null : undefined;

  const result = await handleShowroomContact(request, async () => {
    if (!bindings && mode === "dev") return localLimit();
    if (!bindings?.SHOWROOM_CONTACT_LIMIT) throw new Error("Missing contact rate limiter");
    return (await bindings.SHOWROOM_CONTACT_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" })).success;
  }, origin, delivery);
  for (const [name, value] of Object.entries(securityHeaders)) result.headers.set(name, value);
  result.headers.set("X-Robots-Tag", "noindex, nofollow");
  return result;
}
