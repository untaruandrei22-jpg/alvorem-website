import { contactLengths, serviceOptions, workloadOptions } from "./showroom-contact-options.ts";

export const submissionLimit = 4;
export const windowSeconds = 60;
const maxPayloadBytes = 16_384;
const serviceIds = new Set<string>(serviceOptions.map(([id]) => id));
const workloadIds = new Set<string>(workloadOptions.map(([id]) => id));
const shortFields = ["name", "company", "country"] as const;
type Limit = () => Promise<boolean>;

function response(code: string, status = 200, retryAfter?: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return Response.json({ code }, { status, headers });
}

function validText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.length <= max;
}

async function readPayload(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new SyntaxError();
  const length = Number(request.headers.get("content-length"));
  if (length > maxPayloadBytes) {
    await reader.cancel();
    throw new RangeError();
  }
  const decoder = new TextDecoder();
  let body = "";
  let bytes = 0;
  for (;;) {
    const chunk = await reader.read();
    if (chunk.done) break;
    bytes += chunk.value.byteLength;
    if (bytes > maxPayloadBytes) {
      await reader.cancel();
      throw new RangeError();
    }
    body += decoder.decode(chunk.value, { stream: true });
  }
  return JSON.parse(body + decoder.decode());
}

export function createLocalContactLimiter() {
  let started = 0;
  let count = 0;
  return async (now = Date.now()) => {
    if (now - started >= windowSeconds * 1000) {
      started = now;
      count = 0;
    }
    count += 1;
    return count <= submissionLimit;
  };
}

export async function handleShowroomContact(request: Request, allow: Limit, expectedOrigin = new URL(request.url).origin) {
  if (request.headers.get("origin") !== expectedOrigin ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return response("invalid_origin", 403);
  }
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return response("invalid_type", 415);

  try {
    if (!await allow()) return response("rate_limited", 429, windowSeconds);
  } catch {
    return response("unavailable", 503);
  }

  let payload: unknown;
  try {
    payload = await readPayload(request);
  } catch (error) {
    return error instanceof RangeError
      ? response("too_large", 413)
      : response("invalid_input", 400);
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return response("invalid_input", 400);
  const details = payload as Record<string, unknown>;

  // A honeypot submission gets the same response as a valid DEV test.
  if (typeof details.website === "string" && details.website.length > 0) return response("preview_accepted");

  const email = details.email;
  if (shortFields.some(field => !validText(details[field], 2, contactLengths[field])) ||
      !validText(email, 3, contactLengths.email) || !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email.trim()) ||
      typeof details.service !== "string" || !serviceIds.has(details.service) ||
      typeof details.workload !== "string" || !workloadIds.has(details.workload) ||
      !validText(details.description, 20, contactLengths.description)) {
    return response("invalid_input", 400);
  }

  // Access-protected DEV accepts a validation test without storing fields or contacting a mail provider.
  return response("preview_accepted");
}
