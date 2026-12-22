import { bindings, defineConfig } from "cf/config";
import { CLOUDFLARE_ACCOUNT_ID } from "../server/bindings.ts";
import { serverWorker } from "../server/cloudflare.config.ts";

export default defineConfig({
  accountId: CLOUDFLARE_ACCOUNT_ID,
  worker: {
    name: "sidequest-admin",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-16",
    domains: ["sidequest-admin.kabootr.com"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true, headSamplingRate: 0.05 },
    },
    env: {
      ASSETS: bindings.assets(),
      // Service binding: server components call the API Worker directly.
      API: bindings.worker({ worker: serverWorker }),
    },
  },
});
