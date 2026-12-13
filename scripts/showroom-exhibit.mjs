import { readFileSync, writeFileSync } from "node:fs";
import { parseFixture, reconcile } from "../src/lib/distribution/reconcile.mjs";

const read = name => readFileSync(new URL("../public/distribution-fixtures/" + name, import.meta.url), "utf8");
const management = parseFixture(read("management.csv"));
const finance = parseFixture(read("finance.csv"));
const evidence = JSON.parse(read("evidence.json"));
const result = reconcile(management, finance, evidence);
const payload = {
  month: result.closedMonth,
  reported: result.reported.margin,
  reconciled: result.reconciled.margin,
  control: result.check.margin,
  residual: result.residual.margin,
  marginRate: result.reconciled.rate,
  exceptions: result.exceptions.map(({ id, impact }) => ({ id, impact })),
  categories: result.dimensions.category.map(name => ({
    name, margin: reconcile(management, finance, evidence, { category: name }).reconciled.margin,
  })),
};
const file = new URL("../src/components/phase5/exhibit-data.json", import.meta.url);
const json = JSON.stringify(payload, null, 2) + "\n";
if (process.argv.includes("--check")) {
  if (readFileSync(file, "utf8") !== json) throw new Error("Showroom exhibit data is out of sync.");
} else {
  writeFileSync(file, json);
}
