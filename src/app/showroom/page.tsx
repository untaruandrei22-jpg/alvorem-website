import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled, showroomMetadata } from "@/lib/showroom-dev";

export const metadata = showroomMetadata("Showroom", "Explore six interactive BI and data analytics demonstrations.");

export default async function ShowroomPage() {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="showroom" />;
}
