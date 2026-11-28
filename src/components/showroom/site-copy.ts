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
  stackNote: ["ALVOREM is an independent consultancy. The technologies shown are tools used in its work. Python and the Python logos are trademarks of the Python Software Foundation. dbt and the dbt logo are trademarks of dbt Labs, LLC. ALVOREM has no affiliation with the Python Software Foundation or dbt Labs.", "ALVOREM este o practică independentă de consultanță. Tehnologiile afișate sunt instrumente folosite în activitatea sa. Python și logo-urile Python sunt mărci ale Python Software Foundation. dbt și logo-ul dbt sunt mărci ale dbt Labs, LLC. ALVOREM nu este afiliat cu Python Software Foundation sau dbt Labs."],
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
