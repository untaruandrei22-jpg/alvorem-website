"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { c, say } from "./kit";
import { OneLogo } from "./Drawings";

const row = 62, height = 54;
/** Each program has its own edge, drawn downwards from (246, 11) to (246, 43). ONE gets the matching notch. */
const programs = [
  { id: "accounting", name: ["Contabilitate", "Accounting"], edge: "c34 -6 34 38 0 32", fill: "#e0ac4e", icon: "M5 4h10l4 4v12H5zM9 12h6M9 16h6" },
  { id: "bank", name: ["Bancă", "Bank"], edge: "h24v32h-24", fill: "#f0d9a6", icon: "M3 10l9-6 9 6zM6 10v8M12 10v8M18 10v8M3 20h18" },
  { id: "warehouse", name: ["Depozit", "Warehouse"], edge: "l27 16l-27 16", fill: "#c9c3b4", icon: "M3 20V9l9-5 9 5v11M7 20v-8h10v8M7 16h10" },
  { id: "shop", name: ["Magazin online", "Online shop"], edge: "l22 -6v44l-22 -6", fill: "#e9c177", icon: "M3 4h3l2 11h10l2-8H7M9 20h.01M17 20h.01" },
  { id: "excel", name: ["Excel", "Excel"], edge: "h12v8h12v16h-12v8h-12", fill: "#dedaca", icon: "M4 4h16v16H4zM4 10h16M4 15h16M10 4v16" },
  { id: "agents", name: ["Agenți", "Sales agents"], edge: "h12a8 8 0 0 1 0 16a8 8 0 0 1 0 16h-12", fill: "#d3bb96", icon: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-5 4-7 8-7s8 2 8 7" },
] as const;
const canvas = programs.length * row + 8;

/** The visitor picks the programs they use, and ONE grows and takes their shape. */
export function AdaptVisual({ locale }: { locale: Locale }) {
  const L = say(locale);
  const [chosen, setChosen] = useState<readonly string[]>(["accounting", "bank", "warehouse", "excel"]);
  const used = programs.filter(program => chosen.includes(program.id));
  const label = (program: typeof programs[number]) => L<string>(program.name[0], program.name[1]);
  const rows = Math.max(used.length, 3);
  const top = (canvas - rows * row) / 2, first = (canvas - used.length * row) / 2;
  const toggle = (id: string) => setChosen(now => now.includes(id) ? now.length > 1 ? now.filter(item => item !== id) : now : [...now, id]);

  return <div className={c("two")} data-adapt-visual>
    <div>
      <h2>{L("Aplicația se adaptează la firma dumneavoastră. Nu invers.", "The app adapts to your company. Not the other way round.")}</h2>
      <p className={c("lead")} id="adapt-hint">{L("Ce programe folosiți? Apăsați pe ele.", "Which programs do you use? Tap them.")}</p>
      <div className={c("pick")} style={{ marginTop: 18 }} role="group" aria-labelledby="adapt-hint">{programs.map(program => <button type="button" key={program.id} aria-pressed={chosen.includes(program.id)} onClick={() => toggle(program.id)}>{label(program)}</button>)}</div>
    </div>
    <svg className={c("fit")} viewBox={`0 0 560 ${canvas}`} role="img" aria-label={L(`ONE se potrivește cu: ${used.map(label).join(", ")}. Rezultatul este o singură cifră, verificată.`, `ONE fits: ${used.map(label).join(", ")}. The result is one number, checked.`)}>
      <rect className={c("fitOne")} x="252" y={top} width="306" height={rows * row - 8} rx="18" style={{ y: `${top}px`, height: `${rows * row - 8}px` }} />
      {used.map((program, index) => <g key={program.id} className={c("fitMove")} style={{ transform: `translateY(${first + index * row}px)` }}>
        <g className={c("fitPiece")}>
          <path className={c("fitGap")} d={`M246 11${program.edge}`} />
          <path fill={program.fill} d={`M12 0H246V11${program.edge}V${height}H12a12 12 0 0 1-12-12V12a12 12 0 0 1 12-12z`} />
          <path d={program.icon} transform="translate(18 15)" fill="none" stroke="#1d1810" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <text x="56" y="34.5" fill="#1d1810" fontSize="21" fontWeight="600">{label(program)}</text>
        </g>
      </g>)}
      <svg className={c("onDark")} x="312" y={canvas / 2 - 52} width="210" height="48" viewBox="0 0 165.7 38"><OneLogo /></svg>
      <circle cx="326" cy={canvas / 2 + 33} r="13" fill="#2b9466" /><path d={`M320 ${canvas / 2 + 33}l4.5 4.5 8-9`} fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <text x="348" y={canvas / 2 + 40} fill="#f3f1ea" fontSize="20" fontWeight="500">{L("o cifră corectă", "one right number")}</text>
    </svg>
  </div>;
}
