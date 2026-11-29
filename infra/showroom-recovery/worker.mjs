// LOCAL-ONLY production-shaped harness. Never upload or deploy this Worker.
import openNext from "../../.open-next/worker.js";

const hosts = { public: "alvorem.ro", www: "www.alvorem.ro", dev: "recovery-dev.invalid" };
export default {
  async fetch(request, env, context) {
    const incoming = new URL(request.url);
    if (env.RECOVERY_LOCAL_ONLY !== "1" || !["127.0.0.1", "localhost"].includes(incoming.hostname)) {
      return new Response("Not found", { status: 404 });
    }
    const match = /^\/_recovery\/(public|www|dev)(\/.*)?$/.exec(incoming.pathname);
    if (!match) return new Response("Not found", { status: 404 });
    // The test config must not contain even dummy OAuth credentials.
    if (env.B2B_GMAIL_CLIENT_ID || env.B2B_GMAIL_CLIENT_SECRET || env.B2B_GMAIL_REFRESH_TOKEN) {
      return new Response("Unexpected credential binding", { status: 500 });
    }
    const host = hosts[match[1]];
    const path = match[2] || "/";
    if (request.method !== "GET" && !(request.method === "POST" && path === "/api/showroom-contact")) {
      return new Response("Not found", { status: 404 });
    }
    const target = new URL("https://" + host + path + incoming.search);
    const headers = new Headers(request.headers);
    headers.set("host", host);
    headers.delete("x-forwarded-host");
    headers.delete("x-alvorem-showroom-locale");
    headers.delete("x-alvorem-showroom-nonce");
    if (match[1] === "dev") headers.set("x-alvorem-contact-origin", target.origin);
    const adapted = new Request(target, {
      method: request.method, headers, ...(request.method === "POST" ? { body: request.body } : {})
    });
    const output = await openNext.fetch(adapted, env, context);
    // Fixed booleans only, from wholly synthetic inputs.
    const response = new Response(output.body, output);
    response.headers.set("x-recovery-binding-public", env.B2B_SHOWROOM_PUBLIC === "1" ? "yes" : "no");
    response.headers.set("x-recovery-process-public", process.env.B2B_SHOWROOM_PUBLIC === "1" ? "yes" : "no");
    return response;
  },
};
