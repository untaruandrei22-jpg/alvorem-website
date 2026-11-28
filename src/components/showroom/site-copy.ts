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
  showroomIntro: ["Open any of the six demos to change the filters, drill into results and follow each KPI to the underlying records. Every demo uses synthetic data.", "Deschide oricare dintre cele șase demo-uri pentru a schimba filtrele, a detalia rezultatele și a urmări fiecare KPI până la înregistrările sursă. Toate demo-urile folosesc date sintetice."],
  aboutTitle: ["Independent expertise for enterprise data.", "Expertiză independentă pentru date enterprise."],
  aboutIntro: ["ALVOREM brings 6+ years of professional experience to complex enterprise BI, analytics and automation projects. Engagements are delivered through a Romanian PFA, remotely across Europe.", "ALVOREM aduce peste 6 ani de experiență profesională în proiecte complexe de BI enterprise, analiză și automatizare. Colaborările se desfășoară prin PFA românesc, remote în Europa."],
  experience: ["Professional experience", "Experiență profesională"],
  engageTitle: ["A defined project or recurring support", "Proiect cu obiectiv clar sau suport recurent"],
  engageCopy: ["Work directly with an independent consultant to build reporting, validate a migration or support your existing data platforms on a recurring basis.", "Lucrezi direct cu un consultant independent pentru a construi rapoarte, a valida o migrare sau a asigura suport recurent pentru platformele de date existente."],
  stackNote: ["Technology references describe the tools used. ALVOREM is independent and has no affiliation with dbt Labs. Trademarks belong to their owners.", "Tehnologiile enumerate indică instrumentele utilizate. ALVOREM este independent și nu este afiliat cu dbt Labs. Mărcile aparțin titularilor."],
  pause: ["Pause animation", "Oprește animația"],
  resume: ["Resume animation", "Reia animația"],
  contactIntro: ["Tell us what you need to measure, migrate or automate, and what kind of support would fit your team.", "Spune-ne ce vrei să măsori, să migrezi sau să automatizezi și ce tip de suport se potrivește echipei tale."],
} as const;
