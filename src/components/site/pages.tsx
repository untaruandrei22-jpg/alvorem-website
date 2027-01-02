import type { ReactNode } from "react";
import Link from "@/components/showroom/ShowroomLink";
import type { Locale } from "@/components/showroom/model";
import type { ContactService } from "@/lib/showroom-contact-options";
import type { BusinessPage } from "@/lib/showroom-paths";
import { AlvoExample } from "./AlvoExample";
import { PriceCalculator, TimeCalculator } from "./Calculators";
import { EnquiryForm } from "./EnquiryForm";
import { amount, c, money, say, type Say } from "./kit";
import { NumberPanel } from "./NumberPanel";
import { fees, plans } from "./prices";

type PageProps = { locale: Locale };
const motto = { marginTop: 20, fontWeight: 600 };
const gapAbove = { marginTop: "clamp(48px,6vw,76px)" };

function Button({ href, children, kind = "" }: { href: string; children: ReactNode; kind?: "g" | "k" | "" }) {
  return <Link className={c(kind ? `btn ${kind}` : "btn")} href={href}>{children}</Link>;
}
const talk = (L: Say) => L("Discutăm 20 de minute", "Talk for 20 minutes");

function PageHead({ title, lead, children }: { title: ReactNode; lead: ReactNode; children?: ReactNode }) {
  return <section className={c("dk ph")}><div className={c("w sec")}><h1 style={{ maxWidth: "15em" }}>{title}</h1><p className={c("lead")}>{lead}</p>{children}</div></section>;
}

function List({ items, no = false }: { items: readonly string[]; no?: boolean }) {
  return <ul className={c(no ? "list no" : "list")}>{items.map(item => <li key={item}>{item}</li>)}</ul>;
}

function Steps({ items, className = "grid mt" }: { items: readonly (readonly [string, ReactNode])[]; className?: string }) {
  return <ol className={c(className)}>{items.map(([title, text], index) => <li className={c("step")} key={title}><b className={c("n")}>{index + 1}</b><h3>{title}</h3><div className={c("mute")}>{text}</div></li>)}</ol>;
}

