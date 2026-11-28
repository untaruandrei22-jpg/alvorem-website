"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { cases, services, stack, ui } from "./content";
import { Dashboard } from "./Dashboard";
import { ContactForm } from "./ContactForm";
import { TechnologyMarquee } from "./TechnologyMarquee";
import { localize as labels, navigation, siteCopy, type ShowroomPage } from "./site-copy";
import { TrendChart } from "./charts";
import { defaultFilters, filterRows, formatValue, groupMetric, models, monthName, months, projectIds, type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

function Brand({ home }: { home: string }) {
  return <Link className={style.brand} href="/" aria-label={`ALVOREM · ${home}`}><i aria-hidden="true" />ALVOREM</Link>;
}

function Header({ locale, page, isDemo }: { locale: Locale; page: ShowroomPage; isDemo: boolean }) {
  const label = labels(locale);
  const { setLocale } = useLocale();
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
            <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
            <button type="button" lang="ro" aria-pressed={locale === "ro"} onClick={() => setLocale("ro")}>RO</button>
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
        <p>{label(ui.location)}</p>
        <Link href="/contact">{label(ui.contact)}</Link>
      </div>
    </footer>
  );
}

function Featured({ locale }: { locale: Locale }) {
  const label = labels(locale);
  const [month, setMonth] = useState<12 | 6>(12);
  const model = models.executive;
  const study = cases.executive;
  const rows = filterRows("executive", { ...defaultFilters, month });
  const points = groupMetric(rows, "month", months.map((_, index) => index).slice(-month), model.measures[0])
    .map(point => ({ ...point, label: monthName(point.key, locale) }));

  return (
    <section className={style.featured} aria-labelledby="featured-demo">
      <div className={style.featuredTop}>
        <div>
          <p className={style.eyebrow}><span />{label(ui.demonstration)}</p>
          <h2 id="featured-demo">{label(study.area)}</h2>
        </div>
        <span className={style.dataBadge}>{label(ui.synthetic)}</span>
      </div>
      <div className={style.featuredMetrics}>
        {model.measures.slice(0, 3).map((measure, index) => (
          <div key={index}>
            <p>{label(study.measures[index].label)}</p>
            <strong>{formatValue(measure.calculate(rows), measure.format, locale, true)}</strong>
          </div>
        ))}
      </div>
      <div className={style.featuredChart}>
        <div className={style.featuredChartHead}>
          <p>{label(study.measures[0].label)} <span>· 2025</span></p>
          <div className={style.periodToggle} role="group" aria-label={label(ui.period)}>
            {[12, 6].map(period => (
              <button key={period} type="button" aria-pressed={month === period} aria-label={label(ui.periods[period === 12 ? 0 : 1])} onClick={() => setMonth(period === 12 ? 12 : 6)}>{period}M</button>
            ))}
          </div>
        </div>
        <TrendChart data={points} format="eur" locale={locale} name={label(study.measures[0].label)} featured />
      </div>
      <div className={style.featuredFooter}>
        <span>Power BI · BigQuery</span>
        <Link href="/showroom/executive" prefetch={false}>{label(ui.open)}</Link>
      </div>
    </section>
  );
}

function DashboardThumbnail({ project, locale }: { project: ProjectId; locale: Locale }) {
  const label = labels(locale);
  const model = models[project];
  const rows = filterRows(project, defaultFilters);
  const points = groupMetric(rows, "month", months.map((_, index) => index), model.measures[model.summary]);
  const maximum = Math.max(1, ...points.map(point => Math.abs(point.value ?? 0)));
  return (
    <div className={style.cardGraphic} aria-hidden="true">
      <div className={style.thumbnailMetrics}>
        {model.measures.slice(0, 2).map((measure, index) => (
          <div key={index}>
            <span>{label(cases[project].measures[index].label)}</span>
            <strong>{formatValue(measure.calculate(rows), measure.format, locale, true)}</strong>
          </div>
        ))}
      </div>
      <div className={style.miniChart}>
        {points.map(({ key, value }) => (
          <i key={key} data-negative={(value ?? 0) < 0 || undefined} style={{ "--height": `${(Math.abs(value ?? 0) / maximum) * 100}%` } as CSSProperties} />
        ))}
      </div>
    </div>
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
            <DashboardThumbnail project={project} locale={locale} />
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
            <p className={style.location}>{label(ui.location)}</p>
          </div>
          <Featured locale={locale} />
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

function About({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <div className={`${style.wrap} ${style.section} ${style.innerPage}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{label(siteCopy.aboutTitle)}</h1>
        <p>{label(siteCopy.aboutIntro)}</p>
      </header>
      <section className={`${style.split} ${style.aboutSection}`}>
        <div className={style.sectionIntro}><h2>{label(siteCopy.experience)}</h2><p>{label(ui.servicesIntro)}</p></div>
        <ul className={style.serviceList}>
          {services.map(([title, description]) => (
            <li key={title[0]}><h3>{label(title)}</h3><p>{label(description)}</p></li>
          ))}
        </ul>
      </section>
      <section className={style.aboutSection}>
        <div className={style.sectionIntro}><h2>{label(ui.stackTitle)}</h2></div>
        <div className={style.stackGrid}>
          {stack.map(group => <section key={group.label[0]}><h3>{label(group.label)}</h3><ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul></section>)}
        </div>
      </section>
      <div className={style.pageEnd}><ProjectInvitation locale={locale} /></div>
    </div>
  );
}

function Contact({ locale }: { locale: Locale }) {
  const label = labels(locale);
  return (
    <div className={`${style.wrap} ${style.section} ${style.innerPage} ${style.contactPage}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{label(ui.discuss)}</h1>
        <p>{label(siteCopy.contactIntro)}</p>
        <p className={style.location}>{label(ui.engagement)}</p>
      </header>
      <ContactForm locale={locale} />
    </div>
  );
}

function Project({ project, locale }: { project: ProjectId; locale: Locale }) {
  const study = cases[project];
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
            <li key={stage[0]}><span>{label(ui.architectureSteps[index])}</span><strong>{label(stage)}</strong></li>
          ))}
        </ol>
      </section>
      <div className={style.detailContact}>
        <Link className={style.secondary} href="/showroom">{label(ui.back)}</Link>
        <Link className={style.primary} href="/contact">{label(ui.discuss)}</Link>
      </div>
    </article>
  );
}

const pages = { home: Landing, showroom: Listing, about: About, contact: Contact };

export function Showroom({ page = "home", project }: { page?: ShowroomPage; project?: ProjectId }) {
  const { locale } = useLocale();
  const label = labels(locale);
  const currentPage = project ? "showroom" : page;
  const title = project ? label(cases[project].title) : label(navigation.find(item => item.page === currentPage)!.label);
  useEffect(() => { document.title = `${title} · ALVOREM`; }, [title]);
  const Page = pages[page];

  return (
    <div className={style.site} data-b2b-showroom data-no-translate>
      <a className={style.skip} href="#showroom-content">{label(ui.skip)}</a>
      <Header locale={locale} page={currentPage} isDemo={Boolean(project)} />
      <main id="showroom-content" tabIndex={-1}>
        {project ? <Project key={project} project={project} locale={locale} /> : <Page locale={locale} />}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
