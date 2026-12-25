import { z } from "zod";
import { DATABASE_ID } from "../bindings.ts";
import { runCf } from "./cf.ts";

// Sets a user's role in the live database, or the local one with --local.
// Usage: pnpm set-role <email> <admin|user> [--local]
const [email, role] = process.argv.slice(2).filter((arg) => arg !== "--local");
const input = z.object({ email: z.email(), role: z.enum(["admin", "user"]) }).safeParse({
  email: email?.toLowerCase(),
  role,
});

if (input.success) {
  const query = {
    sql: "UPDATE user SET role = ? WHERE email = ? RETURNING email, role",
    params: [input.data.role, input.data.email],
  };
  const args = ["d1", "raw", DATABASE_ID, "--body", JSON.stringify(query)];
  const result = runCf(process.argv.includes("--local") ? [...args, "--local"] : args, "capture");

  if (result.status !== 0) {
    console.error(result.stdout);
    process.exitCode = result.status ?? 1;
  } else if (result.stdout.includes(input.data.email)) {
    console.info(`${input.data.email} is now "${input.data.role}".`);
  } else {
    console.error(`No user with the email ${input.data.email}. Sign in on the site once first.`);
    process.exitCode = 1;
  }
} else {
  console.error("Usage: pnpm set-role <email> <admin|user> [--local]");
  process.exitCode = 1;
}
