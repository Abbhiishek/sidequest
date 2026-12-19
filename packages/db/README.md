# @sidequest/db

Drizzle ORM schema, D1 client and SQL migrations.

## Schema rules

These are enforced by `src/schema-structure.test.ts`, which runs in CI.

1. **One table per file.** A file never defines two tables.
2. **The file is named after the table.** Table `games` lives in `games.ts`; table `game_sessions`
   lives in `game-sessions.ts` (underscores become dashes).
3. **Tables live in group folders.** Every table file sits in a folder under `src/schema/` that
   groups related tables, e.g. `src/schema/auth/`, `src/schema/game/`. Folders can be nested.
4. **Each folder has an `index.ts`** that lists its tables in one object (e.g. `gameSchema`), and
   `src/schema/index.ts` merges every group into `schema`. A table that is not registered fails the
   test.
5. **Relations go in the folder's `relations.ts`**, never in a table file, so table files do not
   import each other in a cycle.
6. **No huge files.** If a folder grows large, split it into sub-folders.

```text
src/schema/
├── index.ts          # schema = { ...authSchema, ...gameSchema }
├── auth/             # Better Auth tables (keep column names compatible)
│   ├── index.ts
│   ├── relations.ts
│   ├── user.ts
│   ├── session.ts
│   ├── account.ts
│   └── verification.ts
└── game/
    ├── index.ts
    └── games.ts
```

Import a table from its own file: `import { games } from "@sidequest/db/schema/game/games"`.

## Migrations

```bash
pnpm db:generate        # from the repo root: SQL migration from the schema
pnpm db:migrate:local   # apply to the local D1 database
pnpm db:migrate:remote  # apply to production
```
