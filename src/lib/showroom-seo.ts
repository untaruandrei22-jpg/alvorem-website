import { runtimeSetting } from "@/lib/showroom-runtime-settings";
import type { Metadata } from "next";
import { showroomMode } from "./showroom-dev";
import { localizedPath, publicOrigin, type ShowroomLocale } from "./showroom-paths";
import { seoCopy } from "./showroom-seo-copy";

export function publicPageUrl(path: string, locale: ShowroomLocale) {
  return publicOrigin + localizedPath(path, locale);
}

export function alternateUrls(path: string) {
  return { en: publicPageUrl(path, "en"), ro: publicPageUrl(path, "ro"), "x-default": publicPageUrl(path, "en") };
}

export async function showroomMetadata(path: string, locale: ShowroomLocale = "en"): Promise<Metadata> {
  const copy = seoCopy(path, locale);
  const isPublic = await showroomMode() === "public";
  const index = isPublic && runtimeSetting("B2B_SHOWROOM_INDEX") === "1";
  const url = publicPageUrl(path, locale);
  const image = { url: publicOrigin + `/showroom-social-${locale}.png`, width: 1200, height: 630, alt: "ALVOREM" };
  const verification = isPublic ? runtimeSetting("B2B_GOOGLE_SITE_VERIFICATION") : undefined;
  return {
    ...copy,
    icons: { icon: "/showroom-favicon.svg" },
    robots: { index, follow: index, noarchive: !index },
    alternates: { canonical: url, languages: alternateUrls(path) },
    openGraph: { ...copy, type: "website", siteName: "ALVOREM", url, locale: locale === "ro" ? "ro_RO" : "en_GB", alternateLocale: locale === "ro" ? "en_GB" : "ro_RO", images: [image] },
    twitter: { ...copy, card: "summary_large_image", images: [image.url] },
    ...(verification ? { verification: { google: verification } } : {}),
  };
}
