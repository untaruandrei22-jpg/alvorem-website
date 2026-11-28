"use client";

import { useState } from "react";
import Image from "next/image";
import { ui } from "./content";
import { localize, siteCopy } from "./site-copy";
import type { Locale } from "./model";
import { technologies } from "./technology-visuals";
import style from "./showroom.module.css";

export function TechnologyMarquee({ locale }: { locale: Locale }) {
  const label = localize(locale);
  const [paused, setPaused] = useState(false);
  return (
    <section className={style.techSection} aria-labelledby="technology-heading">
      <div className={style.techHeader}>
        <h2 id="technology-heading">{label(ui.stack)}</h2>
        <button className={style.motionButton} type="button" onClick={() => setPaused(value => !value)}>
          {label(paused ? siteCopy.resume : siteCopy.pause)}
        </button>
      </div>
      <div className={style.marquee} data-paused={paused}>
        <div className={style.marqueeTrack}>
          {[false, true].map(copy =>
            <ul key={String(copy)} aria-hidden={copy || undefined} data-duplicate={copy || undefined}>
              {technologies.map((technology, index) =>
                <li key={technology.name} data-tone={index}>
                  {"logo" in technology && <Image src={technology.logo} alt="" width={34} height={34} unoptimized />}
                  <span>{technology.name}</span>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
      <p className={style.techNote}>{label(siteCopy.stackNote)}</p>
    </section>
  );
}
