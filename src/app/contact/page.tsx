import { contactService } from "@/lib/showroom-contact-options";
import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";
import { showroomMode } from "@/lib/showroom-dev";
import { contactUsesRealDelivery } from "@/lib/showroom-release-settings";

import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/contact");

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ service?: string | string[] }> }) {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="contact" commercial={await showroomMode() === "public" || contactUsesRealDelivery()} service={contactService((await searchParams).service)} />;
}
