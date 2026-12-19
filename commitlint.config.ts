import type { UserConfig } from "@commitlint/types";

const config: UserConfig = {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [
        "client",
        "server",
        "admin",
        "db",
        "auth",
        "env",
        "validators",
        "typescript-config",
        "vitest-config",
        "deps",
        "ci",
        "repo",
      ],
    ],
    "subject-case": [2, "always", "lower-case"],
    "header-max-length": [2, "always", 100],
  },
};

export default config;
