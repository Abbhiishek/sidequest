import { spawnSync } from "node:child_process";
import { DATABASE_ID } from "../bindings.ts";

// Applies Drizzle migrations from packages/db to the server's D1 database.
// Usage: node scripts/d1-migrate.ts [--local]
const args = ["d1", "migrations", "apply", DATABASE_ID, "--dir", "../../packages/db/migrations"];

if (process.argv.includes("--local")) {
  args.push("--local");
}

const result = spawnSync("cf", args, { stdio: "inherit" });
process.exitCode = result.status ?? 1;
