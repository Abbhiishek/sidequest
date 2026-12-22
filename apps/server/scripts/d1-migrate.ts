import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { DATABASE_ID } from "../bindings.ts";

// Applies Drizzle migrations from packages/db to the server's D1 database.
// Usage: node scripts/d1-migrate.ts [--local]
const args = ["d1", "migrations", "apply", DATABASE_ID, "--dir", "../../packages/db/migrations"];

if (process.argv.includes("--local")) {
  args.push("--local");
}

// Run cf's own entry file with Node: Windows cannot spawn the `cf` shim without a shell.
const require = createRequire(import.meta.url);
const cfPackage = require.resolve("cf/package.json");
const cfEntry = join(dirname(cfPackage), require(cfPackage).bin.cf);

const result = spawnSync(process.execPath, [cfEntry, ...args], { stdio: "inherit" });
process.exitCode = result.status ?? 1;
