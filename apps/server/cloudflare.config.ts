import { defineConfig, defineWorker } from "cf/config";
import { CLOUDFLARE_ACCOUNT_ID, serverEnv } from "./bindings.ts";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

/** Exported so other Workers can bind to this one with full types (see apps/client). */
export const serverWorker = defineWorker(({ mode }) => ({
  name: "sidequest-server",
  entrypoint,
  compatibilityDate: "2026-12-16",
  // No public URL: client and admin reach this Worker through their service bindings.
  workersDev: false,
  observability: {
    enabled: true,
    logs: { enabled: true },
    traces: { enabled: true, headSamplingRate: 0.05 },
  },
  env: serverEnv(mode),
}));

export default defineConfig({ accountId: CLOUDFLARE_ACCOUNT_ID, worker: serverWorker });
