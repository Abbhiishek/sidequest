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
