import { runtimeSetting } from "@/lib/showroom-runtime-settings";
import { headers } from "next/headers";
import { showroomMode } from "./showroom-dev";
import { nonceHeader, publicOrigin, type ShowroomLocale } from "./showroom-paths";
import { publicPageUrl } from "./showroom-seo";

export async function ShowroomStructured({ locale }: { locale: ShowroomLocale }) {
  if (await showroomMode() !== "public" || runtimeSetting("B2B_SHOWROOM_INDEX") !== "1") return null;
  const nonce = (await headers()).get(nonceHeader) ?? undefined;
  const organisation = publicOrigin + "/#alvorem";
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": organisation, name: "ALVOREM", url: publicOrigin, logo: publicOrigin + "/showroom-favicon.svg" },
      { "@type": "WebSite", name: "ALVOREM", url: publicPageUrl("/", locale), inLanguage: locale, publisher: { "@id": organisation } },
      {
        "@type": "Service",
        name: locale === "ro" ? "Consultanță business intelligence și analiză de date" : "Business intelligence and data analytics consulting",
        provider: { "@id": organisation },
        areaServed: [{ "@type": "Country", name: "Romania" }, { "@type": "Place", name: "Europe" }],
      },
    ],
  };
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
