import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { LegalDocument } from "@/components/showroom/LegalDocument";
import { showroomEnabled } from "@/lib/showroom-dev";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/legal");

export default async function Page() {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="contact"><LegalDocument document="legal" locale="en" /></Showroom>;
}
