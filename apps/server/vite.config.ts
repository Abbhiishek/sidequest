import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";
import { SERVICE_BINDING_HOST } from "./src/client.ts";

export default defineConfig({
  plugins: [cloudflare()],
  server: {
    port: 8787,
    strictPort: true,
    // Service-binding calls from client and admin arrive with this host in development.
    allowedHosts: [SERVICE_BINDING_HOST],
  },
});
