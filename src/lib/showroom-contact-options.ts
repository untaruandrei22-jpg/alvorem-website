import type { ProjectId } from "../components/showroom/model.ts";

export const serviceOptions = [
  ["bi", "Enterprise BI and reporting", "BI enterprise și raportare"],
  ["automation", "Data analytics and automation", "Analiză și automatizare de date"],
  ["maintenance", "Tableau Server and Talend ETL maintenance", "Mentenanță Tableau Server și Talend ETL"],
  ["quality", "Data quality and migration validation", "Calitatea datelor și validarea migrărilor"],
  ["support", "Recurring BI support", "Suport BI recurent"],
  ["audit", "Business Performance Audit", "Business Performance Audit"],
  ["partnership", "Delivery partnership", "Parteneriat de livrare"],
  ["other", "Other or still defining the project", "Alt serviciu sau proiect în curs de definire"],
] as const;

export const workloadOptions = [
  ["3-5h", "3–5h", "3–5h"],
  ["5-10h", "5–10h", "5–10h"],
  ["10-20h", "10–20h", "10–20h"],
  ["project", "Project-based", "Pe proiect"],
  ["unsure", "Not sure yet", "Încă nu știu"],
] as const;

export const contactLengths = { name: 100, company: 140, email: 254, country: 100, description: 4000 };

/** A phone number people can actually be called on; kept to printable phone characters for the email body. */
export function isPhone(value: string) {
  return /^\+?[\d\s().\/-]{9,30}$/.test(value) && !/[\r\n]/.test(value) && value.replace(/\D/g, "").length >= 9;
}

// The DEV Worker overwrites this header before forwarding a contact POST.
export const contactOriginHeader = "x-alvorem-contact-origin";

export type ContactService = (typeof serviceOptions)[number][0];

export const demoService = {
  executive: "bi", procurement: "automation", migration: "quality",
  monitoring: "maintenance", matching: "automation", finance: "bi",
} as const satisfies Record<ProjectId, ContactService>;

export function contactService(value: string | string[] | undefined): ContactService | undefined {
  return serviceOptions.find(([id]) => id === value)?.[0];
}
