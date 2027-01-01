import { contactLengths, isPhone, serviceOptions, workloadOptions } from "./showroom-contact-options.ts";

import { enquiryMime, isReplyAddress, MailDeliveryError, type MailTransport } from "./showroom-mail.ts";

export const submissionLimit = 4;
export const windowSeconds = 60;
const maxPayloadBytes = 16_384;
type Delivery = { transport: MailTransport; simulated: boolean };
const simulatedDelivery: Delivery = {
  simulated: true,
  async transport(enquiry) { enquiryMime(enquiry); },
};
type Limit = () => Promise<boolean>;
export type ContactDiagnostic =
  | { stage: "runtime"; category: "configuration"; reason: "missing_delivery_configuration" | "missing_rate_limiter" }
  | { stage: "limiter"; category: "rate_limit"; reason: "denied" | "unavailable" }
  | { stage: "oauth" | "gmail"; category: MailDeliveryError["category"]; reason: MailDeliveryError["reason"]; providerStatus?: number }
  | { stage: "transport"; category: "delivery"; reason: "unexpected" };

function response(code: string, status = 200, retryAfter?: number) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (retryAfter) headers["Retry-After"] = String(retryAfter);
  return Response.json({ code }, { status, headers });
}

function validText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.length <= max && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/u.test(value);
}

function optionalText(value: unknown, max: number): value is string | undefined {
  return value === undefined || value === "" || validText(value, 2, max);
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

export async function handleShowroomContact(request: Request, allow: Limit, expectedOrigin = new URL(request.url).origin, delivery: Delivery | null = simulatedDelivery, diagnose: (event: ContactDiagnostic) => void = () => {}) {
  if (request.headers.get("origin") !== expectedOrigin ||
      request.headers.get("sec-fetch-site") === "cross-site") {
    return response("invalid_origin", 403);
  }
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return response("invalid_type", 415);

  try {
    if (!await allow()) {
      diagnose({ stage: "limiter", category: "rate_limit", reason: "denied" });
      return response("rate_limited", 429, windowSeconds);
    }
  } catch {
    diagnose({ stage: "limiter", category: "rate_limit", reason: "unavailable" });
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

  if (!delivery) {
    diagnose({ stage: "runtime", category: "configuration", reason: "missing_delivery_configuration" });
    return response("unavailable", 503);
  }
  if (typeof details.website === "string" && details.website.length > 0) {
    return delivery.simulated ? response("preview_accepted") : response("invalid_input", 400);
  }

  const { name, company, country, description } = details;
  const email = details.email === undefined ? "" : details.email;
  const phone = details.phone === undefined ? "" : details.phone;
  // An enquiry needs one way to reply: a valid email, or a phone number when no email is given.
  const reachable = email === ""
    ? typeof phone === "string" && isPhone(phone.trim())
    : validText(email, 3, contactLengths.email) && isReplyAddress(email.trim()) && (phone === "" || (typeof phone === "string" && isPhone(phone.trim())));
  const service = serviceOptions.find(([id]) => id === (details.service === undefined || details.service === "" ? "other" : details.service));
  const workload = workloadOptions.find(([id]) => id === (details.workload === undefined || details.workload === "" ? "unsure" : details.workload));
  if (!validText(name, 2, contactLengths.name) || !optionalText(company, contactLengths.company) ||
      !optionalText(country, contactLengths.country) || !reachable || !service || !workload ||
      !validText(description, 20, contactLengths.description)) {
    return response("invalid_input", 400);
  }

  try {
    await delivery.transport({
      name: name.trim().replace(/\s+/g, " "), company: (company ?? "").trim().replace(/\s+/g, " "),
      country: (country ?? "").trim().replace(/\s+/g, " "), email: String(email).trim(), phone: String(phone).trim(),
      description: description.trim(), service, workload, locale: details.locale === "ro" ? "ro" : "en",
    });
  } catch (error) {
    if (error instanceof MailDeliveryError) {
      const { stage, category, reason, providerStatus } = error;
      diagnose({ stage, category, reason, providerStatus });
    } else {
      diagnose({ stage: "transport", category: "delivery", reason: "unexpected" });
    }
    return response("unavailable", 503);
  }
  return response(delivery.simulated ? "preview_accepted" : "delivered");
}
