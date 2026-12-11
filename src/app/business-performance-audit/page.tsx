import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/business-performance-audit");

export default async function Page() {
  return <BusinessRoute page="audit" />;
}
