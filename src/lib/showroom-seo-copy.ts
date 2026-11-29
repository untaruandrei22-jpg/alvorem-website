import type { ShowroomLocale } from "./showroom-paths.ts";

type Pair = readonly [string, string];
type Listing = { title: Pair; description: Pair };

const copy: Record<string, Listing> = {
  "/": { title: ["Independent Power BI & Data Analytics Consulting", "Consultanță Business Intelligence în România"], description: ["ALVOREM provides independent Power BI consulting, data analytics and reporting automation for businesses in Romania and across Europe.", "ALVOREM oferă consultanță independentă Power BI, analiză de date și automatizarea raportării pentru companii din România și Europa."] },
  "/showroom": { title: ["Interactive BI & Analytics Showroom", "Demonstrații interactive BI și analiză de date"], description: ["Explore six synthetic data demos covering business intelligence, procurement, migration validation, ETL monitoring, supplier matching and finance.", "Explorează șase demonstrații cu date sintetice de BI, achiziții, validarea migrărilor, monitorizare ETL, asocierea furnizorilor și finanțe."] },
  "/about": { title: ["Remote BI Consultant & Data Lifecycle", "Consultant BI la distanță și ciclul datelor"], description: ["Learn how ALVOREM supports remote BI consulting in Europe, data quality, Tableau Server maintenance and Talend ETL workflows.", "Vezi cum ALVOREM sprijină proiecte de BI la distanță în Europa, calitatea datelor, mentenanța Tableau Server și fluxurile Talend ETL."] },
  "/contact": { title: ["Contact for BI & Data Projects", "Contact pentru proiecte BI și de date"], description: ["Discuss a Power BI, analytics, migration validation or reporting automation project with ALVOREM.", "Discută cu ALVOREM despre un proiect Power BI, de analiză de date, validarea migrării sau automatizarea raportării."] },
  "/showroom/executive": { title: ["Executive Power BI & BigQuery Demo", "Demo Power BI și BigQuery pentru management"], description: ["Explore an executive dashboard with synthetic sales, budget performance and margin indicators.", "Explorează un tablou de bord cu vânzări, performanță față de buget și indicatori de marjă, pe date sintetice."] },
  "/showroom/procurement": { title: ["Procurement Spend Analytics Demo", "Demo de analiză a cheltuielilor de achiziții"], description: ["Compare supplier spend, contract coverage and procurement exceptions in a synthetic Power BI scenario.", "Compară cheltuielile pe furnizori, acoperirea contractuală și excepțiile de achiziții într-un scenariu Power BI sintetic."] },
  "/showroom/migration": { title: ["Data Quality & Migration Validation Demo", "Demo de calitate a datelor și validare a migrării"], description: ["Compare synthetic source and target datasets using a reference workflow for BigQuery and dbt.", "Compară seturi sintetice sursă și destinație într-un flux de referință pentru BigQuery și dbt."] },
  "/showroom/monitoring": { title: ["Tableau Server & Talend ETL Monitoring Demo", "Demo de monitorizare Tableau Server și Talend ETL"], description: ["Explore synthetic job runs, failures and service targets in a Tableau Server maintenance and Talend ETL consulting scenario.", "Explorează rulări sintetice, erori și obiective operaționale într-un scenariu de mentenanță Tableau Server și consultanță Talend ETL."] },
  "/showroom/matching": { title: ["Supplier Matching & Data Quality Demo", "Demo de asociere a furnizorilor și calitate a datelor"], description: ["Review synthetic supplier candidates and see how similarity thresholds affect matching and manual review.", "Verifică potrivirile între furnizori sintetici și efectul pragurilor de similitudine asupra verificării manuale."] },
  "/showroom/finance": { title: ["Financial Reporting Automation Demo", "Demo de automatizare a raportării financiare"], description: ["Explore synthetic financial reconciliation, actuals and budget variances in a Power BI reporting workflow.", "Explorează reconcilierea financiară, datele efective și abaterile bugetare într-un flux Power BI pe date sintetice."] },
  "/privacy": { title: ["Privacy Policy", "Politica de confidențialitate"], description: ["How ALVOREM handles enquiries and technical data, and how to exercise your privacy rights.", "Cum gestionează ALVOREM solicitările și datele tehnice și cum îți poți exercita drepturile."] },
  "/legal": { title: ["Legal Information & Website Terms", "Informații legale și condiții de utilizare"], description: ["Provider information, synthetic demonstrations and technology trademark notices.", "Date despre prestator, demonstrații cu date sintetice și mențiuni despre mărcile tehnologice."] },
};

export function seoCopy(path: string, locale: ShowroomLocale) {
  const item = copy[path];
  if (!item) throw new Error("Unknown showroom page");
  const language = locale === "en" ? 0 : 1;
  return { title: `${item.title[language]} · ALVOREM`, description: item.description[language] };
}
