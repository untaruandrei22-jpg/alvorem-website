import type { Metadata } from "next";
import { Showroom } from "@/components/showroom/Showroom";
import { showroomEnabled } from "@/lib/showroom-dev";
import { showroomMetadata } from "@/lib/showroom-seo";
import { ShowroomStructured } from "@/lib/showroom-structured";
import { HomeCompactTeam } from "@/components/HomeCompactTeam";
import { HomeFooter } from "@/components/HomeLocaleSections";
import { HomeTrustCTA } from "@/components/HomeTrustCTA";
import { HomepageHero } from "@/components/HomepageHero";
import { LocalizedSkipLink } from "@/components/LocalizedSkipLink";
import { SiteHeader } from "@/components/SiteHeader";
import styles from "./home.module.css";

export async function generateMetadata(): Promise<Metadata> {
  if (!await showroomEnabled()) return {};
  return showroomMetadata("/");
}

export default async function Home() {
  if (await showroomEnabled()) return <><ShowroomStructured locale="en" /><Showroom /></>;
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
