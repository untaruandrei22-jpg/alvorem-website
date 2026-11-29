import assert from "node:assert/strict";
import test from "node:test";
import { ReadableStream } from "node:stream/web";
import { gmailAuthorizationCheck, gmailTransport } from "../src/lib/showroom-mail.ts";
import { createLocalContactLimiter, handleShowroomContact, submissionLimit } from "../src/lib/showroom-contact.ts";

const origin = "https://preview.example";
const sample = {
  name: "Sample Founder", company: "Example Ltd", email: "dev@example.com", country: "Romania",
  service: "bi", workload: "3-5h", description: "Synthetic request for an analytics workshop.", website: "",
};

function send(value, { headers = {}, allow = async () => true, body, stream = false, delivery, diagnose } = {}) {
  const request = new Request(origin + "/api/showroom-contact", {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: body ?? JSON.stringify(value),
    ...(stream ? { duplex: "half" } : {}),
  });
  return handleShowroomContact(request, allow, origin, delivery, diagnose);
}

test("valid submissions and honeypots receive the same honest DEV-only acknowledgement", async () => {
  for (const details of [sample, { website: "bot.example" }]) {
    const reply = await send(details);
    assert.equal(reply.status, 200);
    assert.equal(reply.headers.get("cache-control"), "no-store");
    assert.deepEqual(await reply.json(), { code: "preview_accepted" });
  }
});

test("validates every required field, permitted selections and character bounds", async () => {
  for (const [key, invalid] of Object.entries({
    name: "", company: {}, email: "bad@example", country: " ", service: "other-service",
    workload: "12h", description: "Short",
  })) {
    assert.equal((await send({ ...sample, [key]: invalid })).status, 400, key);
  }
  assert.equal((await send({ ...sample, description: "x".repeat(4001) })).status, 400);
  for (const workload of ["3-5h", "5-10h", "10-20h", "project"]) {
    assert.equal((await send({ ...sample, workload })).status, 200);
  }
});

test("accepts minimal enquiries and preserves validation for supplied optional details", async () => {
  const minimal = { name: sample.name, email: sample.email, description: sample.description };
  for (const payload of [minimal, { ...minimal, company: "", country: "", service: "", workload: "" }]) {
    let received;
    const reply = await send(payload, { delivery: { simulated: false, async transport(enquiry) { received = enquiry; } } });
    assert.deepEqual(await reply.json(), { code: "delivered" });
    assert.equal(received.company, "");
    assert.equal(received.country, "");
    assert.equal(received.service[0], "other");
    assert.equal(received.workload[0], "unsure");
  }
  for (const [key, value] of Object.entries({ company: null, country: 42, service: null, workload: "invalid" })) {
    assert.equal((await send({ ...minimal, [key]: value })).status, 400, key);
  }
  for (const key of ["name", "email", "description"]) {
    const incomplete = { ...minimal }; delete incomplete[key];
    assert.equal((await send(incomplete)).status, 400, key);
  }
});

test("rejects malformed, cross-origin and unsupported requests", async () => {
  assert.equal((await send(null)).status, 400);
  assert.equal((await send([], { body: "{" })).status, 400);
  assert.equal((await send(sample, { headers: { origin: "https://different.example" } })).status, 403);
  assert.equal((await send(sample, { headers: { "sec-fetch-site": "cross-site" } })).status, 403);
  assert.equal((await send(sample, { headers: { "content-type": "application/json-invalid" } })).status, 415);
});

test("bounds streamed JSON even in the absence of a content-length header", async () => {
  const body = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(" ".repeat(17_000)));
      controller.close();
    },
  });
  assert.equal((await send(null, { body, stream: true })).status, 413);
  assert.equal((await send(sample, { headers: { "content-length": "20000" } })).status, 413);
});

test("enforces submission windows and fails closed when the limiter is unavailable", async () => {
  const local = createLocalContactLimiter();
  const allow = () => local(120_000);
  for (let turn = 0; turn < submissionLimit; turn += 1) {
    assert.equal((await send(sample, { allow })).status, 200);
  }
  const rejected = await send(sample, { allow });
  assert.equal(rejected.status, 429);
  assert.equal(rejected.headers.get("retry-after"), "60");
  assert.equal(await local(180_000), true);
  const failed = await send(sample, { allow: async () => { throw new Error("unavailable"); } });
  assert.equal(failed.status, 503);
});

