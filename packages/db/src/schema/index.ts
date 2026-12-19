import { authSchema } from "./auth/index.ts";
import { gameSchema } from "./game/index.ts";

/**
 * Every table in the database, grouped by folder. Each folder's index.ts lists its own tables;
 * add a new folder's group here. See packages/db/README.md for the schema rules.
 */
export const schema = {
  ...authSchema,
  ...gameSchema,
};
