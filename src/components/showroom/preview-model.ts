import { defaultFilters, filterRows, models, type ProjectId, type RecordRow } from "./model.ts";

const total = (rows: RecordRow[], column: number) => rows.reduce((sum, row) => sum + row.values[column], 0);
const monthly = (rows: RecordRow[]) => Array.from({ length: 12 }, (_, month) => rows.filter(row => row.month === month));
const groups = (rows: RecordRow[]) => Array.from({ length: 4 }, (_, segment) => rows.filter(row => row.segment === segment));
const statuses = (rows: RecordRow[], count: number) =>
  Array.from({ length: count }, (_, status) => rows.filter(row => row.status === status).length);

function executive(rows: RecordRow[]) {
  return monthly(rows).map(group => ({ actual: total(group, 0), target: total(group, 1) }));
}

function procurement(rows: RecordRow[]) {
  const suppliers = new Map<string, number>();
  for (const row of rows) suppliers.set(row.name, (suppliers.get(row.name) ?? 0) + row.values[0]);
  return {
    spend: groups(rows).map(group => total(group, 0)),
    suppliers: [...suppliers].sort((left, right) => right[1] - left[1]).slice(0, 3),
  };
}

function migration(rows: RecordRow[]) {
  return groups(rows).map(group => ({
    source: total(group, 0),
    target: total(group, 0) - total(group, 1),
    statuses: statuses(group, 3),
  }));
}

function monitoring(rows: RecordRow[]) {
  return groups(rows).map(group => monthly(group).map(month => statuses(month, 3)));
}

function matching(rows: RecordRow[]) {
  const buckets = Array<number>(20).fill(0);
  for (const row of rows) buckets[Math.min(19, Math.floor(row.values[0] / 5))]++;
  return { buckets, statuses: statuses(rows, 3) };
}

function finance(rows: RecordRow[]) {
  const accounts = new Map<string, number>();
  for (const row of rows) accounts.set(row.name, (accounts.get(row.name) ?? 0) + row.values[0] - row.values[1]);
  return { actual: total(rows, 0), budget: total(rows, 1), variance: [...accounts.values()] };
}

const build = { executive, procurement, migration, monitoring, matching, finance };
export function buildPreview<T extends ProjectId>(project: T) {
  const rows = filterRows(project, defaultFilters);
  return build[project](rows) as ReturnType<(typeof build)[T]>;
}

const metricIndices = { executive: [1, 2], procurement: [0, 1], migration: [0, 3], monitoring: [1, 2], matching: [1, 2], finance: [1, 3] };
export function previewMetrics(project: ProjectId) {
  const rows = filterRows(project, defaultFilters);
  return metricIndices[project].map(index => {
    const measure = models[project].measures[index];
    return { index, value: measure.calculate(rows), format: measure.format };
  });
}
