import type { ProjectId } from "./model";

type Pair = readonly [string, string];
type Copy = [en: string, ro: string];
export type CaseStudy = {
  title: Pair;
  area: Pair;
  short: Pair;
  problem: Pair;
  solution: Pair;
  value: Pair;
  architecture: readonly [Pair, Pair, Pair, Pair];
  tools: readonly string[];
  simulation: Pair;
  segment: Pair;
  status: Pair;
  record: Pair;
  measures: readonly { label: Pair; definition: Pair }[];
  evidence: readonly Pair[];
};

export const cases: Record<ProjectId, CaseStudy> = {
  executive: {
    title: ["Executive Business Intelligence Dashboard", "Dashboard executiv de Business Intelligence"],
    area: ["Executive BI", "BI executiv"],
    short: ["Track revenue, margin and plan variance across European markets.", "Urmărește veniturile, marja și abaterea de la plan pe piețele europene."],
    problem: ["Leadership receives separate market reports with different definitions of revenue and margin, making monthly reviews slow.", "Echipa de conducere primește rapoarte separate, cu definiții diferite pentru venituri și marjă, ceea ce încetinește analiza lunară."],
    solution: ["Align financial and commercial measures in a model with common calendar, market and channel dimensions. Calculate weighted ratios from underlying revenue and cost totals.", "Aliniază indicatorii financiari și comerciali într-un model cu dimensiuni comune pentru calendar, piață și canal. Calculează ponderat, pe baza totalurilor de venituri și costuri."],
    value: ["Give decision-makers one view of performance and a way to trace an apparent anomaly back to its contributing market or channel.", "Oferă decidenților o imagine comună a performanței și posibilitatea de a urmări o anomalie până la piața sau canalul care a generat-o."],
    architecture: [["ERP and sales extracts", "Extrase ERP și vânzări"], ["BigQuery staging", "Date intermediare în BigQuery"], ["Sales fact and shared dimensions", "Tabel de vânzări și dimensiuni comune"], ["Power BI semantic model", "Model semantic Power BI"]],
    tools: ["Power BI", "DAX", "BigQuery", "SQL"],
    simulation: ["Browser simulation of a Power BI report. Revenue, costs, plan and orders are generated for the demo.", "Simulare în browser a unui raport Power BI. Veniturile, costurile, planul și comenzile sunt generate pentru demonstrație."],
    segment: ["Market", "Piață"],
    status: ["Channel", "Canal"],
    record: ["Business line", "Linie de business"],
    measures: [
      { label: ["Net revenue", "Venituri nete"], definition: ["Sum of synthetic net sales", "Suma vânzărilor nete sintetice"] },
      { label: ["Gross margin", "Marjă brută"], definition: ["(Revenue − direct costs) ÷ revenue", "(Venituri − costuri directe) ÷ venituri"] },
      { label: ["Variance to plan", "Abatere de la plan"], definition: ["(Revenue − plan) ÷ plan", "(Venituri − plan) ÷ plan"] },
      { label: ["Orders", "Comenzi"], definition: ["Sum of recorded orders", "Suma comenzilor înregistrate"] },
    ],
    evidence: [["Revenue", "Venituri"], ["Plan", "Plan"], ["Direct cost", "Cost direct"], ["Orders", "Comenzi"]],
  },
  procurement: {
    title: ["Procurement Analytics Platform", "Platformă de analiză a achizițiilor"],
    area: ["Spend analytics", "Analiza cheltuielilor"],
    short: ["Surface off-contract spend and trace delivery issues to order level.", "Identifică achizițiile fără contract și urmărește întârzierile la nivel de comandă."],
    problem: ["Category managers need a single view of spend, contract coverage and delivery performance across procurement categories.", "Managerii de categorie au nevoie de o imagine comună asupra cheltuielilor, acoperirii contractuale și livrărilor."],
    solution: ["Join purchase orders to supplier, contract and receipt records. Use a shared supplier dimension and calculate spend-weighted contract exposure and receipt-based on-time delivery.", "Corelează comenzile cu furnizorii, contractele și recepțiile. Folosește o dimensiune comună de furnizor și calculează ponderea cheltuielilor fără contract și livrarea la timp."],
    value: ["Identify which categories to review before a renewal or supplier conversation, and bring the underlying orders into the discussion.", "Identifică acele categorii care merită analizate înainte de o reînnoire sau discuție cu furnizorul și adu comenzile relevante în discuție."],
    architecture: [["Orders, contracts, receipts", "Comenzi, contracte, recepții"], ["SQL staging and currency alignment", "Pregătire SQL și aliniere valutară"], ["Supplier and category spend mart", "Model de costuri pe furnizor și categorie"], ["Power BI procurement report", "Raport de achiziții Power BI"]],
    tools: ["Power BI", "BigQuery", "SQL", "Dataiku"],
    simulation: ["Browser simulation of a Power BI procurement report. Orders and suppliers are fictional.", "Simulare în browser a unui raport Power BI pentru achiziții. Comenzile și furnizorii sunt fictivi."],
    segment: ["Category", "Categorie"],
    status: ["Contract status", "Statut contractual"],
    record: ["Supplier", "Furnizor"],
    measures: [
      { label: ["Total spend", "Cheltuieli totale"], definition: ["Sum of purchase-order amounts", "Suma valorilor comenzilor"] },
      { label: ["Off-contract spend", "Cheltuieli fără contract"], definition: ["Off-contract amount ÷ total spend", "Valoare fără contract ÷ cheltuieli totale"] },
      { label: ["Active suppliers", "Furnizori activi"], definition: ["Distinct suppliers in the selection", "Furnizori distincți din selecție"] },
      { label: ["On-time delivery", "Livrare la timp"], definition: ["On-time orders ÷ received orders", "Comenzi la timp ÷ comenzi recepționate"] },
    ],
    evidence: [["Spend", "Cheltuieli"], ["Units", "Unități"], ["On time (1/0)", "La timp (1/0)"]],
  },
  migration: {
    title: ["Data Migration & Quality Assurance Framework", "Cadru de migrare și validare a calității datelor"],
    area: ["Migration QA", "QA pentru migrare"],
    short: ["Reconcile source and target, then isolate the checks blocking a cutover.", "Reconciliază sursa cu destinația și izolează verificările care blochează migrarea."],
    problem: ["A migration can match grand totals while introducing broken keys or field-level differences that affect downstream reporting.", "O migrare poate păstra totalurile generale, dar introduce chei invalide sau diferențe la nivel de câmp care afectează raportarea."],
    solution: ["Compare source and target snapshots by domain. Record row-level differences and missing keys per check, with severity and a traceable check ID.", "Compară instantanee sursă și țintă pe domenii. Înregistrează diferențele și cheile lipsă per verificare, cu severitate și identificator."],
    value: ["Give the migration owner an evidence trail for remediation, reruns and a decision on readiness.", "Oferă responsabilului de migrare dovezi pentru remediere, revalidare și decizia de trecere în producție."],
    architecture: [["Source and target snapshots", "Instantanee sursă și țintă"], ["BigQuery and dbt comparison SQL", "Comparații SQL în BigQuery și dbt"], ["Dataiku check results and evidence", "Rezultate și dovezi în Dataiku"], ["Readiness and exception dashboard", "Dashboard pentru validare și excepții"]],
    tools: ["Dataiku", "dbt", "BigQuery", "SQL", "Python"],
    simulation: ["Browser simulation of a Dataiku QA workflow. The dashboard reads generated check results.", "Simulare în browser a unui flux QA Dataiku. Dashboardul folosește rezultate de verificare generate."],
    segment: ["Data domain", "Domeniu de date"],
    status: ["Check result", "Rezultatul verificării"],
    record: ["Validation check", "Verificare"],
    measures: [
      { label: ["Row checks", "Rânduri verificate"], definition: ["Sum of rows examined across checks", "Totalul rândurilor examinate în toate verificările"] },
      { label: ["Row agreement", "Concordanță la nivel de rând"], definition: ["(Row checks − differences) ÷ row checks", "(Rânduri verificate − diferențe) ÷ rânduri verificate"] },
      { label: ["Differences", "Diferențe"], definition: ["Sum of row differences across checks", "Suma diferențelor de rând din toate verificările"] },
      { label: ["Failed checks", "Verificări eșuate"], definition: ["Checks classified as failed", "Verificări clasificate ca eșuate"] },
    ],
    evidence: [["Rows examined", "Rânduri examinate"], ["Differences", "Diferențe"], ["Missing keys", "Chei lipsă"]],
  },
  monitoring: {
    title: ["Tableau Server & Talend ETL Monitoring", "Monitorizare Tableau Server și Talend ETL"],
    area: ["Data operations", "Operațiuni de date"],
    short: ["See failed runs, missed SLAs and long-running refreshes in one view.", "Vezi într-un singur loc execuțiile eșuate, abaterile SLA și actualizările lente."],
    problem: ["Extract refreshes and ETL schedules are monitored in different tools, making it hard to explain why a report arrived late.", "Actualizările extraselor și programările ETL sunt monitorizate separat, ceea ce îngreunează identificarea cauzei unui raport întârziat."],
    solution: ["Normalize execution metadata into a common run model with pipeline family, duration, outcome and SLA. Track failure volume and long-tail runtime by family.", "Normalizează metadatele într-un model comun cu familia fluxului, durata, rezultatul și SLA-ul. Urmărește eșecurile și duratele ridicate pe familie."],
    value: ["Help support teams prioritize incidents and identify which recurring jobs to investigate first.", "Ajută echipele de suport să prioritizeze incidentele și să aleagă procesele recurente pe care să le investigheze."],
    architecture: [["Tableau and Talend job metadata", "Metadate Tableau și Talend"], ["Scheduled SQL ingestion", "Ingestie SQL programată"], ["Run log with SLA targets", "Jurnal de execuții cu ținte SLA"], ["Tableau operations workbook", "Registru operațional Tableau"]],
    tools: ["Tableau Server", "Talend", "SQL Server", "SQL"],
    simulation: ["Browser simulation of a Tableau workbook and Talend run logs. Runs and incidents are synthetic.", "Simulare în browser a unui registru Tableau și a jurnalelor Talend. Execuțiile și incidentele sunt sintetice."],
    segment: ["Job family", "Familie de procese"],
    status: ["Outcome", "Rezultat"],
    record: ["Job", "Proces"],
    measures: [
      { label: ["Job runs", "Execuții"], definition: ["All runs in the selection", "Toate execuțiile din selecție"] },
      { label: ["Within SLA", "În limitele SLA"], definition: ["Successful, on-time runs ÷ all runs", "Execuții reușite la timp ÷ total execuții"] },
      { label: ["Failures", "Eșecuri"], definition: ["Runs with a failed outcome", "Execuții cu rezultat eșuat"] },
      { label: ["P95 runtime", "Durată P95"], definition: ["95th percentile of all selected durations, nearest rank", "Percentila 95 a duratelor selectate, prin metoda rangului cel mai apropiat"] },
    ],
    evidence: [["Runtime", "Durată"], ["SLA target", "Țintă SLA"], ["Retries", "Reîncercări"]],
  },
  matching: {
    title: ["Supplier Matching & Entity Resolution", "Potrivirea furnizorilor și rezoluția entităților"],
    area: ["Entity resolution", "Rezoluția entităților"],
    short: ["Change the matching threshold and inspect what moves into human review.", "Modifică pragul de potrivire și vezi ce cazuri trec în revizuire manuală."],
    problem: ["Different spellings and legal suffixes hide duplicates and can distort supplier-level reporting.", "Variantele de scriere și sufixele juridice ascund duplicate și pot distorsiona raportarea pe furnizor."],
    solution: ["Normalize names by removing accents, punctuation and legal suffixes and sorting words. A deterministic Sørensen–Dice score compares overlapping character pairs for each supplied candidate. Adjust the auto-match cutoff and inspect the cases sent for human review.", "Normalizăm denumirile prin eliminarea diacriticelor, a semnelor de punctuație și a sufixelor juridice și prin ordonarea cuvintelor. Scorul determinist Sørensen–Dice compară perechile de caractere comune pentru fiecare candidat furnizat. Ajustează pragul automat și inspectează cazurile trimise la revizuire manuală."],
    value: ["Evaluate the trade-off between automated coverage, reviewer workload and the accuracy of accepted pairs before changing master data.", "Evaluează echilibrul între automatizare, efortul de revizuire și precizia potrivirilor acceptate înainte de a modifica datele de referință."],
    architecture: [["Supplier records and candidate pairs", "Înregistrări de furnizori și perechi candidate"], ["Name normalization", "Normalizarea denumirilor"], ["Similarity score and threshold policy", "Scor de similitudine și praguri"], ["Dataiku-style review queue", "Coadă de revizuire de tip Dataiku"]],
    tools: ["Dataiku", "Python", "SQL", "Record linkage"],
    simulation: ["Browser simulation of a Dataiku review workflow using deterministic similarity. Every pair and ground-truth label is synthetic.", "Simulare în browser a revizuirii Dataiku prin similitudine deterministă. Perechile și etichetele de referință sunt sintetice."],
    segment: ["Market", "Piață"],
    status: ["Decision", "Decizie"],
    record: ["Incoming supplier", "Furnizor de intrare"],
    measures: [
      { label: ["Candidate pairs", "Perechi candidate"], definition: ["All compared pairs in the selection", "Toate perechile comparate din selecție"] },
      { label: ["Auto-match rate", "Rată de potrivire automată"], definition: ["Automatically accepted pairs ÷ all selected pairs", "Perechi acceptate automat ÷ perechi selectate"] },
      { label: ["Review queue", "Coadă de revizuire"], definition: ["Scores from 68 to below the automatic cutoff", "Scoruri de la 68 până sub pragul automat"] },
      { label: ["Labelled precision", "Precizie pe etichete"], definition: ["Correct auto-matches ÷ all auto-matches, using synthetic labels", "Potriviri automate corecte ÷ toate potrivirile automate, folosind etichete sintetice"] },
    ],
    evidence: [["Similarity", "Similitudine"]],
  },
  finance: {
    title: ["Automated Financial Reporting", "Raportare financiară automatizată"],
    area: ["Finance automation", "Automatizare financiară"],
    short: ["Reconcile actuals with budget and inspect exceptions before close.", "Reconciliază valorile reale cu bugetul și inspectează excepțiile înainte de închidere."],
    problem: ["Monthly management packs require repeated spreadsheet consolidation, while the source of material variances is often unclear.", "Rapoartele lunare cer consolidări repetitive în foi de calcul și adesea nu arată clar sursa abaterilor semnificative."],
    solution: ["Map ledger and budget records to common accounts and cost centres, then calculate signed variances. Expose validation and approval status at record level.", "Aliniază înregistrările contabile și bugetare pe conturi și centre de cost comune, apoi calculează abaterile cu semn. Afișează stadiul validării și aprobării la nivel de înregistrare."],
    value: ["Provide a repeatable close review with a direct path from headline results to unresolved exceptions.", "Oferă o analiză repetabilă la închiderea lunii, cu acces direct de la rezultatele agregate la excepțiile deschise."],
    architecture: [["Ledger and budget extracts", "Extrase contabile și bugetare"], ["Python validation and mappings", "Validare și mapări în Python"], ["SQL actuals and budget mart", "Model SQL pentru realizat și buget"], ["Power BI management reporting", "Raportare de management în Power BI"]],
    tools: ["Python", "SQL", "Power BI", "DAX"],
    simulation: ["Browser simulation of automated Power BI management reporting. Ledger lines and budgets are fictional.", "Simulare în browser a raportării automatizate în Power BI. Înregistrările contabile și bugetele sunt fictive."],
    segment: ["Cost centre", "Centru de cost"],
    status: ["Close status", "Stadiul închiderii"],
    record: ["Account", "Cont"],
    measures: [
      { label: ["Net result", "Rezultat net"], definition: ["Sum of signed actuals across accounts", "Suma valorilor realizate cu semn, pe toate conturile"] },
      { label: ["Variance to budget", "Abatere de la buget"], definition: ["Signed actuals less signed budget", "Valori realizate cu semn minus bugetul cu semn"] },
      { label: ["Close completion", "Finalizarea închiderii"], definition: ["Finalised records ÷ all records", "Înregistrări finalizate ÷ toate înregistrările"] },
      { label: ["Cost over budget", "Cost peste buget"], definition: ["Actual expense less budgeted expense, both as positive amounts", "Cheltuieli realizate minus cheltuieli bugetate, ambele ca valori pozitive"] },
    ],
    evidence: [["Actual", "Realizat"], ["Budget", "Buget"], ["Actual expense", "Cheltuieli realizate"], ["Budgeted expense", "Cheltuieli bugetate"]],
  },
};

