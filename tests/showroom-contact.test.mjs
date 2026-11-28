import assert from "node:assert/strict";
import test from "node:test";
import { ReadableStream } from "node:stream/web";
import { createLocalContactLimiter, handleShowroomContact, submissionLimit } from "../src/lib/showroom-contact.ts";

const origin = "https://preview.example";
const sample = {
  name: "Sample Founder", company: "Example Ltd", email: "dev@example.com", country: "Romania",
  service: "bi", workload: "3-5h", description: "Synthetic request for an analytics workshop.", website: "",
};

function send(value, { headers = {}, allow = async () => true, body, stream = false } = {}) {
  const request = new Request(origin + "/api/showroom-contact", {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...headers },
    body: body ?? JSON.stringify(value),
    ...(stream ? { duplex: "half" } : {}),
  });
  return handleShowroomContact(request, allow);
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
