"use client";

import { useState } from "react";
import { cases, ui } from "./content";
import { TrendChart } from "./charts";
import { defaultFilters, filterRows, formatValue, groupMetric, models, monthName, months, type Filters, type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

const pageSize = 8;

const exploreHint = {
  executive: ["Try selecting a market to see how its revenue and margin compare with the overall result.", "Selectează o piață pentru a vedea cum se compară veniturile și marja sa cu rezultatul general."],
  procurement: ["Select a category, then review the underlying orders and contract coverage.", "Selectează o categorie, apoi analizează comenzile și acoperirea contractuală."],
  migration: ["Filter by reconciliation outcome to inspect checks that need investigation before cutover.", "Filtrează după rezultatul reconcilierii pentru a analiza verificările care necesită investigație înainte de migrare."],
  monitoring: ["Select a pipeline family or outcome to find runs that need investigation.", "Selectează o familie de fluxuri sau un rezultat pentru a găsi execuțiile care necesită investigație."],
  matching: ["Increase the matching threshold to see how automated coverage and the manual review queue change.", "Mărește pragul de potrivire pentru a vedea cum se modifică acoperirea automată și lista de revizuire manuală."],
  finance: ["Select a cost centre to trace budget variances to the records behind them.", "Selectează un centru de cost pentru a urmări abaterile față de buget până la înregistrările sursă."],
} as const satisfies Record<ProjectId, readonly [string, string]>;

export function Dashboard({ project, locale }: { project: ProjectId; locale: Locale }) {
  const language = locale === "en" ? 0 : 1;
  const label = (pair: readonly [string, string]) => pair[language];
  const [filters, updateFilters] = useState(defaultFilters);
  const [page, setPage] = useState(0);
  const study = cases[project];
  const model = models[project];
  const rows = filterRows(project, filters);
  const matching = project === "matching";
  const summaryMeasure = model.measures[model.summary];
  const summaryLabel = label(study.measures[model.summary].label);
  const trend = groupMetric(rows, "month", months.map((_, index) => index).slice(-filters.month), summaryMeasure)
    .map(point => ({ ...point, label: monthName(point.key, locale) }));
  const breakdown = groupMetric(filterRows(project, { ...filters, segment: -1 }), "segment", model.segments.map((_, index) => index), summaryMeasure);
  const maxSegment = Math.max(1, ...breakdown.map(item => Math.abs(item.value ?? 0)));
  const tableRows = rows.slice().reverse().slice(page * pageSize, (page + 1) * pageSize);
  const pageCount = Math.ceil(rows.length / pageSize);

  function setFilter<K extends keyof Filters>(key: K, value: Filters[K]) {
    updateFilters(current => ({ ...current, [key]: value }));
    setPage(0);
  }

  return (
    <section className={style.dashboard} aria-labelledby="dashboard-heading" data-project={project}>
      <div className={style.dashboardHead}>
        <div>
          <p className={style.eyebrow}><span />{label(ui.demonstration)}</p>
          <h2 id="dashboard-heading">{label(study.area)}</h2>
          <p>{label(study.simulation)}</p>
        </div>
        <span className={style.dataBadge}>{label(ui.synthetic)}</span>
      </div>
      <p className={style.demoHint}>{label(exploreHint[project])}</p>
      <div className={style.filters}>
        <label>{label(ui.period)}
          <select value={filters.month} onChange={event => setFilter("month", Number(event.target.value) as Filters["month"])}>
            {[12, 6, 3].map((length, index) => <option key={length} value={length}>{label(ui.periods[index])}</option>)}
          </select>
        </label>
        <label>{label(study.segment)}
          <select value={filters.segment} onChange={event => setFilter("segment", Number(event.target.value))}>
            <option value={-1}>{label(ui.all)}</option>
            {model.segments.map((segment, index) => <option key={index} value={index}>{label(segment)}</option>)}
          </select>
        </label>
        <label>{label(study.status)}
          <select value={filters.status} onChange={event => setFilter("status", Number(event.target.value))}>
            <option value={-1}>{label(ui.all)}</option>
            {model.statuses.map((status, index) => <option key={index} value={index}>{label(status)}</option>)}
          </select>
        </label>
        <button type="button" className={style.textButton} onClick={() => { updateFilters(defaultFilters); setPage(0); }}>{label(ui.reset)}</button>
        {matching && (
          <label className={style.slider}>
            <span>{label(ui.threshold)} <output>{filters.threshold}/100</output></span>
            <input aria-describedby="review-floor" type="range" min={70} max={100} step={1} value={filters.threshold} onChange={event => setFilter("threshold", Number(event.target.value))} />
            <small id="review-floor">{label(ui.floor)}</small>
          </label>
        )}
      </div>
      <div className={style.metrics} aria-live="polite">
        {model.measures.map((measure, index) => (
          <div className={style.metric} data-primary-metric={index === model.summary || undefined} key={index}>
            <p>{label(study.measures[index].label)}</p>
            <strong>{formatValue(rows.length ? measure.calculate(rows) : null, measure.format, locale)}</strong>
            <small>{label(study.measures[index].definition)}</small>
          </div>
        ))}
      </div>
      <div className={style.visuals}>
        <section className={style.chartPanel} aria-label={label(ui.trend)}>
          <h3>{label(ui.trend)}</h3>
          <p>{summaryLabel}</p>
          {rows.length
            ? <TrendChart data={trend} format={summaryMeasure.format} locale={locale} name={summaryLabel} />
            : <p className={style.empty}>{label(ui.empty)}</p>}
        </section>
        <section className={style.chartPanel} aria-label={label(ui.breakdown)}>
          <h3>{label(ui.breakdown)} · {label(study.segment)}</h3>
          <p>{label(ui.drill)}</p>
          <div className={style.breakdown}>
            {breakdown.map(({ key, value }) => (
              <button type="button" key={key} aria-pressed={filters.segment === key} onClick={() => setFilter("segment", filters.segment === key ? -1 : key)}>
                <span className={style.barLabel}><span>{label(model.segments[key])}</span><strong>{formatValue(value, summaryMeasure.format, locale, true)}</strong></span>
                <span className={style.barTrack}><span data-negative={(value ?? 0) < 0 || undefined} style={{ width: `${(Math.abs(value ?? 0) / maxSegment) * 100}%` }} /></span>
              </button>
            ))}
          </div>
        </section>
      </div>
      <section className={style.tablePanel}>
        <div className={style.tableHead}>
          <h3 id="evidence-heading">{label(ui.evidence)}</h3>
          <p aria-live="polite">{rows.length
            ? `${page * pageSize + 1}–${Math.min((page + 1) * pageSize, rows.length)} / ${formatValue(rows.length, "integer", locale)}`
            : "0"}</p>
        </div>
        {tableRows.length ? (
          <div className={style.tableScroll} role="region" aria-labelledby="evidence-heading" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th scope="col">ID</th>
                  <th scope="col">{label(ui.period)}</th>
                  <th scope="col">{label(study.record)}</th>
                  {matching && <th scope="col">{label(ui.candidate)}</th>}
                  <th scope="col">{label(study.segment)}</th>
                  <th scope="col">{label(study.status)}</th>
                  {study.evidence.map((column, index) => <th key={index} scope="col">{label(column)}</th>)}
                  {matching && <th scope="col">{label(ui.groundTruth)}</th>}
                </tr>
              </thead>
              <tbody>
                {tableRows.map(row => (
                  <tr key={row.id}>
                    <th scope="row">{row.id}</th>
                    <td>{monthName(row.month, locale)} 2025</td>
                    <td>{row.name}</td>
                    {matching && <td>{row.counterpart}</td>}
                    <td>{label(model.segments[row.segment])}</td>
                    <td><span className={style.status} data-status={row.status}>{label(model.statuses[row.status])}</span></td>
                    {model.evidence.map((format, index) => <td key={index}>{formatValue(row.values[index], format, locale)}</td>)}
                    {matching && <td>{label(row.values[1] ? ui.yes : ui.no)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className={style.empty}>{label(ui.empty)}</p>}
        {pageCount > 1 && (
          <div className={style.pagination}>
            <button type="button" disabled={page === 0} onClick={() => setPage(current => current - 1)}>{label(ui.previous)}</button>
            <span>{page + 1} / {pageCount}</span>
            <button type="button" disabled={page + 1 >= pageCount} onClick={() => setPage(current => current + 1)}>{label(ui.next)}</button>
          </div>
        )}
      </section>
    </section>
  );
}
