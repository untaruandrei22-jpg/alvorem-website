export type Document = {
  id: string; date: string; type: string; related: string; sku: string; product: string;
  category: string; customer: string; channel: string; qty: number;
  gross: number; discount: number; net: number; cogs: number;
};
export type Finding = { label: string; evidence: string; action: string; owner: string };
export type Totals = { net: number; cogs: number; margin: number; rate: number | null };
export type Exception = {
  id: string; reported: Document | undefined; reconciled: Document | undefined;
  category: string; channel: string; net: number; cogs: number; impact: number; finding: Finding;
};
export type Filters = { category?: string; channel?: string };
export function parseFixture(csv: string): Document[];
export function reconcile(management: Document[], finance: Document[], evidence: Record<string, Finding>, filters?: Filters): {
  reported: Totals; reconciled: Totals; exceptions: Exception[];
  check: Totals | null; residual: Omit<Totals, "rate"> | null; closedMonth: string;
  dimensions: { category: string[]; channel: string[] };
};
