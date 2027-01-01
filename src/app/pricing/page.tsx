import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/pricing");

export default async function Page() {
  return <BusinessRoute page="pricing" />;
}
