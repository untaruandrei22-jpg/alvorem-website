import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/solutions");

export default async function Page() {
  return <BusinessRoute page="solutions" />;
}
