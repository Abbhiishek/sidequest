import { Hono } from "hono";
import { type AppEnv, requireAdmin } from "./session.ts";

/** Everything under /api/admin. The role check covers every route added here. */
export const adminRoutes = new Hono<AppEnv>().use(requireAdmin).get("/session", (c) => {
  const { user } = c.var.session;
  return c.json({ id: user.id, name: user.name, email: user.email });
});
