import { useId } from "react";
import { cases } from "./content";
import { buildPreview, previewMetrics } from "./preview-model";
import { defaultThreshold, formatValue, reviewThreshold, type Locale, type ProjectId } from "./model";
import { localize } from "./site-copy";
import style from "./showroom.module.css";

const tone = ["var(--chart)", "var(--alv-chart-secondary)", "var(--alv-chart-tertiary)", "var(--alv-chart-quaternary)"];
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const formatInt = (value: number, locale: Locale) => formatValue(value, "integer", locale, true);

const captions = {
  executive: [["Revenue trend", "Evoluția veniturilor"], ["Actual · Target", "Realizat · Țintă"]],
  procurement: [["Spend by category", "Cheltuieli pe categorii"], ["Top suppliers", "Furnizori principali"]],
  migration: [["Reconciliation matrix", "Matrice de reconciliere"], ["Source · Target", "Sursă · Destinație"]],
  monitoring: [["Pipeline health", "Starea fluxurilor"], ["On time · Late · Failed", "În grafic · Întârziat · Eșuat"]],
  matching: [["Name similarity", "Similaritatea numelor"], ["Auto-match threshold", "Prag de potrivire automată"]],
  finance: [["Budget-to-actual waterfall", "De la buget la realizat"], ["Budget · Variance · Actual", "Buget · Abatere · Realizat"]],
} as const;

function Executive() {
  const fill = useId();
  const data = buildPreview("executive");
  const max = Math.max(...data.flatMap(point => [point.actual, point.target]));
  const points = (key: "actual" | "target") => data.map((point, i) => [8 + i * 25.8, 73 - 61 * point[key] / max].join(",")).join(" ");
  return <>
    <defs><linearGradient id={fill} x2="0" y2="1"><stop stopColor="var(--chart)" stopOpacity=".4" /><stop offset="1" stopColor="var(--chart)" stopOpacity="0" /></linearGradient></defs>
    {[20, 46, 73].map(y => <path key={y} d={`M8 ${y}H292`} stroke="var(--edge)" />)}
    <polygon points={`8,73 ${points("actual")} 291.8,73`} fill={`url(#${fill})`} />
    <polyline points={points("target")} fill="none" stroke="var(--alv-chart-reference)" strokeWidth="1.5" strokeDasharray="4 4" />
    <polyline points={points("actual")} fill="none" stroke="var(--chart)" strokeWidth="2.6" strokeLinejoin="round" />
  </>;
}

function Procurement() {
  const { spend, suppliers } = buildPreview("procurement");
  const total = sum(spend);
  return <>
    <g transform="rotate(-90 45 41)">
      {spend.map((value, index) => {
        const start = sum(spend.slice(0, index)) * 100 / total;
        const share = value * 100 / total;
        return <circle key={index} cx="45" cy="41" r="29" pathLength="100" fill="none" stroke={tone[index]} strokeWidth="8" strokeDasharray={`${share - 1.6} ${100 - share + 1.6}`} strokeDashoffset={-start} />;
      })}
    </g>
    {suppliers.map(([name, value], index) => <g key={name} transform={`translate(97 ${16 + 25 * index})`}>
      <text fill="var(--muted)" fontSize="11">{name}</text>
      <rect y="5" width="192" height="4" rx="2" fill="var(--edge)" />
      <rect y="5" width={192 * value / suppliers[0][1]} height="4" rx="2" fill={tone[index]} />
    </g>)}
  </>;
}

function Migration({ locale }: { locale: Locale }) {
  const data = buildPreview("migration");
  const label = localize(locale);
  const max = Math.max(...data.flatMap(row => row.statuses));
  return data.map(({ source, target, statuses }, index) => <g key={index} transform={`translate(5 ${10 + index * 20})`}>
    <text y="4" fill="var(--muted)" fontSize="10">{label(modelsForMigration[index])}</text>
    {statuses.map((count, column) => <rect key={column} x={111 + column * 16} y="-6" width="12" height="12" rx="2"
      fill={["var(--alv-chart-positive)", "var(--alv-chart-secondary)", "var(--alv-chart-negative)"][column]} opacity={0.16 + 0.84 * count / max} />)}
    <text x="223" y="4" textAnchor="end" fill="var(--muted)" fontSize="10">{formatInt(source, locale)}</text>
    <text x="291" y="4" textAnchor="end" fill="var(--muted)" fontSize="10">{formatInt(target, locale)}</text>
  </g>);
}
const modelsForMigration = [["Orders", "Comenzi"], ["Invoices", "Facturi"], ["Receipts", "Recepții"], ["Ledger", "Registru"]] as const;

