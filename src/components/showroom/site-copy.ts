import type { Locale } from "./model";

export type ShowroomPage = "home" | "showroom" | "about" | "contact" | "solutions" | "industries" | "audit" | "partnerships";

export const localize = (locale: Locale) => (pair: readonly [string, string]) => pair[locale === "en" ? 0 : 1];

export const navigation = [
  { page: "home", href: "/", label: ["Home", "Acasă"] },
  { page: "solutions", href: "/solutions", label: ["Solutions", "Soluții"] },
  { page: "industries", href: "/industries", label: ["Industries", "Industrii"] },
  { page: "audit", href: "/business-performance-audit", label: ["Audit", "Audit"] },
  { page: "showroom", href: "/showroom", label: ["Showroom", "Showroom"] },
  { page: "partnerships", href: "/partnerships", label: ["Partnerships", "Parteneriate"] },
  { page: "about", href: "/about", label: ["About", "Despre"] },
  { page: "contact", href: "/contact", label: ["Contact", "Contact"] },
] as const;

export const siteCopy = {
  showroomTitle: ["Explore the interactive showroom", "Explorează showroom-ul interactiv"],
  showroomIntro: ["Open any demonstration to change the filters, drill into results and follow each KPI to the underlying records. These are interactive web demonstrations using synthetic data, not embedded reports or client results.", "Deschide o demonstrație pentru a schimba filtrele, a detalia rezultatele și a urmări fiecare KPI până la înregistrările sursă. Acestea sunt demonstrații web interactive cu date sintetice, nu rapoarte încorporate sau rezultate ale clienților."],
  engageTitle: ["A defined project or recurring support", "Proiect cu obiectiv clar sau suport recurent"],
  engageCopy: ["Agree a business outcome and a practical path to delivery with ALVOREM.", "Stabilește cu ALVOREM rezultatul de business și pașii concreți de livrare."],
  stackNote: ["The carousel icons are original ALVOREM concepts, not vendor logos. ALVOREM is independent. Python and its logo are trademarks of the Python Software Foundation. dbt and its logo are trademarks of dbt Labs, LLC.", "Pictogramele din carusel sunt reprezentări originale ALVOREM, nu sigle ale furnizorilor. ALVOREM este independent. Python și sigla sa sunt mărci ale Python Software Foundation. dbt și sigla sa sunt mărci ale dbt Labs, LLC."],
  pause: ["Pause animation", "Oprește animația"],
  resume: ["Resume animation", "Reia animația"],
  projectContact: {
    executive: ["Discuss your BI reporting project", "Discută despre proiectul tău de raportare BI"],
    procurement: ["Discuss your procurement analytics project", "Discută despre proiectul tău de analiză a achizițiilor"],
    migration: ["Discuss your migration validation", "Discută despre validarea migrării tale"],
    monitoring: ["Discuss Tableau Server and ETL support", "Discută despre suportul pentru Tableau Server și ETL"],
    matching: ["Discuss your supplier matching project", "Discută despre proiectul tău de potrivire a furnizorilor"],
    finance: ["Discuss your financial reporting project", "Discută despre proiectul tău de raportare financiară"],
  },
  contactIntro: ["Tell us which decision you need to support and what is difficult to measure. A short description is enough.", "Spune-ne ce decizie vrei să susții și ce este greu de măsurat. Este suficientă o descriere scurtă."],
} as const;
