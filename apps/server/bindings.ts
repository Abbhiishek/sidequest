import { bindings, type InferEnv } from "cf/config";

/** Cloudflare account every app deploys to. It holds the `kabootr.com` zone. */
export const CLOUDFLARE_ACCOUNT_ID = "b2ff5ef608668800e397ed3448dec0c8";

/** ID of the `sidequest-db` D1 database. The local database is keyed by it too. */
export const DATABASE_ID = "89160b65-7dbf-4bcc-8a4b-88c9843fc43b";

/** Hosts allowed to serve auth routes. client and admin proxy `/api/*` with their own host. */
const AUTH_ALLOWED_HOSTS = {
  development: ["localhost:5173", "localhost:5174"],
  // Keep in step with `domains` in the client and admin cloudflare.config.ts.
  production: ["sidequest.kabootr.com", "sidequest-admin.kabootr.com"],
} satisfies Record<string, string[]>;

/**
 * The server Worker's bindings. Kept apart from `cloudflare.config.ts` so the Hono app can be
 * typed from them without the global `Env`, which keeps `AppType` usable from client and admin.
 */
export function serverEnv(mode: string | undefined) {
  return {
    DB: bindings.d1({ name: "sidequest-db", id: DATABASE_ID }),
    AUTH_ALLOWED_HOSTS: bindings.json<string[]>(
      mode === "production" ? AUTH_ALLOWED_HOSTS.production : AUTH_ALLOWED_HOSTS.development,
    ),
    BETTER_AUTH_SECRET: bindings.secret(),
    GOOGLE_CLIENT_ID: bindings.secret(),
    GOOGLE_CLIENT_SECRET: bindings.secret(),
  };
}

export type ServerBindings = InferEnv<{ env: ReturnType<typeof serverEnv> }>;
