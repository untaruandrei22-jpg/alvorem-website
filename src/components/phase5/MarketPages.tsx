import Link from "next/link";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { localize } from "@/components/showroom/site-copy";
import type { Pair } from "@/components/business/copy";
import { Icon, type IconName } from "./Visuals";
import phase from "./phase5.module.css";
import styles from "./market-pages.module.css";

type Page = "industries" | "partnerships";
type Card = { id: string; icon: IconName; title: Pair; description: Pair; outcome: Pair; href: string; action: Pair };

const sectors: readonly Card[] = [
  { id: "distribution", icon: "layers", title: ["Distribution", "Distribuție"], description: ["Greater visibility, efficient flows and better inventory control.", "Vizibilitate mai bună, fluxuri eficiente și controlul stocurilor."], outcome: ["Reconcile margin after discounts, returns and cost of goods.", "Reconciliază marja după discounturi, retururi și costul mărfii."], href: "/showroom/distribution", action: ["Explore distribution", "Vezi demo-ul de distribuție"] },
  { id: "manufacturing", icon: "build", title: ["Manufacturing", "Producție"], description: ["Connect operational data, monitor quality and improve productivity.", "Conectează datele operaționale, monitorizează calitatea și îmbunătățește productivitatea."], outcome: ["Clearer production KPIs, reliable quality checks and visibility into exceptions.", "Indicatori de producție mai clari, verificări fiabile ale calității și vizibilitate asupra excepțiilor."], href: "/showroom/monitoring", action: ["Explore workflow monitoring", "Vezi monitorizarea fluxurilor"] },
  { id: "retail", icon: "bars", title: ["Retail", "Retail"], description: ["Connect sales, inventory and margin for better decisions.", "Conectează vânzările, stocurile și marja pentru decizii mai bune."], outcome: ["Reliable sales reporting and visibility into business performance.", "Raportare fiabilă a vânzărilor și vizibilitate asupra performanței."], href: "/showroom/executive", action: ["Explore business reporting", "Vezi raportarea de business"] },
  { id: "logistics", icon: "run", title: ["Logistics", "Logistică"], description: ["Improve visibility across workflows, capacity and delivery performance.", "Îmbunătățește vizibilitatea asupra fluxurilor, capacității și performanței livrărilor."], outcome: ["Track operational exceptions and prioritise follow-up.", "Urmărește excepțiile operaționale și prioritizează acțiunile."], href: "/contact?service=automation#message", action: ["Discuss logistics", "Discută despre logistică"] },
  { id: "services", icon: "people", title: ["Services", "Servicii"], description: ["Simplify reporting and understand workload, costs and performance.", "Simplifică raportarea și înțelege volumul de muncă, costurile și performanța."], outcome: ["Better visibility into capacity, recurring work and service delivery.", "Vizibilitate mai bună asupra capacității, activităților recurente și livrării."], href: "/contact?service=bi#message", action: ["Discuss services", "Discută despre servicii"] },
];
const models: readonly Card[] = [
  { id: "delivery", icon: "layers", title: ["Delivery partners", "Parteneri de livrare"], description: ["Work together on reporting, reconciliation and defined data workstreams, including ERP delivery.", "Colaborăm în raportare, reconciliere și fluxuri de date bine definite, inclusiv în proiecte ERP."], outcome: ["Complementary delivery capacity", "Capacitate de livrare complementară"], href: "/contact?service=partnership#message", action: ["Explore delivery partnership", "Explorează parteneriatul de livrare"] },
  { id: "technology", icon: "build", title: ["Technology partners", "Parteneri tehnologici"], description: ["Combine complementary tools and expertise with agreed controls and acceptance evidence.", "Combinăm instrumente și expertiză complementare, cu verificări și dovezi de acceptare agreate."], outcome: ["Complementary expertise", "Expertiză complementară"], href: "/contact?service=partnership#message", action: ["Explore technology partnership", "Explorează parteneriatul tehnologic"] },
  { id: "referral", icon: "people", title: ["Referral partners", "Parteneri de recomandare"], description: ["Connect opportunities while agreeing customer ownership, confidentiality and data boundaries.", "Conectăm oportunități, stabilind responsabilitățile față de client, confidențialitatea și limitele accesului la date."], outcome: ["Shared business opportunities", "Oportunități de business comune"], href: "/contact?service=partnership#message", action: ["Explore referral partnership", "Explorează parteneriatul de recomandare"] },
];
const steps: readonly { icon: IconName; title: Pair; detail: Pair }[] = [
  { icon: "search", title: ["Align", "Aliniere"], detail: ["Explore the fit, opportunity and shared goals.", "Explorăm compatibilitatea, oportunitatea și obiectivele comune."] },
  { icon: "layers", title: ["Collaborate", "Colaborare"], detail: ["Agree the model, scope, roles and next steps.", "Agreăm modelul, perimetrul, rolurile și pașii următori."] },
  { icon: "bars", title: ["Grow", "Creștere"], detail: ["Deliver together and build a lasting relationship.", "Livrăm împreună și construim o relație durabilă."] },
];
const challenges: readonly { icon: IconName; title: Pair; detail: Pair }[] = [
  {icon:"layers",title:["Operational complexity","Complexitate operațională"],detail:["Bring clarity across teams, data and processes.","Aducem claritate în echipe, date și procese."]},
  {icon:"shield",title:["Data you can trust","Date de încredere"],detail:["Reconcile figures and trace exceptions to source.","Reconciliem cifrele și urmărim excepțiile până la sursă."]},
  {icon:"spark",title:["Manual work","Muncă manuală"],detail:["Automate repetitive tasks with appropriate oversight.","Automatizăm sarcinile repetitive, cu verificări adecvate."]},
  {icon:"bars",title:["Measurable performance","Performanță măsurabilă"],detail:["Agree meaningful KPIs and track improvement.","Agreăm indicatori relevanți și urmărim îmbunătățirea."]},
];
const benefits: readonly {icon: IconName; title: Pair; detail: Pair}[] = [
  {icon:"people",title:["Shared growth","Creștere comună"],detail:["Find opportunities that fit both businesses.","Identificăm oportunități potrivite ambelor afaceri."]},
  {icon:"layers",title:["Complementary expertise","Expertiză complementară"],detail:["Combine business and technical capabilities.","Combinăm competențe de business și tehnice."]},
  {icon:"bars",title:["Client impact","Impact pentru client"],detail:["Focus on practical, verifiable outcomes.","Urmărim rezultate practice și verificabile."]},
  {icon:"shield",title:["Long-term trust","Încredere pe termen lung"],detail:["Agree responsibilities and protect data.","Agreăm responsabilitățile și protejăm datele."]},
];

