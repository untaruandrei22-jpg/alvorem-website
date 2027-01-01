import Link from "next/link";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { localize } from "@/components/showroom/site-copy";
import shell from "@/components/showroom/showroom.module.css";
import sample from "./audit-sample.json";
import { ChapterSelector, DirectionArrow, Sculpture } from "./CinematicElements";
import styles from "./cinematic.module.css";
import {
  auditDeliverables, auditDisclaimer, auditDuration, auditInputs, auditName, auditScope, demoNote, discovery,
  industries, openDemo, partners, type BusinessPage, type Pair,
} from "./copy";

const demo = "/showroom/distribution";
const audit = "/business-performance-audit";

const distributorSteps: readonly (readonly [Pair, Pair, Pair])[] = [
  [["Sell", "Vânzare"], ["Track what you actually earn on a sale.", "Verifică ce câștigi dintr-o vânzare."],
    ["Compare net sales after discounts by product and sales channel.", "Compară vânzările nete după discounturi, pe produse și canale."]],
  [["Adjust", "Ajustare"], ["Follow a return back to its invoice.", "Urmărește un retur până la factura inițială."],
    ["Check which credit notes reached the report and which still need to be accounted for.", "Verifică ce note de credit au ajuns în raport și ce ajustări mai trebuie reflectate."]],
  [["Reconcile", "Reconciliere"], ["Give finance a margin it can check.", "Prezintă financiarului o marjă verificabilă."],
    ["Compare sales and cost of goods with the same closed period and agree how to handle each difference.", "Compară vânzările și costul mărfii pentru aceeași perioadă închisă și documentează fiecare diferență."]],
];

const auditSteps: readonly (readonly [Pair, Pair, Pair, Pair])[] = [
  [["Start with the report", "Pornim de la raport"], ["Establish the baseline", "Stabilim punctul de plecare"],
    ["Agree the period and KPIs. Capture the reported margin and the finance control for the same scope.", "Agreăm perioada și indicatorii. Preluăm marja raportată și totalul financiar de control pentru același perimetru."],
    ["Reported margin", "Marjă raportată"]],
  [["Trace the differences", "Explicăm diferențele"], ["Open the source records", "Verificăm documentele sursă"],
    ["In this example, a missing credit note and incomplete product cost explain the adjustment.", "În acest exemplu, o notă de credit omisă și un cost incomplet explică ajustarea."],
    ["Documented exceptions", "Excepții documentate"]],
  [["Match the control", "Verificăm totalul"], ["Make the result reproducible", "Predăm un rezultat reproductibil"],
    ["Compare the adjusted result to finance. Hand over the bridge, the exceptions and the actions to take.", "Comparăm rezultatul ajustat cu financiarul. Predăm puntea, registrul excepțiilor și acțiunile recomandate."],
    ["Residual against finance", "Diferență reziduală față de financiar"]],
];

function SampleFiles({ locale }: { locale: ShowroomLocale }) {
  const t = localize(locale);
  return (
    <details className={styles.downloads} data-audit-sample>
      <summary>{t(["Open synthetic sample deliverables", "Vezi exemple de livrabile cu date sintetice"])}</summary>
      <ul>
        <li><a href="/distribution-fixtures/ALVOREM_Synthetic_Margin_Bridge.csv" download>{t(["Margin bridge · CSV", "Punte de reconciliere · CSV"])} <DirectionArrow down /></a></li>
        <li><a href="/distribution-fixtures/ALVOREM_Synthetic_Exception_Register.csv" download>{t(["Exception register and actions · CSV", "Registrul excepțiilor și acțiuni · CSV"])} <DirectionArrow down /></a></li>
      </ul>
    </details>
  );
}

