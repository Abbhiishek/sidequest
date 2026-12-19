import { describe, expect, it } from "vitest";
import { paginationSchema } from "./common.ts";

describe("paginationSchema", () => {
  it("applies defaults", () => {
    expect(paginationSchema.parse({})).toEqual({ page: 1, pageSize: 20 });
  });

  it("rejects page sizes over 100", () => {
    expect(paginationSchema.safeParse({ pageSize: 101 }).success).toBe(false);
  });
});
