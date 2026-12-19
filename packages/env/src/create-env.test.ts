import { describe, expect, it } from "vitest";
import { z } from "zod";
import { createEnv } from "./create-env.ts";

describe("createEnv", () => {
  const schema = {
    PORT: z.coerce.number().int().positive(),
    NODE_ENV: z.enum(["development", "test", "production"]),
  };

  it("returns typed, coerced values", () => {
    const env = createEnv({ schema, runtimeEnv: { PORT: "3000", NODE_ENV: "test" } });

    expect(env).toEqual({ PORT: 3000, NODE_ENV: "test" });
    expect(Object.isFrozen(env)).toBe(true);
  });

  it("throws listing every invalid variable", () => {
    expect(() => createEnv({ schema, runtimeEnv: { PORT: "abc" } })).toThrow(
      /Invalid environment variables[\s\S]*PORT[\s\S]*NODE_ENV/,
    );
  });
});
