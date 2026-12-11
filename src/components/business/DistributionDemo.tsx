"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { parseFixture, reconcile, type Document, type Exception, type Finding, type Filters } from "@/lib/distribution/reconcile.mjs";
import { localize } from "@/components/showroom/site-copy";
import { demoNote, discovery } from "./copy";
import shell from "@/components/showroom/showroom.module.css";
import styles from "./distribution.module.css";

type Inputs = [Document[], Document[], Record<string, Finding>];
const fixturePaths = ["management.csv", "finance.csv", "evidence.json"];
const englishDimensions: Record<string, string> = {
  Electrice: "Electrical", "Instalații": "Installation", Consumabile: "Consumables",
  "Distribuție": "Distribution", Proiecte: "Projects", "Portal B2B": "B2B portal",
};
const englishProducts: Record<string, string> = {
  "Modul de alimentare": "Power supply module", "Tablou de control": "Control board",
  "Pompă industrială": "Industrial pump", "Kit hidraulic": "Hydraulic kit",
  "Filtru tehnic": "Industrial filter", "Cartuș filtrant": "Filter cartridge",
};
const englishFindings: Record<string, Finding> = {
  "CRN-108": {
    label: "Missing credit note", evidence: "CRN-108 is in finance but absent from the management export. It refers to invoice INV-102.",
    action: "Include credit notes in the export and reconcile their total at each close.", owner: "Controlling and reporting",
  },
  "INV-105": {
    label: "Understated cost", evidence: "Both exports show the same revenue for INV-105. Cost is RON 118,000 in reporting and RON 122,000 in finance. The source-system cause still needs to be verified.",
    action: "Review the cost extraction rule and flag document-level differences.", owner: "Finance and ERP owner",
  },
};
const unknownFinding: Finding = {
  label: "Difference to verify", evidence: "Check the document in both exports.",
  action: "Confirm the source and mapping rule.", owner: "Finance",
};

async function loadInputs(signal: AbortSignal): Promise<Inputs> {
  const [management, finance, evidence] = await Promise.all(fixturePaths.map(async name => {
    const response = await fetch("/distribution-fixtures/" + name, { signal });
    if (!response.ok) throw new Error("Distribution fixture unavailable");
    return response.text();
  }));
  return [parseFixture(management), parseFixture(finance), JSON.parse(evidence)];
}

