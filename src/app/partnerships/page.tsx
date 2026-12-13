import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/partnerships");

export default async function Page() {
  return <BusinessRoute page="partnerships" />;
}
