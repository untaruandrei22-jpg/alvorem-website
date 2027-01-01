import { ContactRoute, type ContactQuery } from "@/components/business/BusinessRoute";
import { showroomMetadata } from "@/lib/showroom-seo";

export const generateMetadata = () => showroomMetadata("/contact");

export default async function Page({ searchParams }: { searchParams: Promise<ContactQuery> }) {
  return <ContactRoute query={await searchParams} />;
}
