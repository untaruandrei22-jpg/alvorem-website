import { notFound } from "next/navigation";
import { BusinessRoute, ContactRoute, type ContactQuery } from "@/components/business/BusinessRoute";
import { DistributionDemo } from "@/components/business/DistributionDemo";
import { Showroom } from "@/components/showroom/Showroom";
import { LegalDocument } from "@/components/showroom/LegalDocument";
import { projectIds } from "@/components/showroom/model";
import { showroomMode } from "@/lib/showroom-dev";
import { businessPage, distributionPath, showroomPath } from "@/lib/showroom-paths";
import { showroomMetadata } from "@/lib/showroom-seo";

type Props = { params: Promise<{ segments?: string[] }>; searchParams: Promise<ContactQuery> };

function routeFor(segments: string[] = []) {
  return showroomPath("/ro" + (segments.length ? "/" + segments.join("/") : ""));
}

export async function generateMetadata({ params }: Props) {
  const route = routeFor((await params).segments);
  return route && await showroomMode() ? showroomMetadata(route.base, "ro") : {};
}

export default async function RomanianPage({ params, searchParams }: Props) {
  const route = routeFor((await params).segments);
  const mode = await showroomMode();
  if (!route || !mode) notFound();
  const path = route.base;
  const page = businessPage(path);
  if (page) return <BusinessRoute page={page} locale="ro" />;
  if (path === "/showroom") return <Showroom page="showroom" />;
  if (path === distributionPath) return <Showroom page="showroom" featuredDemo><DistributionDemo locale="ro" /></Showroom>;
  if (path === "/contact") return <ContactRoute query={await searchParams} locale="ro" />;
  if (path === "/privacy" || path === "/legal") return <Showroom page="contact"><LegalDocument document={path === "/privacy" ? "privacy" : "legal"} locale="ro" /></Showroom>;
  const project = projectIds.find(id => path === "/showroom/" + id);
  if (!project) notFound();
  return <Showroom project={project} />;
}
