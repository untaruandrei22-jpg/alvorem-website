import { readFile, writeFile } from "node:fs/promises";
import { parseFixture, reconcile } from "../src/lib/distribution/reconcile.mjs";

const fixtures = new URL("../public/distribution-fixtures/", import.meta.url);
const read = file => readFile(new URL(file, fixtures), "utf8");
const [management, finance, evidence] = await Promise.all(["management.csv", "finance.csv", "evidence.json"].map(read));
const english = JSON.parse(await readFile(new URL("../src/lib/distribution/findings.en.json", import.meta.url), "utf8"));
const result = reconcile(parseFixture(management), parseFixture(finance), JSON.parse(evidence));
const csv = rows => "\ufeff" + rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\r\n") + "\r\n";
const samples = {
  "ALVOREM_Synthetic_Margin_Bridge.csv": [
    ["Data status / Tip date", "Closed period / Perioadă închisă", "Line / Linie", "Document", "RON"],
    ...[["Reported margin / Marjă raportată", "", result.reported.margin],
      ...result.exceptions.map(row => [`${english[row.id].label} / ${row.finding.label}`, row.id, row.impact]),
      ["Reconciled margin / Marjă reconciliată", "", result.reconciled.margin],
      ["Finance control / Total de control", "", result.check.margin],
      ["Residual / Diferență reziduală", "", result.residual.margin]].map(row => ["Synthetic / Sintetic", result.closedMonth, ...row]),
  ],
  "ALVOREM_Synthetic_Exception_Register.csv": [
    ["Data status / Tip date", "Order / Ordine", "Document", "Exception / Excepție", "Impact RON", "Evidence", "Dovadă", "Action", "Acțiune", "Owner / Rol recomandat"],
    ...result.exceptions.map(({ id, impact, finding }, index) => ["Synthetic / Sintetic", index + 1, id,
      `${english[id].label} / ${finding.label}`, impact, english[id].evidence, finding.evidence,
      english[id].action, finding.action, `${english[id].owner} / ${finding.owner}`]),
  ],
};
await Promise.all(Object.entries(samples).map(([file, rows]) => writeFile(new URL(file, fixtures), csv(rows))));
await writeFile(new URL("../src/components/business/audit-sample.json", import.meta.url), JSON.stringify({
  reported: result.reported.margin, margin: result.reconciled.margin, residual: result.residual.margin, exceptionCount: result.exceptions.length,
}, null, 2) + "\n");
