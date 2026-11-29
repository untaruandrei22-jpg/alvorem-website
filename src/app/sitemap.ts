import { runtimeSetting } from "@/lib/showroom-runtime-settings";
import type { MetadataRoute } from "next";
import { showroomMode } from "@/lib/showroom-dev";
import { showroomPaths } from "@/lib/showroom-paths";
import { alternateUrls, publicPageUrl } from "@/lib/showroom-seo";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (await showroomMode() !== "public" || runtimeSetting("B2B_SHOWROOM_INDEX") !== "1") return [];
  return showroomPaths.flatMap(path => (["en", "ro"] as const).map(locale => ({
    url: publicPageUrl(path, locale),
    alternates: { languages: alternateUrls(path) },
  })));
}
