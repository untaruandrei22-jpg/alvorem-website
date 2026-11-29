"use client";

import Link from "./ShowroomLink";
import { ArchitectureMark } from "./ArchitectureMark";
import { useState } from "react";
import { aboutHeadline, aboutIntro, capabilities, collaboration, delivery, lifecycle } from "./about-content";
import { cases, ui } from "./content";
import type { Locale } from "./model";
import { localize } from "./site-copy";
import style from "./showroom.module.css";
import about from "./about.module.css";

const stageIcons = [
  "M5 5h14v14H5zm0 5h14m-9 0v9m4-9v9",
  "M3 5h5v5H3zm13 9h5v5h-5zM8 7.5h5v9h3m-6-3 3 3-3 3",
  "M5 7c0-4 14-4 14 0S5 11 5 7v10c0 4 14 4 14 0V7M5 12c0 4 14 4 14 0",
  "M7 4h10l3 5-2 8-6 4-6-4-2-8zm1 8 3 3 5-6",
  "M4 19h16M6 16v-4m6 4V8m6 8V4",
];

const capabilityIcons = [stageIcons[4], stageIcons[3], "M4 5h16v5H4zm0 9h16v5H4zm3-6h1m-1 9h1", stageIcons[1]];
const modelIcons = ["M6 4h8l4 4v12H6zm8 0v5h4M9 13h6m-6 3h6", "M20 9a8 8 0 0 0-13-3L4 9m0-5v5h5m-5 6a8 8 0 0 0 13 3l3-3m0 5v-5h-5", "M4 6h16M4 12h16M4 18h16m-9-14v4m5 2v4m-8 2v4"];

function Icon({ path }: { path: string }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

function Lifecycle({ locale }: { locale: Locale }) {
  const label = localize(locale);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const stage = lifecycle[active];
  const pathEnd = hovered ?? active;

  return (
    <section className={about.lifecycle} aria-labelledby="lifecycle-title">
      <header className={about.panelHeader}>
        <div>
          <h2 id="lifecycle-title">{label(["The data lifecycle", "Ciclul de viață al datelor"])}</h2>
          <p>{label(["Illustrative architecture. Select a stage to explore its tools and demos.", "Arhitectură ilustrativă. Selectează o etapă pentru a vedea instrumentele și demo-urile."])}</p>
        </div>
      </header>
      <ol className={about.stageList} onPointerLeave={() => setHovered(null)}>
        {lifecycle.map((item, index) => (
          <li key={item.id} data-path={index <= pathEnd} data-connected={index < pathEnd}>
            <button type="button" aria-controls="lifecycle-details" aria-pressed={active === index}
              onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(index); }}
              onClick={() => { setActive(index); setHovered(null); }}>
              <span className={about.stageIcon}><Icon path={stageIcons[index]} /></span>
              <span>{label(item.label)}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className={about.stageDetails} id="lifecycle-details">
        <div className={about.stageSummary} aria-live="polite" aria-atomic="true">
          <h3>{label(stage.label)}</h3>
          <p>{label(stage.description)}</p>
          <ul aria-label={label(ui.stack)}>{stage.tools.map(tool => <li key={tool} className={style.diagramTool}><ArchitectureMark tool={tool.replace(/^Microsoft Power BI$/, "Power BI")} />{tool}</li>)}</ul>
        </div>
        <ul className={about.stageLinks} aria-label={label(["Related demos", "Demo-uri relevante"])}>
          {stage.projects.map(project => (
            <li key={project}><Link href={`/showroom/${project}`} prefetch={false}>{label(cases[project].title)}</Link></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AboutPage({ locale }: { locale: Locale }) {
  const label = localize(locale);

  return (
    <div className={`${style.wrap} ${about.page}`}>
      <header className={about.hero}>
        <div>
          <h1>{label(aboutHeadline)}</h1>
          <p>{label(aboutIntro)}</p>
        </div>
        <dl className={about.indicators}>
          <div><dt>{label(["Years of professional experience", "Ani de experiență profesională"])}</dt><dd>6+</dd></div>
          <div><dt>{label(["Independent consulting", "Consultanță independentă"])}</dt><dd>B2B</dd></div>
        </dl>
      </header>

      <section aria-labelledby="consultant-title" className={style.sectionIntro}>
        <p className={style.eyebrow}>{label(["Independent expertise", "Expertiză independentă"])}</p>
        <h2 id="consultant-title">{label(["The consultant behind ALVOREM", "Consultantul din spatele ALVOREM"])}</h2>
        <p>{label(["Work directly with an independent senior data and BI specialist with 6+ years of professional experience. The focus is enterprise reporting, semantic modelling, source-to-target reconciliation, and maintaining existing analytics platforms.", "Lucrezi direct cu un specialist senior independent în date și BI, cu peste 6 ani de experiență profesională. Ariile principale sunt raportarea enterprise, modelarea semantică, reconcilierea sursă–destinație și mentenanța platformelor de analiză existente."])}</p>
      </section>

      <Lifecycle locale={locale} />

      <section aria-labelledby="capabilities-title">
        <h2 id="capabilities-title">{label(["Capabilities", "Competențe"])}</h2>
        <div className={about.bento}>
          {capabilities.map(({ title, area, description, project }, index) => (
            <article key={project}>
              <Icon path={capabilityIcons[index]} />
              <div>
                <p className={about.capabilityLabel}>{label(title)}</p>
                <h3>{label(area)}</h3>
                <p>{label(description)}</p>
                <Link href={`/showroom/${project}`} prefetch={false} aria-label={`${label(ui.open)} · ${label(area)}`}>{label(ui.open)}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="delivery-title">
        <h2 id="delivery-title">{label(["How ALVOREM works", "Cum lucrează ALVOREM"])}</h2>
        <ol className={about.delivery}>
          {delivery.map(([title, description]) => (
            <li key={title[0]}><span aria-hidden="true" /><h3>{label(title)}</h3><p>{label(description)}</p></li>
          ))}
        </ol>
      </section>

      <section className={about.collaboration} aria-labelledby="collaboration-title">
        <header>
          <div>
            <h2 id="collaboration-title">{label(["Ways to collaborate", "Modele de colaborare"])}</h2>
            <p>{label(["Flexible B2B engagements across Europe.", "Colaborări B2B flexibile în Europa."])}</p>
          </div>
          <Link className={style.primary} href="/contact">{label(ui.discuss)}</Link>
        </header>
        <ul>
          {collaboration.map(([title, description], index) => (
            <li key={title[0]}><Icon path={modelIcons[index]} /><div><h3>{label(title)}</h3><p>{label(description)}</p></div></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