export function DistributionDemo({ locale }: { locale: ShowroomLocale }) {
  const t = localize(locale);
  const number = new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB");
  const percentage = new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const money = (value: number) => number.format(value) + " RON";
  const signed = (value: number) => (value > 0 ? "+" : "") + money(value);
  const rate = (value: number | null) => value === null ? "—" : percentage.format(value) + "%";
  const translate = (value: string, names: Record<string, string>) => locale === "en" ? names[value] ?? value : value;
  const finding = (item: Exception) => locale === "en" ? englishFindings[item.id] ?? unknownFinding : item.finding;

  const [inputs, setInputs] = useState<Inputs>();
  const [failed, setFailed] = useState(false);
  const [filters, setFilters] = useState<Filters>({});
  useEffect(() => {
    const controller = new AbortController();
    loadInputs(controller.signal).then(data => {
      reconcile(...data); // Check the bundled export contract before rendering.
      setInputs(data);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  const data = inputs ? reconcile(...inputs, filters) : null;

  function recordCells(row: Document | undefined) {
    if (!row) return [t(["Record absent", "Document absent"]), ...Array<string>(8).fill("—")];
    const types = { sale: t(["Sale", "Vânzare"]), return: t(["Return", "Retur"]), credit: t(["Credit note", "Notă de credit"]) };
    return [types[row.type as keyof typeof types] ?? row.type, row.related || "—", row.sku, row.customer,
      money(row.gross), money(row.discount), money(row.net), money(row.cogs), money(row.net - row.cogs)];
  }

  return (
    <article className={`${shell.wrap} ${styles.demo}`}>
      <Link className={shell.back} href={localizedPath("/showroom", locale)}>{t(["Back to the showroom", "Înapoi la showroom"])}</Link>
      <header className={styles.intro}>
        <p className={shell.eyebrow}>{t(demoNote)}</p>
        <h1>{t(["From margin to source records", "De la marjă la documentele sursă"])}</h1>
        <p>{t(["Compare management reporting with finance for a closed period in the RDM-01 scenario. Drill into the records behind the difference.", "Compară raportarea managerială cu financiarul pentru o perioadă închisă în scenariul RDM-01. Verifică documentele din spatele diferenței."])}</p>
      </header>
      {failed && <p role="alert">{t(["The synthetic data could not be loaded. Reload the page to try again.", "Datele sintetice nu au putut fi încărcate. Reîncarcă pagina pentru a încerca din nou."])}</p>}
      {!data && !failed && <p role="status">{t(["Loading synthetic data…", "Se încarcă datele sintetice…"])}</p>}
      {data && <>
        <div className={shell.filters}>
          {(["category", "channel"] as const).map(key => (
            <label key={key}>{key === "category" ? t(["Category", "Categorie"]) : t(["Channel", "Canal"])}
              <select id={key} value={filters[key] ?? ""} onChange={event => setFilters({ ...filters, [key]: event.target.value })}>
                <option value="">{t(["All", "Toate"])}</option>
                {data.dimensions[key].map(value => <option key={value} value={value}>{translate(value, englishDimensions)}</option>)}
              </select>
            </label>
          ))}
          <button type="button" className={shell.textButton} onClick={() => setFilters({})}>{t(["Reset filters", "Resetează filtrele"])}</button>
        </div>
        <dl className={styles.metrics} aria-live="polite">
          {([
            [t(["Net sales", "Vânzări nete"]), money(data.reconciled.net), money(data.reported.net)],
            [t(["Gross margin", "Marjă brută"]), money(data.reconciled.margin), money(data.reported.margin)],
            [t(["Gross margin rate", "Rată marjă brută"]), rate(data.reconciled.rate), rate(data.reported.rate)],
          ]).map(([label, total, reported]) => <div data-distribution-kpi key={label}><dt>{label}</dt><dd><strong>{total}</strong><small>{t(["Reported", "Raportat"])} {reported}</small></dd></div>)}
        </dl>
        <div className={styles.columns}>
          <section className={styles.panel}>
            <h2>{t(["Reconciliation bridge", "Punte de reconciliere"])}</h2>
            <dl data-distribution-bridge className={styles.breakdown}>
              <div><dt>{t(["Reported margin", "Marjă raportată"])}</dt><dd>{money(data.reported.margin)}</dd></div>
              {data.exceptions.map(item => <div key={item.id}><dt>{finding(item).label}</dt><dd className={item.impact < 0 ? styles.negative : ""}>{signed(item.impact)}</dd></div>)}
              <div><dt>{t(["Reconciled margin", "Marjă reconciliată"])}</dt><dd>{money(data.reconciled.margin)}</dd></div>
            </dl>
          </section>
          <section className={styles.panel}>
            <h2>{t(["Finance control", "Control financiar"])}</h2>
            {data.check && data.residual ? <dl data-distribution-control className={styles.breakdown}>
              {([
                [t(["Control net sales", "Vânzări nete de control"]), data.check.net],
                [t(["Control cost of goods", "Cost de marfă de control"]), data.check.cogs],
                [t(["Control margin", "Marjă de control"]), data.check.margin],
                [t(["Net sales residual", "Rezidual vânzări"]), data.residual.net],
                [t(["Cost residual", "Rezidual cost"]), data.residual.cogs],
                [t(["Margin residual", "Rezidual marjă"]), data.residual.margin],
              ] as const).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{money(value)}</dd></div>)}
            </dl> : <p>{t(["The independent control applies to the whole month. Reset the filters to see it.", "Controlul independent este disponibil pentru totalul lunii. Resetează filtrele pentru a-l verifica."])}</p>}
          </section>
        </div>
        <section className={styles.panel} data-distribution-exceptions>
          <h2>{t(["Exception register", "Registrul excepțiilor"])}</h2>
          <p>{t(["Sorted by absolute margin impact. Open a record for the evidence.", "Ordonate după impactul absolut asupra marjei. Deschide un document pentru dovezi."])}</p>
          {data.exceptions.length ? data.exceptions.map(item => {
            const row = item.reconciled ?? item.reported;
            return <details key={item.id}>
              <summary><span>{finding(item).label} / {item.id}</span><strong className={item.impact < 0 ? styles.negative : ""}>{signed(item.impact)}</strong></summary>
              <p>{[translate(row?.product ?? "", englishProducts), translate(item.category, englishDimensions), translate(item.channel, englishDimensions), row?.date].filter(Boolean).join(" / ")}</p>
              <p>{finding(item).evidence}</p>
              <div className={styles.records} tabIndex={0} role="region" aria-label={item.id}>
                <table>
                  <thead><tr>{[t(["Source", "Sursă"]), t(["Type", "Tip"]), t(["Invoice ref.", "Ref. factură"]), "SKU",
                    t(["Customer", "Client"]), t(["Gross", "Brut"]), t(["Discount", "Discount"]), t(["Net", "Net"]), t(["Cost", "Cost"]), t(["Margin", "Marjă"])].map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
                  <tbody>{([[t(["Reporting", "Raportare"]), item.reported], [t(["Finance", "Financiar"]), item.reconciled]] as const).map(([label, record]) => <tr key={label}><th scope="row">{label}</th>{recordCells(record).map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
                </table>
              </div>
            </details>;
          }) : <p>{t(["No revenue or cost differences in this selection.", "Nu există diferențe de venit sau cost în selecție."])}</p>}
        </section>
        <section className={styles.panel} data-distribution-actions>
          <h2>{t(["Priority actions", "Acțiuni prioritare"])}</h2>
          {data.exceptions.length ? <ol>{data.exceptions.map(item => <li key={item.id}>{finding(item).action} <strong>{finding(item).owner}</strong></li>)}</ol>
            : <p>{t(["No actions for this selection.", "Nu există acțiuni pentru selecția curentă."])}</p>}
        </section>
      </>}
      <div className={styles.actions}><Link className={shell.secondary} href={localizedPath("/business-performance-audit", locale)}>{t(["Explore the margin review", "Vezi analiza de marjă"])}</Link>
        <Link className={shell.primary} href={localizedPath("/contact?service=audit", locale)}>{t(discovery)}</Link></div>
    </article>
  );
}
