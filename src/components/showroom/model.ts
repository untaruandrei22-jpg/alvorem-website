export const projectIds = ["executive", "procurement", "migration", "monitoring", "matching", "finance"] as const;
export type ProjectId = (typeof projectIds)[number];
export type Locale = "en" | "ro";
export type Format = "eur" | "integer" | "percent" | "decimal" | "minutes" | "score";

export type RecordRow = {
  id: string;
  month: number;
  segment: number;
  status: number;
  name: string;
  counterpart?: string;
  values: number[];
};

type Measure = {
  format: Format;
  calculate: (rows: RecordRow[]) => number | null;
};
type Pair = readonly [string, string];
type Model = {
  segments: readonly Pair[];
  statuses: readonly Pair[];
  measures: readonly Measure[];
  evidence: readonly Format[];
  summary: number;
  rows: RecordRow[];
};

export const months = Array.from({ length: 12 }, (_, index) => new Date(Date.UTC(2025, index, 1)));

const round = (value: number) => Math.round(value * 100) / 100;
const sum = (rows: RecordRow[], column: number) => rows.reduce((total, row) => total + row.values[column], 0);
const divide = (numerator: number, denominator: number) => denominator ? numerator / denominator : null;
const count = (rows: RecordRow[], status: number) => rows.filter(row => row.status === status).length;
const metric = (format: Format, calculate: Measure["calculate"]): Measure => ({ format, calculate });
const total = (format: Format, column: number) => metric(format, rows => sum(rows, column));
const share = (status: number) => metric("percent", rows => divide(count(rows, status) * 100, rows.length));

function random(seed: number) {
  let state = seed;
  return (minimum: number, maximum: number) => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return minimum + Math.floor((state / 4294967296) * (maximum - minimum + 1));
  };
}

function generate(
  seed: number, prefix: string, perMonth: number, categories: number,
  make: (pick: ReturnType<typeof random>, month: number, segment: number, index: number) => Omit<RecordRow, "id" | "month" | "segment">,
): RecordRow[] {
  const pick = random(seed);
  return Array.from({ length: 12 * perMonth }, (_, index) => {
    const month = Math.floor(index / perMonth);
    const segment = index % categories;
    return { id: `${prefix}-${String(index + 1).padStart(4, "0")}`, month, segment, ...make(pick, month, segment, index) };
  });
}

const markets = [["Romania", "România"], ["Germany", "Germania"], ["Netherlands", "Țările de Jos"], ["France", "Franța"]] as const;

const executive: Model = {
  segments: markets,
  statuses: [["Direct", "Direct"], ["Partner", "Partener"], ["Online", "Online"]],
  measures: [
    total("eur", 0),
    metric("percent", rows => divide((sum(rows, 0) - sum(rows, 2)) * 100, sum(rows, 0))),
    metric("percent", rows => divide((sum(rows, 0) - sum(rows, 1)) * 100, sum(rows, 1))),
    total("integer", 3),
  ],
  evidence: ["eur", "eur", "eur", "integer"],
  summary: 0,
  rows: generate(17, "SLS", 24, 4, (pick, month, segment, index) => {
    const status = (Math.floor(index / 4) + month) % 3;
    const orders = pick(17, 62) + (month * 2) + segment * 4;
    const revenue = orders * pick(188, 280);
    return {
      status,
      name: ["Field Services", "Platform", "Distribution", "Advisory"][Math.floor(index / 4) % 4],
      values: [revenue, Math.round(revenue * pick(85, 113) / 100), Math.round(revenue * pick(58, 76) / 100), orders],
    };
  }),
};

const procurement: Model = {
  segments: [["IT & Software", "IT și software"], ["Logistics", "Logistică"], ["Facilities", "Facilități"], ["Professional Services", "Servicii profesionale"]],
  statuses: [["On contract", "Cu contract"], ["Off contract", "Fără contract"]],
  measures: [
    total("eur", 0),
    metric("percent", rows => divide(rows.filter(row => row.status === 1).reduce((amount, row) => amount + row.values[0], 0) * 100, sum(rows, 0))),
    metric("integer", rows => new Set(rows.map(row => row.name)).size),
    metric("percent", rows => divide(sum(rows, 2) * 100, rows.length)),
  ],
  evidence: ["eur", "integer", "integer"],
  summary: 0,
  rows: generate(29, "PO", 32, 4, (pick, month, segment) => ({
    status: pick(1, 100) <= 17 + segment * 3 ? 1 : 0,
    name: `${["Fableline", "Lumenridge", "Thistlegrid", "Copper Finch"][segment]} ${String(pick(1, 9)).padStart(2, "0")}`,
    values: [
      pick(1100, 16400) + month * 190 + segment * 300,
      pick(1, 20),
      Number(pick(1, 100) <= 94 - segment * 4),
    ],
  })),
};

