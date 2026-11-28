import type { Metadata } from "next";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";
import { HomeCompactTeam } from "@/components/HomeCompactTeam";
import { HomeFooter } from "@/components/HomeLocaleSections";
import { HomeTrustCTA } from "@/components/HomeTrustCTA";
import { HomepageHero } from "@/components/HomepageHero";
import { LocalizedSkipLink } from "@/components/LocalizedSkipLink";
import { SiteHeader } from "@/components/SiteHeader";
import styles from "./home.module.css";

export async function generateMetadata(): Promise<Metadata> {
  if (!await showroomEnabled()) return {};
  return {
    title: "ALVOREM · Independent data consultancy",
    description: "Business intelligence, data analytics and automation. Explore six interactive demonstrations.",
    robots: { index: false, follow: false },
    openGraph: null,
  };
}

export default async function Home() {
  if (await showroomEnabled()) return <Showroom />;
  return (
    <main className={styles.page} id="top">
      <LocalizedSkipLink />
      <SiteHeader activePage="home" />

      <HomepageHero />
      <HomeCompactTeam />
      <HomeTrustCTA />
      <HomeFooter />
    </main>
  );
}
