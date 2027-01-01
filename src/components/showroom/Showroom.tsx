"use client";

import Link from "./ShowroomLink";
import { tagline } from "@/components/business/copy";
import { Phase5Contact, Phase5Showroom } from "@/components/phase5/CommercialPages";
import { Icon } from "@/components/phase5/Visuals";
import { solutions, talk } from "@/components/phase5/copy";
import phase5 from "@/components/phase5/phase5.module.css";
import { useEffect, useRef, useState } from "react";
import { seoCopy } from "@/lib/showroom-seo-copy";
import { localizedPath, showroomPath } from "@/lib/showroom-paths";
import { useLocale } from "@/components/LocaleProvider";
import { cases, ui } from "./content";
import { ArchitectureMark } from "./ArchitectureMark";
import { Dashboard } from "./Dashboard";
import { ThemeSelector } from "./ThemeSelector";
import { localize as labels, navigation, siteCopy, type ShowroomPage } from "./site-copy";
import { demoService, type ContactService } from "@/lib/showroom-contact-options";
import { type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

const primaryPages = navigation.filter(item => !["industries", "audit", "partnerships"].includes(item.page));

function Brand({ home }: { home: string }) {
  return <Link className={phase5.brand} href="/" aria-label={`ALVOREM · ${home}`}>
    {/* Approved outlines remain crisp at all pixel densities. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" aria-hidden="true" width="210" height="38" src="/brand/phase5/wordmark-light.svg" />
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt="" aria-hidden="true" width="210" height="38" src="/brand/phase5/wordmark-dark.svg" />
  </Link>;
}

function Header({ locale, page, isDemo }: { locale: Locale; page?: ShowroomPage; isDemo: boolean }) {
  const label = labels(locale);
  const { setLocale, routeLocale } = useLocale();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);
  const menuLabel = label(["Menu", "Meniu"]);
  useEffect(() => {
    if (menuOpen) menu.current?.querySelector("a")?.focus({ preventScroll: true });
  }, [menuOpen]);
  function changeLanguage(next: Locale) {
    setMenuOpen(false);
    setLocale(next);
    if (routeLocale && routeLocale !== next) {
      const current = showroomPath(window.location.pathname);
      if (current) window.location.assign(localizedPath(current.base, next) + window.location.search + window.location.hash);
    }
  }
  return (
    <header className={`${style.header} ${phase5.siteHeader}`} onKeyDown={event => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className={`${style.wrap} ${style.headerInside}`}>
        <Brand home={label(ui.top)} />
        <nav ref={menu} id="site-navigation" aria-label={label(ui.navLabel)} className={style.navigation} data-open={menuOpen}>
          {primaryPages.map(({ page: item, href, label: text }) => (
            <Link href={href} key={item} onClick={() => setMenuOpen(false)} aria-current={page === item ? isDemo ? "true" : "page" : undefined}>{label(text)}</Link>
          ))}
        </nav>
        <div className={style.headerTools}>
          <ThemeSelector locale={locale} />
          <div className={style.language} role="group" aria-label={label(ui.language)}>
            <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => changeLanguage("en")}>EN</button>
            <button type="button" lang="ro" aria-pressed={locale === "ro"} onClick={() => changeLanguage("ro")}>RO</button>
          </div>
          <button ref={menuButton} className={style.menuButton} type="button" aria-label={menuLabel} data-menu-toggle
            aria-controls="site-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <Icon name={menuOpen ? "close" : "menu"} />
            <span>{menuLabel}</span>
          </button>
          <Link className={`${phase5.primary} ${phase5.headerCTA}`} href="/contact#book">{label(talk)}<Icon name="arrow" /></Link>
        </div>
      </div>
    </header>
  );
}

function Footer({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <footer className={phase5.footer}>
      <div className={phase5.footerInner}>
        <div><Brand home={label(ui.top)}/><p>{tagline}</p></div>
        <div className={phase5.footerGroup}><strong>{label(["Solutions","Soluții"])}</strong>
          {solutions.map(solution=><Link key={solution.id} href={`/solutions#${solution.id}`}>{label(solution.title)}</Link>)}
        </div>
        <div className={phase5.footerGroup}><strong>{label(["Company","Companie"])}</strong>
          <Link href="/about">{label(["About ALVOREM","Despre ALVOREM"])}</Link>
          <Link href="/showroom">Showroom</Link>
          <Link href="/pricing">{label(["Prices","Prețuri"])}</Link>
          <Link href="/partnerships">{label(["Partnerships","Parteneriate"])}</Link>
          <Link href="/industries">{label(["Industries","Industrii"])}</Link>
          <Link href="/contact">{label(ui.contact)}</Link>
        </div>
        <div className={phase5.footerGroup}><strong>{label(["Legal","Informații legale"])}</strong>
          <Link href="/privacy">{label(["Privacy policy","Politica de confidențialitate"])}</Link>
          <Link href="/legal">{label(["Legal information","Informații legale"])}</Link>
        </div>
      </div>
    </footer>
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

export function Showroom({ page = "home", project, service, commercial, children, featuredDemo }: { page?: ShowroomPage; project?: ProjectId; service?: ContactService; commercial?: boolean; children?: React.ReactNode; featuredDemo?: boolean }) {
  const { locale, routeLocale } = useLocale();
  const label = labels(locale);
  const currentPage = project || featuredDemo ? "showroom" : page;
  const path = project ? `/showroom/${project}` : navigation.find(item => item.page === currentPage)!.href;
  useEffect(() => { if (!routeLocale && !children) document.title = seoCopy(path, locale).title; }, [path, locale, routeLocale, children]);

  return (
    <div className={style.site} data-b2b-showroom data-no-translate>
      <a className={style.skip} href="#showroom-content">{label(ui.skip)}</a>
      <Header locale={locale} page={currentPage} isDemo={Boolean(project) || Boolean(featuredDemo)} />
      <main id="showroom-content" tabIndex={-1}>
        {children ?? (project ? <Project key={project} project={project} locale={locale} /> : page === "contact" ? <Phase5Contact locale={locale} service={service} commercial={Boolean(commercial)} /> : <Phase5Showroom locale={locale} />)}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
