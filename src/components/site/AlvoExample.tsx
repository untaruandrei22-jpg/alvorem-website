"use client";

import { useState } from "react";
import type { Locale } from "@/components/showroom/model";
import { answers } from "./examples";
import { c, say } from "./kit";

export function AlvoExample({ locale }: { locale: Locale }) {
  const L = say(locale);
  const list = answers(L);
  const [current, setCurrent] = useState(0);
  const [question, answer, detail, sources, checked] = list[current];
  return <div className={c("chat")} data-alvo-example>
    <div className={c("pick")} role="group" aria-label={L("Alegeți o întrebare", "Choose a question")}>{list.map((item, index) => <button type="button" key={item[0]} aria-pressed={index === current} onClick={() => setCurrent(index)}>{item[0]}</button>)}</div>
    <div className={c("qq")}>{question}</div>
    <div className={c("an")} aria-live="polite">
      <h3>{answer}</h3><p className={c("mute")}>{detail}</p>
      {checked > 0 && <p className={c("ok")}><b>{L("ONE a verificat.", "ONE checked.")}</b> {L(`Toate cele ${checked} sume din răspuns există în date sau în calcule.`, `All ${checked} amounts in the answer are in the data or the calculations.`)}</p>}
      {sources.length > 0 && <div className={c("src")}>{sources.map(source => <span key={source} data-tip={L("Fiecare răspuns arată documentul din spatele lui.", "Every answer shows the document behind it.")}>{source}</span>)}</div>}
    </div>
    <p className={c("mute sm")}>{L("Răspunsuri pregătite dinainte, cu date inventate. ALVO este în pregătire.", "Answers prepared in advance, with invented data. ALVO is in preparation.")}</p>
  </div>;
}
