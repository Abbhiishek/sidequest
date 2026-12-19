import { defineConfig } from "drizzle-kit";

// Generates SQL migrations only. Apply them with `pnpm db:migrate:local` (or `:remote`) from the
// repo root, which runs `cf d1 migrations apply` against the server's D1 binding.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/schema/**/*.ts",
  out: "./migrations",
});
