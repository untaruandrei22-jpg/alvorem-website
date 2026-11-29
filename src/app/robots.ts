import { runtimeSetting } from "@/lib/showroom-runtime-settings";
import type { MetadataRoute } from "next";
import { showroomMode } from "@/lib/showroom-dev";
import { publicOrigin } from "@/lib/showroom-paths";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (await showroomMode() !== "public" || runtimeSetting("B2B_SHOWROOM_INDEX") !== "1") return { rules: { userAgent: "*", disallow: "/" } };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: publicOrigin + "/sitemap.xml" };
}