function Questions({ items }: { items: readonly (readonly [string, ReactNode])[] }) {
  return <div>{items.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>;
}

function Closing({ L }: { L: Say }) {
  return <section className={c("w sec")}><div className={c("offer")}><div>
    <strong>{L("Care e ultima cifră pe care n-ați putut s-o explicați?", "What is the last number you couldn’t explain?")}</strong>
    <p>{L("Aduceți-o la discuție. Dacă vă e de ajuns ce aveți deja, vă spunem asta.", "Bring it to the call. If what you already have is enough, we will tell you.")}</p>
  </div><Button href="/contact" kind="k">{talk(L)}</Button></div></section>;
}

/** Agreed on 1 January 2027: no difference found, no second half. No threshold. */
function Guarantee({ L, children }: { L: Say; children: ReactNode }) {
  return <div className={c("offer")} data-guarantee><div>
    <strong>{L("Nu găsim nicio diferență? Nu plătiți a doua jumătate.", "We find no difference? You don’t pay the second half.")}</strong>
    <p>{L("Numărăm doar diferențele dovedite cu documente. Ce verificăm și cum calculăm stabilim în scris, înainte să începem.", "We count only differences proven with documents. What we check and how we calculate is agreed in writing before we start.")}</p>
  </div>{children}</div>;
}

function AskLive({ L }: { L: Say }) {
  return <section className={c("w sec")}><div className={c("offer")}><div>
    <strong>{L("Acum puneți dumneavoastră întrebarea.", "Now ask your own question.")}</strong>
    <p>{L("La discuție deschidem demo-ul complet, tot cu date inventate. Scrieți ce vreți, iar ALVO răspunde pe loc, cu AI real.", "On the call we open the full demo, also with invented data. You type what you want and ALVO answers on the spot, with real AI.")}</p>
  </div><Button href="/contact" kind="k">{talk(L)}</Button></div></section>;
}

function Home({ locale }: PageProps) {
  const L = say(locale);
  const block = { display: "block" };
  return <>
    <section className={c("dk hero")}><div className={c("w sec two")}>
      <div>
        <h1>{L(<>Două rapoarte, două cifre diferite. <em style={block}>Pe care vă bazați?</em></>, <>Two reports, two different numbers. <em style={block}>Which one do you trust?</em></>)}</h1>
        <p className={c("lead")}>{L("Alegeți cifra în care nu aveți încredere. Vă arătăm care e cea corectă, de unde vine diferența și ce e de reparat.", "Choose the number you don’t trust. We show you which one is right, where the difference comes from and what to fix.")}</p>
        <div className={c("acts mt")}><Button href="/contact" kind="g">{talk(L)}</Button><Button href="/examples">{L("Vedeți exemple", "See examples")}</Button></div>
      </div>
      <div className={c("card")}><h2 style={{ font: "600 18px Inter,sans-serif", letterSpacing: 0, marginBottom: 14 }}>{L("Care cifră nu vă iese?", "Which number doesn’t add up?")}</h2><NumberPanel locale={locale} /></div>
    </div></section>
    <section className={c("band")}><div className={c("w sec two")}>
      <div><h2>{L("Nu e vina oamenilor.", "It is not your people’s fault.")}</h2><p className={c("lead")}>{L("Datele stau în trei locuri și cineva le adună de mână în fiecare lună. O notă de credit se pierde, un cost rămâne vechi, iar raportul pare în regulă.", "The data lives in three places and someone puts it together by hand every month. A credit note gets lost, a cost stays old, and the report looks fine.")}</p></div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <figure><img src="/brand/site/flow.webp" width="1536" height="654" loading="lazy" style={{ aspectRatio: "2.35/1", objectFit: "cover" }} alt={L("Documente împrăștiate care devin un raport ordonat", "Scattered documents turning into an orderly report")} /></figure>
    </div></section>
    <section className={c("w sec")}>
      <h2>{L("Trei pași până la răspuns", "Three steps to the answer")}</h2>
      <Steps className="grid mt answer" items={[
        [L("Alegeți cifra", "Choose the number"), L("Una singură, pentru o lună deja închisă. Stabilim împreună, în scris, cum se calculează.", "Just one, for a month that is already closed. We agree together, in writing, how it is calculated.")],
        [L("Ne dați două fișiere", "Give us two files"), L("Exporturi din programele pe care le aveți deja. Nu schimbați nimic și nu instalați nimic.", "Exports from the programs you already use. You change nothing and install nothing.")],
        [L("Primiți răspunsul", "Get the answer"), L("În 10 zile lucrătoare de la primirea datelor: cifra corectă, documentele care explică diferența și ce e de reparat.", "Within 10 working days of receiving the data: the right number, the documents that explain the difference and what to fix.")],
      ]} />
      <div className={c("mt")}><Guarantee L={L}><Button href="/how-we-work" kind="k">{L("Vedeți cum lucrăm", "See how we work")}</Button></Guarantee></div>
    </section>
    <section className={c("night")}><div className={c("w sec two")}>
      <div><h2>{L(<>Lucruri complicate, <em>explicate simplu.</em></>, <>Complicated things, <em>simply explained.</em></>)}</h2><p className={c("lead mute")}>{L("Fără stres. Folosiți ONE, întrebați ALVO și înțelegeți-vă mai bine afacerea.", "Stop stressing. Use ONE, ask ALVO and understand your business better.")}</p><p className={c("mute")} style={{ marginTop: 14 }}>{L("Nu vă adaptați dumneavoastră la aplicație. Aplicația se adaptează la firma dumneavoastră.", "You don’t adapt to the app. The app adapts to your company.")}</p><p style={motto}>{L("ALVO răspunde. ONE verifică.", "ALVO answers. ONE checks.")}</p><div className={c("mt")}><Button href="/one">{L("Ce sunt ONE și ALVO?", "What are ONE and ALVO?")}</Button></div></div>
      <AlvoExample locale={locale} />
    </div></section>
    <section className={c("price")} data-home-prices><div className={c("w sec")}>
      <div className={c("gt")}><h2>{L("Cât costă?", "What does it cost?")}</h2><p>{L("Începeți cu verificarea. Abonamentul vine doar dacă aveți nevoie de el.", "Start with the check. The subscription comes only if you need it.")}</p></div>
      <div className={c("gp")}>
        <div><p className={c("huge")}>{amount(fees.audit, locale)}<small> {L("lei", "RON")}</small></p><p>{L("verificarea, o singură dată", "for the check, once")}</p></div>
        <div><p className={c("huge")}><small>{L("de la", "from")} </small>{amount(plans[0].price, locale)}<small> {L("lei", "RON")}</small></p><p>{L("pe lună, abonamentul", "a month for the subscription")}</p></div>
        <Button href="/pricing" kind="k">{L("Vedeți prețurile", "See the prices")}</Button>
      </div>
    </div></section>
    <section className={c("w sec")}>
      <h2>{L("Cu cine lucrăm", "Who we work with")}</h2>
      <div className={c("grid mt")}>{([
        ["/how-we-work", L("Conduceți o firmă de distribuție", "You run a distribution company"), L("Vreți o cifră pe care să vă puteți baza când decideți.", "You want a number you can rely on when you decide.")],
        ["/accountants", L("Sunteți contabil", "You are an accountant"), L("Aveți clienți care vă sună că nu le ies cifrele.", "You have clients who call because the numbers don’t add up.")],
      ] as const).map(([href, title, text]) => <Link className={c("card who")} href={href} key={href}><h3>{title}</h3><p className={c("mute")} style={{ margin: "6px 0 14px" }}>{text}</p><span className={c("a")} style={{ textDecoration: "underline" }}>{L("Aflați mai mult", "Learn more")}</span></Link>)}</div>
    </section>
  </>;
}

function HowWeWork({ locale }: PageProps) {
  const L = say(locale);
  const audit = money(fees.audit, locale), start = money(plans[0].price, locale);
  const allPrices = <Link className={c("a")} href="/pricing">{L("Vedeți toate prețurile", "See all prices")}</Link>;
  return <>
    <PageHead title={L(<>O cifră, două fișiere, <em>un răspuns clar.</em></>, <>One number, two files, <em>one clear answer.</em></>)} lead={L("Începem mic, cu o singură problemă. Vedeți rezultatul înainte să decideți dacă mergem mai departe.", "We start small, with one problem. You see the result before deciding whether to go further.")} />
    <section className={c("w")}>
      <div className={c("two top")}>
        <div className={c("card")}><h2 className={c("h3")}>{L("Ce primiți", "What you get")}</h2><List items={L(["Cifra corectă, cu calculul pas cu pas", "Lista diferențelor, fiecare cu documentul ei", "Ce e de reparat ca să nu se repete", "O discuție în care trecem prin tot"], ["The right number, calculated step by step", "The list of differences, each with its document", "What to fix so it doesn’t happen again", "A call where we go through everything"])} /></div>
        <div className={c("card")}><h2 className={c("h3")}>{L("Ce avem nevoie de la dumneavoastră", "What we need from you")}</h2><List items={L(["Două exporturi, de exemplu raportul și contabilitatea", "O lună deja închisă", "Un om de la financiar care poate confirma", "Răspunsuri la câteva întrebări, la timp"], ["Two exports, for example the report and the ledger", "A month that is already closed", "Someone in finance who can confirm", "Answers to a few questions, on time"])} /></div>
      </div>
      <div className={c("mt")}><Guarantee L={L}><Button href="/contact" kind="k">{L("Cereți detalii", "Ask for details")}</Button></Guarantee></div>
    </section>
    <section className={c("w sec two top")}>
      <div><h2>{L("Ce nu facem", "What we don’t do")}</h2><p className={c("lead")}>{L("Spunem de la început, ca să nu pierdeți timpul.", "We say it upfront, so you don’t waste time.")}</p></div>
      <div><List no items={L(["Nu ținem contabilitatea și nu facem audit statutar", "Nu vă cerem să schimbați programele", "Nu promitem bani recuperați: o cifră greșită nu înseamnă bani pierduți"], ["We don’t do bookkeeping or statutory audits", "We don’t ask you to change your programs", "We don’t promise recovered money: a wrong number is not the same as lost money"])} /></div>
    </section>
    <section className={c("band")}><div className={c("w sec")}><h2 style={{ marginBottom: 20 }}>{L("Întrebări firești", "Fair questions")}</h2><Questions items={[
      [L("Ce se întâmplă cu datele noastre?", "What happens to our data?"), L("Folosim doar fișierele de care avem nevoie pentru cifra aleasă. Înainte să le primim, stabilim în scris cine le vede, cât le păstrăm și când le ștergem.", "We use only the files needed for the number you chose. Before receiving them, we agree in writing who sees them, how long we keep them and when we delete them.")],
      [L("De ce nu folosim pur și simplu ChatGPT?", "Why not just use ChatGPT?"), L("Poate compara două fișiere o dată. Noi lucrăm cu reguli stabilite împreună, arătăm documentul din spatele fiecărei diferențe, iar omul dumneavoastră de la financiar confirmă rezultatul.", "It can compare two files once. We work with rules agreed together, show the document behind each difference, and your own finance person confirms the result.")],
      [L("Dar dacă cifrele sunt corecte?", "What if the numbers are right?"), L("Atunci aflați exact asta, cu dovezi, și nu plătiți a doua jumătate.", "Then that is what you learn, with proof, and you don’t pay the second half.")],
      [L("Cât costă?", "How much does it cost?"), L(<>Verificarea costă {audit}, o singură dată, plus TVA dacă se aplică. Abonamentul e separat și începe de la {start} pe lună. {allPrices}.</>, <>The check costs {audit}, once, plus VAT if it applies. The subscription is separate and starts from {start} a month. {allPrices}.</>)],
      [L("Avem deja ERP și rapoarte. Mai are rost?", "We already have an ERP and reports. Is it still useful?"), L("Doar dacă o cifră tot nu se potrivește. Dacă programul dumneavoastră poate rezolva singur, vă arătăm cum.", "Only if a number still doesn’t match. If your own software can solve it, we show you how.")],
    ]} /></div></section>
    <Closing L={L} />
  </>;
}

function Examples({ locale }: PageProps) {
  const L = say(locale);
  return <>
    <PageHead title={L(<>Cinci cifre care <em>nu ies des.</em></>, <>Five numbers that <em>often don’t match.</em></>)} lead={L("Alegeți una, apoi apăsați pe o cauză. Vedeți de unde vine diferența și ce e de reparat.", "Choose one, then click a cause. You see where the difference comes from and what to fix.")} />
    <section className={c("w")}><div className={c("card")}><NumberPanel locale={locale} full /></div></section>
    <section className={c("w sec")}>
      <h2>{L("Cât vă costă timpul pierdut?", "What does the lost time cost you?")}</h2>
      <p className={c("lead")}>{L("Mutați cele două valori până seamănă cu firma dumneavoastră.", "Move the two values until they look like your company.")}</p>
      <div className={c("card mt")}><TimeCalculator locale={locale} /></div>
    </section>
    <Closing L={L} />
  </>;
}

function Pricing({ locale }: PageProps) {
  const L = say(locale);
  const m = (value: number) => money(value, locale);
  const price = (value: string, when: string, text: string) => <><p style={{ fontSize: 22, color: "var(--ink)" }}><b>{value}</b> <span className={c("mute")} style={{ fontSize: 16 }}>{when}</span></p><p>{text}</p></>;
  return <>
    <PageHead title={L(<>Prețuri clare pentru <em>cifre clare.</em></>, <>Clear prices for <em>clear numbers.</em></>)} lead={L("Începeți cu o singură verificare. Abonamentul îl luați doar dacă aveți nevoie de el.", "Start with a single check. Take the subscription only if you need it.")}>
      <p className={c("nota")}>{L("Nu vă adaptați dumneavoastră la aplicație. ONE se adaptează la firma dumneavoastră.", "You don’t adapt to the app. ONE adapts to your company.")}</p>
    </PageHead>
    <section className={c("band")}><div className={c("w sec")}>
      <h2>{L("Plătiți pentru trei lucruri", "You pay for three things")}</h2>
      <Steps items={[
        [L("Verificarea", "The check"), price(m(fees.audit), L("o singură dată", "once"), L("Comparăm două fișiere dintr-o lună închisă. Primiți lista cu ce nu se potrivește și ce e de reparat.", "We compare two files from a closed month. You get the list of what doesn’t match and what to fix."))],
        [L("Pregătirea", "The setup"), price(L("Preț fix", "Fixed price"), L("o singură dată", "once"), L("Adaptăm ONE la programele și nevoile firmei dumneavoastră. Aflați prețul înainte să începem.", "We adapt ONE to your programs and your company’s needs. You know the price before we start."))],
        [L("Abonamentul", "The subscription"), price(L("de la ", "from ") + m(plans[0].price), L("pe lună", "a month"), L("ONE repetă verificarea, ca diferențele noi să nu se adune.", "ONE repeats the check, so new differences don’t pile up."))],
      ]} />
      <p className={c("mt")}>{L("Nu sunteți obligat să luați abonamentul. Dacă verificarea arată că nu aveți nevoie de el, vă spunem.", "You don’t have to take the subscription. If the check shows you don’t need it, we will tell you.")}</p>
    </div></section>
    <section className={c("w sec")}>
      <h2>{L("Alegeți după mărime", "Choose by size")}</h2>
      <p className={c("lead")}>{L("Toate planurile fac același lucru. Diferă cât de mult și cât de des.", "Every plan does the same job. What changes is how much and how often.")}</p>
      <div className={c("grid mt")}>{plans.map(plan => <div className={c("card plan")} key={plan.id} data-plan={plan.id}>
        <h3>{plan.name}</h3><p className={c("mute")}>{L(plan.fit[0], plan.fit[1])}</p>
        <p className={c("pret")}>{plan.startsFrom && <small>{L("de la", "from")} </small>}{m(plan.price)} <small>{L("pe lună", "a month")}</small></p>
        <List items={plan.includes.map(item => L<string>(item[0], item[1]))} />
        <Button href={`/contact?plan=${plan.id}`}>{L("Întrebați de ", "Ask about ") + plan.name}</Button>
      </div>)}</div>
      <p className={c("mute sm")} style={{ marginTop: 18 }}>{L("Prețurile nu includ TVA. Se adaugă acolo unde se aplică.", "Prices exclude VAT, which is added where it applies.")}</p>
    </section>
    <section className={c("band")}><div className={c("w sec")}>
      <h2 style={{ marginBottom: 26 }}>{L("Cât ar fi la dumneavoastră?", "What would it be for you?")}</h2>
      <div className={c("card")}><PriceCalculator locale={locale} /></div>
      <p className={c("mute sm")} style={{ marginTop: 14 }}>{L("E o estimare. Contează prețul din oferta scrisă.", "This is an estimate. The price in your written offer is the one that counts.")}</p>
    </div></section>
    <section className={c("w sec")}><h2 style={{ marginBottom: 20 }}>{L("Întrebări simple", "Simple questions")}</h2><Questions items={[
      [L("Ce este o sursă de cifre?", "What is a source of numbers?"), L("Un loc din care vin cifrele: programul de contabilitate, banca, depozitul sau magazinul online.", "One place your numbers come from: the accounting program, the bank, the warehouse or the online shop.")],
      [L("Ce poate costa în plus?", "What could cost extra?"), L(`Încă o sursă: ${m(fees.source)} pe lună. Mai multă muncă decât include planul: ${m(fees.hour)} pe oră. Stabilim mereu înainte, împreună.`, `One more source: ${m(fees.source)} a month. More work than your plan includes: ${m(fees.hour)} an hour. We always agree on it first.`)],
      [L("Pot să renunț?", "Can I stop?"), L("Da. Prima perioadă este de 3 luni. Apoi continuați de la o lună la alta.", "Yes. The first period is 3 months. After that you continue month by month.")],
      [L("Trebuie să schimb programele pe care le am?", "Do I have to change my programs?"), L("Nu. Salvați câte un fișier din fiecare program, iar ONE le citește.", "No. You save a file from each program, and ONE reads them.")],
      [L("ALVO este inclus?", "Is ALVO included?"), L("Nu. ALVO are un preț separat, pe care îl aflați înainte să începem. Îl puteți încerca în demo, la discuție.", "No. ALVO is priced separately, and you know the price before we start. You can try it in the demo, on the call.")],
      [L("Se vor schimba prețurile?", "Will these prices change?"), L("Cele de pe site se pot schimba. Contează prețul din oferta scrisă.", "The ones on the site may change. The price in your written offer is the one that counts.")],
    ]} /></section>
    <Closing L={L} />
  </>;
}

function One({ locale }: PageProps) {
  const L = say(locale);
  const text = { margin: "10px 0 16px" };
  return <>
    <PageHead title={L(<>ONE compară. <em>ALVO explică.</em></>, <>ONE compares. <em>ALVO explains.</em></>)} lead={L("Nu vă vindem o aplicație la care să vă adaptați. Aplicația noastră se adaptează la nevoile firmei dumneavoastră.", "We don’t sell you an app you have to adapt to. Our app adapts to what your company needs.")}>
      <p className={c("nota")}>{L("Demo-ul funcționează, iar ALVO răspunde în el cu AI real. Îl încercați la discuție.", "The demo works, and ALVO answers in it with real AI. You try it on the call.")}</p>
    </PageHead>
    <section className={c("w")}><div className={c("two top")}>
      <div className={c("card")}><h2>ONE</h2><p className={c("mute")} style={text}>{L("Aplicația care pune sursele față în față.", "The app that puts your sources side by side.")}</p><List items={L(["Arată fiecare diferență, cu documentul ei", "Transformă problemele în sarcini", "Face rapoarte doar din cifre verificate"], ["Shows every difference, with its document", "Turns problems into tasks", "Builds reports only from checked numbers"])} /></div>
      <div className={c("card")}><h2>ALVO</h2><p className={c("mute")} style={text}>{L("Puntea dintre afacerea dumneavoastră și AI.", "The bridge between your business and AI.")} <b style={{ color: "var(--em)" }}>{L("În demo răspunde deja cu AI real.", "In the demo it already answers with real AI.")}</b></p><List items={L(["Întrebați în cuvintele dumneavoastră", "Răspunde din cifrele verificate și arată sursa", "Memoria lui stă în spațiul dumneavoastră privat"], ["Ask in your own words", "Answers from checked numbers and shows the source", "Its memory stays in your private space"])} /></div>
    </div></section>
    <section className={c("night")} style={gapAbove}><div className={c("w sec two top")}>
      <div><h2>{L(<>Încercați o <em>întrebare</em></>, <>Try a <em>question</em></>)}</h2><p className={c("lead mute")}>{L("Fără stres și fără termeni tehnici.", "No stress and no technical terms.")}</p><p style={motto}>{L("ALVO răspunde. ONE verifică.", "ALVO answers. ONE checks.")}</p></div>
      <AlvoExample locale={locale} />
    </div></section>
    <AskLive L={L} />
  </>;
}

/** Where LinkedIn posts lead. Linked from the footer only, on purpose. */
function AskAlvo({ locale }: PageProps) {
  const L = say(locale);
  return <>
    <section className={c("night")}><div className={c("w sec two top")}>
      <div><h1>{L(<>Întrebați firma <em>orice.</em></>, <>Ask your company <em>anything.</em></>)}</h1><p className={c("lead mute")}>{L("Alegeți o întrebare și vedeți cum răspunde ALVO, asistentul din ONE.", "Pick a question and see how ALVO, the assistant in ONE, answers it.")}</p><p style={motto}>{L("ALVO răspunde. ONE verifică.", "ALVO answers. ONE checks.")}</p></div>
      <AlvoExample locale={locale} />
    </div></section>
    <AskLive L={L} />
  </>;
}

function Accountants({ locale }: PageProps) {
  const L = say(locale);
  return <>
    <PageHead title={L(<>Care client vă sună cel mai des că <em>nu-i dau cifrele?</em></>, <>Which client calls you most often because <em>the numbers don’t match?</em></>)} lead={L("Noi găsim de unde vine diferența. Dumneavoastră rămâneți contabilul lui.", "We find where the difference comes from. You stay their accountant.")}>
      <div className={c("acts mt")}><Button href="/contact" kind="g">{L("Vorbim despre un client", "Talk about a client")}</Button></div>
    </PageHead>
    <section className={c("band")}><div className={c("w sec")}><Steps className="grid" items={[
      [L("Ne spuneți cazul", "Tell us the case"), L("Fără date și fără nume, doar ce nu se potrivește.", "No data and no names, just what doesn’t match.")],
      [L("Ne faceți cunoștință", "Introduce us"), L("Vorbim împreună cu clientul, 20 de minute.", "We talk to the client together, for 20 minutes.")],
      [L("Primiți și dumneavoastră lista", "You get the list too"), L("Cu acordul clientului, vedeți diferențele și documentele lor.", "With the client’s consent, you see the differences and their documents.")],
    ]} /></div></section>
    <section className={c("w sec two top")}><div><h2>{L("Ce câștigați", "What you gain")}</h2></div><div><List items={L(["Mai puține telefoane de tipul „de ce nu se potrivește?”", "O listă clară, cu documente, în loc de bănuieli", "Un client care înțelege ce îi cereți și de ce", "Nu facem contabilitate, deci nu vă luăm clienții"], ["Fewer “why doesn’t this match?” calls", "A clear list with documents instead of guesses", "A client who understands what you ask for and why", "We don’t do bookkeeping, so we won’t take your clients"])} /></div></section>
  </>;
}

function About({ locale }: PageProps) {
  const L = say(locale);
  return <>
    <section className={c("w sec")}>
      <h1 style={{ maxWidth: "13em" }}>{L(<>Vorbiți direct cu cel care <em>face analiza.</em></>, <>You talk directly to the person who <em>does the analysis.</em></>)}</h1>
      <p className={c("lead")}>{L("ALVOREM e o firmă mică, la început. Asta înseamnă că nu vă pierdeți printre departamente: cel care vă răspunde la telefon e cel care se uită la cifre.", "ALVOREM is a small company, just starting out. That means you don’t get lost between departments: the person who answers is the person who looks at the numbers.")}</p>
      <p className={c("mt")}><b>Andrei Untaru</b><br /><span className={c("mute")}>{L("Fondator", "Founder")}</span></p>
      <div className={c("acts mt")}><Button href="/contact" kind="g">{talk(L)}</Button></div>
    </section>
    <section className={c("band")}><div className={c("w sec")}><h2>{L("Cum lucrăm cu oamenii", "How we work with people")}</h2><div className={c("grid mt")}>{[
      [L("Spunem și când nu aveți nevoie de noi", "We say when you don’t need us"), L("Dacă programul pe care îl aveți ajunge, vă arătăm cum să-l folosiți.", "If the software you have is enough, we show you how to use it.")],
      [L("Arătăm dovada", "We show the proof"), L("Fiecare diferență vine cu documentul ei. Nu trebuie să ne credeți pe cuvânt.", "Every difference comes with its document. You don’t have to take our word.")],
      [L("Vorbim pe înțeles", "We speak plainly"), L("Dacă o explicație are nevoie de dicționar, o refacem.", "If an explanation needs a dictionary, we redo it.")],
    ].map(([title, text]) => <div key={title}><h3>{title}</h3><p className={c("mute")} style={{ marginTop: 6 }}>{text}</p></div>)}</div></div></section>
    <Closing L={L} />
  </>;
}

export function ContactPage({ locale, plan, service, live }: PageProps & { plan?: string; service?: ContactService; live: boolean }) {
  const L = say(locale);
  return <section className={c("w sec two top")}>
    <div>
      <h1>{L(<>Spuneți-ne cifra <em>care nu iese.</em></>, <>Tell us the number <em>that doesn’t add up.</em></>)}</h1>
      <p className={c("lead")}>{L("Vorbim 20 de minute. La final știți dacă merită să mergem mai departe.", "We talk for 20 minutes. At the end you know whether it is worth going further.")}</p>
      <div className={c("mt")}><List items={L(["Nu trimiteți fișiere sau date acum", "Nu plătiți nimic pentru discuție", "Răspunde Andrei"], ["Don’t send files or data now", "The call is free", "Andrei replies"])} /></div>
      <p className={c("mt")}>{L("Sau scrieți la", "Or write to")} <a className={c("a")} href="mailto:andrei@alvorem.ro">andrei@alvorem.ro</a></p>
    </div>
    <div className={c("card")}><EnquiryForm key={plan ?? ""} locale={locale} plan={plan} service={service} live={live} /></div>
  </section>;
}

export const pages: Record<BusinessPage, (props: PageProps) => ReactNode> = {
  home: Home, how: HowWeWork, examples: Examples, pricing: Pricing, one: One, ask: AskAlvo, accountants: Accountants, about: About,
};
