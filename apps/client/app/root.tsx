import { env } from "cloudflare:workers";
import { createServiceApiClient } from "@sidequest/server/client";
import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { AuthButtons } from "./components/auth-buttons.tsx";
import "./app.css";

/** The signed-in user (or null) for every page. */
export async function loader({ request }: Route.LoaderArgs) {
  const api = createServiceApiClient(env.API, request);
  const response = await api.api.me.$get();
  return { user: response.ok ? await response.json() : null };
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased">
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <>
      <header className="container mx-auto flex items-center justify-between p-4">
        <span className="font-semibold">sidequest</span>
        <AuthButtons user={loaderData.user} />
      </header>
      <Outlet />
    </>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  if (isRouteErrorResponse(error)) {
    return (
      <main className="container mx-auto p-8">
        <h1 className="text-2xl font-semibold">{error.status}</h1>
        <p>{error.status === 404 ? "This page could not be found." : error.statusText}</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto p-8">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      {import.meta.env.DEV && error instanceof Error ? (
        <pre className="mt-4 overflow-x-auto">{error.stack}</pre>
      ) : null}
    </main>
  );
}
