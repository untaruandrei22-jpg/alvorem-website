import { Buffer } from "node:buffer";
import { isPhone, serviceOptions, workloadOptions } from "./showroom-contact-options.ts";

export const commercialMailbox = "hello@alvorem.ro";
export type Enquiry = {
  name: string;
  company: string;
  /** Empty when the visitor left only a phone number. */
  email: string;
  phone?: string;
  country: string;
  service: (typeof serviceOptions)[number];
  workload: (typeof workloadOptions)[number];
  description: string;
  locale: "en" | "ro";
};
export type MailTransport = (enquiry: Enquiry) => Promise<void>;
export type GmailConfig = { clientId: string; clientSecret: string; refreshToken: string };

export function isReplyAddress(value: string) {
  const [local, domain, extra] = value.split("@");
  return !extra && value.split("@").length === 2 && local.length <= 64 &&
    /^[a-z0-9!#$%&'*+\-/=?^_`{|}~]+(?:\.[a-z0-9!#$%&'*+\-/=?^_`{|}~]+)*$/i.test(local) &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(domain ?? "");
}

export function enquiryMime(enquiry: Enquiry) {
  const phone = enquiry.phone ?? "";
  if (enquiry.email ? !isReplyAddress(enquiry.email) : !isPhone(phone)) throw new Error("Invalid reply address");
  const ro = enquiry.locale === "ro";
  const fields = [
    [ro ? "Nume" : "Name", enquiry.name],
    [ro ? "Companie" : "Company", enquiry.company || (ro ? "Nespecificată" : "Not provided")],
    ["Email", enquiry.email || (ro ? "Nespecificat" : "Not provided")],
    ...(phone ? [[ro ? "Telefon" : "Phone", phone]] : []),
    [ro ? "Țară" : "Country", enquiry.country || (ro ? "Nespecificată" : "Not provided")],
    [ro ? "Serviciu" : "Service", enquiry.service[ro ? 2 : 1]],
    [ro ? "Volum estimat" : "Estimated workload", enquiry.workload[ro ? 2 : 1]],
  ];
  const plain = [
    ro ? "Solicitare comercială primită prin formularul ALVOREM" : "Business enquiry from the ALVOREM website",
    "", ...fields.map(([label, value]) => `${label}: ${value}`), "",
    ro ? "Descrierea proiectului" : "Project description", enquiry.description,
  ].join("\r\n");
  const body = Buffer.from(plain, "utf8").toString("base64").match(/.{1,76}/g)?.join("\r\n");
  return [
    `From: ALVOREM <${commercialMailbox}>`,
    `To: ${commercialMailbox}`,
    ...(enquiry.email ? [`Reply-To: ${enquiry.email}`] : []),
    ro ? "Subject: ALVOREM | Solicitare comerciala" : "Subject: ALVOREM | New business enquiry",
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "", body, "",
  ].join("\r\n");
}

type ProviderStage = "oauth" | "gmail";
type ProviderCategory = "authorization" | "configuration" | "rate_limit" | "timeout" | "delivery";
type ProviderReason = "invalid_grant" | "invalid_client" | "invalid_scope" | "unauthorized_client" |
  "access_denied" | "api_disabled" | "invalid_response" | "request_failed" | "redirect_blocked" | "rejected" | "unexpected";

export class MailDeliveryError extends Error {
  readonly stage: ProviderStage;
  readonly category: ProviderCategory;
  readonly reason: ProviderReason;
  readonly providerStatus?: number;

  constructor(stage: ProviderStage, category: ProviderCategory, reason: ProviderReason, providerStatus?: number) {
    super("Mail transport failed");
    this.stage = stage;
    this.category = category;
    this.reason = reason;
    this.providerStatus = providerStatus;
  }
}

function objectValue(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? value as Record<string, unknown> : {};
}

async function readProviderJson(response: Response, stage: ProviderStage) {
  try {
    return objectValue(await response.json());
  } catch (error) {
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      throw new MailDeliveryError(stage, "timeout", "request_failed", response.status);
    }
    if (!response.ok) return {};
    throw new MailDeliveryError(stage, "delivery", "invalid_response", response.status);
  }
}

