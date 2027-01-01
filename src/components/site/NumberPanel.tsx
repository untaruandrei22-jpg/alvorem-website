"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { chooseNumber } from "./choice";
import { examples } from "./examples";
import { amount, c, money, say } from "./kit";

/** "Why it happens. The fix: what to do." becomes its three parts. */
function parts(text: string) {
  const [, why, label, fix] = /^(.*?) (De reparat:|The fix:) (.*)$/.exec(text) ?? ["", text, "", ""];
  return { why, label, fix };
}

function Explanation({ text }: { text: string }) {
  const { why, label, fix } = parts(text);
  return <div className={c("ex")}><p>{why}</p>{fix && <p className={c("fix")}><b>{label}</b> {fix}</p>}</div>;
}

/** Rust marks what does not match. Opening a cause turns its piece of the bar green and counts it as explained. */
export function NumberPanel({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const L = say(locale);
  const list = examples(L);
  const [current, setCurrent] = useState(list[0].id);
  const [open, setOpen] = useState(0);
  const [seen, setSeen] = useState<readonly number[]>([0]);
  const [lit, setLit] = useState(-1);
  const example = list.find(item => item.id === current) ?? list[0];
  const gap = example.why.reduce((sum, cause) => sum + cause[1], 0);
  const real = example.a - gap;
  const explained = example.why.reduce((sum, cause, index) => seen.includes(index) ? sum + cause[1] : sum, 0);
  const width = (value: number) => ({ width: `${(value / example.a * 100).toFixed(2)}%` });
  const light = (index: number) => ({ onPointerEnter: () => setLit(index), onPointerLeave: () => setLit(-1) });

  function pick(id: string) {
    setCurrent(id);
    setOpen(0);
    setSeen([0]);
    setLit(-1);
    chooseNumber(id);
  }

  function toggle(index: number) {
    setOpen(open === index ? -1 : index);
    setSeen(seen.includes(index) ? seen : [...seen, index]);
  }

  return <div className={lit >= 0 ? c("has") : undefined} data-number-panel={current}>
    <div className={c("pick")} role="group" aria-label={L("Alegeți cifra", "Choose the number")}>
      {list.map(item => <button type="button" key={item.id} aria-pressed={item.id === current} data-tip={item.say} onClick={() => pick(item.id)}>{item.name}</button>)}
    </div>
    {full && <p style={{ fontSize: 21, marginTop: 22 }}>{example.say}</p>}
    <div className={c("num")}><span className={c("mute")}>{example.A}</span><b>{amount(example.a, locale)}</b></div>
    <div className={c("track")} aria-hidden="true"><i className={c("o")} style={{ width: "100%" }} /></div>
    <div className={c("num big")}><span style={{ fontWeight: 600 }}>{example.B}</span><b>{amount(real, locale)}</b></div>
    <div className={c("track")} aria-hidden="true">
      <i className={c("v")} style={width(real)} />
      {example.why.map((cause, index) => <i key={cause[0]} className={c(`x${lit === index ? " hi" : ""}${seen.includes(index) ? " done" : ""}`)} style={width(cause[1])} data-tip={`${cause[0]}: ${money(cause[1], locale)}`} {...light(index)} />)}
    </div>
    <div className={c("num")} style={{ color: "var(--gap)", fontWeight: 700 }}><span>{L("Diferența", "Difference")}</span><b>−{amount(gap, locale)}</b></div>
    <div className={c("why")}>
      {example.why.map((cause, index) => <div key={cause[0]}>
        <button type="button" className={lit === index ? c("hi") : undefined} aria-expanded={open === index} onClick={() => toggle(index)} onFocus={() => setLit(index)} onBlur={() => setLit(-1)} {...light(index)}>
          <span><span className={c(`d${index ? " b" : ""}${seen.includes(index) ? " done" : ""}`)} />{cause[0]}</span><b>{amount(cause[1], locale)}</b>
        </button>
        {open === index && <Explanation text={cause[2]} />}
      </div>)}
    </div>
    <p className={c(explained === gap ? "sum all" : "sum")} aria-live="polite" data-explained={explained}>{explained === gap
      ? L("Toată diferența e explicată.", "The whole difference is explained.")
      : L(`Explicat: ${amount(explained, locale)} din ${amount(gap, locale)}. Apăsați pe cealaltă cauză.`, `Explained: ${amount(explained, locale)} of ${amount(gap, locale)}. Click the other cause.`)}</p>
    <p className={c("mute sm")} style={{ marginTop: 10 }}>{L("Exemplu cu date fictive, în lei, pentru o lună.", "Example with invented data, in RON, for one month.")}</p>
  </div>;
}
