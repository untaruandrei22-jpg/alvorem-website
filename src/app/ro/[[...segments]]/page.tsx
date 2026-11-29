import { notFound } from "next/navigation";
import { Showroom } from "@/components/showroom/Showroom";
import { LegalDocument } from "@/components/showroom/LegalDocument";
import { projectIds } from "@/components/showroom/model";
import { contactService } from "@/lib/showroom-contact-options";
import { showroomEnabled } from "@/lib/showroom-dev";
import { showroomMode } from "@/lib/showroom-dev";
import { contactUsesRealDelivery } from "@/lib/showroom-runtime-settings";
import { showroomPath } from "@/lib/showroom-paths";
import { showroomMetadata } from "@/lib/showroom-seo";
import { ShowroomStructured } from "@/lib/showroom-structured";

type Props = { params: Promise<{ segments?: string[] }>; searchParams: Promise<{ service?: string | string[] }> };

function routeFor(segments: string[] = []) {
  return showroomPath("/ro" + (segments.length ? "/" + segments.join("/") : ""));
}

export async function generateMetadata({ params }: Props) {
  const route = routeFor((await params).segments);
  return route && await showroomEnabled() ? showroomMetadata(route.base, "ro") : {};
}

export default async function RomanianPage({ params, searchParams }: Props) {
  const route = routeFor((await params).segments);
  if (!route || !await showroomEnabled()) notFound();
  const path = route.base;
  if (path === "/") return <><ShowroomStructured locale="ro" /><Showroom /></>;
  if (path === "/about" || path === "/showroom") return <Showroom page={path === "/about" ? "about" : "showroom"} />;
  if (path === "/contact") return <Showroom page="contact" commercial={await showroomMode() === "public" || contactUsesRealDelivery()} service={contactService((await searchParams).service)} />;
  if (path === "/privacy" || path === "/legal") return <Showroom><LegalDocument document={path === "/privacy" ? "privacy" : "legal"} locale="ro" /></Showroom>;
  const project = projectIds.find(id => path === "/showroom/" + id);
  if (!project) notFound();
  return <Showroom project={project} />;
}
