import assert from "node:assert/strict";
import test from "node:test";
import { providerDetails, publicShowroomConfigured, selectReleaseEnvironment } from "../src/lib/showroom-release-settings.ts";

const fixture = Object.freeze({
  B2B_SHOWROOM_PUBLIC: "1",
  B2B_LEGAL_PFA_NAME: "SYNTHETIC RECOVERY FIXTURE",
  B2B_LEGAL_ADDRESS: "Local fixture only",
  B2B_LEGAL_REGISTRATION: "SYNTHETIC-REG",
  B2B_LEGAL_CUI: "SYNTHETIC-CUI",
  B2B_LEGAL_PHONE: "SYNTHETIC-PHONE",
  B2B_LEGAL_ENQUIRY_RETENTION: "90",
});

test("Worker bindings, not stale Node values, determine commercial readiness", () => {
  const local = { ...fixture, B2B_SHOWROOM_PUBLIC: "0" };
  assert.equal(publicShowroomConfigured(selectReleaseEnvironment(() => fixture, local)), true);
  assert.equal(publicShowroomConfigured(selectReleaseEnvironment(() => ({}), fixture)), false);
  assert.equal(publicShowroomConfigured(selectReleaseEnvironment(() => local, fixture)), false);
});

test("Missing, malformed or non-string legal bindings fail closed without borrowing local values", () => {
  for (const key of Object.keys(fixture).filter(key => key.startsWith("B2B_LEGAL_"))) {
    for (const value of [undefined, "", " ", 123, {}]) {
      const env = selectReleaseEnvironment(() => ({ ...fixture, [key]: value }), fixture);
      assert.equal(providerDetails(env), null, key);
      assert.equal(publicShowroomConfigured(env), false, key);
    }
  }
  for (const invalid of ["0", "90 days", "1.5", "10000"]) assert.equal(publicShowroomConfigured({ ...fixture, B2B_LEGAL_ENQUIRY_RETENTION: invalid }), false);
});
test("Local Node fallback works when Worker context is unavailable", () => {
  const noContext = () => { throw new Error("No local Cloudflare context"); };
  assert.equal(publicShowroomConfigured(selectReleaseEnvironment(noContext, fixture)), true);
  assert.equal(publicShowroomConfigured(selectReleaseEnvironment(noContext, {})), false);
});