async function providerRequest(request: typeof fetch, stage: ProviderStage, url: string, init: RequestInit, timeout: number) {
  const signal = AbortSignal.timeout(timeout);
  let response: Response;
  try {
    // Workers does not implement redirect: "error". Never forward credentials on redirects.
    response = await request(url, { ...init, signal, redirect: "manual" });
  } catch (error) {
    const timedOut = signal.aborted ||
      (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError"));
    throw new MailDeliveryError(stage, timedOut ? "timeout" : "delivery", "request_failed");
  }
  if ((response.status >= 300 && response.status < 400) || response.type === "opaqueredirect" || response.redirected) {
    throw new MailDeliveryError(stage, "delivery", "redirect_blocked", response.status);
  }
  return response;
}

function oauthFailure(status: number, code: unknown) {
  if (status === 429) return new MailDeliveryError("oauth", "rate_limit", "rejected", status);
  switch (code) {
    case "invalid_client":
    case "invalid_scope":
    case "unauthorized_client":
      return new MailDeliveryError("oauth", "configuration", code, status);
    case "invalid_grant":
    case "access_denied":
      return new MailDeliveryError("oauth", "authorization", code, status);
    default:
      return new MailDeliveryError("oauth", status === 401 || status === 403 ? "authorization" : "delivery", "rejected", status);
  }
}

function gmailFailure(status: number, payload: Record<string, unknown>) {
  const error = objectValue(payload.error);
  const reasons = Array.isArray(error.errors) ? error.errors.map(item => objectValue(item).reason) : [];
  if (status === 429 || reasons.some(reason => reason === "rateLimitExceeded" || reason === "userRateLimitExceeded" || reason === "dailyLimitExceeded")) {
    return new MailDeliveryError("gmail", "rate_limit", "rejected", status);
  }
  if (status === 403 && (reasons.includes("accessNotConfigured") || reasons.includes("serviceDisabled"))) {
    return new MailDeliveryError("gmail", "configuration", "api_disabled", status);
  }
  return new MailDeliveryError("gmail", status === 401 || status === 403 ? "authorization" : "delivery", "rejected", status);
}

async function gmailAccessToken(config: GmailConfig, request: typeof fetch) {
  const response = await providerRequest(request, "oauth", "https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: config.clientId, client_secret: config.clientSecret,
      refresh_token: config.refreshToken, grant_type: "refresh_token",
    }),
  }, 6000);
  const payload = await readProviderJson(response, "oauth");
  if (!response.ok) throw oauthFailure(response.status, payload.error);
  const token = payload.access_token;
  if (typeof token !== "string" || !token.trim()) {
    throw new MailDeliveryError("oauth", "authorization", "invalid_response", response.status);
  }
  return token;
}

const runtimeFetch: typeof fetch = (input, init) => globalThis.fetch(input, init);

export function gmailAuthorizationCheck(config: GmailConfig, request = runtimeFetch): MailTransport {
  return async () => { await gmailAccessToken(config, request); };
}

export function gmailTransport(config: GmailConfig, request = runtimeFetch): MailTransport {
  return async enquiry => {
    const token = await gmailAccessToken(config, request);
    const response = await providerRequest(request, "gmail", "https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw: Buffer.from(enquiryMime(enquiry), "utf8").toString("base64url") }),
    }, 8000);
    const payload = await readProviderJson(response, "gmail");
    if (!response.ok) throw gmailFailure(response.status, payload);
    if (typeof payload.id !== "string" || !payload.id.trim()) {
      throw new MailDeliveryError("gmail", "delivery", "invalid_response", response.status);
    }
  };
}
