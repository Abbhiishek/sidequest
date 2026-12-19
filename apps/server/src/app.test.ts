import { exports } from "cloudflare:workers";
import { describe, expect, it } from "vitest";

const origin = "http://localhost:5173";

describe("server", () => {
  it("responds to /api/health", async () => {
    const response = await exports.default.fetch(`${origin}/api/health`);

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "ok" });
  });

  it("rejects an invalid page size", async () => {
    const response = await exports.default.fetch(`${origin}/api/games?pageSize=500`);

    expect(response.status).toBe(400);
  });

  it("requires a session for /api/me", async () => {
    const response = await exports.default.fetch(`${origin}/api/me`);

    expect(response.status).toBe(401);
  });
});