export function BusinessContent({ page, locale, showPrice = false }: { page: Exclude<BusinessPage, "home" | "solutions" | "about" | "pricing">; locale: ShowroomLocale; showPrice?: boolean }) {
  const t = localize(locale);
  const href = (path: string) => localizedPath(path, locale);
  const button = (path: string, label: Pair, alternative = false) => <Link className={alternative ? shell.secondary : shell.primary} href={href(path)}>{t(label)}</Link>;
  const money = (value: number) => `${new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB").format(value)} RON`;
  const enquiry = <section className={styles.closing}>
    <h2>{t(["Which figure would you like to explain?", "Ce cifră ai vrea să poți explica?"])}</h2>
    {button("/contact?service=audit", discovery)}
  </section>;

  if (page === "industries") return <div className={styles.cinematic} data-cinematic-page={page}>
    <div className={styles.industryStage}>
      <div className={`${shell.wrap} ${styles.industryInner}`}>
        <Sculpture artwork="industries" />
        <header><p className={styles.kicker}>{t(["Industries", "Industrii"])}</p>
          <h1>{t(["Distribution, from sale to margin.", "Distribuție, de la vânzare la marjă."])}</h1>
          <p>{t(industries[0][1])}</p>
          {button(demo, openDemo)}
        </header>
      </div>
    </div>
    <section className={`${shell.wrap} ${styles.industryWorkflow}`}>
      <h2>{t(["Follow a sale.", "Urmărește traseul unei vânzări."])}</h2>
      <ChapterSelector name={t(["Distribution workflow", "Fluxul de distribuție"])} variant="workflow" chapters={distributorSteps.map(([label, heading, detail]) => ({label: t(label), heading: t(heading), description: t(detail)}))} />
    </section>
    <section className={`${shell.wrap} ${styles.industryNext}`}>
      <details className={styles.inlineDetails}><summary>{t(industries[1][0])}</summary><p>{t(industries[1][1])}</p></details>
      {button(audit, ["Explore the audit", "Vezi analiza de marjă"], true)}
    </section>
  </div>;

  if (page === "audit") return <div className={styles.cinematic} data-cinematic-page={page}>
    <div className={styles.auditStage}>
      <div className={`${shell.wrap} ${styles.auditStageInner}`}>
        <header><p className={styles.kicker}>{t(["Margin and reporting review", "Analiză de marjă și raportare"])}</p>
          <h1>{auditName}</h1>
          <p>{t(["Explain the gap between reported margin and finance.", "Explică diferența dintre marja raportată și totalurile din financiar."])}</p>
          {button("/contact?service=audit", discovery)}
        </header>
        <Sculpture artwork="audit" />
      </div>
    </div>
    <section className={`${shell.wrap} ${styles.auditMethod}`}>
      <div><p className={styles.kicker}>{t(demoNote)}</p><h2>{t(["From report to reconciliation", "De la raport la reconciliere"])}</h2></div>
      <ChapterSelector name={t(["Reconciliation method", "Metodă de reconciliere"])} variant="method"
        chapters={auditSteps.map(([label, heading, detail, metric], index) => ({
          label: t(label), heading: t(heading), description: t(detail),
          evidence: <dl className={styles.methodEvidence}><div><dt>{t(metric)}</dt><dd>{[money(sample.reported), sample.exceptionCount, money(sample.residual)][index]}</dd></div></dl>,
        }))} />
      <SampleFiles locale={locale} />
    </section>
    <section className={styles.auditBrief}>
      <div className={`${shell.wrap} ${styles.auditBriefInner}`}>
        <div>
          <h2>{t(["Scope", "Perimetru"])}</h2><ul>{auditScope.map(item => <li key={item[0]}>{t(item)}</li>)}</ul>
          <p>{t(auditDuration)}</p><p>{t(auditDisclaimer)}</p>
          {showPrice && <p>{t(["RON 3,900 before VAT, if applicable.", "3.900 RON înainte de TVA, dacă se aplică."])}</p>}
        </div>
        <div><h2>{t(["What you receive", "Ce primești"])}</h2><ul>{auditDeliverables.map(item => <li key={item[0]}>{t(item)}</li>)}</ul>{button(demo, openDemo, true)}</div>
      </div>
    </section>
    <section className={`${shell.wrap} ${styles.auditInputs}`} id="audit-inputs">
      <h2>{t(["What we agree with finance", "Ce agreăm cu financiarul"])}</h2>
      <div>{auditInputs.map(([heading, detail]) => <section key={heading[0]}><h3>{t(heading)}</h3><p>{t(detail)}</p></section>)}
        <p>{t(["Use fictional or redacted examples for an initial discussion.", "Pentru discuția inițială, folosește exemple fictive sau anonimizate."])}</p>
      </div>
    </section>
    {enquiry}
  </div>;

  if (page === "partnerships") return <div className={styles.cinematic} data-cinematic-page={page}>
    <header className={styles.partnerStage}>
      <div className={`${shell.wrap} ${styles.partnerInner}`}>
        <div><p className={styles.kicker}>{t(["Partnerships", "Parteneriate"])}</p>
          <h1>{t(["A delivery partner for reporting and reconciliation", "Un partener de livrare pentru raportare și reconciliere"])}</h1>
          {button("/contact?service=partnership", ["Discuss a potential collaboration", "Discută despre o posibilă colaborare"])}
        </div>
        <Sculpture artwork="partnerships" />
      </div>
    </header>
    <section className={`${shell.wrap} ${styles.partnerModes}`}>
      <h2>{t(["Find where our work fits.", "Vezi cum putem lucra împreună."])}</h2>
      <ChapterSelector variant="partners" name={t(["Collaboration models", "Modele de colaborare"])} chapters={partners.map(([heading, detail], index) => ({
        label: t(heading),
        heading: t(([
          ["Validate reporting before handover", "Validăm raportarea înainte de predare"],
          ["Define one workstream", "Delimităm un flux de lucru"],
          ["Set customer and data boundaries", "Stabilim responsabilitățile față de client și date"],
        ] as const)[index]),
        description: t(detail),
      }))} />
    </section>
    <section className={styles.partnerProof}><div className={shell.wrap}>
      <h2>{t(["See the evidence you could hand over.", "Vezi dovada pe care o poți preda."])}</h2>
      <p>{t(["Explore an exception register and trace it back to source in the synthetic distribution case.", "Explorează registrul excepțiilor și urmărește-le până la sursă în exemplul sintetic de distribuție."])}</p>
      {button(demo, openDemo, true)}
    </div></section>
  </div>;

}
