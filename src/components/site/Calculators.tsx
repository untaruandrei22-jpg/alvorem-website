"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { c, money, say } from "./kit";
import { fees, quote, type Frequency } from "./prices";

const workingWeeks = 48;

export function TimeCalculator({ locale }: { locale: Locale }) {
  const L = say(locale);
  const [hours, setHours] = useState(3);
  const [cost, setCost] = useState(80);
  return <div className={c("two")} data-time-calculator>
    <div style={{ display: "grid", gap: 18 }}>
      <div>
        <label className={c("rg")} htmlFor="lost-hours"><span>{L("Ore pierdute pe săptămână", "Hours lost per week")}</span><output>{hours}</output></label>
        <input type="range" id="lost-hours" min="1" max="40" value={hours} onChange={event => setHours(Number(event.target.value))} />
      </div>
      <div>
        <label className={c("rg")} htmlFor="hour-cost"><span>{L("Costul unei ore de muncă, lei", "Cost of one hour of work, RON")}</span><output>{cost}</output></label>
        <input type="range" id="hour-cost" min="30" max="250" step="5" value={cost} onChange={event => setCost(Number(event.target.value))} />
      </div>
    </div>
    <div>
      <div className={c("res")} aria-live="polite">{money(hours * cost * workingWeeks, locale)}</div>
      <p className={c("mute")} style={{ marginTop: 10 }}>{L("pe an, doar în timpul oamenilor care caută de ce nu se potrivesc cifrele. Calculat la 48 de săptămâni de lucru. Este valoarea timpului, nu o economie garantată.", "a year, only in the time people spend finding out why the numbers don’t match. Based on 48 working weeks. It is the value of that time, not a guaranteed saving.")}</p>
    </div>
  </div>;
}

function Choice<T extends string | number>({ value, current, pick, children }: { value: T; current: T; pick: (value: T) => void; children: React.ReactNode }) {
  return <button type="button" aria-pressed={value === current} onClick={() => pick(value)}>{children}</button>;
}

export function PriceCalculator({ locale }: { locale: Locale }) {
  const L = say(locale);
  const [companies, setCompanies] = useState(1);
  const [sources, setSources] = useState(3);
  const [frequency, setFrequency] = useState<Frequency>("week");
  const { plan, extra, month, year } = quote(companies, sources, frequency);
  const from = plan.startsFrom ? L("de la ", "from ") : "";
  return <div className={c("two top")} data-price-calculator>
    <div style={{ display: "grid", gap: 22 }}>
      <div role="group" aria-labelledby="calc-companies"><p className={c("lab")} id="calc-companies" style={{ marginBottom: 8 }}>{L("Câte firme aveți?", "How many companies do you have?")}</p>
        <div className={c("pick")}>{[1, 2, 3].map(value => <Choice key={value} value={value} current={companies} pick={setCompanies}>{value}</Choice>)}</div></div>
      <div role="group" aria-labelledby="calc-sources"><p className={c("lab")} id="calc-sources" style={{ marginBottom: 8 }}>{L("Din câte locuri vin cifrele?", "How many places do your numbers come from?")}</p>
        <div className={c("pick")}>{[2, 3, 4, 5, 6, 7, 8].map(value => <Choice key={value} value={value} current={sources} pick={setSources}>{value}</Choice>)}</div>
        <p className={c("mute sm")} style={{ marginTop: 8 }}>{L("De exemplu: contabilitatea, banca, depozitul, magazinul online.", "For example: accounting, the bank, the warehouse, the online shop.")}</p></div>
      {companies === 1 && <div role="group" aria-labelledby="calc-frequency"><p className={c("lab")} id="calc-frequency" style={{ marginBottom: 8 }}>{L("Cât de des verificăm?", "How often do we check?")}</p>
        <div className={c("pick")}><Choice value="month" current={frequency} pick={setFrequency}>{L("O dată pe lună", "Once a month")}</Choice><Choice value="week" current={frequency} pick={setFrequency}>{L("În fiecare săptămână", "Every week")}</Choice></div></div>}
    </div>
    <div aria-live="polite">
      <p>{L("Vi se potrivește", "What fits you")}: <b>{plan.name}</b></p>
      <div className={c("res")} style={{ margin: "6px 0" }}>{from}{money(month, locale)}</div>
      <p className={c("mute")}>{L("pe lună", "a month")}{extra > 0 && L(`, cu ${extra === 1 ? "o sursă" : `${extra} surse`} în plus`, `, with ${extra} extra source${extra > 1 ? "s" : ""}`)}</p>
      <dl className={c("sumar")}>
        <div><dt>{L("Verificarea, o singură dată", "The check, once")}</dt><dd>{money(fees.audit, locale)}</dd></div>
        <div><dt>{L("12 luni de abonament", "12 months of subscription")}</dt><dd>{from}{money(12 * month, locale)}</dd></div>
        <div><dt>{L("Pregătirea", "The setup")}</dt><dd>{L("preț fix, îl aflați înainte", "fixed price, told upfront")}</dd></div>
        <div className={c("t")}><dt>{L("Primul an, fără pregătire", "First year, without setup")}</dt><dd>{from}{money(year, locale)}</dd></div>
      </dl>
    </div>
  </div>;
}
