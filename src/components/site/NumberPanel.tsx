"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { chooseNumber } from "./choice";
import { examples } from "./examples";
import { amount, c, money, say } from "./kit";

export function NumberPanel({ locale, full = false }: { locale: Locale; full?: boolean }) {
  const L = say(locale);
  const list = examples(L);
  const [current, setCurrent] = useState(list[0].id);
  const [open, setOpen] = useState(-1);
  const [lit, setLit] = useState(-1);
  const example = list.find(item => item.id === current) ?? list[0];
  const gap = example.why.reduce((sum, cause) => sum + cause[1], 0);
  const real = example.a - gap;
  const width = (value: number) => ({ width: `${(value / example.a * 100).toFixed(2)}%` });
  const light = (index: number) => ({ onPointerEnter: () => setLit(index), onPointerLeave: () => setLit(-1) });

  function pick(id: string) {
    setCurrent(id);
    setOpen(-1);
    setLit(-1);
    chooseNumber(id);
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
      {example.why.map((cause, index) => <i key={cause[0]} className={c(lit === index ? "x hi" : "x")} style={width(cause[1])} data-tip={`${cause[0]}: ${money(cause[1], locale)}`} {...light(index)} />)}
    </div>
    <div className={c("num")} style={{ color: "var(--gap)", fontWeight: 700 }}><span>{L("Diferența", "Difference")}</span><b>−{amount(gap, locale)}</b></div>
    <div className={c("why")}>
      {example.why.map((cause, index) => <div key={cause[0]}>
        <button type="button" className={lit === index ? c("hi") : undefined} aria-expanded={open === index} onClick={() => setOpen(open === index ? -1 : index)} onFocus={() => setLit(index)} onBlur={() => setLit(-1)} {...light(index)}>
          <span><span className={c(index ? "d b" : "d")} />{cause[0]}</span><b>{amount(cause[1], locale)}</b>
        </button>
        {open === index && <p>{cause[2]}</p>}
      </div>)}
    </div>
    <p className={c("mute sm")} style={{ marginTop: 14 }}>{L("Exemplu cu date fictive, în lei, pentru o lună. Apăsați pe o cauză ca să vedeți ce e de reparat.", "Example with invented data, in RON, for one month. Click a cause to see the fix.")}</p>
  </div>;
}
