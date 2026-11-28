"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/LocaleProvider";
import { cases, services, stack, ui } from "./content";
import { Dashboard } from "./Dashboard";
import { TrendChart } from "./charts";
import { defaultFilters, filterRows, formatValue, groupMetric, models, monthName, months, projectIds, type Locale, type ProjectId } from "./model";
import style from "./showroom.module.css";

const labels = (locale: Locale) => (pair: readonly [string, string]) => pair[locale === "en" ? 0 : 1];

function Brand({ home }: { home: string }) {
  return <Link className={style.brand} href="/" aria-label={`ALVOREM · ${home}`}><i aria-hidden="true" />ALVOREM</Link>;
}

function Header({ locale }: { locale: Locale }) {
  const label = labels(locale);
  const { setLocale } = useLocale();
  return (
    <header className={style.header}>
      <div className={`${style.wrap} ${style.headerInside}`}>
        <Brand home={label(ui.top)} />
        <nav aria-label={label(ui.navLabel)} className={style.navigation}>
          {ui.nav.map(([en, ro, anchor]) => <Link href={`/#${anchor}`} key={anchor}>{label([en, ro])}</Link>)}
        </nav>
        <div className={style.headerTools}>
          <div className={style.language} role="group" aria-label={label(ui.language)}>
            <button type="button" lang="en" aria-pressed={locale === "en"} onClick={() => setLocale("en")}>EN</button>
            <button type="button" lang="ro" aria-pressed={locale === "ro"} onClick={() => setLocale("ro")}>RO</button>
          </div>
          <Link className={style.navContact} href="/#contact">{label(ui.contact)}</Link>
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
        <a href="mailto:hello@alvorem.ro">hello@alvorem.ro</a>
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

function MiniChart({ project }: { project: ProjectId }) {
  const model = models[project];
  const points = groupMetric(filterRows(project, defaultFilters), "month", months.map((_, index) => index), model.measures[model.summary]);
  const maximum = Math.max(1, ...points.map(point => Math.abs(point.value ?? 0)));
  return (
    <div className={style.miniChart} aria-hidden="true">
      {points.map(({ key, value }) => (
        <i key={key} data-negative={(value ?? 0) < 0 || undefined} style={{ "--height": `${(Math.abs(value ?? 0) / maximum) * 100}%` } as CSSProperties} />
      ))}
    </div>
  );
}

const email = "hello@alvorem.ro";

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
              <Link className={style.primary} href="#showroom">{label(ui.explore)}</Link>
              <Link className={style.secondary} href="#contact">{label(ui.discuss)}</Link>
            </div>
            <p className={style.location}>{label(ui.location)}</p>
          </div>
          <Featured locale={locale} />
        </div>
      </section>
      <section className={`${style.wrap} ${style.section}`} id="showroom">
        <div className={style.sectionIntro}>
          <p className={style.eyebrow}><span />{label(ui.showcase)}</p>
          <h2>{label(ui.showcaseTitle)}</h2>
          <p>{label(ui.showcaseIntro)}</p>
        </div>
        <div className={style.projects}>
          {projectIds.map(project => {
            const item = cases[project];
            return (
              <Link className={style.projectCard} href={`/showroom/${project}`} prefetch={false} key={project} data-project={project}>
                <div className={style.cardTop}><span>{label(item.area)}</span></div>
                <div className={style.cardGraphic}><MiniChart project={project} /></div>
                <div className={style.cardBody}>
                  <h3>{label(item.title)}</h3>
                  <p>{label(item.short)}</p>
                  <span className={style.cardAction}>{label(ui.open)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
      <section className={style.band}>
        <div className={`${style.wrap} ${style.section} ${style.split}`} id="services">
          <div className={style.sectionIntro}>
            <p className={style.eyebrow}><span />{label(ui.services)}</p>
            <h2>{label(ui.servicesTitle)}</h2>
            <p>{label(ui.servicesIntro)}</p>
          </div>
          <ul className={style.serviceList}>
            {services.map(([title, description]) => (
              <li key={title[0]}><h3>{label(title)}</h3><p>{label(description)}</p></li>
            ))}
          </ul>
        </div>
      </section>
      <section className={`${style.wrap} ${style.section}`} id="stack">
        <div className={style.sectionIntro}>
          <p className={style.eyebrow}><span />{label(ui.stack)}</p>
          <h2>{label(ui.stackTitle)}</h2>
        </div>
        <div className={style.stackGrid}>
          {stack.map(group => (
            <section key={group.label[0]}>
              <h3>{label(group.label)}</h3>
              <ul>{group.tools.map(tool => <li key={tool}>{tool}</li>)}</ul>
            </section>
          ))}
        </div>
      </section>
      <section className={style.band}>
        <div className={`${style.wrap} ${style.section} ${style.split} ${style.about}`} id="about">
          <div className={style.sectionIntro}>
            <p className={style.eyebrow}><span />{label(ui.about)}</p>
            <h2>{label(ui.aboutTitle)}</h2>
            <p>{label(ui.aboutRole)}</p>
          </div>
          <div>
            <p className={style.aboutBody}>{label(ui.aboutBody)}</p>
            <p className={style.engagement}>{label(ui.engagement)}</p>
            <p>{label(ui.terms)}</p>
          </div>
        </div>
      </section>
      <section className={`${style.wrap} ${style.section}`} id="contact">
        <div className={style.contact}>
          <div className={style.sectionIntro}>
            <p className={style.eyebrow}><span />{label(ui.contact)}</p>
            <h2>{label(ui.contactTitle)}</h2>
            <p>{label(ui.contactBody)}</p>
          </div>
          <a className={style.primary} href={`mailto:${email}?subject=${encodeURIComponent(label(ui.subject))}`}>{email}</a>
        </div>
      </section>
    </>
  );
}

function Project({ project, locale }: { project: ProjectId; locale: Locale }) {
  const study = cases[project];
  const label = labels(locale);
  return (
    <article className={`${style.wrap} ${style.detail}`} data-project={project}>
      <Link className={style.back} href="/#showroom">{label(ui.back)}</Link>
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
        <Link className={style.secondary} href="/#showroom">{label(ui.back)}</Link>
        <Link className={style.primary} href="/#contact">{label(ui.discuss)}</Link>
      </div>
    </article>
  );
}

export function Showroom({ project }: { project?: ProjectId }) {
  const { locale } = useLocale();
  const label = labels(locale);

  const title = project ? `${label(cases[project].title)} · ALVOREM` : `ALVOREM · ${label(ui.studio)}`;
  useEffect(() => { document.title = title; }, [title]);

  return (
    <div className={style.site} data-b2b-showroom data-no-translate>
      <a className={style.skip} href="#showroom-content">{label(ui.skip)}</a>
      <Header locale={locale} />
      <main id="showroom-content" tabIndex={-1}>
        {project ? <Project key={project} project={project} locale={locale} /> : <Landing locale={locale} />}
      </main>
      <Footer locale={locale} />
    </div>
  );
}
