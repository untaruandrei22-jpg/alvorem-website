"use client";

import Link from "./ShowroomLink";
import { Phase5Showroom } from "@/components/phase5/CommercialPages";
import { useEffect } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import siteStyles from "@/components/site/site.module.css";
import { seoCopy } from "@/lib/showroom-seo-copy";
import { useLocale } from "@/components/LocaleProvider";
import { cases, ui } from "./content";
import { ArchitectureMark } from "./ArchitectureMark";
import { Dashboard } from "./Dashboard";
import { localize as labels, navigation, siteCopy, type ShowroomPage } from "./site-copy";
import { demoService } from "@/lib/showroom-contact-options";
import { type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

function Project({ project, locale }: { project: ProjectId; locale: Locale }) {
  const study = cases[project];
  const diagramTools: Partial<Record<ProjectId, Record<number, string[]>>> = {
    executive: { 1: ["BigQuery"], 3: ["Power BI"] },
    procurement: { 3: ["Power BI"] },
    migration: { 1: ["BigQuery", "dbt"] },
    finance: { 1: ["Python"], 3: ["Power BI"] },
  };

  const label = labels(locale);
  return (
    <article className={`${style.wrap} ${style.detail}`} data-project={project}>
      <Link className={style.back} href="/showroom">{label(ui.back)}</Link>
      <header className={style.detailHeader}>
        <p className={style.eyebrow}><span />{label(study.area)}</p>
        <h1>{label(study.title)}</h1>
        <p>{label(study.short)}</p>
        <p className={style.demoHint}>{label(["Synthetic demonstration", "Demonstrație cu date sintetice"])}</p>
        <ul className={style.toolTags}>{study.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
      </header>
      <Dashboard project={project} locale={locale} />
      <div className={style.caseNotes}>
        {([[ui.businessProblem, study.problem], [ui.technicalSolution, study.solution], [ui.commercialValue, study.value]] as const).map(([title, description]) => (
          <section key={title[0]}><h2>{label(title)}</h2><p>{label(description)}</p></section>
        ))}
      </div>
      <section className={style.architecture}>
        <h2>{label(ui.architecture)}</h2>
        <ol>
          {study.architecture.map((stage, index) => (
            <li key={stage[0]}><span>{label(ui.architectureSteps[index])}</span><strong>{diagramTools[project]?.[index]?.map(tool => <ArchitectureMark key={tool} tool={tool} />)}{label(stage)}</strong></li>
          ))}
        </ol>
      </section>
      <div className={style.detailContact}>
        <Link className={style.secondary} href="/showroom">{label(ui.back)}</Link>
        <Link className={style.primary} href={`/contact?service=${demoService[project]}#message`}>
          {label(siteCopy.projectContact[project])}
        </Link>
      </div>
    </article>
  );
}

export function Showroom({ page = "showroom", project, children, featuredDemo }: { page?: ShowroomPage; project?: ProjectId; children?: React.ReactNode; featuredDemo?: boolean }) {
  const { locale, routeLocale } = useLocale();
  const label = labels(locale);
  const currentPage = project || featuredDemo ? "showroom" : page;
  const path = project ? `/showroom/${project}` : navigation.find(item => item.page === currentPage)!.href;
  useEffect(() => { if (!routeLocale && !children) document.title = seoCopy(path, locale).title; }, [path, locale, routeLocale, children]);

  return (
    <div className={style.site} data-b2b-showroom data-no-translate>
      <a className={style.skip} href="#showroom-content">{label(ui.skip)}</a>
      <div className={siteStyles.chromeFrame}><SiteHeader locale={locale} /></div>
      <main id="showroom-content" tabIndex={-1}>
        {children ?? (project ? <Project key={project} project={project} locale={locale} /> : <Phase5Showroom locale={locale} />)}
      </main>
      <div className={siteStyles.chromeFrame}><SiteFooter locale={locale} /></div>
    </div>
  );
}
