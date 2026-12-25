# sidequest

Turborepo monorepo. Uses **pnpm** only — npm and yarn installs are blocked.

## Stack

Everything runs on Cloudflare Workers and is managed with the [`cf` CLI](https://developers.cloudflare.com/cf/)
(`cloudflare.config.ts` in each app, no Wrangler config).

| Path                         | What                                                                |
| ---------------------------- | ------------------------------------------------------------------- |
| `apps/client`                | Player-facing site: React Router v8 (SSR) + Tailwind on Workers     |
| `apps/admin`                 | Admin panel: Next.js App Router via vinext + Tailwind on Workers    |
| `apps/server`                | API: Hono on Workers, typed RPC client, zod validation, D1 binding  |
| `packages/auth`              | Better Auth (Google sign-in): server instance and browser client    |
| `packages/db`                | Drizzle schema (one table per file, see its README), D1, migrations |
| `packages/env`               | `createEnv()` — zod-validated environment variables                 |
| `packages/validators`        | Shared zod schemas (`@sidequest/validators/<file>`)                 |
| `packages/typescript-config` | Strict `tsconfig` presets                                           |
| `packages/vitest-config`     | Shared Vitest defaults                                              |

`client` and `admin` reach the API through a **service binding** (`env.API`) using the typed client
from `@sidequest/server/client`, so there is no public network hop and the API types flow end to end.
Both apps also proxy browser requests for `/api/*` to the server, so the API and Better Auth
(`/api/auth/*`) are same-origin on each app's domain and sign-in cookies stay first-party.

## Getting started

```bash
nvm use                 # Node version from .nvmrc
corepack enable         # pnpm version from package.json "packageManager"
pnpm install            # also installs git hooks
cp apps/server/.dev.vars.example apps/server/.dev.vars   # then fill in the secret and Google keys
pnpm db:migrate:local   # create the local D1 database
pnpm dev                # server :8787, client :5173, admin :5174
```

## Database

1. Change the schema in `packages/db/src/schema/`, following the rules in `packages/db/README.md`
   (one table per file, named after the table, grouped in folders).
2. `pnpm db:generate` writes a SQL migration to `packages/db/migrations`.
3. `pnpm db:migrate:local` applies it to the local D1 database; `pnpm db:migrate:remote` to production.

## Deploying

The client runs on `sidequest.kabootr.com` and the admin on `sidequest-admin.kabootr.com`. The server
has no public URL. The Cloudflare account must be the one that holds the `kabootr.com` zone.

First deploy:

1. In `apps/server`, run `pnpm exec cf auth login`.
2. The account and the `sidequest-db` D1 database are set in `apps/server/bindings.ts`. To use others,
   change the IDs there.
3. Copy `apps/server/.dev.vars.example` to `apps/server/.dev.vars.production` (git-ignored) and fill it
   in, with a different `BETTER_AUTH_SECRET` from your local one.
4. `pnpm db:migrate:remote`.
5. `pnpm --filter @sidequest/server run deploy --secrets-file .dev.vars.production`
6. `pnpm --filter @sidequest/client run deploy`
7. `pnpm --filter @sidequest/admin run deploy`

Later deploys need only steps 4 to 7, without `--secrets-file`. Keep the `run`: plain `pnpm deploy` is a
different, built-in pnpm command.

## Scripts

```bash
pnpm dev           # run all apps
pnpm build         # build everything
pnpm test          # Vitest in every workspace
pnpm check-types   # tsc in every workspace
pnpm check         # Biome: format + lint + imports (read-only)
pnpm check:fix     # apply safe Biome fixes
pnpm check:ci      # strict Biome check used in CI
pnpm knip          # unused files, exports and dependencies
pnpm db:generate   # Drizzle migration from the schema
pnpm set-role <email> <admin|user>   # admin access, see packages/auth/README.md
```

## Dependencies

- Every version is pinned exactly and lives once in the `catalog:` in `pnpm-workspace.yaml`.
  Workspaces reference it as `"zod": "catalog:"`. `catalogMode: strict` rejects anything else.
- Internal packages are referenced as `"@sidequest/<name>": "workspace:*"`.
- Renovate (`renovate.json`) opens one grouped PR a week for minor/patch updates. Majors wait
  for approval on the Dependency Dashboard.

## Code quality

- **Biome** (`biome.json`) handles formatting, linting and import sorting. Do not add ESLint or Prettier.
- **TypeScript** presets live in `packages/typescript-config`. Every workspace extends one of them.
- **Git hooks** (`lefthook.yml`): Biome fixes staged files on commit; commitlint checks the message.
- **Commits** follow [Conventional Commits](https://www.conventionalcommits.org):
  `type(scope): subject`, e.g. `feat(server): add health route`. Allowed scopes are listed in
  `commitlint.config.ts`.
- **CI** (`.github/workflows/ci.yml`) runs Biome, knip, type checks, tests and build on every
  push to `main` and every PR, plus commitlint on PRs.

Conventions enforced by Biome: kebab-case file names, no `any`, no non-null assertions, no enums or
namespaces, `import type` for types, `node:` import protocol, no barrel files or `export *`, and no
direct `process.env` access outside `*.config.*` files and `packages/env` — read env through
`createEnv()` from `@sidequest/env`.

`apps/admin` turns off Biome's undeclared-dependency check: vinext provides `next/*` imports
without the `next` package being installed.
