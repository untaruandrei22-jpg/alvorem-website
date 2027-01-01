import Link from "next/link";
import { showroomMode } from "@/lib/showroom-dev";
import { localizedPath, type ShowroomLocale } from "@/lib/showroom-paths";
import { providerDetails } from "@/lib/showroom-release-settings";
import style from "./showroom.module.css";

type Pair = readonly [string, string];
const contact = "andrei@alvorem.ro";

export async function LegalDocument({ document, locale }: { document: "privacy" | "legal"; locale: ShowroomLocale }) {
  const t = (value: Pair) => value[locale === "ro" ? 1 : 0];
  const privacy = document === "privacy";
  const details = await showroomMode() === "public" ? providerDetails() : null;

  return (
    <article className={`${style.wrap} ${style.section} ${style.legalDocument}`}>
      <header className={`${style.sectionIntro} ${style.pageIntro}`}>
        <h1>{privacy ? t(["Privacy policy", "Politica de confidențialitate"]) : t(["Legal information and website terms", "Informații legale și condiții de utilizare"])}</h1>
        {!details && <p>{t(["DEV draft for review. Legal identity is not displayed in this private preview; publication requires a separate release approval.", "Document DEV pentru verificare. Identitatea juridică nu este afișată în această previzualizare privată; publicarea necesită o aprobare separată."])}</p>}
      </header>
      <section>
        <h2>{privacy ? t(["Data controller", "Operatorul de date"]) : t(["Service provider", "Prestatorul serviciilor"])}</h2>
        {details ? <dl>
          <dt>{t(["Registered sole trader (PFA)", "Denumire PFA"])}</dt><dd>{details.name}</dd>
          <dt>{t(["Registered office", "Sediu profesional"])}</dt><dd>{details.address}</dd>
          <dt>{t(["Trade register number", "Număr de ordine în Registrul Comerțului"])}</dt><dd>{details.registration}</dd>
          <dt>{t(["Tax identification number", "Cod unic de înregistrare"])}</dt><dd>{details.cui}</dd>
          <dt>{t(["Contact", "Contact"])}</dt><dd><a href={`mailto:${contact}`}>{contact}</a> · {details.phone}</dd>
        </dl> : <p>{t(["The owner has supplied the legal identification details. They are withheld from this DEV preview.", "Titularul PFA a furnizat datele de identificare juridică. Acestea nu sunt afișate în previzualizarea DEV."])}</p>}
      </section>
      {privacy ? <>
        <section>
          <h2>{t(["Enquiries and data processing", "Solicitări și prelucrarea datelor"])}</h2>
          {!details && <p>{t(["Use fictional data in this protected preview. Submissions are simulated without sending email.", "Folosește date fictive în acest mediu protejat. Solicitările sunt simulate, fără trimitere de email."])}</p>}
          <p>{t(["The form requires your name and either an email address or a phone number. Company, the number you want to discuss, the plan of interest and a message are optional. We use the information you provide to assess, reply to and follow up on your request. Providing information is voluntary; the required fields enable us to respond to an enquiry. Avoid including confidential or sensitive data.", "Formularul solicită obligatoriu numele și o adresă de email sau un număr de telefon. Compania, cifra despre care vrei să discuți, planul de interes și mesajul sunt opționale. Folosim informațiile furnizate pentru a evalua solicitarea, a răspunde și a continua discuția. Furnizarea informațiilor este voluntară; câmpurile obligatorii ne permit să răspundem solicitării. Evită datele confidențiale sau sensibile."])}</p>
          <p>{t(["For steps requested by an individual before a possible contract, the proposed basis is GDPR Article 6(1)(b). For company representatives and site security, the proposed basis is legitimate interests under Article 6(1)(f), namely handling business enquiries and preventing abuse. We do not use the form for newsletter subscriptions or automated decisions.", "Pentru demersurile cerute de o persoană înaintea unui posibil contract, temeiul propus este art. 6 alin. (1) lit. b) din GDPR. Pentru reprezentanții companiilor și securitatea site-ului, temeiul propus este interesul legitim conform art. 6 alin. (1) lit. f), respectiv gestionarea solicitărilor B2B și prevenirea abuzurilor. Formularul nu este folosit pentru abonarea la newsletter sau decizii automatizate."]).replace(details ? /proposed /g : /$^/, "").replace(details ? /propus /g : /$^/, "")}</p>
        </section>
        <section>
          <h2>{t(["Recipients and retention", "Destinatari și retenție"])}</h2>
          <p>{t(["Hosting and security are provided by Cloudflare. Google Workspace provides commercial email. Authorised access is limited to handling enquiries and operating the site. The providers may process data outside the European Economic Area. Where applicable, transfers must rely on an adequacy decision or appropriate safeguards such as standard contractual clauses. Information about applicable safeguards and copies can be requested at the contact address below.", "Cloudflare asigură găzduirea și securitatea. Google Workspace asigură serviciul de email comercial. Accesul autorizat este limitat la gestionarea solicitărilor și operarea site-ului. Furnizorii pot prelucra date în afara Spațiului Economic European. După caz, transferurile trebuie să se bazeze pe o decizie de adecvare sau pe garanții adecvate, precum clauzele contractuale standard. Informațiile privind garanțiile aplicabile și copiile acestora pot fi solicitate la adresa de contact de mai jos."])}</p>
          <p>{details ? (locale === "ro" ? `Solicitările comerciale care nu duc la un contract sunt păstrate cel mult ${details.retention} zile de la ultima interacțiune relevantă, cu excepția celor necesare pentru obligații legale sau apărarea drepturilor.` : `Enquiries that do not lead to a contract are kept for up to ${details.retention} days from the last meaningful interaction, subject to legal obligations or the need to defend legal rights.`) : t(["The simulated DEV transport does not retain enquiries. The approved commercial policy is a maximum of 90 days from the last meaningful interaction for enquiries that do not lead to a contract, subject to legal obligations and defence of legal rights.", "Transportul simulat DEV nu reține solicitările. Politica comercială aprobată prevede maximum 90 de zile de la ultima interacțiune relevantă pentru solicitările fără contract, cu excepția obligațiilor legale și apărării drepturilor."])}</p>
          <p>{t(["The application uses the requesting IP for short-window rate limiting. The form payload is not written to application logs. Hosting and access-provider log retention is governed by the approved operating configuration.", "Aplicația folosește IP-ul cererii pentru limitarea frecvenței pe intervale scurte. Conținutul formularului nu este scris în logurile aplicației. Retenția logurilor de găzduire și acces depinde de configurația operațională aprobată."])}</p>
        </section>
        <section>
          <h2>{t(["Your rights", "Drepturile tale"])}</h2>
          <p>{t(["Depending on the circumstances, you may request access, rectification, erasure, restriction or portability, or object to processing on legitimate-interest grounds. You can complain to the Romanian supervisory authority (ANSPDCP) or your competent supervisory authority. Requests are generally answered within one month under GDPR Article 12, subject to permitted extensions.", "În funcție de situație, poți solicita acces, rectificare, ștergere, restricționare, portabilitate sau te poți opune prelucrării bazate pe interes legitim. Poți depune o plângere la ANSPDCP sau la autoritatea de supraveghere competentă. Solicitările primesc, în general, răspuns în termen de o lună conform art. 12 GDPR, cu posibilitatea prelungirilor permise de lege."])}</p>
          <p>{t(["For a rights request, write to", "Pentru solicitări privind drepturile, scrie la"])} <a href={`mailto:${contact}`}>{contact}</a>. <a href="https://www.dataprotection.ro/">ANSPDCP</a>.</p>
        </section>
        <section>
          <h2>{t(["Cookies and browser storage", "Cookie-uri și stocare în browser"])}</h2>
          <p>{t(["This showroom uses browser storage for your language and appearance choices. It includes no advertising or analytics tracking. The private DEV preview has an authentication session managed by Cloudflare Access. Optional storage or tracking, if introduced, requires a fresh consent assessment.", "Showroom-ul folosește stocarea în browser pentru preferințele de limbă și aspect. Nu include urmărire publicitară sau de analiză. Previzualizarea DEV privată folosește o sesiune de autentificare gestionată de Cloudflare Access. Orice stocare sau urmărire opțională introdusă ulterior necesită reevaluarea consimțământului."])}</p>
        </section>
      </> : <>
        <section>
          <h2>{t(["Website and demonstrations", "Website și demonstrații"])}</h2>
          <p>{t(["All seven interactive demonstrations use synthetic data and illustrative architectures. They do not expose employer or client systems and do not establish a service contract. The parties agree on commercial terms, fees, applicable taxes and deliverables separately in a written offer or contract. The website does not accept orders or payments.", "Toate cele șapte demonstrații interactive folosesc date sintetice și arhitecturi ilustrative. Nu expun sisteme ale angajatorilor sau ale clienților și nu încheie un contract de servicii. Părțile stabilesc separat condițiile comerciale, tarifele, taxele aplicabile și livrabilele prin ofertă scrisă sau contract. Website-ul nu acceptă comenzi sau plăți."])}</p>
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