function Monitoring({ locale }: { locale: Locale }) {
  const label = localize(locale);
  const data = buildPreview("monitoring");
  const pipelines = [["Extracts", "Extrase"], ["Ingest", "Ingestie"], ["Transforms", "Transformări"], ["Subscriptions", "Abonamente"]] as const;
  return data.map((months, index) => <g key={index} transform={`translate(4 ${11 + index * 20})`}>
    <text y="5" fill="var(--muted)" fontSize="10">{label(pipelines[index])}</text>
    {months.map((status, month) => {
      const total = status.reduce((sum, count) => sum + count, 0);
      const x = 83 + month * 17;
      return <g key={month}>{status.map((count, column) => <rect key={column}
        x={x} y={-6 + status.slice(0, column).reduce((sum, n) => sum + n, 0) * 13 / total}
        width="13" height={count * 13 / total} fill={["var(--alv-chart-positive)", "var(--alv-chart-attention)", "var(--alv-chart-negative)"][column]} />)}</g>;
    })}
  </g>);
}

function Matching({ locale }: { locale: Locale }) {
  const { buckets, statuses } = buildPreview("matching");
  const max = Math.max(...buckets);
  const total = sum(statuses);
  const thresholdX = 8 + defaultThreshold * 2.84;
  return <>
    {buckets.map((count, index) => <rect key={index} x={9 + index * 14.2} y={55 - count * 42 / max} width="11" height={count * 42 / max}
      fill={index * 5 >= defaultThreshold ? "var(--chart)" : index * 5 >= reviewThreshold ? "var(--alv-chart-review)" : "var(--alv-chart-other)"} rx="1" />)}
    <path d={`M${thresholdX} 7V57`} stroke="var(--muted)" strokeDasharray="3 3" />
    <text x={thresholdX - 4} y="9" textAnchor="end" fill="var(--muted)" fontSize="9">{defaultThreshold}/100</text>
    {statuses.map((count, index) => {
      const x = 8 + sum(statuses.slice(0, index)) * 284 / total;
      return <rect key={index} x={x} y="61" width={count * 284 / total} height="5" rx="1" fill={["var(--chart)", "var(--alv-chart-review)", "var(--alv-chart-other)"][index]} />;
    })}
    <text x="8" y="78" fill="var(--muted)" fontSize="10">{formatInt(statuses[0], locale)} {locale === "en" ? "auto" : "automate"}</text>
    <text x="292" y="78" textAnchor="end" fill="var(--muted)" fontSize="10">{formatInt(statuses[1], locale)} {locale === "en" ? "manual review" : "de revizuit"}</text>
  </>;
}

function Finance() {
  const { actual, budget, variance } = buildPreview("finance");
  const steps = [{ from: 0, to: budget }, ...variance.map((delta, index) => {
    const from = budget + sum(variance.slice(0, index));
    return { from, to: from + delta };
  }), { from: 0, to: actual }];
  const min = Math.min(...steps.flatMap(step => [step.from, step.to]));
  const max = Math.max(...steps.flatMap(step => [step.from, step.to]));
  const y = (value: number) => 67 - (value - min) * 54 / (max - min || 1);
  return <>
    <path d={`M7 ${y(0)}H293`} stroke="var(--muted)" />
    {steps.map(({ from, to }, i) => {
      const x = 9 + i * 32;
      const end = i === 0 || i === steps.length - 1;
      return <g key={i}>
        {i > 0 && i < steps.length - 1 && <path d={`M${x - 10} ${y(from)}H${x}`} stroke="var(--alv-chart-reference)" />}
        {i === steps.length - 1 && <path d={`M${x - 10} ${y(to)}H${x}`} stroke="var(--alv-chart-reference)" />}
        <rect x={x} y={Math.min(y(from), y(to))} width="22" height={Math.max(.9, Math.abs(y(from) - y(to)))} rx="1" fill={end ? "var(--chart)" : to >= from ? "var(--alv-chart-positive)" : "var(--alv-chart-negative)"} />
      </g>;
    })}
  </>;
}

const graphics = { executive: Executive, procurement: Procurement, migration: Migration, monitoring: Monitoring, matching: Matching, finance: Finance };

export function ProjectPreview({ project, locale, compact = false }: { project: ProjectId; locale: Locale; compact?: boolean }) {
  const label = localize(locale);
  const Graphic = graphics[project];
  const chart = <svg viewBox="0 0 300 82" className={style.previewChart} aria-hidden="true" focusable="false"><Graphic locale={locale} /></svg>;
  if (compact) {
    const metric = previewMetrics(project)[0];
    return <div className={style.compactPreview}>
      {metric && <div className={style.compactMetric}><small>{label(cases[project].measures[metric.index].label)}</small><strong>{formatValue(metric.value, metric.format, locale, true)}</strong></div>}
      {chart}
    </div>;
  }
  return (
    <div className={style.cardGraphic}>
      <div className={style.thumbnailMetrics}>
        {previewMetrics(project).map(({ index, value, format }) => <div key={index}>
          <span>{label(cases[project].measures[index].label)}</span>
          <strong>{formatValue(value, format, locale, true)}</strong>
        </div>)}
      </div>
      <div className={style.previewLegend}><strong>{label(captions[project][0])}</strong><span>{label(captions[project][1])}</span></div>
      {chart}
    </div>
  );
}
