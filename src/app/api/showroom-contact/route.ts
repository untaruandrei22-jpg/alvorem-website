import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createLocalContactLimiter, handleShowroomContact, type ContactDiagnostic } from "@/lib/showroom-contact";
import { contactOriginHeader } from "@/lib/showroom-contact-options";
import { gmailAuthorizationCheck, gmailTransport, type Enquiry } from "@/lib/showroom-mail";
import { showroomMode } from "@/lib/showroom-dev";
import { publicOrigin } from "@/lib/showroom-paths";
import { securityHeaders } from "@/lib/showroom-security";
import { contactUsesRealDelivery } from "@/lib/showroom-release-settings";

type RateLimit = { limit(input: { key: string }): Promise<{ success: boolean }> };
type Bindings = {
  SHOWROOM_CONTACT_LIMIT?: RateLimit;
  B2B_CONTACT_MODE?: string;
  B2B_GMAIL_CLIENT_ID?: string;
  B2B_GMAIL_CLIENT_SECRET?: string;
  B2B_GMAIL_REFRESH_TOKEN?: string;
};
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
  const setting = bindings ? bindings.B2B_CONTACT_MODE ?? "" : undefined;
  const live = contactUsesRealDelivery(setting);
  const oauthOnly = mode === "dev" && setting === "oauth-check";
  const diagnose = (event: ContactDiagnostic) => {
    if (mode === "dev") console.warn("showroom_contact_diagnostic", JSON.stringify(event));
  };
  const gmailConfig = clientId?.trim() && clientSecret?.trim() && refreshToken?.trim()
    ? { clientId: clientId.trim(), clientSecret: clientSecret.trim(), refreshToken: refreshToken.trim() }
    : null;
  const delivery = gmailConfig && (live || oauthOnly)
    ? {
        transport: oauthOnly ? async (enquiry: Enquiry) => {
          await gmailAuthorizationCheck(gmailConfig)(enquiry);
          console.info("showroom_contact_oauth_check", JSON.stringify({ stage: "oauth", outcome: "token_exchange_confirmed" }));
        } : gmailTransport(gmailConfig),
        simulated: oauthOnly,
      }
    : live || oauthOnly || mode === "public" ? null : undefined;

  const result = await handleShowroomContact(request, async () => {
    if (!bindings && mode === "dev") return localLimit();
    if (!bindings?.SHOWROOM_CONTACT_LIMIT) {
      diagnose({ stage: "runtime", category: "configuration", reason: "missing_rate_limiter" });
      throw new Error("Missing contact rate limiter");
    }
    return (await bindings.SHOWROOM_CONTACT_LIMIT.limit({ key: request.headers.get("cf-connecting-ip") ?? "unknown" })).success;
  }, origin, delivery, diagnose);
  for (const [name, value] of Object.entries(securityHeaders)) result.headers.set(name, value);
  result.headers.set("X-Robots-Tag", "noindex, nofollow");
  return result;
}
