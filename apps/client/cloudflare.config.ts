import { bindings, defineConfig } from "cf/config";
import { serverWorker } from "../server/cloudflare.config.ts";
import * as entrypoint from "./workers/app.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "sidequest-client",
    entrypoint,
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
    env: {
      // Service binding: server-side loaders call the API Worker directly, without a public hop.
      API: bindings.worker({ worker: serverWorker }),
    },
  },
});
