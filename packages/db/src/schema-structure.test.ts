import { readdirSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { getTableName, is } from "drizzle-orm";
import { SQLiteTable } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import { schema } from "./schema/index.ts";

// Enforces the schema rules in packages/db/README.md.

const schemaDir = join(dirname(fileURLToPath(import.meta.url)), "schema");
const groupFiles = new Set(["index.ts", "relations.ts"]);

const files = readdirSync(schemaDir, { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".ts"))
  .map((file) => join(schemaDir, file));

const tableFiles = files.filter((file) => !groupFiles.has(basename(file)));
const registeredTables: ReadonlySet<unknown> = new Set(Object.values(schema));

describe("schema structure", () => {
  it("keeps every table file inside a group folder", () => {
    const topLevel = tableFiles.filter((file) => dirname(file) === schemaDir);
    expect(topLevel.map((file) => relative(schemaDir, file))).toEqual([]);
  });

  it.each(tableFiles.map((file) => [relative(schemaDir, file), file]))(
    "%s defines exactly one table, named after the file, and registers it",
    async (_name, file) => {
      const module: Record<string, unknown> = await import(file);
      const tables = Object.values(module).filter((value) => is(value, SQLiteTable));

      expect(tables).toHaveLength(1);
      const [table] = tables;
      expect(getTableName(table as SQLiteTable).replaceAll("_", "-")).toBe(basename(file, ".ts"));
      expect(registeredTables.has(table)).toBe(true);
    },
  );

  it.each(
    files
      .filter((file) => groupFiles.has(basename(file)))
      .map((file) => [relative(schemaDir, file), file]),
  )("%s defines no tables of its own", async (_name, file) => {
    const module: Record<string, unknown> = await import(file);
    const ownTables = Object.entries(module).filter(([, value]) => is(value, SQLiteTable));
    expect(ownTables).toEqual([]);
  });
});
