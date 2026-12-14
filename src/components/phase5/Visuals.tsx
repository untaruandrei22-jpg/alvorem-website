"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { localize } from "@/components/showroom/site-copy";
import type { Pair } from "@/components/business/copy";
import styles from "./phase5.module.css";

const mark = "M0 38 23 0 46 38H37L23 12 9 38Z M18 31 26 19 28 23 23 31Z";

export function Phase5Mark({ className }: { className?: string }) {
  return <svg viewBox="0 0 46 38" className={className} aria-hidden="true" focusable="false"><path fill="currentColor" d={mark}/></svg>;
}

const paths = {
  arrow: "M5 12h14m-5-5 5 5-5 5",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
  shield: "m12 3 7 3v5c0 4-2.7 7.5-7 10-4.3-2.5-7-6-7-10V6l7-3Zm-3 9 2 2 4-4",
  bars: "M4 20v-6m5 6V9m5 11V5m5 15V2",
  spark: "m13 2-8 12h6l-1 8 9-12h-6l1-8Z",
  target: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18Zm0 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 4a1 1 0 1 1 0 2 1 1 0 0 1 0-2Z",
  people: "M3 19v-2a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v2m3-5h2a3 3 0 0 1 3 3v2M11 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm7-2a3 3 0 0 1-2 5",
  search: "M10 4a6 6 0 1 1 0 12 6 6 0 0 1 0-12m4.5 10.5L21 21",
  build: "m3 6 6-2v14l-6 2V6Zm6-2 6 2v14l-6-2m6-12 6-2v14l-6 2",
  run: "m12 3 9 5-9 5-9-5 9-5Zm-8 9 8 4 8-4m-15 4 7 4 7-4",
  mail: "M3 5h18v14H3V5Zm0 1 9 7 9-7",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "m6 6 12 12M18 6 6 18",
} as const;

export type IconName = keyof typeof paths;
export function Icon({ name }: { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]}/></svg>;
}

export function Photo({ artwork, alt, className }: { artwork: "contact" | "approach" | "showroom" | "commitment"; alt: string; className?: string }) {
  return <div className={`${styles.photo} ${className ?? ""}`} data-artwork={artwork}>
    {/* Local, authored responsive candidates share the same crop and require no image proxy. */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img alt={alt} src={`/brand/restored/${artwork}-768.webp`} srcSet={[480,768,1536,2560,3840].map(width=>`/brand/restored/${artwork}-${width}.webp ${width}w`).join(", ")} sizes={artwork === "contact" ? "(max-width: 900px) min(95vw, 688px), (min-width: 1600px) 848px, 58vw" : artwork === "approach" ? "(max-width: 760px) 95vw, (min-width: 1600px) 840px, 59vw" : artwork === "showroom" ? "(max-width: 760px) 95vw, (min-width: 1600px) 650px, 46vw" : "(max-width: 760px) 95vw, (min-width: 1600px) 480px, 34vw"} width={1536} height={artwork === "contact" ? 865 : artwork === "commitment" ? 1024 : 768} loading={artwork === "commitment" ? "lazy" : "eager"} fetchPriority={artwork === "commitment" ? "low" : "high"} />
  </div>;
}

const stages: readonly Pair[] = [
  ["Identify exports, spreadsheets and their reporting grain.", "Identificăm exporturile, fișierele și nivelul de detaliu."],
  ["Match records and trace exceptions back to finance.", "Potrivim înregistrările și explicăm excepțiile cu echipa financiară."],
  ["Use figures your team can reproduce and trust.", "Folosești cifre pe care echipa le poate reproduce și verifica."],
];

const phases: readonly Pair[] = [["Scattered sources","Surse fragmentate"],["Reconciled data","Date reconciliate"],["Trusted insights","Indicatori verificați"]];

export function FlowVisual({ mode, locale }: { mode: "home" | "solutions"; locale: Locale }) {
  const label = localize(locale);
  const [active, setActive] = useState<number | null>(null);
  return <figure className={styles.flow} data-flow={mode} data-stage={active ?? "all"}>
    <div className={styles.flowFrame} role="img" aria-label={label(mode === "home" ? ["Source documents and tangled streams pass through a reconciliation frame into clear reporting panels.","Documentele și fluxurile dispersate traversează o zonă de reconciliere și ajung în panouri de raportare."] : ["Irregular data flows resolve into aligned parallel streams.","Fluxuri de date neregulate se ordonează în trasee paralele."])}>
      <div className={styles.flowArtwork} />
      {mode === "home" && <span className={styles.progressLight} aria-hidden="true" />}
    </div>
    {mode === "home" && <figcaption className={styles.flowSteps} aria-label={label(["Data transformation stages","Etapele transformării datelor"])}>
      {phases.map((step,index)=><button type="button" key={step[0]} aria-pressed={active === index} onClick={()=>setActive(active === index ? null : index)}><span aria-hidden="true">0{index + 1}</span>{label(step)}</button>)}
      <p className={styles.flowCaption} aria-live="polite">{active === null ? "" : label(stages[active])}</p>
    </figcaption>}
  </figure>;
}
