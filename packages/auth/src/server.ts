import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import type { Database } from "@sidequest/db/client";
import { schema } from "@sidequest/db/schema";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";

export type AuthOptions = {
  db: Database;
  /** `BETTER_AUTH_SECRET`: at least 32 random characters, shared by every environment's server. */
  secret: string;
  /**
   * Hosts allowed to serve the auth routes (`localhost:5173`, `sidequest.example`). The client and
   * admin apps proxy `/api/*` to the server and send their own host in `x-forwarded-host`, so
   * cookies and the Google callback URL stay on each app's domain.
   */
  allowedHosts: string[];
  google: { clientId: string; clientSecret: string };
};

/** Server-side Better Auth instance. Lives only in the server Worker. */
export function createAuth({ db, secret, allowedHosts, google }: AuthOptions) {
  const hasGoogle = google.clientId !== "" && google.clientSecret !== "";

  return betterAuth({
    secret,
    baseURL: { allowedHosts },
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    socialProviders: hasGoogle ? { google } : {},
    // Adds `user.role`. New users get "user"; its /api/auth/admin/* endpoints require "admin".
    plugins: [admin()],
    advanced: {
      // Trust x-forwarded-host/proto: they are set by our own client/admin proxies.
      trustedProxyHeaders: true,
      // Workers do not set X-Forwarded-For; rate limiting needs the real client address.
      ipAddress: { ipAddressHeaders: ["cf-connecting-ip"] },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;
export type Session = Auth["$Infer"]["Session"];
