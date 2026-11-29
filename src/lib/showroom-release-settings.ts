export type ReleaseEnvironment = Readonly<Record<string, unknown>>;

function setting(env: ReleaseEnvironment, key: string) {
  const value = env[key];
  return typeof value === "string" ? value : undefined;
}

// A supplied Worker environment is authoritative, even if a key is absent.
// Local Node execution has no Cloudflare context; do not merge sources per key.
export function selectReleaseEnvironment(bindings: () => ReleaseEnvironment, local: ReleaseEnvironment): ReleaseEnvironment {
  try { return bindings(); } catch { return local; }
}

export function providerDetails(env: ReleaseEnvironment = process.env) {
  const name = setting(env, "B2B_LEGAL_PFA_NAME")?.trim();
  const address = setting(env, "B2B_LEGAL_ADDRESS")?.trim();
  const registration = setting(env, "B2B_LEGAL_REGISTRATION")?.trim();
  const cui = setting(env, "B2B_LEGAL_CUI")?.trim();
  const phone = setting(env, "B2B_LEGAL_PHONE")?.trim();
  const retention = setting(env, "B2B_LEGAL_ENQUIRY_RETENTION")?.trim();
  if (!name || !address || !registration || !cui || !phone || !retention || !/^[1-9]\d{0,3}$/.test(retention)) return null;
  return { name, address, registration, cui, phone, retention };
}

export function publicShowroomConfigured(env: ReleaseEnvironment = process.env) {
  return setting(env, "B2B_SHOWROOM_PUBLIC") === "1" && providerDetails(env) !== null;
}

export function contactUsesRealDelivery(mode = process.env.B2B_CONTACT_MODE) {
  return mode === "gmail";
}