const fakeConfig = { clientId: "fake-client", clientSecret: "fake-secret", refreshToken: "fake-refresh" };
const token = () => Response.json({ access_token: "fake-access-token" });

for (const [name, oauth, gmail, expected] of [
  ["OAuth invalid grant", () => Response.json({ error: "invalid_grant", error_description: "never log this" }, { status: 400 }), null,
    { stage: "oauth", category: "authorization", reason: "invalid_grant", providerStatus: 400 }],
  ["OAuth invalid client", () => Response.json({ error: "invalid_client" }, { status: 401 }), null,
    { stage: "oauth", category: "configuration", reason: "invalid_client", providerStatus: 401 }],
  ["OAuth invalid scope", () => Response.json({ error: "invalid_scope" }, { status: 400 }), null,
    { stage: "oauth", category: "configuration", reason: "invalid_scope", providerStatus: 400 }],
  ["OAuth rate limit", () => new Response("private upstream text", { status: 429 }), null,
    { stage: "oauth", category: "rate_limit", reason: "rejected", providerStatus: 429 }],
  ["OAuth missing access token", () => Response.json({ access_token: "" }), null,
    { stage: "oauth", category: "authorization", reason: "invalid_response", providerStatus: 200 }],
  ["OAuth malformed success", () => new Response("unexpected body"), null,
    { stage: "oauth", category: "delivery", reason: "invalid_response", providerStatus: 200 }],
  ["OAuth timeout", () => { throw new DOMException("private context", "TimeoutError"); }, null,
    { stage: "oauth", category: "timeout", reason: "request_failed", providerStatus: undefined }],
  ["Gmail insufficient authorization", token, () => Response.json({ error: { reason: "insufficientPermissions" } }, { status: 403 }),
    { stage: "gmail", category: "authorization", reason: "rejected", providerStatus: 403 }],
  ["Gmail API disabled", token, () => Response.json({ error: { errors: [{ reason: "accessNotConfigured" }] } }, { status: 403 }),
    { stage: "gmail", category: "configuration", reason: "api_disabled", providerStatus: 403 }],
  ["Gmail quota denial", token, () => Response.json({ error: { errors: [{ reason: "userRateLimitExceeded" }] } }, { status: 403 }),
    { stage: "gmail", category: "rate_limit", reason: "rejected", providerStatus: 403 }],
  ["Gmail rate limit", token, () => new Response("", { status: 429 }),
    { stage: "gmail", category: "rate_limit", reason: "rejected", providerStatus: 429 }],
  ["Gmail request timeout", token, () => { throw new DOMException("private context", "TimeoutError"); },
    { stage: "gmail", category: "timeout", reason: "request_failed", providerStatus: undefined }],
  ["Gmail response body timeout", token, () => new Response(new ReadableStream({ start(controller) {
    controller.error(new DOMException("private context", "AbortError"));
  } })),
    { stage: "gmail", category: "timeout", reason: "request_failed", providerStatus: 200 }],
  ["Gmail network failure", token, () => { throw new Error("fake-secret"); },
    { stage: "gmail", category: "delivery", reason: "request_failed", providerStatus: undefined }],
  ["Gmail server rejection", token, () => new Response("private upstream text", { status: 503 }),
    { stage: "gmail", category: "delivery", reason: "rejected", providerStatus: 503 }],
  ["Gmail missing message ID", token, () => Response.json({ threadId: "fake-thread" }),
    { stage: "gmail", category: "delivery", reason: "invalid_response", providerStatus: 200 }],
]) {
  test(`reports ${name} only in sanitized diagnostics`, async () => {
    const stages = [];
    const events = [];
    const transport = gmailTransport(fakeConfig, async (url) => {
      if (url === "https://oauth2.googleapis.com/token") {
        stages.push("oauth");
        return oauth();
      }
      assert.equal(url, "https://gmail.googleapis.com/gmail/v1/users/me/messages/send");
      stages.push("gmail");
      return gmail();
    });
    const reply = await send(sample, { delivery: { transport, simulated: false }, diagnose: event => events.push(event) });
    assert.equal(reply.status, 503);
    assert.deepEqual(await reply.json(), { code: "unavailable" });
    assert.deepEqual(events, [expected]);
    assert.deepEqual(stages, gmail ? ["oauth", "gmail"] : ["oauth"]);
  });
}

