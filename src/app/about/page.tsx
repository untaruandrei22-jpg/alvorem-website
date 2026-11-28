import type { Metadata } from "next";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled, showroomMetadata } from "@/lib/showroom-dev";
import { AboutContent } from "@/components/AboutContent";
import { HomeFooter } from "@/components/HomeLocaleSections";
import { LocalizedSkipLink } from "@/components/LocalizedSkipLink";
import { SiteHeader } from "@/components/SiteHeader";

const originalMetadata: Metadata = {
  title: "About — ALVOREM",
  description: "Why ALVOREM exists, what ALVO and OREM mean, and the Christian-driven principles behind the company.",
};

export async function generateMetadata(): Promise<Metadata> {
  if (await showroomEnabled()) return showroomMetadata("About", "Independent enterprise BI, data analytics and automation expertise.");
  return originalMetadata;
}

export default async function AboutPage() {
  if (await showroomEnabled()) return <Showroom page="about" />;
  return (
    <main id="top">
      <LocalizedSkipLink />
      <SiteHeader activePage="about" />
      <AboutContent />
      <HomeFooter />
    </main>
  );
}
