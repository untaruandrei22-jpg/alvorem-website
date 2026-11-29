// Local workerd only. The build is completed before any synthetic runtime input is set.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const wranglerPackage = require.resolve("wrangler/package.json");
const wranglerBin = resolve(dirname(wranglerPackage), JSON.parse(readFileSync(wranglerPackage, "utf8")).bin.wrangler);
const configPath = resolve(here, "wrangler.local.generated.json");
const local = "http://127.0.0.1:8791";
const legal = {
  B2B_LEGAL_PFA_NAME: "SYNTHETIC RECOVERY FIXTURE",
  B2B_LEGAL_ADDRESS: "Local fixture only",
  B2B_LEGAL_REGISTRATION: "SYNTHETIC-REG",
  B2B_LEGAL_CUI: "SYNTHETIC-CUI",
  B2B_LEGAL_PHONE: "SYNTHETIC-PHONE",
  B2B_LEGAL_ENQUIRY_RETENTION: "90",
};
const flags = { B2B_SHOWROOM_PUBLIC: "1", B2B_SHOWROOM_DEV: "0", B2B_SHOWROOM_INDEX: "0", B2B_CONTACT_MODE: "gmail" };
const config = {
  name: "alvorem-recovery-local",
  main: "./worker.mjs",
  compatibility_date: "2026-11-28",
  compatibility_flags: ["nodejs_compat", "global_fetch_strictly_public"],
  workers_dev: false, preview_urls: false,
  assets: { directory: "../../.open-next/assets", binding: "ASSETS" },
  services: [{ binding: "WORKER_SELF_REFERENCE", service: "alvorem-recovery-local" }],
  images: { binding: "IMAGES" },
  ratelimits: [{ name: "SHOWROOM_CONTACT_LIMIT", namespace_id: "86117801", simple: { limit: 4, period: 60 } }],
};
const childEnv = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(?:CLOUDFLARE_|CF_|B2B_)/.test(k)));
childEnv.WRANGLER_SEND_METRICS = "false";
childEnv.CI = "true";

async function get(host, path, init) {
  const r = await fetch(local + "/_recovery/" + host + path, { redirect: "manual", signal: AbortSignal.timeout(15000), ...init });
  return { status: r.status, headers: r.headers, body: await r.text() };
}
function shown(r, label) {
  assert.equal(r.status, 200, label);
  assert(!r.body.includes("<h1>Coming soon.</h1>"), label + ": legacy page");
  assert(r.headers.get("x-robots-tag")?.includes("noindex"), label + ": noindex");
  assert(r.headers.get("cache-control")?.includes("no-store"), label + ": no-store");
}
function withheld(r, label) {
  assert.equal(r.status, 200, label);
  assert(r.body.includes("Coming soon."), label + ": expected legacy page");
  assert(!r.body.includes(legal.B2B_LEGAL_PFA_NAME), label + ": no legal fixture leak");
}
async function withWorker(label, vars, probe) {
  writeFileSync(configPath, JSON.stringify({ ...config, vars: { RECOVERY_LOCAL_ONLY: "1", ...vars } }));
  let output = "";
  const child = spawn(process.execPath, [wranglerBin, "dev", "--local", "--ip", "127.0.0.1", "--port", "8791", "--config", configPath], { env: childEnv, stdio: ["ignore", "pipe", "pipe"] });
  child.stdout.on("data", chunk => { output = (output + chunk).slice(-20000); });
  child.stderr.on("data", chunk => { output = (output + chunk).slice(-20000); });
  try {
    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (child.exitCode !== null) break;
      try {
        const r = await fetch(local + "/health", { signal: AbortSignal.timeout(1000) });
        if (r.status === 404) { ready = true; break; }
      } catch { /* local process starting */ }
      await sleep(1000);
    }
    assert(ready, label + ": local Worker did not start");
    const r = await get("public", "/");
    console.log(JSON.stringify({ scenario: label, status: r.status, bindingPublic: r.headers.get("x-recovery-binding-public"), processPublic: r.headers.get("x-recovery-process-public"), comingSoon: r.body.includes("Coming soon.") }));
    await probe(r);
    console.log("PASS " + label);
  } catch (e) {
    console.error(output);
    throw e;
  } finally {
    child.kill("SIGTERM");
    await Promise.race([new Promise(resolveExit => child.once("exit", resolveExit)), sleep(5000)]);
    if (child.exitCode === null && child.signalCode === null) child.kill("SIGKILL");
    rmSync(configPath, { force: true });
    await sleep(500);
  }
}
await withWorker("public-ready", { ...legal, ...flags }, async home => {
  shown(home, "home");
  for (const prefix of ["", "/ro"]) {
    for (const path of ["/showroom", "/about", "/contact", "/legal", "/privacy", ...["executive", "procurement", "migration", "monitoring", "matching", "finance"].map(id => "/showroom/" + id)]) {
      const r = await get("public", prefix + path);
      shown(r, prefix + path);
      if (path === "/legal" || path === "/privacy") assert(r.body.includes(legal.B2B_LEGAL_PFA_NAME), "public legal fixture");
    }
  }
  shown(await get("public", "/ro"), "/ro");
  assert.equal((await get("public", "/services")).status, 404);
  const www = await get("www", "/showroom");
  assert.equal(www.status, 308);
  assert.equal(www.headers.get("location"), "https://alvorem.ro/showroom");
  const robots = await get("public", "/robots.txt");
  assert.equal(robots.status, 200);
  assert.match(robots.body, /Disallow:\s*\//i);
  const sitemap = await get("public", "/sitemap.xml");
  assert.equal(sitemap.status, 200);
  assert(!sitemap.body.includes("<loc>"), "index disabled");
  // No credentials exist. Public contact must fail closed; this cannot send mail.
  const contact = await get("public", "/api/showroom-contact", { method: "POST", headers: { origin: "https://alvorem.ro", "content-type": "application/json" }, body: "{}" });
  assert.equal(contact.status, 503);
  assert.equal(JSON.parse(contact.body).code, "unavailable");
  const nonPublic = await get("dev", "/legal");
  assert(!nonPublic.body.includes(legal.B2B_LEGAL_PFA_NAME), "unrecognized host has no public legal data");
});
await withWorker("public-disabled", { ...legal, ...flags, B2B_SHOWROOM_PUBLIC: "0" }, async home => {
  withheld(home, "public disabled");
});
await withWorker("invalid-retention", { ...legal, ...flags, B2B_LEGAL_ENQUIRY_RETENTION: "90 days" }, async home => {
  withheld(home, "invalid retention");
});
await withWorker("private-dev", { ...flags, B2B_SHOWROOM_PUBLIC: "0", B2B_SHOWROOM_DEV: "1", B2B_CONTACT_MODE: "simulated" }, async home => {
  withheld(home, "DEV must not activate apex");
  shown(await get("dev", "/contact"), "DEV contact");
  const legalPage = await get("dev", "/legal");
  shown(legalPage, "DEV legal");
  assert(!legalPage.body.includes(legal.B2B_LEGAL_PFA_NAME), "DEV no public legal identity");
  const r = await get("dev", "/api/showroom-contact", { method: "POST", headers: { origin: "https://recovery-dev.invalid", "content-type": "application/json" }, body: JSON.stringify({ name: "Synthetic Tester", company: "Synthetic Company", country: "Romania", email: "tester@example.invalid", service: "bi", workload: "3-5h", description: "Synthetic local regression fixture only." }) });
  assert.equal(r.status, 200);
  assert.equal(JSON.parse(r.body).code, "preview_accepted");
});
console.log("PASS all local runtime gates; no real mail or provider deployment");
