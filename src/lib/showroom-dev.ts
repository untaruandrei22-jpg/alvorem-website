import { headers } from "next/headers";
import { isPublicHost, showroomHost } from "./showroom-paths";
import { publicShowroomConfigured, runtimeSetting } from "./showroom-runtime-settings";

export async function showroomMode() {
  const request = await headers();
  const host = showroomHost(request.get("host"));
  if (isPublicHost(host)) return publicShowroomConfigured() ? "public" : null;
  if ((request.get("x-forwarded-host") ?? "").split(",").some(value => isPublicHost(showroomHost(value)))) return null;
  const flag = runtimeSetting("B2B_SHOWROOM_DEV");
  return flag === "1" || (flag === undefined && process.env.NODE_ENV === "development") ? "dev" : null;
}

export async function showroomEnabled() {
  return await showroomMode() !== null;
}
