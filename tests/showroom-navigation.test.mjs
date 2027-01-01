import assert from "node:assert/strict";
import test from "node:test";
import { canServeShowroom } from "../infra/showroom-dev/routes.mjs";
import { projectIds } from "../src/components/showroom/model.ts";
import { navigation } from "../src/components/showroom/site-copy.ts";

test("the bilingual commercial destinations and six existing case studies are reachable", () => {
  assert.deepEqual(navigation.map(({ href }) => href), ["/", "/solutions", "/industries", "/business-performance-audit", "/showroom", "/pricing", "/partnerships", "/about", "/contact"]);
  for (const { href, label } of navigation) {
    assert.equal(label.length, 2);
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
