import { account } from "./account.ts";
import { accountRelations, sessionRelations, userRelations } from "./relations.ts";
import { session } from "./session.ts";
import { user } from "./user.ts";
import { verification } from "./verification.ts";

/** Better Auth tables and their relations. Register new auth tables here. */
export const authSchema = {
  user,
  session,
  account,
  verification,
  userRelations,
  sessionRelations,
  accountRelations,
};
