import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { technologies, technologySprite } from "../src/components/showroom/technology-visuals.ts";
import { siteCopy } from "../src/components/showroom/site-copy.ts";

test("the twelve carousel entries reference unique local monochrome SVG geometry", () => {
  const sprite = readFileSync(new URL(`../public${technologySprite}`, import.meta.url), "utf8");
  const symbols = [...sprite.matchAll(/<symbol id="([^"]+)" viewBox="0 0 32 32">\s*<path d="([^"]+)"\/>\s*<\/symbol>/g)];
  assert.deepEqual(symbols.map(([, id]) => id), technologies.map(item => item.icon));
  assert.equal(new Set(symbols.map(([, , path]) => path)).size, 12);
  assert.doesNotMatch(sprite, /<script|<image|<use|foreignObject|\b(?:fill|stroke|style|href)=/i);
  assert(technologies.every(item => !("logo" in item)));
});

test("the carousel clarifies authorship and vendor-logo distinction in both languages", () => {
  assert.match(siteCopy.stackNote[0], /original ALVOREM concepts, not vendor logos/);
  assert.match(siteCopy.stackNote[1], /reprezentări originale ALVOREM, nu sigle ale furnizorilor/);
});
