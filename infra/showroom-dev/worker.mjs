import openNext from "../../.open-next/worker.js";
import { contactOriginHeader } from "../../src/lib/showroom-contact-options.ts";
import { canServeShowroom } from "./routes.mjs";

const worker = {
  fetch(request, env, context) {
    const url = new URL(request.url);
    if (canServeShowroom(url.pathname, request.method)) {
      if (request.method === "POST" && url.pathname.replace(/\/$/, "") === "/api/showroom-contact") {
        const headers = new Headers(request.headers);
        headers.set(contactOriginHeader, url.origin);
        return openNext.fetch(new Request(request, { headers }), env, context);
      }
      return openNext.fetch(request, env, context);
    }
    return new Response("Not Found", { status: 404 });
  },
};

export default worker;
