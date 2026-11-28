import { services, stack, ui } from "./content";
import { localize, siteCopy } from "./site-copy";
import type { Locale } from "./model";
import style from "./showroom.module.css";

const indicators = [
  ["6+", ["Years of professional experience", "Ani de experiență profesională"]],
  ["12", ["Technologies & platforms", "Tehnologii și platforme"]],
  ["100%", ["Remote service delivery", "Servicii prestate la distanță"]],
  ["B2B", ["Independent consulting", "Consultanță independentă"]],
] as const;

const process = [
  [["Discover", "Descoperire"], ["Understand your business and technical needs.", "Înțelegem nevoile de business și cerințele tehnice."], "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14m5 12 5 5"],
  [["Design", "Proiectare"], ["Define the solution, scope and architecture.", "Definim soluția, obiectivele și arhitectura."], "M4 6h16v13H4zm6 0v13m0-7h10"],
  [["Deliver", "Livrare"], ["Build, validate and document.", "Construim, validăm și documentăm."], "M7 4h7l4 4v12H7zm7 0v5h4m-8 6 2 2 4-5"],
  [["Support", "Suport"], ["Maintain and continuously improve.", "Asigurăm mentenanța și îmbunătățirea continuă."], "M20 8a8 8 0 0 0-13-2L4 9m0-5v5h5m-5 7a8 8 0 0 0 13 2l3-3m0 5v-5h-5"],
] as const;

const experienceIcons = [
  "M4 20V4m0 16h16m-12-4v-4m5 4V8m5 8V5",
  "M4 5h16v5H4zm0 9h16v5H4zm3-6h1m-1 9h1",
  "M4 5h16v5H4zm0 9h16v5H4zm3-6h1m-1 9h1",
  "M5 6h14m-4-3 4 3-4 3M19 18H5m4-3-4 3 4 3",
  "M6 7c0-4 12-4 12 0s-12 4-12 0v10c0 4 12 4 12 0V7M6 12c0 4 12 4 12 0",
  "M5 5h14v14H5zm3 7 3 3 6-6",
  "M20 8a8 8 0 0 0-13-2L4 9m0-5v5h5m-5 7a8 8 0 0 0 13 2l3-3m0 5v-5h-5",
];

const engagements = [
  ["Defined project delivery", "Livrare de proiecte cu obiective clare"],
  ["Recurring BI & ETL maintenance", "Mentenanță recurentă BI și ETL"],
  ["Flexible part-time consulting", "Consultanță flexibilă, cu timp parțial"],
  ["Remote enterprise support", "Suport enterprise la distanță"],
  ["B2B contracting through a Romanian PFA", "Contractare B2B prin PFA românesc"],
] as const;

function Icon({ path }: { path: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

export function AboutDetails({ locale }: { locale: Locale }) {
  const label = localize(locale);
  return <>
    <dl className={style.aboutIndicators}>
      {indicators.map(([value, description]) => <div key={value}><dt>{label(description)}</dt><dd>{value}</dd></div>)}
    </dl>
    <section className={style.aboutSection}>
      <div className={style.sectionIntro}><h2>{label(siteCopy.experience)}</h2><p>{label(ui.servicesIntro)}</p></div>
      <ul className={style.experienceCards}>
        {services.map(([title, description], index) => <li key={title[0]}>
          <Icon path={experienceIcons[index]} /><div><h3>{label(title)}</h3><p>{label(description)}</p></div>
        </li>)}
      </ul>
    </section>
    <section className={style.aboutSection}>
      <div className={style.sectionIntro}><h2>{label(["How ALVOREM Works", "Cum lucrează ALVOREM"])}</h2></div>
      <ol className={style.processFlow}>
        {process.map(([title, description, icon]) => <li key={title[0]}><Icon path={icon} /><h3>{label(title)}</h3><p>{label(description)}</p></li>)}
      </ol>
    </section>
    <section className={style.aboutSection}>
      <div className={style.sectionIntro}><h2>{label(["Ways to work together", "Modele de colaborare"])}</h2></div>
      <ul className={style.engagementList}>
        {engagements.map(item => <li key={item[0]}><Icon path="m5 12 4 4L19 6" />{label(item)}</li>)}
      </ul>
    </section>
    <section className={style.aboutSection}>
      <div className={style.sectionIntro}><h2>{label(ui.stackTitle)}</h2></div>
      <div className={style.stackGrid}>
        {stack.map(group => <section key={group.label[0]}><h3>{label(group.label)}</h3><ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul></section>)}
      </div>
    </section>
  </>;
}