const migration: Model = {
  segments: [["Purchase orders", "Comenzi de achiziție"], ["Invoices", "Facturi"], ["Receipts", "Recepții"], ["General ledger", "Registru contabil"]],
  statuses: [["Pass", "Trecut"], ["Warning", "Avertisment"], ["Fail", "Eșuat"]],
  measures: [
    total("integer", 0),
    metric("percent", rows => divide((sum(rows, 0) - sum(rows, 1)) * 100, sum(rows, 0))),
    total("integer", 1),
    metric("integer", rows => count(rows, 2)),
  ],
  evidence: ["integer", "integer", "integer"],
  summary: 2,
  rows: generate(51, "QA", 24, 4, (pick, month, segment, index) => {
    const issue = pick(1, 100);
    const checked = pick(5600, 94000) + month * 360;
    const failed = issue <= 14 + segment * 2;
    const warnings = issue <= 38 + segment * 2;
    const differences = failed ? pick(340, 3900) : warnings ? pick(5, 199) : 0;
    return {
      status: failed ? 2 : warnings ? 1 : 0,
      name: ["Key integrity", "Field parity", "Amount reconciliation", "Volume tie-out", "Date coverage", "Null profile"][Math.floor(index / 4) % 6],
      values: [checked, differences, failed ? pick(0, Math.floor(differences / 2)) : 0],
    };
  }),
};

const monitoring: Model = {
  segments: [["Tableau extracts", "Extrase Tableau"], ["Talend ingestion", "Ingestie Talend"], ["Talend transforms", "Transformări Talend"], ["Tableau subscriptions", "Abonamente Tableau"]],
  statuses: [["On time", "În grafic"], ["Late", "Întârziat"], ["Failed", "Eșuat"]],
  measures: [
    metric("integer", rows => rows.length),
    share(0),
    metric("integer", rows => count(rows, 2)),
    metric("minutes", rows => {
      const sorted = rows.map(row => row.values[0]).sort((a, b) => a - b);
      return sorted[Math.ceil(sorted.length * 0.95) - 1] ?? null;
    }),
  ],
  evidence: ["minutes", "minutes", "integer"],
  summary: 2,
  rows: generate(63, "RUN", 36, 4, (pick, month, segment, index) => {
    const budget = [35, 46, 62, 20][segment];
    const failed = pick(1, 100) <= 7 + segment * 2 + Number(month === 9) * 9;
    const runtime = pick(Math.floor(budget * 0.3), Math.floor(budget * 1.3));
    return {
      status: failed ? 2 : runtime <= budget ? 0 : 1,
      name: `${["Sales extract", "Orders ingest", "Cost allocation", "Executive digest"][segment]} / ${(Math.floor(index / 4) % 5) + 1}`,
      values: [runtime, budget, failed ? pick(1, 3) : 0],
    };
  }),
};

const supplierRoots = ["Asterlane", "Bramblewick", "Cinderpath", "Driftmere", "Elderform", "Fernlattice", "Glasshollow", "Hazelquay", "Irisforge", "Juniperwell", "Kestrelfield", "Latticebay", "Meadowcairn", "Northfen", "Opalridge", "Pinehatch", "Quartzvale", "Reedpoint", "Silverfen", "Thimblecroft", "Umberholt", "Verdantquill", "Willowspan", "Yarrowmark"];
const supplierTypes = ["Industrial", "Logistics", "Digital", "Components", "Supply", "Services"];
const matchingRows = generate(83, "ER", 24, 4, (pick, month, segment, index) => {
  const root = supplierRoots[(index + month * 5) % supplierRoots.length];
  const kind = supplierTypes[(Math.floor(index / 4) + segment) % supplierTypes.length];
  const legalForms = ["SRL", "GmbH", "BV", "SAS"];
  const reference = `${root} ${kind} ${legalForms[segment]}`;
  const variation = pick(0, 99);
  const correct = variation < 75;
  const incoming = variation < 25 ? `${kind.toLowerCase()} ${root.toLowerCase()}` :
    variation < 55 ? `${root.slice(0, -1)} ${kind} Ltd` :
      variation < 75 ? `${root.slice(0, Math.ceil(root.length / 2))} ${kind.slice(0, -2)} LTD` :
        variation < 86 ? `${supplierRoots[(index + 7) % supplierRoots.length]} ${kind} ${legalForms[segment]}` :
          `${root} ${kind === "Industrial" ? "Industry" : `${kind}a`} ${legalForms[segment]}`;
  return { status: 0, name: incoming, counterpart: reference, values: [similarity(incoming, reference), Number(correct)] };
});

function normalizedName(name: string) {
  return name.normalize("NFKD").replace(/\p{Diacritic}/gu, "").toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ").trim().split(/\s+/)
    .filter(token => !["srl", "gmbh", "bv", "sas", "ltd"].includes(token)).sort().join(" ");
}

