"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { localize } from "@/components/showroom/site-copy";
import sample from "./exhibit-data.json";
import styles from "./phase5.module.css";

const categories = {
  Consumabile: "Consumables",
  Electrice: "Electrical",
  Instalații: "Installation",
} as const;

const adjustments: { label: string; start: number; end: number; value: number }[] = [];
for (const { id, impact } of sample.exceptions) {
  const start = adjustments.at(-1)?.end ?? sample.reported;
  adjustments.push({ label: id, start, end: start + impact, value: impact });
}

export function DistributionExhibit({ locale }: { locale: Locale }) {
  const t = localize(locale);
  const number = new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB");
  const period = new Intl.DateTimeFormat(locale === "ro" ? "ro-RO" : "en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
  const money = (value: number) => number.format(value) + " RON";
  const [view, setView] = useState<"bridge" | "categories">("bridge");

  const bridge = [
    { label: t(["Reported", "Raportată"]), start: 0, end: sample.reported, value: sample.reported },
    ...adjustments,
    { label: t(["Reconciled", "Reconciliată"]), start: 0, end: sample.reconciled, value: sample.reconciled },
  ];
  const endpoints = bridge.map(({ end }) => end);
  const floor = Math.floor(Math.min(...endpoints) / 10000) * 10000;
  const ceiling = Math.ceil(Math.max(...endpoints) / 10000) * 10000 + 5000;
  const height = (value: number) => (Math.max(floor, value) - floor) / (ceiling - floor) * 82;
  const maxMargin = Math.max(...sample.categories.map(({ margin }) => Math.abs(margin)));
  const title = view === "bridge" ? t(["Margin bridge", "Puntea de marjă"]) : t(["Margin by category", "Marjă pe categorii"]);

  return <section className={styles.distributionPreview} aria-label={t(["Distribution performance preview", "Previzualizare performanță în distribuție"])}>
    <header className={styles.previewHeader}>
      <div><h3>{t(["Distribution overview", "Distribuție pe scurt"])}</h3>
        <p>{period.format(new Date(sample.month + "-01T00:00:00Z"))} · {t(["Synthetic data", "Date sintetice"])}</p>
      </div>
      <span className={styles.balanceStatus}>{sample.residual === 0 ? t(["Finance control matched", "Total financiar validat"]) : t(["Review finance control", "Verifică totalul financiar"])}</span>
    </header>
    <dl className={styles.metrics}>
      <div><dt>{t(["Reported margin", "Marjă raportată"])}</dt><dd>{money(sample.reported)}</dd></div>
      <div data-key-figure><dt>{t(["Reconciled margin", "Marjă reconciliată"])}</dt><dd>{money(sample.reconciled)}</dd></div>
      <div><dt>{t(["Residual vs. finance", "Diferență față de financiar"])}</dt><dd>{money(sample.residual)}</dd></div>
    </dl>
    <div className={styles.chartHeader}>
      <h4 aria-live="polite" aria-atomic="true">{title} <span>· {view === "bridge" ? t([`axis from ${money(floor)}`, `axă de la ${money(floor)}`]) : "RON"}</span></h4>
      <div className={styles.chartSwitch} role="group" aria-label={t(["Analytical view", "Vedere analitică"])}>
        <span aria-hidden="true" data-chart-choice={view} />
        <button type="button" aria-pressed={view === "bridge"} onClick={() => setView("bridge")}>{t(["Bridge", "Punte"])}</button>
        <button type="button" aria-pressed={view === "categories"} onClick={() => setView("categories")}>{t(["Categories", "Categorii"])}</button>
      </div>
    </div>
    {view === "bridge" ? <div data-exhibit-chart="bridge" className={styles.bridge}>
      <svg viewBox="0 0 400 92" preserveAspectRatio="none" aria-hidden="true">
        {[6, 28, 50, 72, 92].map(y => <path key={y} d={`M0 ${y}H400`} className={styles.baseline}/>)}
        {bridge.map(({ label, start, end }, i) => <g key={label}>
          {i < bridge.length - 1 && <path d={`M${100*i+76} ${92-height(end)}h48`} className={styles.connector}/>}
          <rect x={100*i+24} y={92-height(Math.max(start,end))} width="52" height={Math.abs(height(end)-height(start))} rx="2.5" className={i === 0 || i === bridge.length - 1 ? styles.totalBar : styles.adjustmentBar}/>
        </g>)}
      </svg>
      <dl>{bridge.map(({label,value})=><div key={label} data-adjustment={value < 0 || undefined}><dt>{label}</dt><dd>{value < 0 && "−"}{number.format(Math.abs(value))}</dd></div>)}</dl>
    </div> : <dl data-exhibit-chart="categories" className={styles.categories}>
      {sample.categories.map(({ name, margin }) => <div key={name}>
        <dt>{locale === "ro" ? name : categories[name as keyof typeof categories] ?? name}</dt>
        <dd><span aria-hidden="true"><i style={{width: `${100*Math.abs(margin)/maxMargin}%`}}/></span><strong>{number.format(margin)}</strong></dd>
      </div>)}
    </dl>}
  </section>;
}
