import { notFound } from "next/navigation";
import { DistributionDemo } from "@/components/business/DistributionDemo";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";
import { distributionPath } from "@/lib/showroom-paths";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata(distributionPath);

export default async function DistributionPage() {
  if (!await showroomEnabled()) notFound();
  return <Showroom page="showroom" featuredDemo><DistributionDemo locale="en" /></Showroom>;
}
