import { type SpawnSyncReturns, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);

/**
 * Runs the cf CLI through Node: Windows cannot spawn the `cf` shim without a shell.
 * With "capture", stdout is returned; errors always go to the terminal.
 */
export function runCf(args: string[], output: "inherit" | "capture"): SpawnSyncReturns<string> {
  const cfPackage = require.resolve("cf/package.json");
  const cfEntry = join(dirname(cfPackage), require(cfPackage).bin.cf);
  return spawnSync(process.execPath, [cfEntry, ...args], {
    encoding: "utf8",
    stdio: ["inherit", output === "capture" ? "pipe" : "inherit", "inherit"],
  });
}
