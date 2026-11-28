import assert from "node:assert/strict";
import test from "node:test";
import { contactUsesRealDelivery, providerDetails, publicShowroomConfigured } from "../src/lib/showroom-release-settings.ts";

const legal = {
  B2B_LEGAL_PFA_NAME: "Local fixture only",
  B2B_LEGAL_ADDRESS: "Local fixture only",
  B2B_LEGAL_REGISTRATION: "LOCAL-FIXTURE",
  B2B_LEGAL_CUI: "LOCAL-FIXTURE",
  B2B_LEGAL_PHONE: "LOCAL-FIXTURE",
  B2B_LEGAL_ENQUIRY_RETENTION: "30",
};
const flags = ["B2B_SHOWROOM_PUBLIC", "B2B_CONTACT_MODE", ...Object.keys(legal)];

function isolatedEnv(run) {
  const saved = new Map(flags.map(key => [key, process.env[key]]));
  try {
    for (const key of flags) delete process.env[key];
    run();
  } finally {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

test("commercial contact requires the exact activation setting", () => isolatedEnv(() => {
  assert.equal(contactUsesRealDelivery(), false);
  for (const mode of ["simulated", "GMAIL", "gmail ", "1"]) {
    process.env.B2B_CONTACT_MODE = mode;
    assert.equal(contactUsesRealDelivery(), false);
  }
  process.env.B2B_CONTACT_MODE = "gmail";
  assert.equal(contactUsesRealDelivery(), true);
  assert.equal(publicShowroomConfigured(), false);
}));

test("public showroom requires both explicit enablement and every validated provider field", () => isolatedEnv(() => {
  Object.assign(process.env, legal);
  assert.equal(publicShowroomConfigured(), false);
  process.env.B2B_SHOWROOM_PUBLIC = "1";
  assert.equal(publicShowroomConfigured(), true);
  for (const [key, value] of Object.entries(legal)) {
    process.env[key] = " ";
    assert.equal(providerDetails(), null, key);
    assert.equal(publicShowroomConfigured(), false, key);
    process.env[key] = value;
  }
  for (const retention of ["0", "-1", "1.5", "30 days", "10000"]) {
    process.env.B2B_LEGAL_ENQUIRY_RETENTION = retention;
    assert.equal(publicShowroomConfigured(), false, retention);
  }
}));
