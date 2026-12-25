import { env } from "cloudflare:workers";
import { createServiceApiClient } from "@sidequest/server/client";
import { headers } from "next/headers";
import { AuthButtons } from "./components/auth-buttons.tsx";

async function getApi() {
  const requestHeaders = await headers();
  const host = requestHeaders.get("host") ?? "localhost";
  // The protocol picks the session cookie's name, so it has to be right in local development too.
  const fallback = host.startsWith("localhost") ? "http" : "https";
  const protocol = requestHeaders.get("x-forwarded-proto") ?? fallback;
  return createServiceApiClient(env.API, {
    url: `${protocol}://${host}/`,
    headers: requestHeaders,
  });
}

export default async function AdminHome() {
  const api = await getApi();
  // The server decides who is an admin; this page only shows its answer.
  const response = await api.api.admin.session.$get();
  const admin = response.ok ? await response.json() : null;

  if (!admin) {
    const signedIn = response.status === 403;
    return (
      <main className="mx-auto flex max-w-md flex-col items-start gap-4 p-8">
        <h1 className="text-3xl font-semibold">sidequest admin</h1>
        <p>
          {signedIn ? "This account does not have admin access." : "Sign in with an admin account."}
        </p>
        <AuthButtons signedIn={signedIn} />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">sidequest admin</h1>
        <AuthButtons signedIn />
      </header>
      <p className="mt-6">Signed in as {admin.email}</p>
    </main>
  );
}
