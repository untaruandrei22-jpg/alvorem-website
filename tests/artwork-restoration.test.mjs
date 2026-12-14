import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import sharp from "sharp";
test("5.4.7 approved restoration sources preserve native geometry",async()=>{const m=JSON.parse(await readFile("artwork/restoration-manifest.json","utf8"));assert.equal(m.artwork.length,13);assert.equal(new Set(m.artwork.map(x=>x.name)).size,13);for(const a of m.artwork){const s=await sharp(a.source).metadata();assert.equal(s.width,a.width,a.name);assert.equal(s.height,a.height,a.name);assert.ok(Math.max(...a.tiers)<=(a.width<1000?1536:3840));}});
