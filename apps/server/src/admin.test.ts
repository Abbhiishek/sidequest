/// <reference types="vite/types/importMeta.d.ts" />
import { env, exports } from "cloudflare:workers";
import { createDb } from "@sidequest/db/client";
import { session } from "@sidequest/db/schema/auth/session";
import { user } from "@sidequest/db/schema/auth/user";
import { beforeAll, describe, expect, it } from "vitest";

const origin = "http://localhost:5174";
const migrations = import.meta.glob<string>("../../../packages/db/migrations/*.sql", {
  eager: true,
  import: "default",
  query: "?raw",
});

/** Creates a signed-in user and returns the cookie Better Auth would have set. */
async function signIn(role: string | null) {
  const id = crypto.randomUUID();
  const token = crypto.randomUUID();
  const db = createDb(env.DB);
  await db.insert(user).values({ id, name: "Test", email: `${id}@example.com`, role });
  await db
    .insert(session)
    .values({ id, token, userId: id, expiresAt: new Date(Date.now() + 60_000) });

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(env.BETTER_AUTH_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(token));
  const signed = `${token}.${btoa(String.fromCharCode(...new Uint8Array(signature)))}`;
  return `better-auth.session_token=${encodeURIComponent(signed)}`;
}

function get(path: string, cookie?: string) {
  return exports.default.fetch(`${origin}${path}`, {
    headers: {
      "x-forwarded-host": "localhost:5174",
      "x-forwarded-proto": "http",
      ...(cookie ? { cookie } : {}),
    },
  });
}

beforeAll(async () => {
  for (const [, sql] of Object.entries(migrations).sort(([a], [b]) => a.localeCompare(b))) {
    await env.DB.batch(sql.split("--> statement-breakpoint").map((part) => env.DB.prepare(part)));
  }
});

describe("admin access", () => {
  it("rejects signed-out requests", async () => {
    expect((await get("/api/admin/session")).status).toBe(401);
  });

  it.each([null, "user", "administrator"])("rejects the role %s", async (role) => {
    const cookie = await signIn(role);

    expect((await get("/api/me", cookie)).status).toBe(200);
    expect((await get("/api/admin/session", cookie)).status).toBe(403);
    expect((await get("/api/auth/admin/list-users", cookie)).status).toBe(403);
  });

  it("covers admin routes that do not exist yet", async () => {
    expect((await get("/api/admin/anything", await signIn("user"))).status).toBe(403);
  });

  it("lets admins in", async () => {
    const cookie = await signIn("admin");

    expect((await get("/api/admin/session", cookie)).status).toBe(200);
    expect((await get("/api/auth/admin/list-users", cookie)).status).toBe(200);
  });

  it("rejects a tampered cookie", async () => {
    const cookie = await signIn("admin");

    expect((await get("/api/admin/session", cookie.replace("token=", "token=x"))).status).toBe(401);
  });
});
