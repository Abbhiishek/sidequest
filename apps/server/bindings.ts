import { bindings, type InferEnv } from "cf/config";

/**
 * D1 database ID. Replace the placeholder with the real ID from `cf d1 create sidequest-db`
 * before the first deploy. Local development and local migrations work with any UUID.
 */
export const DATABASE_ID = "00000000-0000-4000-8000-000000000000";

/** Hosts allowed to serve auth routes. client and admin proxy `/api/*` with their own host. */
const AUTH_ALLOWED_HOSTS = {
  development: ["localhost:5173", "localhost:5174"],
  // TODO: add the production client and admin hosts before the first deploy.
  production: [],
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