test("distinguishes missing runtime configuration, limiter denial, and limiter errors", async () => {
  for (const [options, status, expected] of [
    [{ delivery: null }, 503, { stage: "runtime", category: "configuration", reason: "missing_delivery_configuration" }],
    [{ allow: async () => false }, 429, { stage: "limiter", category: "rate_limit", reason: "denied" }],
    [{ allow: async () => { throw new Error("do not log this"); } }, 503, { stage: "limiter", category: "rate_limit", reason: "unavailable" }],
    [{ delivery: { transport: async () => { throw new Error(sample.email); }, simulated: false } }, 503,
      { stage: "transport", category: "delivery", reason: "unexpected" }],
  ]) {
    const events = [];
    assert.equal((await send(sample, { ...options, diagnose: event => events.push(event) })).status, status);
    assert.deepEqual(events, [expected]);
  }
});

test("reports delivered only after provider acceptance and does not log the message ID", async () => {
  const events = [];
  const transport = gmailTransport(fakeConfig, async (url, init) => {
    if (url === "https://oauth2.googleapis.com/token") return token();
    assert.equal(init.headers.Authorization, "Bearer fake-access-token");
    const raw = Buffer.from(JSON.parse(init.body).raw, "base64url").toString();
    assert.ok(raw.includes("To: hello@alvorem.ro\r\nReply-To: dev@example.com\r\n"));
    return Response.json({ id: "fake-message" });
  });
  const reply = await send(sample, { delivery: { transport, simulated: false }, diagnose: event => events.push(event) });
  assert.equal(reply.status, 200);
  assert.deepEqual(await reply.json(), { code: "delivered" });
  assert.deepEqual(events, []);
});

test("DEV authorization check exchanges the token without calling Gmail send", async () => {
  const urls = [];
  const transport = gmailAuthorizationCheck(fakeConfig, async (url) => {
    urls.push(url);
    assert.equal(url, "https://oauth2.googleapis.com/token");
    return token();
  });
  const reply = await send(sample, { delivery: { transport, simulated: true } });
  assert.deepEqual(await reply.json(), { code: "preview_accepted" });
  assert.deepEqual(urls, ["https://oauth2.googleapis.com/token"]);
});

test("provider redirects are blocked without following locations or exposing private redirect data", async () => {
  for (const blockedStage of ["oauth", "gmail"]) {
    const urls = [];
    const events = [];
    const transport = gmailTransport(fakeConfig, async (url, init) => {
      assert.equal(init.redirect, "manual");
      urls.push(url);
      if (blockedStage === "gmail" && urls.length === 1) return token();
      return new Response(null, { status: 307, headers: { Location: "https://untrusted.example/private" } });
    });
    const reply = await send(sample, { delivery: { transport, simulated: false }, diagnose: event => events.push(event) });
    assert.equal(reply.status, 503);
    assert.deepEqual(events, [{ stage: blockedStage, category: "delivery", reason: "redirect_blocked", providerStatus: 307 }]);
    assert.deepEqual(urls, blockedStage === "oauth" ? ["https://oauth2.googleapis.com/token"] :
      ["https://oauth2.googleapis.com/token", "https://gmail.googleapis.com/gmail/v1/users/me/messages/send"]);
  }
});

test("default OAuth fetch preserves the runtime receiver and uses a Workers-compatible redirect mode", async () => {
  const original = globalThis.fetch;
  let calls = 0;
  try {
    globalThis.fetch = async function (url, init) {
      assert.equal(this, globalThis);
      assert.equal(init.redirect, "manual");
      assert.equal(url, "https://oauth2.googleapis.com/token");
      calls++;
      return token();
    };
    const reply = await send(sample, { delivery: { transport: gmailAuthorizationCheck(fakeConfig), simulated: true } });
    assert.deepEqual(await reply.json(), { code: "preview_accepted" });
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = original;
  }
});
