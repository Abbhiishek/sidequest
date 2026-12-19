# @sidequest/typescript-config

Shared, strict `tsconfig` presets for every app and package in the monorepo.

| Preset         | Use for                                             |
| -------------- | --------------------------------------------------- |
| `base.json`    | Common strict rules (every other preset extends it) |
| `node.json`    | Node runtimes (`apps/server`, scripts)              |
| `react.json`   | Browser / React apps (`apps/client`, `apps/admin`)  |
| `library.json` | Packages that emit `dist` with type declarations    |

## Usage

```jsonc
// apps/server/package.json
"devDependencies": { "@sidequest/typescript-config": "workspace:*" }

// apps/server/tsconfig.json
{
  "extends": "@sidequest/typescript-config/node.json",
  "include": ["src"]
}
```

Do not loosen these rules per project. Change them here so every workspace stays consistent.
