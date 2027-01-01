import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { handleShowroomContact } from "../src/lib/showroom-contact.ts";
import { serviceOptions, workloadOptions } from "../src/lib/showroom-contact-options.ts";
import { enquiryMime, gmailTransport, isReplyAddress } from "../src/lib/showroom-mail.ts";
import { localizedPath, showroomPath, showroomPaths } from "../src/lib/showroom-paths.ts";
import { showroomCsp } from "../src/lib/showroom-security.ts";
import { seoCopy } from "../src/lib/showroom-seo-copy.ts";
import { canServeShowroom } from "../infra/showroom-dev/routes.mjs";

const origin = "https://dev.example";
const payload = {
  name: "Alex Șerban", company: "Test SRL", country: "România", email: "alex+project@example.com",
  service: "bi", workload: "3-5h", description: "O solicitare fictivă de analiză și raportare.", locale: "ro",
};
const enquiry = { ...payload, service: serviceOptions[0], workload: workloadOptions[0] };
const req = (value = payload, requestOrigin = origin) => new Request(origin + "/api/showroom-contact", {
  method: "POST", headers: { origin: requestOrigin, "content-type": "application/json" }, body: JSON.stringify(value),
});

test("mail MIME keeps routing fields fixed and preserves a structured bilingual UTF-8 body", () => {
  const valid = enquiryMime(enquiry);
  const [headers, body] = valid.split("\r\n\r\n");
  assert.match(headers, /From: ALVOREM <hello@alvorem\.ro>/);
  assert.match(headers, /\r\nTo: hello@alvorem\.ro\r\nReply-To: alex\+project@example\.com\r\n/);
  assert.match(Buffer.from(body, "base64").toString(), /Țară: România.*Serviciu: BI enterprise/s);
  assert.match(Buffer.from(enquiryMime({ ...enquiry, locale: "en" }).split("\r\n\r\n")[1], "base64").toString(), /Project description/);
  for (const value of ["alex@example.com\r\nHeader: value", "alex@example.com,other@example.com", "hello", "x@y@z.net"]) {
    assert.equal(isReplyAddress(value), false);
    assert.throws(() => enquiryMime({ ...enquiry, email: value }), /Invalid reply address/);
  }
});

test("Gmail transport uses only the configured endpoints and requires provider acceptance", async () => {
  const calls = [];
  const config = { clientId: "client-test", clientSecret: "secret-test", refreshToken: "refresh-test" };
  const mockRequest = async (url, options) => {
    calls.push({ url, options });
    return Response.json(calls.length === 1 ? { access_token: "fake-access-token" } : { id: "fake-message-id" });
  };
  await gmailTransport(config, mockRequest)(enquiry);
  assert.deepEqual(calls.map(c => c.url), ["https://oauth2.googleapis.com/token", "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"]);
  assert.equal(calls[0].options.body.get("grant_type"), "refresh_token");
  assert.equal(calls[1].options.headers.Authorization, "Bearer fake-access-token");
  assert.match(Buffer.from(JSON.parse(calls[1].options.body).raw, "base64url").toString(), /^From: ALVOREM/);
  for (const rejection of [Response.json({}, { status: 403 }), Response.json({})]) {
    let counter = 0;
    await assert.rejects(gmailTransport(config, async () =>
      ++counter === 1 ? Response.json({ access_token: "local-test" }) : rejection)(enquiry));
  }
});

test("user success requires acceptance and failures, cross-origin and honeypot requests do not claim delivery", async () => {
  let called = 0;
  const accept = { simulated: false, transport: async () => { called++; } };
  const fail = { simulated: false, transport: async () => { throw new Error("provider failed"); } };
  const response = await handleShowroomContact(req(), async () => true, origin, accept);
  assert.deepEqual(await response.json(), { code: "delivered" });
  assert.equal(called, 1);
  assert.equal((await handleShowroomContact(req(), async () => true, origin, fail)).status, 503);
  assert.equal((await handleShowroomContact(req(), async () => true, origin, null)).status, 503);
  assert.equal((await handleShowroomContact(req({ ...payload, website: "filled" }), async () => true, origin, accept)).status, 400);
  assert.equal((await handleShowroomContact(req(payload, "https://other.example"), async () => true, origin, accept)).status, 403);
  assert.equal((await handleShowroomContact(req({ ...payload, email: "test@example.com\r\nHeader: value" }), async () => true, origin, accept)).status, 400);
  assert.equal(called, 1);
});

test("all showroom and legal routes have distinct localized SEO, with method and language isolation", () => {
  const titles = new Set();
  for (const path of showroomPaths) for (const locale of ["en", "ro"]) {
    const url = localizedPath(path, locale);
    assert.deepEqual(showroomPath(url), { locale, base: path });
    assert.equal(canServeShowroom(url, "GET"), true);
    assert.equal(canServeShowroom(url, "POST"), false);
    const listing = seoCopy(path, locale);
    assert(!titles.has(listing.title));
    titles.add(listing.title);
    assert(listing.description.length >= 45);
  }
  assert.equal(showroomPath("/ro/unknown"), null);
  assert.equal(canServeShowroom("/ro/api/showroom-contact", "POST"), false);
  assert.equal(canServeShowroom("/ro/robots.txt", "GET"), false);
});

test("the security policy uses scoped script nonces and denies framing and non-site form posts", () => {
  const csp = showroomCsp("testnonce");
  assert.match(csp, /script-src 'self' 'nonce-testnonce' 'strict-dynamic'/);
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /form-action 'self'/);
  assert.match(csp, /object-src 'none'/);
  assert.doesNotMatch(csp, /unsafe-eval/);
});

test("architecture assets are the original Microsoft and Google diagram icons", () => {
  const assets = {
    "power-bi.svg": "264abad01f50acaffb697b3ede22215b7d87f387c1af92f0a0b14117d2c2e4f1",
    "bigquery.svg": "6c088a2a7afbfcab01918c959aad90d76835093cfc2ec8314bf7ba25b85aaae8",
  };
  for (const [file, expected] of Object.entries(assets)) {
    const data = readFileSync(new URL(`../public/showroom-tech/architecture/${file}`, import.meta.url));
    assert.equal(createHash("sha256").update(data).digest("hex"), expected);
  }
});

test("a visitor can leave a phone number instead of an email", async () => {
  const withoutEmail = { ...payload, email: undefined };
  let received;
  const keep = { simulated: false, transport: async enquiry => { received = enquiry; } };
  assert.equal((await handleShowroomContact(req({ ...withoutEmail, phone: "+40 721 000 000" }), async () => true, origin, keep)).status, 200);
  assert.equal(received.email, "");
  const mime = enquiryMime(received);
  assert.doesNotMatch(mime, /Reply-To/);
  assert.match(Buffer.from(mime.split("\r\n\r\n")[1], "base64").toString(), /\+40 721 000 000/);
  for (const phone of [undefined, "", "0721", "call me maybe", "0721000000\r\nBcc: x@example.com", 721000000])
    assert.equal((await handleShowroomContact(req({ ...withoutEmail, phone }), async () => true, origin, keep)).status, 400);
});
