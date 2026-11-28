import { Buffer } from "node:buffer";
import { serviceOptions, workloadOptions } from "./showroom-contact-options.ts";

export const commercialMailbox = "hello@alvorem.ro";
export type Enquiry = {
  name: string;
  company: string;
  email: string;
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
  if (!isReplyAddress(enquiry.email)) throw new Error("Invalid reply address");
  const ro = enquiry.locale === "ro";
  const fields = [
    [ro ? "Nume" : "Name", enquiry.name],
    [ro ? "Companie" : "Company", enquiry.company],
    ["Email", enquiry.email],
    [ro ? "Țară" : "Country", enquiry.country],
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
    `Reply-To: ${enquiry.email}`,
    ro ? "Subject: ALVOREM | Solicitare comerciala" : "Subject: ALVOREM | New business enquiry",
    "MIME-Version: 1.0",
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "", body, "",
  ].join("\r\n");
}

export function gmailTransport(config: GmailConfig, request = fetch): MailTransport {
  return async enquiry => {
    const tokenResponse = await request("https://oauth2.googleapis.com/token", {
      method: "POST",
      body: new URLSearchParams({
        client_id: config.clientId, client_secret: config.clientSecret,
        refresh_token: config.refreshToken, grant_type: "refresh_token",
      }),
      redirect: "error", signal: AbortSignal.timeout(6000),
    });
    if (!tokenResponse.ok) throw new Error("Mail authorization failed");
    const { access_token: token } = await tokenResponse.json() as { access_token?: unknown };
    if (typeof token !== "string" || !token) throw new Error("Mail authorization failed");
    const response = await request("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ raw: Buffer.from(enquiryMime(enquiry), "utf8").toString("base64url") }),
      redirect: "error", signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Mail delivery rejected");
    const { id } = await response.json() as { id?: unknown };
    if (typeof id !== "string" || !id) throw new Error("Mail acceptance not confirmed");
  };
}
