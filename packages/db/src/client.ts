import { drizzle } from "drizzle-orm/d1";
import { schema } from "./schema/index.ts";

type D1Binding = Parameters<typeof drizzle>[0];

/** Creates a Drizzle client for a D1 binding. Call it with `env.DB`. */
export function createDb(d1: D1Binding) {
  return drizzle(d1, { schema });
}

export type Database = ReturnType<typeof createDb>;
