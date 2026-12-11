import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";
import { ShowroomStructured } from "@/lib/showroom-structured";
import type { ShowroomLocale } from "@/lib/showroom-paths";
import { BusinessContent } from "./BusinessContent";
import type { BusinessPage } from "./copy";

export async function BusinessRoute({ page, locale = "en" }: { page: BusinessPage; locale?: ShowroomLocale }) {
  if (!await showroomEnabled()) notFound();
  return <>
    {page === "home" && <ShowroomStructured locale={locale} />}
    <Showroom page={page}>
      <BusinessContent page={page} locale={locale} showPrice={page === "audit" && process.env.B2B_PUBLIC_AUDIT_PRICE === "1"} />
    </Showroom>
  </>;
}
