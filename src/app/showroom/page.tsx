import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";

import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/showroom");

export default async function ShowroomPage() {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="showroom" />;
}
