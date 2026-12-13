"use client";

import { useEffect, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import Link from "@/components/showroom/ShowroomLink";
import { localize } from "@/components/showroom/site-copy";
import { cases } from "@/components/showroom/content";
import { ProjectPreview } from "@/components/showroom/ProjectPreview";
import { ContactForm } from "@/components/showroom/ContactForm";
import type { Locale, ProjectId } from "@/components/showroom/model";
import type { ContactService } from "@/lib/showroom-contact-options";
import { type Pair, tagline } from "@/components/business/copy";
import { DistributionExhibit } from "./DistributionExhibit";
import { explore, processStages, solutions, talk } from "./copy";
import { FlowVisual, Icon, Photo } from "./Visuals";
import styles from "./phase5.module.css";

const primary = "/contact#book";

function CTA({ href, children, secondary = false }: { href: string; children: ReactNode; secondary?: boolean }) {
  return <Link className={secondary ? styles.secondary : styles.primary} href={href}>{children}<Icon name="arrow" /></Link>;
}

function Lead({ label, heading, accent, copy, children }: { label: string; heading: string; accent: string; copy: string; children?: ReactNode }) {
  return <div className={styles.lead}>
    <p className={styles.eyebrow}>{label}</p>
    <h1>{heading} <em>{accent}</em></h1>
    <p className={styles.leadCopy}>{copy}</p>
    {children}
  </div>;
}

function Process({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const t = localize(locale);
  return <section className={`${styles.process} ${compact ? styles.processCompact : ""}`}>
    <h2>{t(compact ? ["How we work","Cum lucrăm"] : ["A clear, collaborative process.","Un proces clar, construit împreună."])}</h2>
    <ol>{processStages.map((item,index)=><li key={item.title[0]}><span className={styles.stepMark} aria-hidden="true"><Icon name={item.icon}/><span>0{index+1}</span></span><div><h3>{t(item.title)}</h3><p>{t(item.description)}</p></div></li>)}</ol>
  </section>;
}

function Closing({ locale, heading, copy }: { locale: Locale; heading: Pair; copy: Pair }) {
  const t = localize(locale);
  return <section className={styles.closing}><Icon name="people" /><div><h2>{t(heading)}</h2><p>{t(copy)}</p></div><CTA href={primary}>{t(talk)}</CTA></section>;
}

const businessOutcomes = [
  { icon: "layers", heading: ["Unify your data","Unește datele"], detail: ["Bring your business sources together.","Reunește sursele de date ale afacerii."] },
  { icon: "shield", heading: ["Improve data quality","Îmbunătățește calitatea datelor"], detail: ["Find differences before they distort reporting.","Identifică diferențele înainte să afecteze raportarea."] },
  { icon: "spark", heading: ["Automate workflows","Automatizează fluxurile"], detail: ["Reduce repetitive work and keep oversight.","Redu munca repetitivă și păstrează controlul."] },
  { icon: "bars", heading: ["Improve performance","Îmbunătățește performanța"], detail: ["Use reliable figures to act with confidence.","Ia decizii pe baza unor cifre verificabile."] },
] as const;

export function Phase5Home({ locale }: { locale: Locale }) {
  const t = localize(locale);
  return <article className={styles.page} data-phase5-page="home">
    <div className={`${styles.hero} ${styles.homeHero}`}>
      <Lead label={t(["Data · Automation · AI · Performance","Date · Automatizare · AI · Performanță"])}
        heading={t(["From scattered\ndata to business","De la date dispersate la"])} accent={t(["clarity.","decizii clare."])}
        copy={t(["We turn complex data and manual processes into reliable reporting, simpler workflows and measurable results.","Transformăm datele complexe și procesele manuale în raportare fiabilă, fluxuri mai simple și rezultate măsurabile."])}>
        <div className={styles.actions}><CTA href="/solutions">{t(explore)}</CTA><CTA href="/about" secondary>{t(["See how it works","Vezi cum lucrăm"])}</CTA></div>
      </Lead>
      <FlowVisual mode="home" locale={locale}/>
    </div>
    <ul className={styles.outcomes}>{businessOutcomes.map(({icon,heading,detail})=><li key={heading[0]}><Icon name={icon} /><div><h2>{t(heading)}</h2><p>{t(detail)}</p></div></li>)}</ul>
    <Closing locale={locale} heading={["A long-term partner for your digital progress.","Un partener pe termen lung pentru progresul tău digital."]} copy={["From reliable data to measurable business impact.","De la date fiabile la impact măsurabil în business."]}/>
  </article>;
}

export function Phase5Solutions({ locale }: { locale: Locale }) {
  const t = localize(locale);
  return <article className={styles.page} data-phase5-page="solutions">
    <div className={`${styles.hero} ${styles.solutionsHero}`}>
      <Lead label={t(["Solutions","Soluții"])} heading={t(["Your challenges.\nOur expertise.","Provocările tale.\nExpertiza noastră."])} accent={t(["Shared progress.","Progres împreună."])}
        copy={t(["We start with a business problem and build a solution your team can use and verify.","Pornim de la o problemă de business și construim o soluție pe care echipa o poate folosi și verifica."])}>
        <div className={styles.actions}><CTA href={primary}>{t(["Discuss your needs","Discută despre ce ai nevoie"])}</CTA><CTA href="/showroom" secondary>{t(["See solutions in action","Vezi soluțiile în acțiune"])}</CTA></div>
      </Lead>
      <FlowVisual mode="solutions" locale={locale}/>
    </div>
    <div className={styles.solutionCards}>{solutions.map(item=><section className={styles.solutionCard} id={item.id} key={item.id} data-solution={item.id}>
      <div><Icon name={item.icon} /><h2>{t(item.title)}</h2></div>
      <p>{t(item.summary)}</p>
      <details>
        <summary>{t(["Explore solution","Vezi soluția"])}</summary>
        <p>{t(item.detail)}</p>
        <Link href={item.href}>{t(item.id === "performance" ? ["See the audit scope","Vezi perimetrul analizei"] : ["Open the example","Deschide exemplul"])}<Icon name="arrow"/></Link>
      </details>
    </section>)}</div>
    <Process locale={locale} compact/>
    <Closing locale={locale} heading={["Let’s build the right solution for your business.","Construim împreună soluția potrivită pentru afacerea ta."]} copy={["Start with one business challenge.","Începem cu o provocare de business."]}/>
  </article>;
}

const filterNames = [
  { id: "all", title: ["All demos","Toate demo-urile"] },
  { id: "data", title: ["Data","Date"] },
  { id: "analytics", title: ["Analytics","Analiză"] },
  { id: "automation", title: ["Automation & AI","Automatizare și AI"] },
] as const;
type Filter = (typeof filterNames)[number]["id"];

const exhibits: ReadonlyArray<{id:ProjectId; group:Filter; name:Pair}> = [
  { id:"migration", group:"data", name:["Data Reconciliation","Reconcilierea datelor"] },
  { id:"matching", group:"data", name:["Data Quality Monitor","Monitorizarea calității datelor"] },
  { id:"monitoring", group:"automation", name:["Workflow Monitoring","Monitorizarea fluxurilor"] },
  { id:"executive", group:"analytics", name:["Executive Business Intelligence","Business Intelligence executiv"] },
  { id:"procurement", group:"analytics", name:["Procurement & Suppliers","Achiziții și furnizori"] },
  { id:"finance", group:"automation", name:["Finance & Margin","Financiar și marjă"] },
];

export function Phase5Showroom({ locale }: { locale: Locale }) {
  const t = localize(locale);
  const [filter,setFilter] = useState<Filter>("all");
  const visible = exhibits.filter(exhibit=>filter === "all" || exhibit.group === filter);
  const showConcepts = filter === "all" || filter === "automation" || filter === "analytics";
  return <article className={styles.page} data-phase5-page="showroom">
    <div className={styles.exhibitionStage}>
    <div className={`${styles.hero} ${styles.showroomHero}`}>
      <Lead label="Showroom" heading={t(["See what we can","Vezi ce putem"])} accent={t(["build together.","construi împreună."])}
        copy={t(["Explore working examples of data, automation and business insight on synthetic datasets.","Explorează exemple funcționale de analiză și automatizare pe seturi de date sintetice."])}/>
      <Photo artwork="showroom" alt={t(["Two colleagues discussing a project.","Doi colegi discută despre un proiect."])}/>
    </div>
    <section className={styles.distributionFeature}>
      <div className={styles.featureCopy}><p className={styles.eyebrow}>{t(["Featured functional demo","Demo funcțional recomandat"])}</p><h2>{t(["Distribution Performance","Performanță în distribuție"])}</h2>
        <p>{t(["Trace the margin difference to a credit note and incomplete product cost.","Urmărește diferența de marjă până la o notă de credit și un cost incomplet."])}</p>
        <CTA href="/showroom/distribution">{t(["Launch demo","Deschide demo-ul"])}</CTA>
      </div>
      <DistributionExhibit locale={locale} />
    </section>
    </div>
    <section className={styles.exhibition}>
      <div className={styles.galleryHead}><h2>{t(["Explore the showroom","Explorează showroom-ul"])}</h2>
        <div className={styles.filters} role="group" aria-label={t(["Filter demonstrations","Filtrează demonstrațiile"])}>
          {filterNames.map(item=><button type="button" key={item.id} onClick={()=>setFilter(item.id)} aria-pressed={item.id===filter} aria-controls="showroom-exhibits">{t(item.title)}</button>)}
        </div>
      </div>
      <p className={styles.filterStatus} role="status" aria-atomic="true">{t([`Showing ${visible.length} of ${exhibits.length} additional functional demos`, `Afișăm ${visible.length} din ${exhibits.length} demo-uri funcționale suplimentare`])}</p>
      <ul className={styles.exhibitList} id="showroom-exhibits">
        {visible.map(({id,name})=><li key={id} data-phase5-demo={id}>
          <Link href={`/showroom/${id}`} className={styles.exhibitCard}>
            <div className={styles.miniPreview} aria-hidden="true"><ProjectPreview project={id} locale={locale} compact/></div>
            <div><h3>{t(name)}</h3><p>{t(cases[id].short)}</p><span>{t(["Launch demo","Deschide demo-ul"])} <Icon name="arrow"/></span></div>
          </Link>
        </li>)}
      </ul>
      {showConcepts && <div className={styles.concepts}>
        {filter !== "analytics" && <details><summary>{t(["AI Business Assistant","Asistent AI pentru business"])} <small>{t(["Concept","Concept"])}</small></summary><p>{t(["An illustrative assistant could explain a variance using a controlled set of documents. Validation and human review would be agreed for each use case.","Un asistent ar putea explica o abatere pe baza unor documente controlate. Validarea și verificarea umană s-ar stabili pentru fiecare caz."])}</p></details>}
        {filter !== "automation" && <details><summary>{t(["Inventory & Stock","Inventar și stocuri"])} <small>{t(["Concept","Concept"])}</small></summary><p>{t(["An illustrative stock review would compare expected demand, on-hand inventory and supplier lead times.","O analiză ilustrativă ar compara cererea estimată, stocul disponibil și termenele de livrare ale furnizorilor."])}</p></details>}
      </div>}
    </section>
    <Closing locale={locale} heading={["Your business. Your challenges. Let’s build together.","Afacerea ta, provocările tale. Construim împreună."]} copy={["Discuss what a practical example could look like for your team.","Discutăm cum ar arăta un exemplu util pentru echipa ta."]}/>
  </article>;
}

export function Phase5About({ locale }: { locale: Locale }) {
  const t = localize(locale);
  return <article className={styles.page} data-phase5-page="about">
    <div className={`${styles.hero} ${styles.aboutHero}`}>
      <Lead label={t(["Our approach","Abordarea noastră"])} heading={t(["A structured path\nfrom challenge","Un parcurs clar\nde la provocare"])} accent={t(["to lasting impact.","la impact durabil."])}
        copy={t(["We combine business understanding and technical expertise to build practical solutions people can trust.","Combinăm înțelegerea afacerii și expertiza tehnică pentru a construi soluții practice, în care oamenii pot avea încredere."])}>
        <CTA href={primary}>{t(talk)}</CTA>
      </Lead>
      <Photo artwork="approach" alt={t(["A path follows a mountain ridge in soft morning light.","O potecă urmează creasta muntelui în lumina dimineții."])}/>
    </div>
    <Process locale={locale}/>
    <section className={styles.commitment}>
      <Photo artwork="commitment" alt="" />
      <div><p className={styles.eyebrow}>{t(["Our commitment","Angajamentul nostru"])}</p><h2>{t(["A partner beyond delivery.","Un partener și după livrare."])}</h2>
        <p>{t(["We stay close to the people using the solution and help it evolve as the business grows.","Rămânem aproape de oamenii care folosesc soluția și o adaptăm pe măsură ce afacerea crește."])}</p>
      </div>
      <CTA href={primary}>{t(talk)}</CTA>
    </section>
    <div className={styles.aboutSignature}><span>{t(["Founder · Andrei Untaru","Fondator · Andrei Untaru"])}</span><span>{tagline}</span></div>
  </article>;
}

export function Phase5Contact({ locale, service, commercial }: { locale: Locale; service?: ContactService; commercial: boolean }) {
  const t = localize(locale);
  const [intent, setIntent] = useState<"book" | "message" | null>(null);
  useEffect(() => {
    const readIntent = () => {
      const hash = window.location.hash;
      setIntent(hash === "#book" ? "book" : hash === "#message" ? "message" : null);
    };
    readIntent();
    window.addEventListener("hashchange", readIntent);
    window.addEventListener("popstate", readIntent);
    return () => {
      window.removeEventListener("hashchange", readIntent);
      window.removeEventListener("popstate", readIntent);
    };
  }, []);
  useEffect(() => {
    if (!intent) return;
    document.getElementById(intent)?.scrollIntoView({ block: "start" });
    document.getElementById("enquiry-heading")?.focus({ preventScroll: true });
  }, [intent]);
  function openEnquiry(event: MouseEvent<HTMLAnchorElement>, next: "book" | "message") {
    event.preventDefault();
    if (window.location.hash !== event.currentTarget.hash) window.history.pushState(null, "", event.currentTarget.hash);
    if (intent === next) {
      document.getElementById("enquiry-heading")?.focus({ preventScroll: true });
      document.getElementById(next)?.scrollIntoView({ block: "start" });
    } else {
      setIntent(next);
    }
  }
  return <article className={styles.page} data-phase5-page="contact">
    <div className={`${styles.hero} ${styles.contactHero}`}>
      <Lead label={t(["Contact","Contact"])} heading={t(["Let’s build","Construim"])} accent={t(["what’s next.","ce urmează."])}
        copy={t(["A focused conversation about your goals, challenges and opportunities.","O discuție clară despre obiectivele, provocările și oportunitățile tale."])}>
        <a id="open-call" className={styles.primary} href="#book" onClick={event=>openEnquiry(event,"book")} aria-controls="enquiry" aria-expanded={intent === "book"}>{t(["Book a call","Programează o discuție"])}<Icon name="arrow"/></a>
        <p className={styles.contactAside}>{t(["Have a business challenge in mind? Bring one example to the call.","Ai o provocare de business în minte? Adu un exemplu în discuție."])}</p>
      </Lead>
      <Photo artwork="contact" alt={t(["Illustrative ALVOREM workspace with a branded coffee cup, notebook and laptop, and a softly blurred business meeting in the background.","Imagine ilustrativă a unui spațiu de lucru ALVOREM, cu o ceașcă de cafea, agendă și laptop, și o întâlnire de business discret estompată în fundal."])}/>
    </div>
    <section className={`${styles.closing} ${styles.messageStrip}`}><Icon name="mail"/><div><h2>{t(["Prefer to send a message?","Preferi să trimiți un mesaj?"])}</h2>
      <p>{t(["Share a few details so we can have a useful conversation.","Spune-ne câteva detalii ca să avem o discuție utilă."])}</p></div>
      <a id="open-message" className={styles.secondary} href="#message" onClick={event=>openEnquiry(event,"message")} aria-controls="enquiry" aria-expanded={intent === "message"}>{t(["Send a message","Trimite un mesaj"])}<Icon name="arrow"/></a>
    </section>
    <section className={styles.contactFormSection} id="enquiry" hidden={!intent}>
      <button type="button" className={styles.closeEnquiry} onClick={() => {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        setIntent(null);
        document.getElementById(intent === "book" ? "open-call" : "open-message")?.focus();
      }}><Icon name="close"/>{t(["Close enquiry","Închide solicitarea"])}</button>
      <div id="message"><div id="book"><h2 id="enquiry-heading" tabIndex={-1}>{t(intent === "book" ? ["Request a 20-minute call","Solicită o discuție de 20 de minute"] : ["Tell us what you’re working on","Spune-ne la ce lucrezi"])}</h2>
        <p>{t(intent === "book" ? ["For a call, include a time zone and two convenient time windows. We’ll confirm a slot by email.","Pentru o discuție, include fusul orar și două intervale convenabile. Confirmăm ora prin email."] : ["Tell us a little about your project and the outcome you need. We’ll reply by email.","Spune-ne câteva detalii despre proiect și rezultatul dorit. Îți răspundem prin email."])}</p>
        <a href="mailto:hello@alvorem.ro">hello@alvorem.ro</a>
      </div></div>
      <ContactForm locale={locale} service={service} commercial={commercial} />
    </section>
  </article>;
}
