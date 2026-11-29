"use client";

import Link from "./ShowroomLink";
import { useEffect } from "react";
import { seoCopy } from "@/lib/showroom-seo-copy";
import { localizedPath, showroomPath } from "@/lib/showroom-paths";
import { useLocale } from "@/components/LocaleProvider";
import { cases, ui } from "./content";
import { ArchitectureMark } from "./ArchitectureMark";
import { Dashboard } from "./Dashboard";
import { ContactForm } from "./ContactForm";
import { TechnologyMarquee } from "./TechnologyMarquee";
import { localize as labels, navigation, siteCopy, type ShowroomPage } from "./site-copy";
import { HeroShowcase } from "./HeroShowcase";
import { ProjectPreview } from "./ProjectPreview";
import { AboutPage } from "./AboutDetails";
import { demoService, type ContactService } from "@/lib/showroom-contact-options";
import { projectIds, type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

function Brand({ home }: { home: string }) {
  return <Link className={style.brand} href="/" aria-label={`ALVOREM · ${home}`}><i aria-hidden="true" />ALVOREM</Link>;
}

function Header({ locale, page, isDemo }: { locale: Locale; page?: ShowroomPage; isDemo: boolean }) {
  const label = labels(locale);
  const { setLocale, routeLocale } = useLocale();
  function changeLanguage(next: Locale) {
    setLocale(next);
    if (routeLocale && routeLocale !== next) {
      const current = showroomPath(window.location.pathname);
      if (current) window.location.assign(localizedPath(current.base, next) + window.location.search + window.location.hash);
    }
  }
  return (
    <header className={style.header}>
      <div className={`${style.wrap} ${style.headerInside}`}>
        <Brand home={label(ui.top)} />
        <nav aria-label={label(ui.navLabel)} className={style.navigation}>
          {navigation.map(({ page: item, href, label: text }) => (
            <Link href={href} key={item} aria-current={page === item ? isDemo ? "true" : "page" : undefined}>{label(text)}</Link>
          ))}
        </nav>
        <div className={style.headerTools}>
          <div className={style.language} role="group" aria-label={label(ui.language)}>
            <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => changeLanguage("en")}>EN</button>
            <button type="button" lang="ro" aria-pressed={locale === "ro"} onClick={() => changeLanguage("ro")}>RO</button>
          </div>
        </div>
      </div>
    </header>
  );
}

function Footer({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <footer className={style.footer}>
      <div className={`${style.wrap} ${style.footerInside}`}>
        <Brand home={label(ui.top)} />
        <p>{label(ui.studio)}</p>
        <div className={style.footerLinks}><Link href="/contact">{label(ui.contact)}</Link><Link href={localizedPath("/privacy", locale)}>{label(["Privacy", "Confidențialitate"])}</Link><Link href={localizedPath("/legal", locale)}>{label(["Legal", "Informații legale"])}</Link></div>
      </div>
    </footer>
  );
}

function ProjectGrid({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <div className={style.projects}>
      {projectIds.map(project => {
        const item = cases[project];
        return (
          <Link className={style.projectCard} href={`/showroom/${project}`} prefetch={false} key={project} data-project={project}>
            <span className={style.cardTop}>{label(item.area)}</span>
            <ProjectPreview project={project} locale={locale} />
            <div className={style.cardBody}>
              <h3>{label(item.title)}</h3>
              <p>{label(item.short)}</p>
              <ul className={style.cardTools}>{item.tools.slice(0, 2).map(tool => <li key={tool}>{tool}</li>)}</ul>
              <span className={style.cardAction}>{label(ui.open)}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

function ProjectInvitation({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <section className={style.contact}>
      <div className={style.sectionIntro}>
        <h2>{label(siteCopy.engageTitle)}</h2>
        <p>{label(siteCopy.engageCopy)}</p>
      </div>
      <Link className={style.primary} href="/contact">{label(ui.discuss)}</Link>
    </section>
  );
}

function Landing({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <>
      <section className={style.hero} id="home">
        <div className={`${style.wrap} ${style.heroInside}`}>
          <div className={style.heroCopy}>
            <p className={style.eyebrow}><span />{label(ui.studio)}</p>
            <h1>{label(ui.headline)}<br /><em>{label(ui.headlineAccent)}</em></h1>
            <p className={style.pitch}>{label(ui.pitch)}</p>
            <div className={style.heroActions}>
              <Link className={style.primary} href="/showroom">{label(ui.explore)}</Link>
              <Link className={style.secondary} href="/contact">{label(ui.discuss)}</Link>
            </div>
          </div>
          <HeroShowcase locale={locale} />
        </div>
      </section>
      <section className={`${style.wrap} ${style.section} ${style.homeProjects}`} id="showroom">
        <div className={style.sectionIntro}>
          <h2>{label(ui.showcaseTitle)}</h2>
          <p>{label(ui.showcaseIntro)}</p>
        </div>
        <ProjectGrid locale={locale} />
      </section>
      <TechnologyMarquee locale={locale} />
      <div className={`${style.wrap} ${style.section}`}><ProjectInvitation locale={locale} /></div>
    </>
  );
}

function Listing({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <div className={`${style.wrap} ${style.section} ${style.innerPage}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{label(siteCopy.showroomTitle)}</h1>
        <p>{label(siteCopy.showroomIntro)}</p>
      </header>
      <ProjectGrid locale={locale} />
      <div className={style.pageEnd}><ProjectInvitation locale={locale} /></div>
    </div>
  );
}

function Contact({ locale, service, commercial = false }: { locale: Locale; service?: ContactService; commercial?: boolean }) {
  const label = labels(locale);
  return (
    <div className={`${style.wrap} ${style.section} ${style.innerPage} ${style.contactPage}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{label(ui.discuss)}</h1>
        <p>{label(siteCopy.contactIntro)}</p>
        <p className={style.location}>{label(ui.engagement)}</p>
        <p>{label(["Prefer email? ", "Preferi emailul? "])}<a className={style.back} href="mailto:hello@alvorem.ro">hello@alvorem.ro</a></p>
      </header>
      <ContactForm key={service} locale={locale} service={service} commercial={commercial} />
    </div>
  );
}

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
        <Link className={style.primary} href={`/contact?service=${demoService[project]}`}>
          {label(siteCopy.projectContact[project])}
        </Link>
      </div>
    </article>
  );
}

const pages = { home: Landing, showroom: Listing, about: AboutPage, contact: Contact };

export function Showroom({ page = "home", project, service, commercial, children }: { page?: ShowroomPage; project?: ProjectId; service?: ContactService; commercial?: boolean; children?: React.ReactNode }) {
  const { locale, routeLocale } = useLocale();
  const label = labels(locale);
  const currentPage = project ? "showroom" : page;
  const path = project ? `/showroom/${project}` : navigation.find(item => item.page === currentPage)!.href;
  useEffect(() => { if (!routeLocale && !children) document.title = seoCopy(path, locale).title; }, [path, locale, routeLocale, children]);
  const Page = pages[page];

  return (
    <div className={style.site} data-b2b-showroom data-no-translate>
      <a className={style.skip} href="#showroom-content">{label(ui.skip)}</a>
      <Header locale={locale} page={children ? undefined : currentPage} isDemo={Boolean(project)} />
      <main id="showroom-content" tabIndex={-1}>
        {children ?? (project ? <Project key={project} project={project} locale={locale} /> : <Page locale={locale} service={service} commercial={commercial} />)}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
