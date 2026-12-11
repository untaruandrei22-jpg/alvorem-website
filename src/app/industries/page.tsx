import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/industries");

export default async function Page() {
  return <BusinessRoute page="industries" />;
}
