import { defineConfig } from "vitest/config";

/** Shared Vitest defaults. Extend with `mergeConfig(baseConfig, defineConfig({ ... }))`. */
export const baseConfig = defineConfig({
  test: {
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
    environment: "node",
    globals: false,
    passWithNoTests: true,
    clearMocks: true,
    restoreMocks: true,
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
