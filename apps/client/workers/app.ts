import { proxyToApi } from "@sidequest/server/client";
import { createRequestHandler, type ServerBuild } from "react-router";

const requestHandler = createRequestHandler(
  // React Router declares the virtual module's `basename` as `string | undefined`, which
  // `exactOptionalPropertyTypes` rejects against `ServerBuild`. The runtime value is a ServerBuild.
  () => import("virtual:react-router/server-build") as Promise<ServerBuild>,
  import.meta.env.MODE,
);

export default {
  fetch(request, env) {
    // The API (auth included) is served same-origin through the service binding.
    if (new URL(request.url).pathname.startsWith("/api/")) {
      return proxyToApi(request, env.API);
    }
    return requestHandler(request);
  },
} satisfies ExportedHandler<Env>;
