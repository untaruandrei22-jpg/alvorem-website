"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "@/components/showroom/ShowroomLink";
import type { Locale } from "@/components/showroom/model";
import { contactLengths, isPhone, type ContactService } from "@/lib/showroom-contact-options";
import { chosenNumber } from "./choice";
import { examples } from "./examples";
import { c, say } from "./kit";

type Problem = "name" | "way";
type Outcome = "delivered" | "preview" | "invalid" | "limited" | "failed";

export function EnquiryForm({ locale, plan, service, live }: { locale: Locale; plan?: string; service?: ContactService; live: boolean }) {
  const L = say(locale);
  const [selectedPlan, setSelectedPlan] = useState(plan);
  const [topic, setTopic] = useState(chosenNumber);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [working, setWorking] = useState(false);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const sent = outcome === "delivered" || outcome === "preview";
  useEffect(() => { if (sent) done.current?.focus(); }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (working) return;
    const form = event.currentTarget;
    const value = (key: string) => String(new FormData(form).get(key) ?? "").trim();
    const name = value("name"), way = value("way");
    const email = /^\S+@\S+\.\S+$/.test(way);
    const found: Problem[] = [];
    if (name.length < 2) found.push("name");
    if (!email && !isPhone(way)) found.push("way");
    setProblems(found);
    setOutcome(null);
    if (found.length) { form.querySelector<HTMLInputElement>(`[name="${found[0]}"]`)?.focus(); return; }

    const number = examples(L).find(item => item.id === topic)?.name ?? (topic === "other" ? L("Alta", "Another one") : L("Nu a ales", "Not chosen"));
    const description = [
      `${L("Cifra care nu iese", "Number that doesn’t add up")}: ${number}`,
      selectedPlan && `${L("Plan de interes", "Plan of interest")}: ${selectedPlan}`,
      `${L("Mesaj", "Message")}: ${value("message") || "–"}`,
    ].filter(Boolean).join("\n");
    setWorking(true);
    try {
      const response = await fetch("/api/showroom-contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, company: value("company"), ...(email ? { email: way } : { phone: way }), description, service: service ?? "audit", website: value("website"), locale }),
      });
      const { code } = await response.json();
      if (response.ok && code === "delivered") setOutcome("delivered");
      else if (response.ok && !live && code === "preview_accepted") setOutcome("preview");
      else setOutcome(response.status === 429 ? "limited" : response.status === 400 || response.status === 413 ? "invalid" : "failed");
    } catch {
      setOutcome("failed");
    } finally {
      setWorking(false);
    }
  }

  if (sent) return <div role="status">
    <h2 style={{ fontSize: 28 }} tabIndex={-1} ref={done}>{outcome === "delivered" ? L("Mulțumim. Am primit mesajul.", "Thank you. We have your message.") : L("Formularul merge.", "The form works.")}</h2>
    <p className={c("mute")} style={{ margin: "8px 0 18px" }}>{outcome === "delivered" ? L("Andrei vă contactează ca să stabiliți discuția de 20 de minute.", "Andrei will contact you to set up the 20-minute call.") : L("Aceasta este o versiune de test: nu s-a trimis niciun email.", "This is a test version: no email was sent.")}</p>
    <button type="button" className={c("btn")} onClick={() => setOutcome(null)}>{L("Trimiteți alt mesaj", "Send another message")}</button>
  </div>;

  const field = (key: Problem) => ({ name: key, "aria-invalid": problems.includes(key) || undefined, "aria-describedby": problems.includes(key) ? `problem-${key}` : undefined });
  return <form onSubmit={submit} noValidate aria-busy={working} data-enquiry-form>
    {selectedPlan && <p className={c("ales")}>{L("Vă interesează planul", "You are interested in the plan")} <b>{selectedPlan}</b> <button type="button" className={c("btn s")} onClick={() => setSelectedPlan(undefined)}>{L("Scoateți", "Remove")}</button></p>}
    <label>{L("Numele dumneavoastră", "Your name")}<input type="text" {...field("name")} required autoComplete="name" maxLength={contactLengths.name} />
      {problems.includes("name") && <span className={c("err")} id="problem-name">{L("Scrieți numele, ca să știm cui răspundem.", "Enter your name, so we know who to reply to.")}</span>}</label>
    <label>{L("Firma (opțional)", "Company (optional)")}<input type="text" name="company" autoComplete="organization" maxLength={contactLengths.company} /></label>
    <label>{L("Email sau telefon", "Email or phone")}<input type="text" {...field("way")} required maxLength={contactLengths.email} />
      {problems.includes("way") && <span className={c("err")} id="problem-way">{L("Scrieți un email complet sau un număr de telefon.", "Enter a full email address or a phone number.")}</span>}</label>
    <label>{L("Care cifră nu vă iese?", "Which number doesn’t add up?")}<select name="topic" value={topic} onChange={event => setTopic(event.target.value)}>
      <option value="">{L("Alegeți", "Choose")}</option>
      {examples(L).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      <option value="other">{L("Alta", "Another one")}</option></select></label>
    <label>{L("Ce s-a întâmplat ultima dată? (opțional)", "What happened last time? (optional)")}<textarea name="message" maxLength={1000} /></label>
    <div hidden><label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <button className={c("btn g")} disabled={working}>{working ? L("Se trimite…", "Sending…") : L("Cereți discuția", "Ask for the call")}</button>
    {outcome && <p className={c("err")} role="alert">{outcome === "limited" ? L("Prea multe încercări. Așteptați un minut și încercați din nou.", "Too many attempts. Wait a minute and try again.") : outcome === "invalid" ? L("Verificați numele și emailul sau telefonul.", "Check your name and your email or phone.") : <>{L("Mesajul nu a putut fi trimis. Ce ați scris este încă aici. Ne puteți scrie și la", "The message could not be sent. What you wrote is still here. You can also write to")} <a href="mailto:andrei@alvorem.ro">andrei@alvorem.ro</a>.</>}</p>}
    <p className={c("mute sm")}>{L("Folosim datele doar ca să vă răspundem.", "We use your details only to reply.")} <Link className={c("a")} style={{ fontWeight: 400 }} href="/privacy">{L("Confidențialitate", "Privacy")}</Link></p>
  </form>;
}
