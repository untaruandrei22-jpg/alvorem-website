import type { Metadata } from "next";
import { headers } from "next/headers";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/lora/400.css";
import "@fontsource/lora/400-italic.css";
import "@fontsource/lora/500.css";
import { LocaleProvider } from "@/components/LocaleProvider";
import { PublicComingSoon } from "@/components/PublicComingSoon";
import { SiteLocaleCopy } from "@/components/SiteLocaleCopy";
import "./globals.css";
import { localeHeader, nonceHeader } from "@/lib/showroom-paths";
import { publicShowroomConfigured } from "@/lib/showroom-release-settings";

export const metadata: Metadata = {
  title: "ALVOREM",
  description: "Business intelligence, automation and data reconciliation for B2B distributors.",
  metadataBase: new URL("https://alvorem.ro"),
};

const themeScript = `
  (() => {
    try {
      const stored = localStorage.getItem("alvorem-theme");
      const preferred = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.dataset.theme = stored === "dark" || stored === "light" ? stored : preferred;
    } catch (_) {
      document.documentElement.dataset.theme = "light";
    }
  })();
`;

const localeScript = `
  (() => {
    try {
      const stored = localStorage.getItem("alvorem-locale");
      const locale = stored === "ro" || stored === "en" ? stored : "en";
      document.documentElement.lang = locale;
      document.documentElement.dataset.locale = locale;
    } catch (_) {
      document.documentElement.lang = "en";
      document.documentElement.dataset.locale = "en";
    }
  })();
`;

const publicHosts = new Set(["alvorem.ro", "www.alvorem.ro"]);

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const requestHeaders = await headers();
  const host = (requestHeaders.get("host") || "")
    .split(":")[0]
    .toLowerCase();
  const isPublicComingSoonHost = publicHosts.has(host) && !publicShowroomConfigured();
  const explicit = requestHeaders.get(localeHeader);
  const locale = explicit === "ro" || explicit === "en" ? explicit : undefined;
  const nonce = requestHeaders.get(nonceHeader) ?? undefined;

  return (
    <html lang={locale ?? "en"} data-locale={locale} suppressHydrationWarning>
      <head>
        {!isPublicComingSoonHost && <script nonce={nonce} dangerouslySetInnerHTML={{ __html: themeScript }} />}
        {!isPublicComingSoonHost && !locale && <script nonce={nonce} dangerouslySetInnerHTML={{ __html: localeScript }} />}
      </head>
      <body>
        {isPublicComingSoonHost ? (
          <PublicComingSoon />
        ) : (
          <LocaleProvider routeLocale={locale}>
            <SiteLocaleCopy />
            {children}
          </LocaleProvider>
        )}
      </body>
    </html>
  );
}
