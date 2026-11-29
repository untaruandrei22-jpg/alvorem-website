"use client";

import { localizedPath } from "@/lib/showroom-paths";
import Link from "./ShowroomLink";
import { useState, type FormEvent } from "react";
import { contactLengths, serviceOptions, workloadOptions, type ContactService } from "@/lib/showroom-contact-options";
import { localize } from "./site-copy";
import type { Locale } from "./model";
import style from "./showroom.module.css";

const copy = {
  name: ["Full name", "Nume complet"],
  company: ["Company", "Companie"],
  email: ["Business email", "Email profesional"],
  country: ["Country", "Țară"],
  service: ["Service of interest", "Serviciul de interes"],
  workload: ["Estimated weekly workload", "Volum estimat de lucru pe săptămână"],
  description: ["Project description", "Descrierea proiectului"],
  choose: ["Not specified", "Nespecificat"],
  optional: ["Optional project details", "Detalii opționale despre proiect"],
  sampleName: ["Example: Alex Morgan", "Exemplu: Alex Popescu"],
  sampleCompany: ["Example: Northwind Analytics", "Exemplu: Northwind Analytics"],
  sampleEmail: ["alex@example.com", "alex@example.com"],
  sampleCountry: ["Example: Netherlands", "Exemplu: Țările de Jos"],
  sampleDescription: ["What are you working on, what needs to change, and what is your target date?", "La ce lucrezi, ce ai vrea să schimbi și când ai nevoie de rezultat?"],
  privacy: ["Privacy notice", "Notă de confidențialitate"],
  notice: ["This DEV form validates test enquiries without saving their content or sending any email. Use sample details and avoid confidential information.", "Formularul DEV validează solicitările de test fără a salva conținutul sau a trimite emailuri. Folosește date fictive și evită informațiile confidențiale."],
  fullNotice: ["Read the privacy policy", "Citește politica de confidențialitate"],
  liveNotice: ["ALVOREM uses these details to assess and respond to your enquiry. Avoid sharing confidential or sensitive information.", "ALVOREM folosește aceste date pentru a evalua și a răspunde solicitării. Evită informațiile confidențiale sau sensibile."],
  liveSubmit: ["Send enquiry", "Trimite solicitarea"],
  liveWorking: ["Sending…", "Se trimite…"],
  delivered: ["Your enquiry was accepted for delivery. Thank you for contacting ALVOREM.", "Solicitarea a fost acceptată pentru livrare. Îți mulțumim că ai contactat ALVOREM."],
  liveFailed: ["We could not confirm delivery. Your entries are still here.", "Nu am putut confirma livrarea. Datele introduse sunt încă aici."],
  submit: ["Test enquiry", "Testează solicitarea"],
  working: ["Checking…", "Se verifică…"],
  success: ["Test enquiry validated. No email was sent.", "Solicitarea de test a fost validată. Nu s-a trimis niciun email."],
  invalid: ["Check the required fields and enter at least 20 characters in the description.", "Verifică datele obligatorii și scrie cel puțin 20 de caractere în descriere."],
  limited: ["Too many attempts. Wait a minute and try again.", "Prea multe încercări. Așteaptă un minut și încearcă din nou."],
  failed: ["The form could not be validated. Your entries are still here. Please try again.", "Formularul nu a putut fi validat. Datele introduse sunt încă aici. Încearcă din nou."],
} as const;

type Feedback = "success" | "delivered" | "invalid" | "limited" | "failed";

export function ContactForm({ locale, service, commercial }: { locale: Locale; service?: ContactService; commercial: boolean }) {
  const label = localize(locale);
  const [working, setWorking] = useState(false);
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    const form = event.currentTarget;
    setWorking(true);
    setFeedback(null);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), locale }),
      });
      const result = await response.json();
      if (response.ok && (result.code === "delivered" || (!commercial && result.code === "preview_accepted"))) {
        form.reset();
        setFeedback(result.code === "delivered" ? "delivered" : "success");
      } else if (response.status === 429) {
        setFeedback("limited");
      } else {
        setFeedback(response.status === 400 || response.status === 413 ? "invalid" : "failed");
      }
    } catch {
      setFeedback("failed");
    } finally {
      setWorking(false);
    }
  }

  return (
    <form className={style.contactForm} action="/api/showroom-contact" method="post" onSubmit={submit} aria-describedby="contact-privacy" aria-busy={working}>
      <div className={style.formGrid}>
        <label>{label(copy.name)}<input required name="name" placeholder={label(copy.sampleName)} autoComplete="name" minLength={2} maxLength={contactLengths.name} /></label>
        <label>{label(copy.email)}<input required name="email" placeholder={label(copy.sampleEmail)} type="email" autoComplete="email" maxLength={contactLengths.email} /></label>
      </div>
      <label>{label(copy.description)}<textarea required name="description" placeholder={label(copy.sampleDescription)} rows={5} minLength={20} maxLength={contactLengths.description} /></label>
      <details className={style.optionalDetails} open={service ? true : undefined} onInvalidCapture={event => { event.currentTarget.open = true; }}>
        <summary>{label(copy.optional)}</summary>
        <div className={style.formGrid}>
          <label>{label(copy.company)}<input name="company" placeholder={label(copy.sampleCompany)} autoComplete="organization" minLength={2} maxLength={contactLengths.company} /></label>
          <label>{label(copy.country)}<input name="country" placeholder={label(copy.sampleCountry)} autoComplete="country-name" minLength={2} maxLength={contactLengths.country} /></label>
          <label>{label(copy.service)}<select name="service" defaultValue={service ?? ""}>
            <option value="">{label(copy.choose)}</option>
            {serviceOptions.map(([id, en, ro]) => <option key={id} value={id}>{label([en, ro])}</option>)}
          </select></label>
          <label>{label(copy.workload)}<select name="workload" defaultValue="">
            <option value="">{label(copy.choose)}</option>
            {workloadOptions.map(([id, en, ro]) => <option key={id} value={id}>{label([en, ro])}</option>)}
          </select></label>
        </div>
      </details>
      <div hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div className={style.privacyNotice} id="contact-privacy">
        <h2>{label(copy.privacy)}</h2><p>{label(commercial ? copy.liveNotice : copy.notice)} <Link href={localizedPath("/privacy", locale)}>{label(copy.fullNotice)}</Link></p>
      </div>
      <div className={style.formActions}>
        <button className={style.primary} disabled={working} type="submit">{label(commercial ? working ? copy.liveWorking : copy.liveSubmit : working ? copy.working : copy.submit)}</button>
        {(feedback === "success" || feedback === "delivered") && <p className={style.formSuccess} role="status">{label(copy[feedback])}</p>}
        {feedback && feedback !== "success" && feedback !== "delivered" && <p className={style.formError} role="alert">{label(feedback === "failed" && commercial ? copy.liveFailed : copy[feedback])}</p>}
      </div>
    </form>
  );
}
