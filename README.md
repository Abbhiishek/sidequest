# sidequest

Turborepo monorepo. Uses **pnpm** only — npm and yarn installs are blocked.

## Layout

| Path                         | What                                                |
| ---------------------------- | --------------------------------------------------- |
| `apps/client`                | Client app (empty)                                  |
| `apps/server`                | Server app (empty)                                  |
| `apps/admin`                 | Admin app (empty)                                   |
| `packages/db`                | Database package (empty)                            |
| `packages/env`               | `createEnv()` — zod-validated environment variables |
| `packages/validators`        | Shared zod schemas (`@sidequest/validators/<file>`) |
| `packages/typescript-config` | Strict `tsconfig` presets                           |
| `packages/vitest-config`     | Shared Vitest defaults                              |

## Getting started

```bash
nvm use            # Node version from .nvmrc
corepack enable    # pnpm version from package.json "packageManager"
pnpm install       # also installs git hooks
```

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
