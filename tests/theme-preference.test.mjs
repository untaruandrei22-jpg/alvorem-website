import assert from "node:assert/strict";
import { test } from "node:test";
import { runInNewContext } from "node:vm";
import { darkPreference, themeBootstrap, themePreference, themeStorageKey } from "../src/lib/appearance.ts";

for (const [stored, systemDark, expected] of [
  [null, true, "dark"], [null, false, "light"], ["system", true, "dark"],
  ["light", true, "light"], ["dark", false, "dark"], ["invalid", true, "dark"],
]) {
  test(`initial appearance for ${stored} with system dark=${systemDark}`, () => {
    const dataset = {};
    runInNewContext(themeBootstrap, {
      document: { documentElement: { dataset } },
      localStorage: { getItem(key) { assert.equal(key, themeStorageKey); return stored; } },
      matchMedia(query) { assert.equal(query, darkPreference); return { matches: systemDark }; },
    });
    assert.deepEqual(dataset, { themePreference: themePreference(stored), theme: expected });
  });
}

test("startup follows the system with browser storage unavailable", () => {
  const dataset = {};
  runInNewContext(themeBootstrap, {
    document: { documentElement: { dataset } },
    localStorage: { getItem() { throw new Error("Unavailable storage"); } },
    matchMedia() { return { matches: true }; },
  });
  assert.deepEqual(dataset, { themePreference: "system", theme: "dark" });
});
