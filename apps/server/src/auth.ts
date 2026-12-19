import { type Auth, createAuth } from "@sidequest/auth/server";
import { createDb } from "@sidequest/db/client";
import type { ServerBindings } from "../bindings.ts";

// One auth instance per Worker isolate: `env` is the same object for every request it serves.
const instances = new WeakMap<ServerBindings, Auth>();

export function getAuth(env: ServerBindings): Auth {
  let auth = instances.get(env);

  if (!auth) {
    auth = createAuth({
      db: createDb(env.DB),
      secret: env.BETTER_AUTH_SECRET,
      allowedHosts: env.AUTH_ALLOWED_HOSTS,
      google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET },
    });
    instances.set(env, auth);
  }

  return auth;
}
