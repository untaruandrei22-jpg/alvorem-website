import assert from "node:assert/strict";
import test from "node:test";
import { existsSync } from "node:fs";
import { technologies } from "../src/components/showroom/technology-visuals.ts";
import { aboutHeadline, aboutIntro, capabilities, collaboration, delivery, lifecycle } from "../src/components/showroom/about-content.ts";
import { projectIds } from "../src/components/showroom/model.ts";
import { canServeShowroom } from "../infra/showroom-dev/routes.mjs";

test("all twelve technology names have a local logo or a distinct neutral vector", () => {
  assert.equal(technologies.length, 12);
  assert.equal(new Set(technologies.map(item => item.name)).size, 12);
  const logos = technologies.filter(item => "logo" in item);
  assert.deepEqual(logos.map(item => item.name), ["Python®", "dbt™"]);
  for (const { logo } of logos) assert(existsSync(new URL(`../public${logo}`, import.meta.url)));
  const vectors = technologies.filter(item => "path" in item).map(item => item.path);
  assert.equal(vectors.length, 10);
  assert.equal(new Set(vectors).size, vectors.length);
});

test("the illustrative lifecycle represents all five stages and links to each existing demo", () => {
  assert.deepEqual(lifecycle.map(stage => stage.id), ["sources", "integration", "platforms", "quality", "intelligence"]);
  const linked = new Set(lifecycle.flatMap(stage => stage.projects));
  assert.deepEqual(linked, new Set(projectIds));
  for (const stage of lifecycle) {
    assert.equal(stage.label.length, 2);
    assert.equal(stage.description.length, 2);
    assert(stage.tools.length > 0);
    for (const project of stage.projects) assert(canServeShowroom(`/showroom/${project}`, "GET"));
  }
});

test("About presents bilingual capabilities, delivery stages and three collaboration models", () => {
  assert.equal(aboutHeadline.length, 2);
  assert.equal(aboutIntro.length, 2);
  assert.deepEqual(capabilities.map(item => item.title[0]), ["Build", "Validate", "Maintain", "Automate"]);
  assert.deepEqual(delivery.map(([title]) => title[0]), ["Discover", "Design", "Deliver", "Support"]);
  assert.equal(collaboration.length, 3);
  for (const item of capabilities) assert(canServeShowroom(`/showroom/${item.project}`, "GET"));
});
