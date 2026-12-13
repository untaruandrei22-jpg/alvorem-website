"use client";

import { useState } from "react";
import type { ShowroomLocale } from "@/lib/showroom-paths";
import styles from "./business.module.css";

export function HeroSculpture({ locale }: { locale: ShowroomLocale }) {
  const [paused, setPaused] = useState(false);
  const ro = locale === "ro";
  const label = paused ? (ro ? "Reia mișcarea" : "Resume motion") : (ro ? "Pauză mișcare" : "Pause motion");

  return (
    <div className={styles.stage} data-cinematic-stage data-paused={paused}>
      <div className={styles.sculpture} data-cinematic-sculpture aria-hidden="true" />
      <button className={styles.motionControl} type="button" onClick={() => setPaused(!paused)} aria-label={label} title={label}>
        {paused ? (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.2v9.6L13 8 5 3.2Z" /></svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><path d="M6 4v8m4-8v8" /></svg>
        )}
      </button>
    </div>
  );
}
