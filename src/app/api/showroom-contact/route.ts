import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createLocalContactLimiter, handleShowroomContact } from "@/lib/showroom-contact";
import { contactOriginHeader } from "@/lib/showroom-contact-options";
import { showroomEnabled } from "@/lib/showroom-dev";

type RateLimit = { limit(input: { key: string }): Promise<{ success: boolean }> };
const localLimit = createLocalContactLimiter();

export async function POST(request: Request) {
  if (!await showroomEnabled()) return new Response(null, { status: 404 });

  let bindings: { SHOWROOM_CONTACT_LIMIT?: RateLimit } | undefined;
  try {
    bindings = getCloudflareContext().env as typeof bindings;
  } catch {
    // next start uses the local limiter and receives the incoming Host header.
  }
  const localUrl = new URL(request.url);
  localUrl.host = request.headers.get("host") ?? localUrl.host;
  const origin = bindings ? request.headers.get(contactOriginHeader) ?? "" : localUrl.origin;

  return handleShowroomContact(request, async () => {
    if (!bindings) return localLimit();
    if (!bindings.SHOWROOM_CONTACT_LIMIT) throw new Error("Missing DEV contact rate limiter");
    const ip = request.headers.get("cf-connecting-ip") ?? "unknown";
    return (await bindings.SHOWROOM_CONTACT_LIMIT.limit({ key: ip })).success;
  }, origin);
}
