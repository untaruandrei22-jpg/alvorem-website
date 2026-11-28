import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { technologies } from "../src/components/showroom/technology-visuals.ts";
import { siteCopy } from "../src/components/showroom/site-copy.ts";

test("local logos match the unmodified official Python device and dbt brand-kit symbol", () => {
  const expected = {
    "/showroom-tech/python.svg": "baec8662a1461c2cacc326b54d2727cb2f1ce07ba02d00f5b826d035104f649f",
    "/showroom-tech/dbt.png": "2d7f920805477e53febcbc1325c745bbbdad7dd1f4256548e5519d59246e1b1a",
  };
  const marks = technologies.filter(item => "logo" in item);
  assert.deepEqual(marks.map(mark => mark.logo), Object.keys(expected));
  for (const { logo } of marks) {
    const asset = readFileSync(new URL(`../public${logo}`, import.meta.url));
    assert.equal(createHash("sha256").update(asset).digest("hex"), expected[logo], logo);
  }
});

test("both Technology Stack notices credit the trademark owners and clarify independence", () => {
  for (const note of siteCopy.stackNote) {
    assert.match(note, /Python Software Foundation/);
    assert.match(note, /dbt Labs, LLC/);
    assert.match(note, /independent/);
    assert.match(note, /dbt™/);
  }
});
