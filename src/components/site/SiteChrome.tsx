"use client";

import { useRef, useState } from "react";
import Link from "@/components/showroom/ShowroomLink";
import type { Locale } from "@/components/showroom/model";
import { useTheme } from "@/components/showroom/ThemeSelector";
import { useLocale } from "@/components/LocaleProvider";
import { localizedPath, showroomPath } from "@/lib/showroom-paths";
import { c, say } from "./kit";
import { navigation } from "./navigation";

function Mark() {
  return <svg width="33" height="27" viewBox="0 0 46 38" aria-hidden="true"><path fill="#bba17d" d="M0 38 23 0 46 38H37L23 12 9 38Z M18 31 26 19 28 23 23 31Z" /></svg>;
}

const sun = "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6 19 19M19 5l-1.4 1.4M6.4 17.6 5 19";
const moon = "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z";

export function SiteHeader({ locale, path }: { locale: Locale; path?: string }) {
  const L = say(locale);
  const { setLocale } = useLocale();
  const { shown, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const other: Locale = locale === "ro" ? "en" : "ro";
  const themeLabel = shown === "dark" ? L("Mod luminos", "Light mode") : L("Mod întunecat", "Dark mode");
  const current = (href: string) => path === href ? "page" : undefined;

  function changeLanguage() {
    setLocale(other);
    const here = showroomPath(window.location.pathname);
    if (here) window.location.assign(localizedPath(here.base, other) + window.location.search + window.location.hash);
  }

  return <header className={c(open ? "head open" : "head")} onKeyDown={event => {
    if (event.key === "Escape" && open) { setOpen(false); menu.current?.focus(); }
  }}>
    <div className={c("w")}>
      <Link className={c("logo")} href="/" aria-label={`ALVOREM, ${L("acasă", "home")}`}><Mark /><span>ALVOREM</span></Link>
      <nav className={c("nav")} id="site-navigation" aria-label={L("Navigare principală", "Main navigation")}>
        {navigation.map(item => <Link key={item.href} href={item.href} aria-current={current(item.href)} onClick={() => setOpen(false)}>{L(item.ro, item.en)}</Link>)}
        <Link className={c("only")} href="/contact" aria-current={current("/contact")} onClick={() => setOpen(false)}>Contact</Link>
      </nav>
      <div className={c("acts")} style={{ gap: 8, flexWrap: "nowrap" }}>
        <button type="button" className={c("ic")} onClick={toggle} disabled={shown === null} aria-label={themeLabel} data-tip={themeLabel} data-theme-toggle>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={shown === "dark" ? sun : moon} /></svg>
        </button>
        <button type="button" className={c("ic")} lang={other} onClick={changeLanguage} aria-label={L("Switch to English", "Treceți în română")} data-language-toggle>{other.toUpperCase()}</button>
        <Link className={c("btn g s hide")} href="/contact">{L("Hai să discutăm", "Let’s talk")}</Link>
        <button type="button" className={c("ic menu")} ref={menu} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>{L("Meniu", "Menu")}</button>
      </div>
    </div>
  </header>;
}

export function SiteFooter({ locale }: { locale: Locale }) {
  const L = say(locale);
  return <footer><div className={c("w")}>
    <div><span className={c("logo")}><Mark /><span>ALVOREM</span></span><p className={c("mute")} style={{ marginTop: 6 }}>{L("Lucruri complicate, explicate simplu.", "Complicated things, simply explained.")}</p></div>
    <nav aria-label={L("Subsol", "Footer")}>
      {navigation.map(item => <Link key={item.href} href={item.href}>{L(item.ro, item.en)}</Link>)}
      <Link href="/ask">{L("Întrebați ALVO", "Ask ALVO")}</Link>
      <Link href="/contact">Contact</Link>
      <Link href="/privacy">{L("Confidențialitate", "Privacy")}</Link>
      <Link href="/legal">{L("Informații legale", "Legal")}</Link>
    </nav>
  </div></footer>;
}
