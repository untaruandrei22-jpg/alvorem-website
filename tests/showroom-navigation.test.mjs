import assert from "node:assert/strict";
import test from "node:test";
import { canServeShowroom } from "../infra/showroom-dev/routes.mjs";
import { projectIds } from "../src/components/showroom/model.ts";
import { navigation } from "../src/components/site/navigation.ts";
import { prefersRomanian, retiredPages, retiredTarget, showroomPath } from "../src/lib/showroom-paths.ts";

test("the bilingual commercial destinations and six existing case studies are reachable", () => {
  assert.deepEqual(navigation.map(({ href }) => href), ["/how-we-work", "/examples", "/pricing", "/one", "/accountants", "/about"]);
  for (const { href, ro, en } of navigation) {
    assert(ro && en);
    assert(showroomPath(href));
    assert(canServeShowroom(href, "GET"));
  }
  for (const project of projectIds) {
    assert(canServeShowroom(`/showroom/${project}`, "GET"));
  }
});

test("the DEV Worker allows the contact POST only and keeps legacy APIs unreachable", () => {
  assert(canServeShowroom("/api/showroom-contact", "POST"));
  assert(!canServeShowroom("/api/showroom-contact", "GET"));
  for (const path of ["/api/contact", "/api/demo", "/services", "/showroom/unknown"]) {
    assert(!canServeShowroom(path, "POST"));
    assert(!canServeShowroom(path, "GET"));
  }
});

test("links to the previous site land on a page of the new one, in the same language", () => {
  for (const [from, to] of Object.entries(retiredPages)) {
    assert(showroomPath(to));
    assert.equal(showroomPath(from), null);
    assert.equal(retiredTarget(from), to);
    assert.equal(retiredTarget(from + "/"), to);
    assert.equal(retiredTarget("/ro" + from), "/ro" + to);
  }
  for (const path of ["/intreaba", "/intreaba/", "/ro/intreaba"]) assert.equal(retiredTarget(path), "/ro/ask");
  for (const path of ["/", "/ro", "/about", "/constructor", "/ro/pricing"]) assert.equal(retiredTarget(path), null);
});

test("only a first visit from a Romanian browser opens the Romanian home page", () => {
  const host = "alvorem.ro";
  assert(prefersRomanian("ro-RO,ro;q=0.9,en;q=0.8", null, host));
  assert(prefersRomanian("ro", "https://www.google.com/", host));
  assert(!prefersRomanian("ro-RO", "https://alvorem.ro/ro/pricing", host));
  assert(!prefersRomanian("en-GB,ro;q=0.8", null, host));
  assert(!prefersRomanian(null, null, host));
});