export function MarketPage({ page, locale }: { page: Page; locale: ShowroomLocale }) {
  const t = localize(locale);
  const partner = page === "partnerships";
  const list = partner ? models : sectors;
  const href = (path: string) => localizedPath(path, locale);
  const contact = partner ? "/contact?service=partnership#book" : "/contact#book";
  const sectionId = partner ? "partnership-models" : "industry-sectors";
  return <article className={phase.page + " " + styles.market} data-phase5-page={page}>
    <header className={phase.hero + " " + styles.hero}>
      <div className={phase.lead}>
        <p className={phase.eyebrow}>{t(partner ? ["Partnerships","Parteneriate"] : ["Industries","Industrii"])}</p>
        <h1>{t(partner ? ["Partnerships that help both sides","Parteneriate care ajută ambele părți să"] : ["Industry insight, tailored to your","Expertiză adaptată"])} <em>{t(partner ? ["grow.","crească."] : ["business.","afacerii tale."])}</em></h1>
        <p className={phase.leadCopy}>{t(partner ? ["We build trusted delivery, technology and referral partnerships that create real value for clients and partners alike.","Construim parteneriate de livrare, tehnologice și de recomandare, care creează valoare pentru clienți și parteneri."] : ["We adapt data, automation and performance solutions to different operating models, so they fit your industry, processes and goals.","Adaptăm soluțiile de date, automatizare și performanță la modele operaționale diferite, pentru industria, procesele și obiectivele tale."])}</p>
        <div className={phase.actions}>
          <a className={phase.primary} href={"#" + sectionId}>{t(partner ? ["Explore partnership models","Explorează parteneriatele"] : ["Explore industries","Explorează industriile"])}<Icon name="arrow"/></a>
          <a className={phase.secondary} href={partner ? "#collaboration-process" : "#industry-outcomes"}>{t(partner ? ["See how we collaborate","Vezi cum colaborăm"] : ["See outcomes by sector","Vezi rezultate pe sectoare"])}<Icon name="arrow"/></a>
        </div>
      </div>
      <figure className={styles.heroArtwork} data-market-art={page} role="img" aria-label={t(partner ? ["Illustrative glass panels and flowing ribbons converge into a shared structure.","Panouri de sticlă și fluxuri ilustrative converg într-o structură comună."] : ["Illustrative views of distribution, manufacturing, retail, logistics and services connected by data flows.","Reprezentări ilustrative ale distribuției, producției, retailului, logisticii și serviciilor, conectate prin fluxuri de date."])} />
    </header>
    <section className={styles.section} id={sectionId}>
      <p className={phase.eyebrow}>{t(partner ? ["Our partnership models","Modele de parteneriat"] : ["Our industries","Industriile vizate"])}</p>
      <h2>{t(partner ? ["Flexible ways to work together.","Modalități flexibile de colaborare."] : ["Where we create value.","Unde creăm valoare."])}</h2>
      <p className={styles.intro}>{t(partner ? ["Three complementary ways to build mutual value.","Trei modalități complementare de a crea valoare reciprocă."] : ["Practical applications of data and automation, tailored to your operating reality.","Aplicații practice ale datelor și automatizării, adaptate realității operaționale."])}</p>
      <div className={styles.cards} data-market-columns={partner ? "3" : "5"}>{list.map(item=><section className={styles.marketCard} key={item.id} data-market-card={item.id}>
        <span className={styles.cardIcon}><Icon name={item.icon}/></span>
        <h3>{t(item.title)}</h3><p>{t(item.description)}</p>
        <Link href={href(item.href)}>{t(item.action)}<Icon name="arrow"/></Link>
      </section>)}</div>
    </section>
    {partner ? <>
      <section id="collaboration-process" className={styles.section}>
        <p className={phase.eyebrow}>{t(["How we work together","Cum lucrăm împreună"])}</p>
        <h2>{t(["A simple, collaborative process.","Un proces simplu, colaborativ."])}</h2>
        <ol className={styles.steps}>{steps.map((step,i)=><li key={step.title[0]}><span className={styles.cardIcon}><Icon name={step.icon}/></span><div><h3>0{i+1}. {t(step.title)}</h3><p>{t(step.detail)}</p></div></li>)}</ol>
      </section>
      <section className={styles.section + " " + styles.valueSection}>
        <p className={phase.eyebrow}>{t(["Why partner with ALVOREM","De ce ALVOREM"])}</p>
        <h2>{t(["A partnership built for lasting value.","Un parteneriat construit pentru valoare durabilă."])}</h2>
        <ul className={styles.benefits}>{benefits.map(b=><li key={b.title[0]}><Icon name={b.icon}/><h3>{t(b.title)}</h3><p>{t(b.detail)}</p></li>)}</ul>
        <Link className={styles.evidence} href={href("/showroom/distribution")}>{t(["Explore synthetic delivery evidence in our distribution demo","Vezi dovezi de livrare cu date sintetice în demo-ul de distribuție"])}<Icon name="arrow"/></Link>
      </section>
    </> : <>
      <section className={styles.section}>
        <p className={phase.eyebrow}>{t(["Common challenges we solve","Provocări comune pe care le abordăm"])}</p>
        <h2>{t(["Turning industry challenges into performance.","Transformăm provocările industriei în performanță."])}</h2>
        <ul className={styles.benefits}>{challenges.map(b=><li key={b.title[0]}><Icon name={b.icon}/><h3>{t(b.title)}</h3><p>{t(b.detail)}</p></li>)}</ul>
      </section>
      <section className={styles.section} id="industry-outcomes">
        <p className={phase.eyebrow}>{t(["What changes by industry","Ce diferă în funcție de industrie"])}</p>
        <h2>{t(["A focus on the outcomes that matter.","Accent pe rezultatele care contează."])}</h2>
        <dl className={styles.outcomes}>{sectors.map(item=><div key={item.id}><dt><Icon name={item.icon}/>{t(item.title)}</dt><dd>{t(item.outcome)}</dd></div>)}</dl>
        <Link className={styles.evidence} href={href("/business-performance-audit")}>{t(["Explore the Business Performance Audit","Explorează Business Performance Audit"])}<Icon name="arrow"/></Link>
      </section>
    </>}
    <section className={styles.banner}>
      <div>
        <h2>{t(partner ? ["Start a partnership conversation.","Începe o discuție despre parteneriat."] : ["Discuss your industry context.","Discută despre contextul industriei tale."])}</h2>
        <p>{t(partner ? ["Tell us about your goals and opportunities, and let’s explore how we can grow together.","Spune-ne obiectivele și oportunitățile tale și explorăm cum putem crește împreună."] : ["Tell us about your operating model and goals. Let’s explore the right approach for your sector.","Spune-ne despre modelul operațional și obiectivele tale. Explorăm abordarea potrivită pentru sectorul tău."])}</p>
        <Link className={phase.primary} href={href(contact)}>{t(["Let’s talk","Hai să discutăm"])}<Icon name="arrow"/></Link>
      </div>
      <span className={styles.bannerArtwork} aria-hidden="true"/>
    </section>
  </article>;
}
