"use client";

import { useState } from "react";
import Image from "next/image";
import { ui } from "./content";
import { localize, siteCopy } from "./site-copy";
import type { Locale } from "./model";
import style from "./showroom.module.css";

const technologies: readonly { name: string; logo?: string }[] = [
  { name: "Power BI" }, { name: "Tableau" }, { name: "Tableau Server" },
  { name: "Talend" }, { name: "BigQuery" }, { name: "Google Cloud" },
  { name: "SQL Server" }, { name: "Oracle" },
  { name: "Python", logo: "/showroom-tech/python.svg" }, { name: "Dataiku" },
  { name: "dbt", logo: "/showroom-tech/dbt.png" }, { name: "Excel" },
];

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
              {technologies.map(({ name, logo }) =>
                <li key={name}>{logo && <Image src={logo} alt="" width={25} height={25} unoptimized />}<span>{name}</span></li>
              )}
            </ul>
          )}
        </div>
      </div>
      <p className={style.techNote}>{label(siteCopy.stackNote)}</p>
    </section>
  );
}
