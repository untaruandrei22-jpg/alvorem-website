import type { ProjectId } from "./model.ts";

export type Bilingual = readonly [string, string];

export const aboutHeadline = ["From raw data to business clarity.", "De la date brute la decizii clare."] as const;
export const aboutIntro = ["Enterprise experience. Independent expertise. End-to-end delivery.", "Experiență enterprise. Expertiză independentă. Livrare cap-coadă."] as const;

type Stage = {
  id: string;
  label: Bilingual;
  description: Bilingual;
  tools: readonly string[];
  projects: readonly ProjectId[];
};

export const lifecycle = [
  { id: "sources", label: ["Data Sources", "Surse de date"], description: ["Map inputs and business definitions before moving data.", "Identifică sursele și definițiile de business înainte de a muta datele."], tools: ["Microsoft Excel", "Microsoft SQL Server", "Oracle"], projects: ["procurement"] },
  { id: "integration", label: ["Data Integration", "Integrarea datelor"], description: ["Ingest and transform data through traceable pipelines.", "Încarcă și transformă datele prin fluxuri trasabile."], tools: ["Talend", "Python", "dbt"], projects: ["monitoring", "finance"] },
  { id: "platforms", label: ["Data Platforms", "Platforme de date"], description: ["Model shared datasets for consistent reporting.", "Modelează seturi de date comune pentru raportare consecventă."], tools: ["Google Cloud", "BigQuery"], projects: ["executive"] },
  { id: "quality", label: ["Data Quality", "Calitatea datelor"], description: ["Reconcile source and target records and review exceptions.", "Reconciliază sursa cu destinația și verifică excepțiile."], tools: ["Dataiku", "Python", "dbt"], projects: ["migration", "matching"] },
  { id: "intelligence", label: ["Business Intelligence", "Business Intelligence"], description: ["Connect KPIs to decisions and the records behind them.", "Leagă indicatorii de decizii și de înregistrările sursă."], tools: ["Microsoft Power BI", "Tableau", "Tableau Server"], projects: ["executive", "finance"] },
] as const satisfies readonly Stage[];

export const capabilities = [
  { title: ["Build", "Construim"], area: ["Business Intelligence & Analytics", "Business Intelligence și analiză"], description: ["Semantic models, DAX and reporting for business teams.", "Modele semantice, DAX și raportare pentru echipele de business."], project: "executive" },
  { title: ["Validate", "Validăm"], area: ["Data Quality & Migration", "Calitatea datelor și migrări"], description: ["Source-to-target checks, reconciliation and evidence.", "Verificări sursă–destinație, reconciliere și dovezi."], project: "migration" },
  { title: ["Maintain", "Asigurăm mentenanța"], area: ["Tableau Server & Talend ETL", "Tableau Server și Talend ETL"], description: ["Refreshes, job monitoring and incident diagnosis.", "Actualizări, monitorizarea fluxurilor și diagnosticarea incidentelor."], project: "monitoring" },
  { title: ["Automate", "Automatizăm"], area: ["Data Integration & Reporting", "Integrare de date și raportare"], description: ["Scheduled pipelines and repeatable reporting.", "Fluxuri programate și raportare repetabilă."], project: "finance" },
] as const satisfies readonly { title: Bilingual; area: Bilingual; description: Bilingual; project: ProjectId }[];

export const delivery = [
  [["Discover", "Explorare"], ["Understand the need.", "Înțelegem nevoia."]],
  [["Design", "Proiectare"], ["Set scope and architecture.", "Stabilim scopul și arhitectura."]],
  [["Deliver", "Livrare"], ["Build, validate and document.", "Construim, validăm și documentăm."]],
  [["Support", "Suport"], ["Maintain and improve.", "Asigurăm mentenanța și îmbunătățim."]],
] as const;

export const collaboration = [
  [["Project-based delivery", "Livrare pe proiect"], ["A defined scope and deliverable.", "Un scop și un livrabil clar."]],
  [["Recurring BI & ETL support", "Suport recurent BI și ETL"], ["Ongoing care for existing systems.", "Sprijin continuu pentru sisteme existente."]],
  [["Flexible fractional consulting", "Consultanță flexibilă, cu timp parțial"], ["Flexible capacity for changing priorities.", "Capacitate flexibilă pentru priorități în schimbare."]],
] as const;
