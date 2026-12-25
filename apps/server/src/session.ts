import type { Session } from "@sidequest/auth/server";
import { createMiddleware } from "hono/factory";
import { HTTPException } from "hono/http-exception";
import type { ServerBindings } from "../bindings.ts";
import { getAuth } from "./auth.ts";

export type AppEnv = {
  Bindings: ServerBindings;
  Variables: { session: Session | null };
};

/**
 * Reads the Better Auth session from the request cookies into `c.var.session`. Requests without
 * cookies skip the lookup, so public routes never touch auth or the database for it.
 */
export const sessionMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const { headers } = c.req.raw;
  const session = headers.has("cookie") ? await getAuth(c.env).api.getSession({ headers }) : null;
  c.set("session", session);
  await next();
});

/** Rejects requests without a session with 401. Use after `sessionMiddleware`. */
export const requireSession = createMiddleware<AppEnv & { Variables: { session: Session } }>(
  async (c, next) => {
    if (!c.get("session")) {
      throw new HTTPException(401, { message: "Sign in required" });
    }
    await next();
  },
);

/** Rejects signed-out requests with 401 and users without the admin role with 403. */
export const requireAdmin = createMiddleware<AppEnv & { Variables: { session: Session } }>(
  async (c, next) => {
    // The type says a session is present, but only this check makes it so.
    const session: Session | null = c.get("session");
    if (!session) {
      throw new HTTPException(401, { message: "Sign in required" });
    }
    // Better Auth stores several roles as a comma-separated list.
    if (!session.user.role?.split(",").includes("admin")) {
      throw new HTTPException(403, { message: "Admin access required" });
    }
    await next();
  },
);
