import type { ReactNode } from "react";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-ext-400.css";
import "@fontsource/inter/latin-ext-500.css";
import "@fontsource/inter/latin-ext-600.css";
import "@fontsource/inter/latin-ext-700.css";
import type { Locale } from "@/components/showroom/model";
import { c, say } from "./kit";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { Tooltips } from "./Tooltips";

export function SitePage({ locale, path, children }: { locale: Locale; path: string; children: ReactNode }) {
  return <div className={c("alv")} data-site-page={path} data-no-translate>
    <a className={c("skip")} href="#content">{say(locale)("Treceți la conținut", "Skip to content")}</a>
    <SiteHeader key={path} locale={locale} path={path} />
    <main className={c("page")} id="content" tabIndex={-1}>{children}</main>
    <SiteFooter locale={locale} />
    <Tooltips />
  </div>;
}
