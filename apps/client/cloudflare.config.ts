import { bindings, defineConfig } from "cf/config";
import { CLOUDFLARE_ACCOUNT_ID } from "../server/bindings.ts";
import { serverWorker } from "../server/cloudflare.config.ts";
import * as entrypoint from "./workers/app.ts" with { type: "cf-worker" };

export default defineConfig({
  accountId: CLOUDFLARE_ACCOUNT_ID,
  worker: {
    name: "sidequest-client",
    entrypoint,
    compatibilityDate: "2026-12-16",
    domains: ["sidequest.kabootr.com"],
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
