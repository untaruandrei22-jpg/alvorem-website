import assert from "node:assert/strict";
import test from "node:test";
import { cases } from "../src/components/showroom/content.ts";
import { defaultFilters, filterRows, groupMetric, models, projectIds, reviewThreshold } from "../src/components/showroom/model.ts";

test("every demo offers a complete 2025 dataset with unique evidence IDs and bilingual metric labels", () => {
  for (const project of projectIds) {
    const model = models[project];
    const study = cases[project];
    const records = filterRows(project, defaultFilters);
    assert.ok(records.length >= 288, project);
    assert.equal(new Set(records.map(row => row.id)).size, records.length);
    assert.equal(new Set(records.map(row => row.month)).size, 12);
    assert.equal(study.measures.length, model.measures.length);
    assert.equal(study.evidence.length, model.evidence.length);
    for (const { label } of study.measures) assert.ok(label[0] && label[1]);
  }
});

test("period, market or domain, and status filters intersect for each demo", () => {
  for (const project of projectIds) {
    const rows = filterRows(project, { ...defaultFilters, month: 3, segment: 1, status: 0 });
    assert.ok(rows.length);
    assert.ok(rows.every(row => row.month >= 9 && row.segment === 1 && row.status === 0), project);
  }
});

test("executive margin is weighted by total revenue and agrees with the evidence", () => {
  const rows = filterRows("executive", { ...defaultFilters, segment: 2 });
  const revenue = rows.reduce((sum, row) => sum + row.values[0], 0);
  const cost = rows.reduce((sum, row) => sum + row.values[2], 0);
  assert.equal(models.executive.measures[0].calculate(rows), revenue);
  assert.equal(models.executive.measures[1].calculate(rows), ((revenue - cost) * 100) / revenue);
});

test("migration aggregates parity evidence and preserves a gap for a period absent from the selection", () => {
  const rows = filterRows("migration", { ...defaultFilters, month: 3, status: 2 });
  const [april, october] = groupMetric(rows, "month", [3, 9], models.migration.measures[2]);
  assert.equal(april.value, null);
  assert.equal(october.value, rows.filter(row => row.month === 9).reduce((total, row) => total + row.values[1], 0));
});

test("raising the auto-match threshold moves the same candidates into review and keeps the below-floor decision stable", () => {
  const permissive = filterRows("matching", { ...defaultFilters, threshold: 70 });
  const strict = filterRows("matching", { ...defaultFilters, threshold: 100 });
  assert.deepEqual(permissive.map(row => row.id), strict.map(row => row.id));
  assert.ok(permissive.filter(row => row.status === 0).length > strict.filter(row => row.status === 0).length);
  assert.ok(strict.filter(row => row.status === 1).length > permissive.filter(row => row.status === 1).length);
  assert.ok(strict.every(row => (row.status === 2) === (row.values[0] < reviewThreshold)));

  const accepted = strict.filter(row => row.status === 0);
  const correct = accepted.filter(row => row.values[1] === 1).length;
  assert.equal(models.matching.measures[3].calculate(strict), correct * 100 / accepted.length);
  assert.equal(models.matching.measures[3].calculate(strict.filter(row => row.status !== 0)), null);
});

test("finance keeps signed budget variance separate from expense overrun", () => {
  const rows = filterRows("finance", defaultFilters);
  const [net, variance, , costOverrun] = models.finance.measures.map(measure => measure.calculate(rows));
  assert.ok(rows.some(row => row.values[0] < 0) && rows.some(row => row.values[0] > 0));
  const netBudget = rows.reduce((total, row) => total + row.values[1], 0);
  assert.ok(Math.abs(variance - (net - netBudget)) < 0.005);
  const expenseVariance = rows.reduce((total, row) => total + row.values[2] - row.values[3], 0);
  assert.ok(Math.abs(costOverrun - expenseVariance) < 0.005);
});
