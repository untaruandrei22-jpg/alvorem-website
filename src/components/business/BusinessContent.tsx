import Link from "next/link";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { localize } from "@/components/showroom/site-copy";
import shell from "@/components/showroom/showroom.module.css";
import styles from "./business.module.css";
import {
  auditDeliverables, auditDisclaimer, auditDuration, auditName, auditScope, delivery, demoNote, discovery,
  industries, openDemo, partners, principles, solutions, type BusinessPage, type Pair,
} from "./copy";

const demo = "/showroom/distribution";
const audit = "/business-performance-audit";

export function BusinessContent({ page, locale, showPrice = false }: { page: BusinessPage; locale: ShowroomLocale; showPrice?: boolean }) {
  const t = localize(locale);
  const href = (path: string) => localizedPath(path, locale);
  const contact = href("/contact?service=audit");
  const button = (path: string, label: Pair, alternative = false) => <Link className={alternative ? shell.secondary : shell.primary} href={href(path)}>{t(label)}</Link>;
  const intro = (eyebrow: Pair, heading: Pair, description: Pair) => (
    <header className={styles.intro}>
      <p className={styles.kicker}>{t(eyebrow)}</p>
      <h1>{t(heading)}</h1>
      <p>{t(description)}</p>
    </header>
  );
  const cards = (items: readonly (readonly [Pair, Pair])[]) => (
    <div className={styles.cards}>{items.map(([heading, detail]) => <section key={heading[0]}><h3>{t(heading)}</h3><p>{t(detail)}</p></section>)}</div>
  );
  const enquiry = (
    <section className={styles.enquiry}>
      <div><h2>{t(["Start with a business question", "Pornim de la o întrebare de business"])}</h2><p>{t(["Tell us what you want to measure or explain. A short description is enough for the first conversation.", "Spune-ne ce vrei să măsori sau să explici. Pentru prima discuție este suficientă o descriere scurtă."])}</p></div>
      <Link className={shell.primary} href={contact}>{t(discovery)}</Link>
    </section>
  );

  if (page === "home") return (
    <>
      <section className={styles.hero}>
        <div className={`${shell.wrap} ${styles.heroInner}`}>
          <div className={styles.heroText}>
            <p className={styles.kicker}>{t(["Business solutions for B2B distributors", "Soluții de business pentru distribuitori B2B"])}</p>
            <h1>{t(["Understand what changes your margin.", "Înțelege ce schimbă marja."])}</h1>
            <p>{t(["ALVOREM helps B2B distributors reconcile margin with finance, trust their reports and automate recurring work.", "ALVOREM ajută distribuitorii B2B să reconcilieze marja cu financiarul, să aibă încredere în rapoarte și să automatizeze munca repetitivă."])}</p>
            <div className={styles.actions}>{button("/contact?service=audit", discovery)}{button("/solutions", ["Explore solutions", "Vezi soluțiile"], true)}</div>
          </div>
          <div className={styles.heroPanel}>
            <p className={styles.kicker}>{t(["Featured demonstration", "Demonstrație recomandată"])}</p>
            <h2>{t(["From margin to source records", "De la marjă la documentele sursă"])}</h2>
            <p className={styles.synthetic}>{t(demoNote)}</p>
            <dl className={styles.heroMetrics}>
              <div><dt>{t(["Reported margin", "Marjă raportată"])}</dt><dd>{t(["120,000 RON", "120.000 RON"])}</dd></div>
              <div><dt>{t(["Reconciled margin", "Marjă reconciliată"])}</dt><dd>{t(["108,500 RON", "108.500 RON"])}</dd></div>
              <div><dt>{t(["Residual to finance control", "Diferență față de controlul financiar"])}</dt><dd>0 RON</dd></div>
            </dl>
            <Link className={styles.textLink} href={href(demo)}>{t(openDemo)} →</Link>
          </div>
        </div>
      </section>
      <div className={`${shell.wrap} ${styles.content}`}>
        <section>
          <p className={styles.kicker}>{t(["Solutions", "Soluții"])}</p><h2>{t(["Give teams figures they can act on", "Cifre pe care echipele își pot baza deciziile"])}</h2>
          <div className={styles.cards}>{solutions.map(([id, title, lead]) => <section key={id}><h3><Link href={href("/solutions") + "#" + id}>{t(title)}</Link></h3><p>{t(lead)}</p></section>)}</div>
        </section>
        <section className={styles.band}>
          <div><p className={styles.kicker}>{t(["Featured service", "Serviciu recomandat"])}</p><h2>{auditName}</h2><p>{t(["Start with one reporting workflow and get a verified reconciliation plus a prioritised plan for what to fix.", "Începe cu un flux de raportare și primești o reconciliere verificabilă și un plan de remediere prioritizat."])}</p></div>
          <Link className={shell.secondary} href={href(audit)}>{t(["View the margin review", "Vezi analiza de marjă"])}</Link>
        </section>
        <section><h2>{t(["How we deliver", "Cum lucrăm"])}</h2>{cards(delivery)}</section>
        {enquiry}
      </div>
    </>
  );

  return (
    <div className={`${shell.wrap} ${styles.content}`}>
      {page === "solutions" && <>
        {intro(["Solutions", "Soluții"], ["Reliable data, better operating decisions", "Date fiabile pentru decizii mai bune"], ["We work from the business problem, the evidence you already have and the result your team needs.", "Pornim de la problema de business, dovezile pe care le ai deja și rezultatul de care are nevoie echipa."])}
        <div className={styles.solutionList}>{solutions.map(([id, title, lead, outcome]) => <section key={id} id={id} className={styles.solution}><div><h2>{t(title)}</h2><p>{t(lead)}</p></div><div><h3>{t(["What you receive", "Ce primești"])}</h3><p>{t(outcome)}</p><Link className={styles.textLink} href={href(id === "reconciliation" ? demo : id === "bi" ? "/showroom/executive" : id === "automation" ? "/showroom/finance" : audit)}>{t(["Explore an example", "Vezi un exemplu"])} →</Link></div></section>)}</div>
        {enquiry}
      </>}
      {page === "industries" && <>
        {intro(["Industries", "Industrii"], ["A focus on B2B distribution", "Prioritatea noastră este distribuția B2B"], ["Understand what changes gross margin across product categories and sales channels.", "Află ce schimbă marja brută pe categorii de produse și canale de vânzare."])}
        {cards(industries)}
        <section className={styles.band}><div><h2>{t(["Investigate one closed period", "Analizează o perioadă închisă"])}</h2><p>{t(["Start from stable exports and document which differences finance can reproduce.", "Pornește de la exporturi stabile și documentează diferențele pe care financiarul le poate verifica."])}</p></div><div className={styles.actions}>{button(audit, ["Explore the audit", "Vezi analiza de marjă"])}{button(demo, openDemo, true)}</div></section>
        {enquiry}
      </>}
      {page === "audit" && <>
        {intro(["Margin and reporting review", "Analiză de marjă și raportare"], [auditName, auditName], ["Understand the differences between reported margin and the totals finance can validate before investing in remediation or automation.", "Află ce explică diferențele dintre marja raportată și totalurile validate de financiar, înainte de a investi în remediere sau automatizare."])}
        <div className={styles.actions}>{button("/contact?service=audit", discovery)}{button(demo, openDemo, true)}</div>
        <div className={styles.auditGrid}>
          <section><h2>{t(["Scope", "Perimetru"])}</h2><ul>{auditScope.map(item => <li key={item[0]}>{t(item)}</li>)}</ul><p>{t(auditDisclaimer)}</p></section>
          <section><h2>{t(["What you receive", "Ce primești"])}</h2><ul>{auditDeliverables.map(item => <li key={item[0]}>{t(item)}</li>)}</ul></section>
          <aside><h2>{t(["Delivery window", "Durată standard"])}</h2><p>{t(auditDuration)}</p>{showPrice && <p className={styles.price}>{t(["RON 3,900 before VAT, if applicable.", "3.900 RON înainte de TVA, dacă se aplică."])}</p>}</aside>
        </div>
        {enquiry}
      </>}
      {page === "partnerships" && <>
        {intro(["Partnerships", "Parteneriate"], ["A delivery partner for reporting and reconciliation", "Un partener de livrare pentru raportare și reconciliere"], ["Explore a complementary collaboration with clear roles, evidence and customer boundaries.", "Explorează o colaborare complementară, cu roluri, dovezi și limite clare în relația cu clientul."])}
        {cards(partners)}
        <div className={styles.actions}>{button("/contact?service=partnership", ["Discuss a potential collaboration", "Discută despre o posibilă colaborare"])}{button(demo, openDemo, true)}</div>
      </>}
      {page === "about" && <>
        {intro(["About ALVOREM", "Despre ALVOREM"], ["Better business decisions start with reliable data", "Deciziile mai bune încep cu date fiabile"], ["ALVOREM builds business intelligence, automation and data quality solutions around decisions a team needs to make.", "ALVOREM dezvoltă soluții de business intelligence, automatizare și calitate a datelor în jurul deciziilor pe care echipele trebuie să le ia."])}
        {cards(principles)}
        <section className={styles.band}><div><p className={styles.kicker}>{t(["Founder", "Fondator"])}</p><h2>Andrei Untaru</h2><p>{t(["Andrei leads ALVOREM’s commercial discovery and delivery design, focusing on reporting reliability and reconciliation.", "Andrei coordonează discuțiile comerciale și proiectarea livrărilor ALVOREM, cu accent pe fiabilitatea raportării și reconciliere."])}</p></div><a className={shell.secondary} href="mailto:andrei@alvorem.ro">andrei@alvorem.ro</a></section>
      </>}
    </div>
  );
}
