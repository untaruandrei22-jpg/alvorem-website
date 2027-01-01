import { notFound } from "next/navigation";
import { ContactPage, pages } from "@/components/site/pages";
import { planName } from "@/components/site/prices";
import { SitePage } from "@/components/site/SitePage";
import { contactService } from "@/lib/showroom-contact-options";
import { showroomMode } from "@/lib/showroom-dev";
import { businessPages, type BusinessPage, type ShowroomLocale } from "@/lib/showroom-paths";
import { contactUsesRealDelivery } from "@/lib/showroom-release-settings";
import { ShowroomStructured } from "@/lib/showroom-structured";

export async function BusinessRoute({ page, locale = "en" }: { page: BusinessPage; locale?: ShowroomLocale }) {
  if (!await showroomMode()) notFound();
  const Page = pages[page];
  const path = Object.entries(businessPages).find(([, id]) => id === page)![0];
  return <>
    {page === "home" && <ShowroomStructured locale={locale} />}
    <SitePage locale={locale} path={path}><Page locale={locale} /></SitePage>
  </>;
}

export type ContactQuery = { service?: string | string[]; plan?: string | string[] };

export async function ContactRoute({ query, locale = "en" }: { query: ContactQuery; locale?: ShowroomLocale }) {
  const mode = await showroomMode();
  if (!mode) notFound();
  return <SitePage locale={locale} path="/contact">
    <ContactPage locale={locale} plan={planName(query.plan)} service={contactService(query.service)} live={mode === "public" || contactUsesRealDelivery()} />
  </SitePage>;
}