export const ui = {
  studio: ["Independent data consultancy", "Consultanță independentă de date"],
  headline: ["Business intelligence.", "Business intelligence."],
  headlineAccent: ["Built to be used.", "Pentru decizii de zi cu zi."],
  pitch: ["Build reporting your team can trust, validate complex migrations, or get hands-on Power BI, Tableau and data platform support.", "Construiește rapoarte de încredere, validează migrări complexe sau obține suport pentru Power BI, Tableau și platformele de date."],
  explore: ["Explore the Showroom", "Explorează showroom-ul"],
  discuss: ["Discuss Your Project", "Discută despre proiectul tău"],
  location: ["Romania · Remote across Europe", "România · Colaborări remote în Europa"],
  showcase: ["Interactive showroom", "Showroom interactiv"],
  showcaseTitle: ["Six problems. Six working demos.", "Șase probleme. Șase demonstrații funcționale."],
  showcaseIntro: ["Explore six interactive web demonstrations with synthetic data. Change the filters and follow each KPI back to the records behind it.", "Explorează șase demonstrații web interactive cu date sintetice. Schimbă filtrele și urmărește fiecare KPI până la înregistrările sursă."],
  open: ["Open demo", "Deschide demonstrația"],
  synthetic: ["Synthetic data", "Date sintetice"],
  back: ["Back to showroom", "Înapoi la showroom"],
  demonstration: ["Interactive demo", "Demonstrație interactivă"],
  architecture: ["Reference architecture", "Arhitectură de referință"],
  architectureSteps: [["Sources", "Surse"], ["Preparation", "Pregătire"], ["Data model", "Model de date"], ["Delivery", "Livrare"]],
  businessProblem: ["Business problem", "Problema de business"],
  technicalSolution: ["Technical solution", "Soluția tehnică"],
  commercialValue: ["Business value", "Valoarea comercială"],
  period: ["Period", "Perioadă"],
  periods: [["Full year 2025", "Tot anul 2025"], ["Jul–Dec 2025", "Iul–dec 2025"], ["Oct–Dec 2025", "Oct–dec 2025"]],
  all: ["All", "Toate"],
  reset: ["Reset filters", "Resetează filtrele"],
  threshold: ["Auto-match threshold", "Prag de potrivire automată"],
  floor: ["Scores from 68 to below this cutoff require review.", "Scorurile de la 68 până sub acest prag necesită revizuire."],
  trend: ["Monthly trend", "Evoluție lunară"],
  breakdown: ["Breakdown", "Defalcare"],
  drill: ["Select a bar to filter the dashboard.", "Selectează o bară pentru a filtra dashboardul."],
  evidence: ["Underlying records", "Înregistrări sursă"],
  empty: ["No records match these filters.", "Nicio înregistrare nu corespunde filtrelor."],
  previous: ["Previous", "Înapoi"],
  next: ["Next", "Înainte"],
  candidate: ["Reference supplier", "Furnizor de referință"],
  groundTruth: ["Known pair", "Pereche etichetată"],
  yes: ["Same entity", "Aceeași entitate"],
  no: ["Different entities", "Entități distincte"],
  services: ["Services", "Servicii"],
  servicesTitle: ["From build to ongoing support.", "De la implementare la suport continuu."],
  servicesIntro: ["Bring me in for a defined delivery, a migration, or recurring hands-on support for an existing BI estate.", "Mă poți implica pentru o livrare clar definită, o migrare sau suport recurent pentru platformele BI existente."],
  stack: ["Technology stack", "Tehnologii"],
  stackTitle: ["Tools across the data lifecycle.", "Instrumente pentru întregul ciclu al datelor."],
  about: ["About", "Despre"],
  engagement: ["Project-based · Recurring support · Fractional consulting", "Proiecte punctuale · Suport recurent · Consultanță flexibilă"],
  terms: ["Project-based, part-time or recurring support", "Pe proiect, part-time sau suport recurent"],
  contact: ["Contact", "Contact"],
  contactTitle: ["What should your data tell you?", "Ce ai vrea să afli din datele tale?"],
  contactBody: ["Tell me what you need to measure, migrate or automate, which tools you use, and your timeline.", "Spune-mi ce trebuie să măsori, să migrezi sau să automatizezi, ce instrumente folosești și care este termenul."],
  skip: ["Skip to content", "Sari la conținut"],
  navLabel: ["Main navigation", "Navigare principală"],
  language: ["Language", "Limbă"],
  top: ["Home", "Acasă"],
} as const;

