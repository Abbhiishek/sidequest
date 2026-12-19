import { createAuthClient } from "better-auth/react";

/**
 * Browser auth client for client and admin. Same-origin: each app proxies `/api/auth/*` to the
 * server Worker, so no base URL is needed and cookies stay first-party.
 */
export const authClient = createAuthClient();

export function signInWithGoogle(callbackURL = "/") {
  return authClient.signIn.social({ provider: "google", callbackURL });
}

export function signOut() {
  return authClient.signOut();
}
