# @sidequest/auth

Authentication with [Better Auth](https://better-auth.com), Google sign-in, stored in D1 through
Drizzle (`packages/db/src/schema/auth`).

- `@sidequest/auth/server`: `createAuth()`. Used only by `apps/server`, which serves `/api/auth/*`.
- `@sidequest/auth/client`: `authClient`, `signInWithGoogle()`, `signOut()` for the browser.

`apps/client` and `apps/admin` proxy `/api/*` (auth included) to the server through their `API`
service binding, adding `x-forwarded-host`. Better Auth builds the callback URL and sets cookies
for that host, so each app signs users in on its own domain. Server-side code in both apps
forwards the incoming cookie when it calls the API, and the server reads the session from it.

## Admin access

Users have a `role`: `user` by default, or `admin`. The server guards everything under `/api/admin`
with `requireAdmin` (`apps/server/src/admin.ts`), so new admin routes belong there. The admin site
only shows what the server allows.

The person signs in once so their account exists, then you grant the role from the repo root:

```bash
pnpm set-role someone@example.com admin           # live database
pnpm set-role someone@example.com admin --local   # local database
```

Use `user` instead of `admin` to take access away. Either change applies on the next request.

## Setup

1. In Google Cloud Console, create an OAuth client ID (Web application) with these redirect URIs:
   - `http://localhost:5173/api/auth/callback/google` (client)
   - `http://localhost:5174/api/auth/callback/google` (admin)
   - the same path on each production domain
2. Copy `apps/server/.dev.vars.example` to `apps/server/.dev.vars` and fill it in.
3. Production: `cf workers secrets update` for `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_ID` and
   `GOOGLE_CLIENT_SECRET` on `sidequest-server`, and add the production hosts to
   `AUTH_ALLOWED_HOSTS` in `apps/server/bindings.ts`.
