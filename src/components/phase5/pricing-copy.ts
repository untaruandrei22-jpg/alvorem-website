import type { Pair } from "@/components/business/copy";

// Every public price lives here. Amounts are in RON, before VAT.
export const prices = { audit: 3900, extraSource: 150, extraHour: 300 } as const;

export const plans = [
  { id: "start", name: "Start", price: 990, from: false,
    fit: ["One company, two programs.", "O firmă, două programe."],
    includes: [["1 company", "1 firmă"], ["2 sources of numbers", "2 surse de cifre"], ["A check every month", "Verificare în fiecare lună"], ["1 hour of help a month", "1 oră de ajutor pe lună"]] },
  { id: "growth", name: "Growth", price: 1900, from: false,
    fit: ["One company, more programs.", "O firmă, mai multe programe."],
    includes: [["1 company", "1 firmă"], ["4 sources of numbers", "4 surse de cifre"], ["A check every week", "Verificare în fiecare săptămână"], ["2 hours of help a month", "2 ore de ajutor pe lună"]] },
  { id: "plus", name: "Plus", price: 3900, from: true,
    fit: ["Several companies, seen together.", "Mai multe firme, privite împreună."],
    includes: [["Up to 3 companies", "Până la 3 firme"], ["8 sources of numbers", "8 surse de cifre"], ["Checks as often as we agree", "Verificări cât de des stabilim"], ["4 hours of help a month", "4 ore de ajutor pe lună"]] },
] as const satisfies readonly { id: string; name: string; price: number; from: boolean; fit: Pair; includes: readonly Pair[] }[];

// Invented figures, labelled as an example on the page.
export const mismatch = { sales: 120000, accounting: 108500 } as const;
export const firstYear = { setupHours: 12, plan: plans[1], sources: 3 } as const;
export const firstYearTotal = prices.audit + firstYear.setupHours * prices.extraHour + 12 * firstYear.plan.price;

export const questions: readonly (readonly [Pair, Pair])[] = [
  [["What is a source of numbers?", "Ce este o sursă de cifre?"],
    ["One place your numbers come from: the accounting program, the bank, the warehouse or the online shop.", "Un loc din care vin cifrele tale: programul de contabilitate, banca, depozitul sau magazinul online."]],
  [["Do I have to change my programs?", "Trebuie să schimb programele pe care le am?"],
    ["No. You save a file from each program, and ONE reads the files.", "Nu. Salvezi câte un fișier din fiecare program, iar ONE citește fișierele."]],
  [["What could cost extra?", "Ce poate costa în plus?"],
    [`One more source: RON ${prices.extraSource} a month. More work than your plan includes: RON ${prices.extraHour} an hour. We always agree on it with you first.`, `Încă o sursă: ${prices.extraSource} lei pe lună. Mai multă muncă decât include planul: ${prices.extraHour} lei pe oră. Stabilim mereu cu tine înainte.`]],
  [["Can I stop?", "Pot să renunț?"],
    ["Yes. The first period is 3 months. After that, you continue month by month.", "Da. Prima perioadă este de 3 luni. Apoi continui de la o lună la alta."]],
  [["Will these prices change?", "Se vor schimba prețurile?"],
    ["They may, until ONE launches. The price in your written offer is the one that counts.", "Se pot schimba până la lansarea ONE. Contează prețul din oferta ta scrisă."]],
];