function similarity(source: string, reference: string) {
  function bigrams(name: string) {
    const normalized = normalizedName(name);
    const counts = new Map<string, number>();
    for (let index = 0; index + 1 < normalized.length; index++) {
      const pair = normalized.slice(index, index + 2);
      counts.set(pair, (counts.get(pair) ?? 0) + 1);
    }
    return { counts, size: Math.max(0, normalized.length - 1) };
  }
  const left = bigrams(source);
  const right = bigrams(reference);
  const overlap = [...left.counts].reduce((score, [pair, quantity]) => score + Math.min(quantity, right.counts.get(pair) ?? 0), 0);
  return Math.round(divide(200 * overlap, left.size + right.size) ?? 0);
}

export const defaultThreshold = 90;
export const reviewThreshold = 68;

const matching: Model = {
  segments: markets,
  statuses: [["Auto-match", "Potrivire automată"], ["Needs review", "Necesită revizuire"], ["Below review floor", "Sub pragul de revizuire"]],
  measures: [
    metric("integer", rows => rows.length),
    share(0),
    metric("integer", rows => count(rows, 1)),
    metric("percent", rows => {
      const accepted = rows.filter(row => row.status === 0);
      return divide(sum(accepted, 1) * 100, accepted.length);
    }),
  ],
  evidence: ["score"],
  summary: 2,
  rows: matchingRows,
};

const finance: Model = {
  segments: [["Commercial", "Comercial"], ["Operations", "Operațiuni"], ["Digital", "Digital"], ["Corporate", "Corporate"]],
  statuses: [["Finalised", "Finalizat"], ["Pending review", "În revizuire"], ["Exception", "Excepție"]],
  measures: [
    total("eur", 0),
    metric("eur", rows => sum(rows, 0) - sum(rows, 1)),
    share(0),
    metric("eur", rows => sum(rows, 2) - sum(rows, 3)),
  ],
  evidence: ["eur", "eur", "eur", "eur"],
  summary: 1,
  rows: generate(101, "FIN", 28, 4, (pick, month, segment, index) => {
    const names = ["Service revenue", "Payroll", "Cloud spend", "Operating revenue", "Overheads", "Interest expense", "Support revenue"];
    const account = Math.floor(index / 4) % names.length;
    const planned = (account % 3 ? -1 : 1) * (pick(2800, 63000) + month * 280 + segment * 520);
    const actual = round(planned * pick(82, 118) / 100);
    const status = Math.abs(actual - planned) > 7000 ? 2 : pick(1, 100) <= 16 ? 1 : 0;
    return {
      status,
      name: names[account],
      values: [actual, planned, account % 3 ? Math.abs(actual) : 0, account % 3 ? Math.abs(planned) : 0],
    };
  }),
};

export const models: Record<ProjectId, Model> = { executive, procurement, migration, monitoring, matching, finance };

export type Filters = { month: 12 | 6 | 3; segment: number; status: number; threshold: number };
export const defaultFilters: Filters = { month: 12, segment: -1, status: -1, threshold: defaultThreshold };

export function filterRows(project: ProjectId, filters: Filters) {
  return models[project].rows
    .filter(row => row.month >= 12 - filters.month && (filters.segment < 0 || row.segment === filters.segment))
    .map(row => {
      if (project !== "matching") return row;
      const [score] = row.values;
      const status = score >= filters.threshold ? 0 : score >= reviewThreshold ? 1 : 2;
      return { ...row, status };
    })
    .filter(row => filters.status < 0 || row.status === filters.status);
}

export function groupMetric(rows: RecordRow[], column: "month" | "segment", keys: number[], measure: Measure) {
  const groups = new Map<number, RecordRow[]>();
  for (const row of rows) {
    const group = groups.get(row[column]);
    if (group) group.push(row);
    else groups.set(row[column], [row]);
  }
  return keys.map(key => {
    const group = groups.get(key);
    return { key, value: group ? measure.calculate(group) : null };
  });
}

export function formatValue(value: number | null, format: Format, locale: Locale, compact = false): string {
  if (value === null) return "—";
  const eur = format === "eur";
  const number = new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-IE", {
    ...(eur && { style: "currency", currency: "EUR" }),
    maximumFractionDigits: compact || format === "percent" || format === "decimal" ? 1 : 0,
    minimumFractionDigits: format === "percent" && !compact ? 1 : 0,
    ...(compact && Math.abs(value) >= 1000 && { notation: "compact" }),
  }).format(value);
  if (format === "percent") return `${number}%`;
  if (format === "minutes") return `${number} min`;
  if (format === "score") return `${number}/100`;
  return number;
}

export function monthName(month: number, locale: Locale, length: "short" | "long" = "short") {
  return new Intl.DateTimeFormat(locale === "ro" ? "ro-RO" : "en-GB", { month: length, timeZone: "UTC" }).format(months[month]);
}