export const services: readonly [Copy, Copy][] = [
  [["Power BI Development", "Dezvoltare Power BI"], ["Semantic models, DAX measures and reporting for business teams.", "Modele semantice, indicatori DAX și raportare pentru echipele de business."]],
  [["Tableau Server Maintenance", "Mentenanță Tableau Server"], ["Extract refreshes, schedules, permissions and performance troubleshooting.", "Actualizări de extrase, programări, permisiuni și investigarea performanței."]],
  [["Talend ETL Maintenance", "Mentenanță Talend ETL"], ["Job monitoring, incident diagnosis and controlled changes to existing flows.", "Monitorizarea proceselor, diagnosticarea incidentelor și modificări controlate în fluxurile existente."]],
  [["Data Integration & Automation", "Integrare și automatizare de date"], ["Scheduled data flows and reporting processes with traceable handoffs.", "Fluxuri de date programate și procese de raportare cu pași trasabili."]],
  [["SQL & BigQuery Consulting", "Consultanță SQL și BigQuery"], ["Warehouse modelling, SQL review and query performance tuning.", "Modelare în data warehouse, revizuire SQL și optimizarea interogărilor."]],
  [["Data Quality & Migration Validation", "Calitatea datelor și validarea migrărilor"], ["Reconciliation, parity checks, exception analysis and reproducible evidence.", "Reconciliere, verificarea parității, analiza excepțiilor și dovezi reproductibile."]],
  [["Recurring BI Support", "Suport BI recurent"], ["Part-time capacity for reporting changes, monitoring and backlog delivery.", "Capacitate part-time pentru schimbări de raportare, monitorizare și activități din backlog."]],
];

export const stack = [
  { label: ["BI & visualisation", "BI și vizualizare"], tools: ["Power BI", "DAX", "Tableau Server"] },
  { label: ["Warehouses & SQL", "Data warehouse și SQL"], tools: ["BigQuery", "SQL Server", "Oracle"] },
  { label: ["Integration & quality", "Integrare și calitate"], tools: ["Talend", "Dataiku", "dbt"] },
  { label: ["Automation & cloud", "Automatizare și cloud"], tools: ["Python", "Google Cloud"] },
] as const;
