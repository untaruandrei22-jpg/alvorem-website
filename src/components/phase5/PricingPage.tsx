import Link from "next/link";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { localize } from "@/components/showroom/site-copy";
import { firstYear, firstYearTotal, mismatch, plans, prices, questions } from "./pricing-copy";
import { Icon } from "./Visuals";
import phase from "./phase5.module.css";
import styles from "./pricing.module.css";

export function PricingPage({ locale }: { locale: ShowroomLocale }) {
  const t = localize(locale);
  const href = (path: string) => localizedPath(path, locale);
  const number = (value: number) => new Intl.NumberFormat(locale === "ro" ? "ro-RO" : "en-GB", { useGrouping: "always" }).format(value);
  const money = (value: number) => locale === "ro" ? `${number(value)} lei` : `RON ${number(value)}`;
  const setup = firstYear.setupHours * prices.extraHour;

  return <article className={`${phase.page} ${styles.pricing}`} data-phase5-page="pricing">
    <header className={`${phase.hero} ${styles.hero}`}>
      <div className={phase.lead}>
        <p className={phase.eyebrow}>{t(["ONE prices", "Prețuri ONE"])}</p>
        <h1>{t(["Clear prices for", "Prețuri clare pentru"])} <em>{t(["clear numbers.", "cifre clare."])}</em></h1>
        <p className={phase.leadCopy}>{t(["Your programs often show different numbers. ONE compares them and shows you where they don’t match.", "Programele tale arată adesea cifre diferite. ONE le compară și îți arată unde nu se potrivesc."])}</p>
        <div className={phase.actions}>
          <a className={phase.primary} href="#plans">{t(["See the prices", "Vezi prețurile"])}<Icon name="arrow"/></a>
          <Link className={phase.secondary} href={href("/contact#book")}>{t(["Talk to us", "Vorbește cu noi"])}<Icon name="arrow"/></Link>
        </div>
        <p className={styles.status}>{t(["ONE is not available yet. We are talking to the first companies now.", "ONE nu este încă disponibil. Acum discutăm cu primele firme."])}</p>
      </div>
      <figure className={styles.mismatch}>
        <dl>
          <div><dt>{t(["Your sales program says", "Programul de vânzări spune"])}</dt><dd>{money(mismatch.sales)}</dd></div>
          <div><dt>{t(["Your accounting says", "Contabilitatea spune"])}</dt><dd>{money(mismatch.accounting)}</dd></div>
          <div className={styles.gap}><dt>{t(["ONE helps you find this difference", "ONE te ajută să găsești diferența"])}</dt><dd>{money(mismatch.sales - mismatch.accounting)}</dd></div>
        </dl>
        <figcaption>{t(["Example with invented numbers.", "Exemplu cu cifre inventate."])}</figcaption>
      </figure>
    </header>

    <section className={styles.section}>
      <h2>{t(["You pay for three things", "Plătești pentru trei lucruri"])}</h2>
      <ol className={styles.steps}>
        <li><span aria-hidden="true">1</span><div>
          <h3>{t(["The check", "Verificarea"])}</h3><p className={styles.stepPrice}>{t([`${money(prices.audit)}, once`, `${money(prices.audit)}, o singură dată`])}</p>
          <p>{t(["We compare two files from one closed period and give you a list of what doesn’t match and what to fix.", "Comparăm două fișiere dintr-o perioadă închisă și îți dăm o listă cu ce nu se potrivește și ce e de reparat."])}</p>
          <Link href={href("/business-performance-audit")}>{t(["See what the check includes", "Vezi ce include verificarea"])}<Icon name="arrow"/></Link>
        </div></li>
        <li><span aria-hidden="true">2</span><div>
          <h3>{t(["The setup", "Pregătirea"])}</h3><p className={styles.stepPrice}>{t(["Fixed price, once", "Preț fix, o singură dată"])}</p>
          <p>{t(["We prepare ONE for the files from your programs. More programs mean more work. You know the price before we start.", "Pregătim ONE pentru fișierele din programele tale. Mai multe programe înseamnă mai mult de lucru. Știi prețul înainte să începem."])}</p>
        </div></li>
        <li><span aria-hidden="true">3</span><div>
          <h3>{t(["The subscription", "Abonamentul"])}</h3><p className={styles.stepPrice}>{t([`From ${money(plans[0].price)} a month`, `De la ${money(plans[0].price)} pe lună`])}</p>
          <p>{t(["ONE repeats the check, so new differences don’t pile up.", "ONE repetă verificarea, ca diferențele noi să nu se adune."])}</p>
        </div></li>
      </ol>
      <p className={styles.note}>{t(["You don’t have to take the subscription. If the check shows you don’t need it, we’ll tell you.", "Nu ești obligat să iei abonamentul. Dacă verificarea arată că nu ai nevoie de el, îți spunem."])}</p>
    </section>

    <section className={styles.section} id="plans">
      <h2>{t(["Choose by size", "Alegi după mărime"])}</h2>
      <p>{t(["Every plan does the same job. Only the size changes.", "Toate planurile fac același lucru. Diferă doar mărimea."])}</p>
      <div className={styles.plans}>{plans.map(plan => <section key={plan.id} className={styles.plan} data-plan={plan.id}>
        <h3>{plan.name}</h3>
        <p>{t(plan.fit)}</p>
        <p className={styles.price}>{plan.from && <span>{t(["from", "de la"])} </span>}<strong>{money(plan.price)}</strong> <span>{t(["a month", "pe lună"])}</span></p>
        <ul>{plan.includes.map(item => <li key={item[0]}>{t(item)}</li>)}</ul>
      </section>)}</div>
      <p className={styles.note}>{t(["VAT is added where it applies.", "Se adaugă TVA, acolo unde se aplică."])}</p>
    </section>

    <section className={`${styles.section} ${styles.example}`}>
      <div>
        <h2>{t(["What would the first year cost?", "Cât ar costa primul an?"])}</h2>
        <p>{t([`Example: one company with ${firstYear.sources} programs, on the ${firstYear.plan.name} plan.`, `Exemplu: o firmă cu ${firstYear.sources} programe, pe planul ${firstYear.plan.name}.`])}</p>
      </div>
      <dl>
        <div><dt>{t(["The check", "Verificarea"])}</dt><dd>{money(prices.audit)}</dd></div>
        <div><dt>{t([`The setup, ${firstYear.setupHours} hours of work`, `Pregătirea, ${firstYear.setupHours} ore de lucru`])}</dt><dd>{money(setup)}</dd></div>
        <div><dt>{t([`12 months × ${money(firstYear.plan.price)}`, `12 luni × ${money(firstYear.plan.price)}`])}</dt><dd>{money(12 * firstYear.plan.price)}</dd></div>
        <div className={styles.total}><dt>{t(["Total, first year", "Total, primul an"])}</dt><dd>{money(firstYearTotal)}</dd></div>
      </dl>
    </section>

    <section className={styles.section}>
      <h2>{t(["Simple questions", "Întrebări simple"])}</h2>
      <dl className={styles.questions}>{questions.map(([question, answer]) => <div key={question[0]}><dt>{t(question)}</dt><dd>{t(answer)}</dd></div>)}</dl>
    </section>

    <section className={phase.closing}><Icon name="people"/><div>
      <h2>{t(["Not sure which one fits?", "Nu știi ce ți se potrivește?"])}</h2>
      <p>{t(["Tell us which programs you use. We’ll tell you what you need.", "Spune-ne ce programe folosești. Îți spunem de ce ai nevoie."])}</p>
    </div><Link className={phase.primary} href={href("/contact#book")}>{t(["Let’s talk", "Hai să discutăm"])}<Icon name="arrow"/></Link></section>
  </article>;
}
