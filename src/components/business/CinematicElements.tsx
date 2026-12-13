"use client";

import { useId, useState, type ReactNode } from "react";
import styles from "./cinematic.module.css";

type Artwork = "solutions" | "industries" | "audit" | "showroom" | "partnerships" | "about" | "contact";
type Chapter = { label: string; heading: string; description: string; evidence?: ReactNode };

export function Sculpture({ artwork, className }: { artwork: Artwork; className?: string }) {
  return <div aria-hidden="true" className={`${styles.sculpture} ${className ?? ""}`} data-artwork={artwork} />;
}

export function DirectionArrow({ down = false, className }: { down?: boolean; className?: string }) {
  return <svg className={className} aria-hidden="true" focusable="false" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={down ? "M10 4v12m-5-5 5 5 5-5" : "M5 15 15 5M7 5h8v8"} />
  </svg>;
}

export function ChapterSelector({ name, chapters, variant }: { name: string; chapters: Chapter[]; variant: "workflow" | "method" | "partners" }) {
  const [active, setActive] = useState(0);
  const chapter = chapters[active];
  const stageId = useId();
  return <div className={styles.chapters} data-chapters={variant}>
    <div role="group" aria-label={name} className={styles.chapterControls}>
      {chapters.map(({ label }, index) => <button key={label} type="button" aria-pressed={active === index} aria-controls={stageId} onClick={() => setActive(index)}>
        {variant !== "partners" && <span aria-hidden="true">{`0${index + 1}`}</span>}
        {label}
      </button>)}
    </div>
    <div id={stageId} className={styles.chapterStage} aria-live="polite">
      <div key={active} className={styles.chapterMotion} data-chapter-current>
        <h3>{chapter.heading}</h3>
        <p>{chapter.description}</p>
        {chapter.evidence}
      </div>
    </div>
  </div>;
}
