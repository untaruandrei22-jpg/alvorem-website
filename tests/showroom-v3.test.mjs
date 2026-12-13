import assert from "node:assert/strict";
import test from "node:test";
import { buildPreview, previewMetrics } from "../src/components/showroom/preview-model.ts";
import { defaultFilters, filterRows, models, projectIds } from "../src/components/showroom/model.ts";
import { contactService, demoService, workloadOptions } from "../src/lib/showroom-contact-options.ts";
import { handleShowroomContact } from "../src/lib/showroom-contact.ts";

const total = (rows, column) => rows.reduce((sum, row) => sum + row.values[column], 0);
const sum = values => values.reduce((n, value) => n + value, 0);
const rows = project => filterRows(project, defaultFilters);

test("Executive preview totals use the existing revenue and target records", () => {
  const points = buildPreview("executive");
  assert.equal(points.length, 12);
  assert.equal(sum(points.map(point => point.actual)), total(rows("executive"), 0));
  assert.equal(sum(points.map(point => point.target)), total(rows("executive"), 1));
});

test("Procurement preview accounts for all spend and ranks suppliers by recorded spend", () => {
  const preview = buildPreview("procurement");
  assert.equal(sum(preview.spend), total(rows("procurement"), 0));
  for (const [index, [name, value]] of preview.suppliers.entries()) {
    assert.equal(value, total(rows("procurement").filter(row => row.name === name), 0));
    if (index) assert(preview.suppliers[index - 1][1] >= value);
  }
});

test("Migration and monitoring matrices reconcile their underlying records", () => {
  const migration = buildPreview("migration");
  assert.equal(sum(migration.map(group => group.source - group.target)), total(rows("migration"), 1));
  assert.equal(sum(migration.flatMap(group => group.statuses)), rows("migration").length);
  const monitoring = buildPreview("monitoring");
  assert.equal(sum(monitoring.flat(2)), rows("monitoring").length);
  assert.equal(sum(monitoring.flat().map(group => group[2])), models.monitoring.measures[2].calculate(rows("monitoring")));
});

test("Matching preview uses the same automatic and review decisions as the dashboard", () => {
  const matching = buildPreview("matching");
  assert.equal(sum(matching.buckets), rows("matching").length);
  assert.deepEqual(matching.statuses, [0, 1, 2].map(id => rows("matching").filter(row => row.status === id).length));
});

test("Finance waterfall reconciles the signed budget-to-actual variance", () => {
  const finance = buildPreview("finance");
  assert(Math.abs(finance.actual - finance.budget - sum(finance.variance)) < .00001);
  assert.equal(finance.actual, models.finance.measures[0].calculate(rows("finance")));
});

test("Each preview KPI delegates to the published demo measure", () => {
  for (const project of projectIds) {
    for (const { value, index } of previewMetrics(project)) {
      assert.equal(value, models[project].measures[index].calculate(rows(project)));
    }
  }
});

test("Each demo maps to an allowed Contact service and malformed query parameters are ignored", () => {
  assert.deepEqual(Object.keys(demoService), [...projectIds]);
  for (const project of projectIds) assert.equal(contactService(demoService[project]), demoService[project]);
  for (const value of [undefined, "unknown", "Bi", ["bi", "quality"]]) assert.equal(contactService(value), undefined);
});

test("Not sure yet is a bilingual choice accepted by server validation", async () => {
  assert.deepEqual(workloadOptions.at(-1), ["unsure", "Not sure yet", "Încă nu știu"]);
  const origin = "https://preview.example";
  const request = new Request(origin + "/api/showroom-contact", {
    method: "POST", headers: { origin, "content-type": "application/json" },
    body: JSON.stringify({
      name: "Sample reviewer", company: "Example", email: "test@example.com", country: "Romania",
      description: "Sample request for acceptance testing.", service: "bi", workload: "unsure",
    }),
  });
  assert.equal((await handleShowroomContact(request, async () => true)).status, 200);
});
