import openNext from "../../.open-next/worker.js";

const showroomPage = /^\/showroom\/(executive|procurement|migration|monitoring|matching|finance)\/?$/;

export default {
  fetch(request, env, context) {
    const { pathname } = new URL(request.url);
    if (pathname === "/" || showroomPage.test(pathname)) {
      return openNext.fetch(request, env, context);
    }
    return new Response("Not Found", { status: 404 });
  },
};
