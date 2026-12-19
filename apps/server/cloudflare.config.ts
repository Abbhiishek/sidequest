import { defineConfig, defineWorker } from "cf/config";
import { serverEnv } from "./bindings.ts";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

/** Exported so other Workers can bind to this one with full types (see apps/client). */
export const serverWorker = defineWorker(({ mode }) => ({
  name: "sidequest-server",
  entrypoint,
  compatibilityDate: "2026-12-16",
  observability: {
    enabled: true,
    logs: { enabled: true },
    traces: { enabled: true, headSamplingRate: 0.05 },
  },
  env: serverEnv(mode),
}));

export default defineConfig({ worker: serverWorker });
