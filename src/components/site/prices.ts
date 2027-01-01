/** Every public amount lives here, in RON before VAT. Source: Commercial Offers, 1 January 2027. */
export const fees = { audit: 3900, source: 150, hour: 300 } as const;

export const plans = [
  { id: "start", name: "Start", price: 990, sources: 2, startsFrom: false,
    fit: ["O firmă, două programe.", "One company, two programs."],
    includes: [["1 firmă", "1 company"], ["2 surse de cifre", "2 sources of numbers"], ["Verificare în fiecare lună", "A check every month"], ["15 minute de ajutor pe săptămână", "15 minutes of help a week"]] },
  { id: "growth", name: "Growth", price: 1900, sources: 4, startsFrom: false,
    fit: ["O firmă, mai multe programe.", "One company, more programs."],
    includes: [["1 firmă", "1 company"], ["4 surse de cifre", "4 sources of numbers"], ["Verificare în fiecare săptămână", "A check every week"], ["30 de minute de ajutor pe săptămână", "30 minutes of help a week"]] },
  { id: "plus", name: "Plus", price: 3900, sources: 8, startsFrom: true,
    fit: ["Mai multe firme, privite împreună.", "Several companies, seen together."],
    includes: [["Până la 3 firme", "Up to 3 companies"], ["8 surse de cifre", "8 sources of numbers"], ["Verificări cât de des stabilim", "Checks as often as we agree"], ["1 oră de ajutor pe săptămână", "1 hour of help a week"]] },
] as const;

export type Frequency = "month" | "week";
export function planName(value: string | string[] | undefined) {
  return plans.find(plan => plan.id === value)?.name;
}

export function quote(companies: number, sources: number, frequency: Frequency) {
  const plan = plans[companies > 1 ? 2 : frequency === "week" ? 1 : 0];
  const extra = Math.max(0, sources - plan.sources);
  const month = plan.price + extra * fees.source;
  return { plan, extra, month, year: fees.audit + 12 * month };
}
