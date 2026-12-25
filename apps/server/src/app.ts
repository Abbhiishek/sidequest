import { zValidator } from "@hono/zod-validator";
import { createDb } from "@sidequest/db/client";
import { games } from "@sidequest/db/schema/game/games";
import { paginationSchema } from "@sidequest/validators/common";
import { desc } from "drizzle-orm";
import { Hono } from "hono";
import { adminRoutes } from "./admin.ts";
import { getAuth } from "./auth.ts";
import { type AppEnv, requireSession, sessionMiddleware } from "./session.ts";

/**
 * Every route lives under /api. Routes are chained so Hono can infer the full API type for the
 * typed RPC client. Group features with `.route("/feature", featureRoutes)` as the API grows.
 */
export const app = new Hono<AppEnv>()
  .basePath("/api")
  // Better Auth: sign-in, callbacks, sign-out, session.
  .on(["GET", "POST"], "/auth/*", (c) => getAuth(c.env).handler(c.req.raw))
  .use(sessionMiddleware)
  .get("/health", (c) => c.json({ status: "ok" as const }))
  .get("/me", requireSession, (c) => {
    const { user } = c.var.session;
    return c.json({ id: user.id, name: user.name, email: user.email, image: user.image ?? null });
  })
  .route("/admin", adminRoutes)
  .get("/games", zValidator("query", paginationSchema), async (c) => {
    const { page, pageSize } = c.req.valid("query");
    const db = createDb(c.env.DB);

    const items = await db
      .select()
      .from(games)
      .orderBy(desc(games.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    return c.json({ items, page, pageSize });
  });

export type AppType = typeof app;
