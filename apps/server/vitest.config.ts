import { cloudflareTest } from "@cloudflare/vitest-plugin";
import { defineConfig } from "vitest/config";

// Runs tests inside the Workers runtime with this Worker's bindings (see cloudflare.config.ts).
export default defineConfig({
  plugins: [cloudflareTest({ config: true })],
  test: {
    include: ["src/**/*.test.ts"],
    passWithNoTests: true,
    // The first request loads Better Auth inside workerd, which is slow on a cold start.
    testTimeout: 30_000,
  },
});
