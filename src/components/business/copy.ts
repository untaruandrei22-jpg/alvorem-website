export type Pair = readonly [string, string];
type Section = readonly [Pair, Pair];
export type BusinessPage = "home" | "solutions" | "industries" | "audit" | "partnerships" | "about" | "pricing";

export const tagline = "PEOPLE · TECH · A BRIGHTER TOMORROW";
export const discovery: Pair = ["Request a 20-minute call", "Solicită o discuție de 20 de minute"];
export const openDemo: Pair = ["Open distribution demo", "Deschide demo-ul de distribuție"];
export const auditName = "Business Performance Audit";
export const demoNote: Pair = ["Fictional distributor and synthetic data", "Distribuitor fictiv și date sintetice"];

export const solutions: readonly (readonly [string, Pair, Pair, Pair])[] = [
  ["bi", ["Business Intelligence", "Business Intelligence"],
    ["Report revenue, margin and performance against plan with agreed indicators and traceable figures.", "Urmărește venitul, marja și rezultatele față de plan, cu indicatori agreați și cifre trasabile."],
    ["A decision-ready dashboard, a KPI dictionary and a route back to source.", "Un tablou de bord pentru decizii, un dicționar de indicatori și trasabilitate până la sursă."]],
  ["automation", ["Reporting and business automation", "Automatizarea raportării și a proceselor"],
    ["Replace repetitive exports, copy-paste and manual checks with a repeatable workflow.", "Înlocuiește exporturile repetitive, copierea manuală și verificările ad-hoc cu un flux reproductibil."],
    ["Scheduled refreshes, exception checks and operating documentation for the team.", "Actualizări programate, verificări ale excepțiilor și documentație de operare pentru echipă."]],
  ["reconciliation", ["Data quality and financial reconciliation", "Calitatea datelor și reconciliere financiară"],
    ["Explain why operating reports and finance disagree, before relying on the numbers.", "Explică de ce raportarea operațională și financiarul arată valori diferite înainte de a lua o decizie."],
    ["A reproducible reconciliation, an exception register and a remediation plan.", "O reconciliere reproductibilă, un registru al excepțiilor și un plan de remediere."]],
  ["performance", ["Business performance solutions", "Soluții pentru performanța afacerii"],
    ["Identify which changes to reporting or operations are likely to help a specific decision.", "Identifică modificările de raportare sau de proces care pot susține o decizie concretă."],
    ["A prioritised plan and, where the need is validated, a defined software solution.", "Un plan prioritizat și, când nevoia este validată, o soluție software cu scop clar."]],
];

export const delivery: readonly Section[] = [
  [["Agree the decision and baseline", "Stabilim decizia și punctul de plecare"], ["Define the question, data scope, owner and acceptance criteria.", "Stabilim întrebarea, perimetrul datelor, responsabilul și criteriile de acceptare."]],
  [["Verify the numbers", "Verificăm cifrele"], ["Trace discrepancies to source records and reconcile against agreed controls.", "Urmărim diferențele până la documentele sursă și reconciliem cu totalurile de control agreate."]],
  [["Prioritise and hand over", "Prioritizăm și predăm"], ["Review the evidence together and agree which fixes or automations are worth pursuing.", "Revizuim dovezile împreună și stabilim ce remedieri sau automatizări merită continuate."]],
];

export const auditScope: readonly Pair[] = [
  ["One entity, one closed reporting period and one reporting workflow.", "O entitate, o perioadă de raportare închisă și un flux de raportare."],
  ["Up to two stable exports, with up to 100,000 rows per export.", "Maximum două exporturi stabile, cu până la 100.000 de rânduri per export."],
  ["Up to three agreed KPIs.", "Maximum trei indicatori agreați."],
];
export const auditDeliverables: readonly Pair[] = [
  ["Reproducible reconciliation with finance.", "Reconciliere reproductibilă cu financiarul."],
  ["Prioritised exception register.", "Registru prioritizat al excepțiilor."],
  ["Recommendations for remediation and automation.", "Recomandări de remediere și automatizare."],
  ["Final presentation and one round of corrections.", "Prezentare finală și o rundă de corecții."],
];
export const auditDuration: Pair = ["10 business days from complete, agreed inputs, subject to confirmed availability.", "10 zile lucrătoare de la primirea datelor complete și agreate, sub rezerva disponibilității confirmate."];
export const auditDisclaimer: Pair = ["Business advisory for management reporting. This is not a statutory financial audit or assurance engagement.", "Serviciu de consultanță pentru raportare managerială. Nu este un audit financiar statutar sau o misiune de asigurare."];

export const auditInputs: readonly Section[] = [
  [["Management export", "Export managerial"], ["One row per line or document, with a stable identifier, posting date, net sales and cost of goods. Include credit notes and the original invoice reference where available.", "Un rând per linie sau document, cu identificator stabil, dată, vânzări nete și costul mărfii. Include note de credit și referința facturii unde este disponibilă."]],
  [["Finance control", "Control financiar"], ["A matching export or agreed control totals for net sales, cost of goods and gross margin, for the same entity, closed period and currency.", "Un export corespondent sau totaluri de control agreate pentru vânzări nete, costul mărfii și marjă brută, pentru aceeași entitate, perioadă închisă și monedă."]],
];

export const industries: readonly Section[] = [
  [["Distribution", "Distribuție"], ["Reconcile margin after discounts, returns and cost of goods. Compare validated figures by channel or product category.", "Reconciliază marja după discounturi, retururi și costul mărfii. Compară cifre validate pe canale și categorii de produse."]],
  [["Other possible applications", "Alte aplicații posibile"], ["Reporting and data quality methods can also support procurement, finance and data migration where the business case and inputs fit.", "Metodele de raportare și calitate a datelor pot sprijini și achizițiile, financiarul sau migrările de date, dacă obiectivul și datele disponibile se potrivesc."]],
];
export const partners: readonly Section[] = [
  [["ERP providers", "Furnizori ERP"], ["You lead the ERP implementation. We reconcile margin and document reporting gaps before handover.", "Tu coordonezi implementarea ERP. Noi reconciliem marja și documentăm diferențele de raportare înainte de predare."]],
  [["Technology integrators", "Integratori de tehnologie"], ["We can take a defined reporting or data-quality workstream, with agreed controls, exception owners and acceptance evidence.", "Putem prelua un flux delimitat de raportare sau calitate a datelor, cu verificări, responsabili și dovezi de acceptare agreate."]],
  [["Complementary delivery partners", "Parteneri complementari de implementare"], ["Agree who leads the customer relationship, how work is presented and who can access the data before any introduction or transfer.", "Stabilim cine gestionează relația cu clientul, cum prezentăm livrarea și cine poate accesa datele înainte de orice introducere sau transfer."]],
];
export const principles: readonly Section[] = [
  [["Useful evidence", "Dovezi verificabile"], ["A figure is useful when the team can explain where it came from and what changed it.", "O cifră este utilă când echipa poate explica sursa ei și ce a modificat-o."]],
  [["Accountable delivery", "Livrare cu responsabilități clare"], ["Agree the business decision, the scope and the evidence required for acceptance.", "Agreăm decizia de business, perimetrul și dovezile necesare pentru acceptare."]],
  [["Care for data", "Grijă pentru date"], ["Start with the minimum data needed and agree safeguards before any transfer.", "Pornim cu minimumul de date necesar și stabilim măsurile de protecție înainte de transfer."]],
];
