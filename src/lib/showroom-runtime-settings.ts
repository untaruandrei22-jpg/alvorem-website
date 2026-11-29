import { getCloudflareContext } from "@opennextjs/cloudflare";
import { providerDetails as readProvider, publicShowroomConfigured as readPublic, contactUsesRealDelivery as readDelivery, selectReleaseEnvironment, type ReleaseEnvironment } from "./showroom-release-settings";

// Read the request's actual Worker bindings, just as the Contact route does.
// Node-only preview/test has no OpenNext context and retains its local env.
function runtimeEnvironment(): ReleaseEnvironment {
  return selectReleaseEnvironment(() => getCloudflareContext().env as unknown as ReleaseEnvironment, process.env);
}
export function runtimeSetting(key: string) {
  const value = runtimeEnvironment()[key];
  return typeof value === "string" ? value : undefined;
}
export function providerDetails() {
  return readProvider(runtimeEnvironment());
}
export function publicShowroomConfigured() {
  return readPublic(runtimeEnvironment());
}
export function contactUsesRealDelivery() {
  return readDelivery(runtimeSetting("B2B_CONTACT_MODE") ?? "");
}
