import { headers } from "next/headers";

const publicHosts = new Set(["alvorem.ro", "www.alvorem.ro"]);

export async function showroomEnabled() {
  const flag = process.env.B2B_SHOWROOM_DEV;
  if (flag !== "1" && (flag !== undefined || process.env.NODE_ENV !== "development")) return false;

  const request = await headers();
  const hosts = [request.get("host"), request.get("x-forwarded-host")].flatMap(value => (value ?? "").split(","));
  return !hosts.some(host => publicHosts.has(host.trim().toLowerCase().split(":")[0].replace(/\.$/, "")));
}

export function showroomMetadata(title: string, description: string) {
  return { title: `${title} · ALVOREM`, description, robots: { index: false, follow: false }, openGraph: null };
}
