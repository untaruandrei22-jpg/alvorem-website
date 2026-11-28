import Link from "next/link";
import { showroomMode } from "@/lib/showroom-dev";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { providerDetails } from "@/lib/showroom-release-settings";
import style from "./showroom.module.css";

type Pair = readonly [string, string];
const contact = "hello@alvorem.ro";

export async function LegalDocument({ document, locale }: { document: "privacy" | "legal"; locale: ShowroomLocale }) {
  const t = (value: Pair) => value[locale === "ro" ? 1 : 0];
  const privacy = document === "privacy";
  const details = await showroomMode() === "public" ? providerDetails() : null;

  return (
    <article className={`${style.wrap} ${style.section} ${style.legalDocument}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{privacy ? t(["Privacy policy", "Politica de confidențialitate"]) : t(["Legal information and website terms", "Informații legale și condiții de utilizare"])}</h1>
        {!details && <p>{t(["DEV draft for review. Provider details and retention require approval before publication.", "Document DEV pentru verificare. Datele prestatorului și retenția necesită aprobare înainte de publicare."])}</p>}
      </header>
      <section>
        <h2>{t(["Service provider", "Prestatorul serviciilor"])}</h2>
        {details ? <dl>
          <dt>{t(["Registered sole trader (PFA)", "Denumire PFA"])}</dt><dd>{details.name}</dd>
          <dt>{t(["Registered office", "Sediu profesional"])}</dt><dd>{details.address}</dd>
          <dt>{t(["Trade register number", "Număr de ordine în Registrul Comerțului"])}</dt><dd>{details.registration}</dd>
          <dt>{t(["Tax identification number", "Cod unic de înregistrare"])}</dt><dd>{details.cui}</dd>
          <dt>{t(["Contact", "Contact"])}</dt><dd><a href={`mailto:${contact}`}>{contact}</a> · {details.phone}</dd>
        </dl> : <p>{t(["The verified legal name, registered office, trade register number, tax ID and phone number will be supplied by the PFA owner.", "Titularul PFA va furniza denumirea legală, sediul profesional, numărul din Registrul Comerțului, codul unic de înregistrare și numărul de telefon."])}</p>}
      </section>
      {privacy ? <>
        <section>
          <h2>{t(["Enquiries and data processing", "Solicitări și prelucrarea datelor"])}</h2>
          <p>{t(["The form asks for your name, company, professional email, country, service of interest, estimated availability and project description. We use this information to assess, reply to and follow up on your request. Providing these details is voluntary, but we need them to process a complete enquiry. Avoid including confidential or sensitive data.", "Formularul solicită numele, compania, adresa profesională de email, țara, serviciul de interes, disponibilitatea estimată și descrierea proiectului. Folosim aceste informații pentru a evalua solicitarea, a răspunde și a continua discuția. Furnizarea datelor este voluntară, dar avem nevoie de ele pentru a procesa o solicitare completă. Evită datele confidențiale sau sensibile."])}</p>
          <p>{t(["For steps requested by an individual before a possible contract, the proposed basis is GDPR Article 6(1)(b). For company representatives and site security, the proposed basis is legitimate interests under Article 6(1)(f), namely handling business enquiries and preventing abuse. We do not use the form for newsletter subscriptions or automated decisions.", "Pentru demersurile cerute de o persoană înaintea unui posibil contract, temeiul propus este art. 6 alin. (1) lit. b) din GDPR. Pentru reprezentanții companiilor și securitatea site-ului, temeiul propus este interesul legitim conform art. 6 alin. (1) lit. f), respectiv gestionarea solicitărilor B2B și prevenirea abuzurilor. Formularul nu este folosit pentru abonarea la newsletter sau decizii automatizate."]).replace(details ? /proposed /g : /$^/, "").replace(details ? /propus /g : /$^/, "")}</p>
        </section>
        <section>
          <h2>{t(["Recipients and retention", "Destinatari și retenție"])}</h2>
          <p>{t(["Hosting and security are provided by Cloudflare. Google Workspace is the designated email provider in the release plan. Authorised access is limited to handling enquiries and operating the site. International processing, where applicable, requires safeguards documented in the respective vendor agreements.", "Cloudflare asigură găzduirea și securitatea. Google Workspace este furnizorul de email desemnat în planul de lansare. Accesul autorizat este limitat la gestionarea solicitărilor și operarea site-ului. Dacă există prelucrare internațională, garanțiile aplicabile sunt documentate în contractele cu furnizorii."])}</p>
          <p>{details ? (locale === "ro" ? `Solicitările comerciale care nu duc la un contract sunt păstrate cel mult ${details.retention} zile de la ultima interacțiune, cu excepția celor necesare pentru obligații legale sau apărarea drepturilor.` : `Enquiries that do not lead to a contract are kept for up to ${details.retention} days from the last interaction, subject to legal obligations or the need to defend legal rights.`) : t(["No enquiries are retained by the simulated DEV transport. The retention period for commercial correspondence requires approval before launch.", "Transportul simulat DEV nu reține solicitările. Durata de retenție a corespondenței comerciale trebuie aprobată înainte de lansare."])}</p>
          <p>{t(["The application uses the requesting IP for short-window rate limiting. The form payload is not written to application logs. Hosting and access-provider log retention is governed by the approved operating configuration.", "Aplicația folosește IP-ul cererii pentru limitarea frecvenței pe intervale scurte. Conținutul formularului nu este scris în logurile aplicației. Retenția logurilor de găzduire și acces depinde de configurația operațională aprobată."])}</p>
        </section>
        <section>
          <h2>{t(["Your rights", "Drepturile tale"])}</h2>
          <p>{t(["Depending on the circumstances, you may request access, rectification, erasure, restriction or portability, or object to processing on legitimate-interest grounds. You can complain to the Romanian supervisory authority (ANSPDCP) or your competent supervisory authority.", "În funcție de situație, poți solicita acces, rectificare, ștergere, restricționare, portabilitate sau te poți opune prelucrării bazate pe interes legitim. Poți depune o plângere la ANSPDCP sau la autoritatea de supraveghere competentă."])}</p>
          {details && <p>{t(["For a rights request, write to", "Pentru solicitări privind drepturile, scrie la"])} <a href={`mailto:${contact}`}>{contact}</a>.</p>}
        </section>
        <section>
          <h2>{t(["Cookies and browser storage", "Cookie-uri și stocare în browser"])}</h2>
          <p>{t(["This showroom uses browser storage for explicitly selected language preferences. It includes no advertising or analytics tracking. The private DEV preview has an authentication session managed by Cloudflare Access. Optional storage or tracking, if introduced, requires a fresh consent assessment.", "Showroom-ul folosește stocarea în browser pentru preferințele de limbă selectate explicit. Nu include urmărire publicitară sau de analiză. Previzualizarea DEV privată folosește o sesiune de autentificare gestionată de Cloudflare Access. Orice stocare sau urmărire opțională introdusă ulterior necesită reevaluarea consimțământului."])}</p>
        </section>
      </> : <>
        <section>
          <h2>{t(["Website and demonstrations", "Website și demonstrații"])}</h2>
          <p>{t(["The six interactive case studies use synthetic data and illustrative architectures. They do not expose employer or client systems and do not establish a service contract. The parties agree on commercial terms and deliverables separately.", "Cele șase studii de caz interactive folosesc date sintetice și arhitecturi ilustrative. Nu expun sisteme ale angajatorilor sau ale clienților și nu încheie un contract de servicii. Părțile stabilesc separat condițiile comerciale și livrabilele."])}</p>
        </section>
        <section>
          <h2>{t(["Technology marks", "Mărci tehnologice"])}</h2>
          <p>{t(["ALVOREM is independent. Product names and approved icons identify tools in the stack or in technical diagrams. Python and its logo are trademarks of the Python Software Foundation. dbt and its logo are trademarks of dbt Labs, LLC. Microsoft Power BI and Google Cloud product marks belong to their respective owners.", "ALVOREM este independent. Denumirile produselor și iconițele aprobate identifică instrumente din stack sau din diagramele tehnice. Python și sigla sa sunt mărci ale Python Software Foundation. dbt și sigla sa sunt mărci ale dbt Labs, LLC. Mărcile Microsoft Power BI și ale produselor Google Cloud aparțin titularilor respectivi."])}</p>
        </section>
      </>}
      <Link className={style.back} href={localizedPath(privacy ? "/legal" : "/privacy", locale)}>
        {privacy ? t(["Legal information", "Informații legale"]) : t(["Privacy policy", "Politica de confidențialitate"])}
      </Link>
    </article>
  );
}
