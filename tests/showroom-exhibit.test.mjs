import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = name => readFileSync(new URL(name, import.meta.url), "utf8");

test("showroom exhibit snapshot matches the reconciled fixture", () => {
  execFileSync(process.execPath, [new URL("../scripts/showroom-exhibit.mjs", import.meta.url).pathname, "--check"]);
});

test("showroom waterfall, category margins and control agree with independent CSV sums", () => {
  const aggregate = name => read("../public/distribution-fixtures/" + name).trim().split(/\r?\n/).slice(1).map(line => {
    const [id,,type,,,,category,,,,,,net,cogs] = line.split(",");
    return { id, type, category, margin: Number(net) - Number(cogs) };
  });
  const a = aggregate("management.csv");
  const b = aggregate("finance.csv");
  const details = b.filter(row => row.type !== "control");
  const shown = JSON.parse(read("../src/components/phase5/exhibit-data.json"));
  const total = rows => rows.reduce((sum, { margin }) => sum + margin, 0);
  assert.equal(shown.reported, total(a));
  assert.equal(shown.reconciled, total(details));
  assert.equal(shown.control, total(b.filter(row => row.type === "control")));
  assert.equal(shown.residual, shown.reconciled - shown.control);
  for (const { id, impact } of shown.exceptions) {
    const source = rows => rows.find(row => row.id === id)?.margin ?? 0;
    assert.equal(impact, source(details) - source(a));
  }
  assert.equal(shown.reported + shown.exceptions.reduce((sum, { impact }) => sum + impact, 0), shown.reconciled);
  for (const { name, margin } of shown.categories) {
    assert.equal(margin, total(details.filter(row => row.category === name)));
  }
});
