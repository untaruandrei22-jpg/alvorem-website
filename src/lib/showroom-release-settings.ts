export function providerDetails() {
  const name = process.env.B2B_LEGAL_PFA_NAME?.trim();
  const address = process.env.B2B_LEGAL_ADDRESS?.trim();
  const registration = process.env.B2B_LEGAL_REGISTRATION?.trim();
  const cui = process.env.B2B_LEGAL_CUI?.trim();
  const phone = process.env.B2B_LEGAL_PHONE?.trim();
  const retention = process.env.B2B_LEGAL_ENQUIRY_RETENTION?.trim();
  if (!name || !address || !registration || !cui || !phone || !retention || !/^[1-9]\d{0,3}$/.test(retention)) return null;
  return { name, address, registration, cui, phone, retention };
}

export function publicShowroomConfigured() {
  return process.env.B2B_SHOWROOM_PUBLIC === "1" && providerDetails() !== null;
}

export function contactUsesRealDelivery(mode = process.env.B2B_CONTACT_MODE) {
  return mode === "gmail";
}
