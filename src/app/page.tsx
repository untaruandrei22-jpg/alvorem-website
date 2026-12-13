import { BusinessRoute } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";
import { showroomEnabled } from "@/lib/showroom-dev";
import { PublicComingSoon } from "@/components/PublicComingSoon";

export const generateMetadata = () => showroomMetadata("/");

export default async function Page() {
  if (!await showroomEnabled()) return <PublicComingSoon />;
  return <BusinessRoute page="home" />;
}
