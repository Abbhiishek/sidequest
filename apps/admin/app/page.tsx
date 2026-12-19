import { env } from "cloudflare:workers";
import { createServiceApiClient } from "@sidequest/server/client";
import { headers } from "next/headers";
import { AuthButtons } from "./components/auth-buttons.tsx";

async function getApi() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "https";
  return createServiceApiClient(env.API, {
    url: `${protocol}://${host}/`,
    headers: requestHeaders,
  });
}

export default async function AdminHome() {
  const api = await getApi();
  const [health, me] = await Promise.all([api.api.health.$get(), api.api.me.$get()]);
  const user = me.ok ? await me.json() : null;

  return (
    <main className="mx-auto max-w-4xl p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">sidequest admin</h1>
        <AuthButtons signedIn={user !== null} />
      </header>
      <p className="mt-6">
        API status: <span className="font-mono">{health.ok ? "ok" : "error"}</span>
      </p>
      <p className="mt-2">{user ? `Signed in as ${user.email}` : "Not signed in."}</p>
    </main>
  );
}
