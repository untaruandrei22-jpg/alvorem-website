"use client";

import Link from "./ShowroomLink";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cases, ui } from "./content";
import { projectIds, type Locale } from "./model";
import { ProjectPreview } from "./ProjectPreview";
import { localize } from "./site-copy";
import style from "./showroom.module.css";

const motionPreference = "(prefers-reduced-motion: reduce)";
function watchMotion(update: () => void) {
  const query = window.matchMedia(motionPreference);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export function HeroShowcase({ locale }: { locale: Locale }) {
  const label = localize(locale);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useSyncExternalStore(watchMotion, () => window.matchMedia(motionPreference).matches, () => true);
  const project = projectIds[index];
  const rotating = !(reduced || paused || hovered || focused);

  useEffect(() => {
    if (!rotating) return;
    const interval = window.setInterval(() => setIndex(current => (current + 1) % projectIds.length), 6500);
    return () => window.clearInterval(interval);
  }, [rotating]);

  function select(next: number) {
    setIndex((next + projectIds.length) % projectIds.length);
    setPaused(true);
  }

  return (
    <section className={style.featured} aria-label={label(["Featured demonstrations", "Demonstrații în prim-plan"])}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
      <div id="featured-demo" aria-live={rotating ? "off" : "polite"}>
        <div className={style.showcaseSlide} key={project} data-project={project}>
          <div className={style.featuredTop}>
            <h2>{label(cases[project].title)}</h2>
            <span className={style.dataBadge}>{label(ui.synthetic)}</span>
          </div>
          <ProjectPreview project={project} locale={locale} />
          <div className={style.featuredFooter}>
            <Link prefetch={false} href={`/showroom/${project}`} aria-label={`${label(ui.open)} · ${label(cases[project].title)}`}>{label(ui.open)}</Link>
            <span aria-label={label(["Slide position", "Poziția în carusel"])}>{index + 1} / {projectIds.length}</span>
          </div>
        </div>
      </div>
      <div className={style.showcaseControls} role="group" aria-label={label(["Showcase controls", "Comenzi pentru demonstrații"])}>
        <button type="button" aria-controls="featured-demo" aria-label={label(["Previous demo", "Demo anterior"])} onClick={() => select(index - 1)}>‹</button>
        <div className={style.showcaseDots}>
          {projectIds.map((item, position) => <button type="button" key={item} aria-controls="featured-demo"
            aria-label={label(cases[item].title)} aria-current={position === index ? "true" : undefined}
            onClick={() => select(position)}><span /></button>)}
        </div>
        <button type="button" aria-controls="featured-demo" aria-label={label(["Next demo", "Demo următor"])} onClick={() => select(index + 1)}>›</button>
        {!reduced && <button type="button" className={style.showcasePause} aria-controls="featured-demo"
          onClick={() => setPaused(value => !value)} aria-label={label(paused ? ["Resume showcase", "Reia demonstrațiile"] : ["Pause showcase", "Oprește demonstrațiile"])}>{paused ? "▶" : "Ⅱ"}</button>}
      </div>
    </section>
  );
}
