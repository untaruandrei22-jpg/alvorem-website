import { BusinessRoute } from "@/components/business/BusinessRoute";
import { businessPages } from "@/lib/showroom-paths";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/one");

export default async function Page() {
  return <BusinessRoute page={businessPages["/one"]} />;
}
