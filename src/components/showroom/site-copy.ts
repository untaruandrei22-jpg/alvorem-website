import type { Locale } from "./model";

export type ShowroomPage = "home" | "showroom" | "about" | "contact";

export const localize = (locale: Locale) => (pair: readonly [string, string]) => pair[locale === "en" ? 0 : 1];

export const navigation = [
  { page: "home", href: "/", label: ["Home", "Acasă"] },
  { page: "showroom", href: "/showroom", label: ["Showroom", "Showroom"] },
  { page: "about", href: "/about", label: ["About", "Despre"] },
  { page: "contact", href: "/contact", label: ["Contact", "Contact"] },
] as const;

export const siteCopy = {
  showroomTitle: ["Explore the interactive showroom", "Explorează showroom-ul interactiv"],
  showroomIntro: ["Open any of the six demos to change the filters, drill into results and follow each KPI to the underlying records. These are interactive web demonstrations using synthetic data, not embedded reports or client results.", "Deschide oricare dintre cele șase demo-uri pentru a schimba filtrele, a detalia rezultatele și a urmări fiecare KPI până la înregistrările sursă. Acestea sunt demonstrații web interactive cu date sintetice, nu rapoarte încorporate sau rezultate ale clienților."],
  engageTitle: ["A defined project or recurring support", "Proiect cu obiectiv clar sau suport recurent"],
  engageCopy: ["Work directly with an independent consultant through defined projects, recurring BI support or flexible fractional consulting.", "Lucrezi direct cu un consultant independent, prin proiecte cu obiective clare, suport BI recurent sau consultanță flexibilă."],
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
  contactIntro: ["Tell us what you need to measure, migrate or automate, and what kind of support would fit your team.", "Spune-ne ce vrei să măsori, să migrezi sau să automatizezi și ce tip de suport se potrivește echipei tale."],
} as const;
