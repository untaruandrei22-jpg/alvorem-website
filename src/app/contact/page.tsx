import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled, showroomMetadata } from "@/lib/showroom-dev";

export const metadata = showroomMetadata("Contact", "Discuss a data, analytics or business intelligence project with ALVOREM.");

export default async function ContactPage() {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="contact" />;
}
