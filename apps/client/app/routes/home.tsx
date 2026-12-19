import { env } from "cloudflare:workers";
import { createServiceApiClient } from "@sidequest/server/client";
import type { Route } from "./+types/home";

export function meta(_: Route.MetaArgs) {
  return [{ title: "sidequest" }, { name: "description", content: "Play games in your browser." }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const api = createServiceApiClient(env.API, request);
  const response = await api.api.games.$get({ query: {} });

  if (!response.ok) {
    return { games: [] };
  }

  const { items } = await response.json();
  return { games: items };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <main className="container mx-auto p-8">
      <h1 className="text-4xl font-bold">sidequest</h1>
      <p className="mt-2 text-slate-400">Pick a game and play.</p>

      {loaderData.games.length === 0 ? (
        <p className="mt-8 text-slate-500">No games yet.</p>
      ) : (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loaderData.games.map((game) => (
            <li key={game.id} className="rounded-lg border border-slate-800 p-4">
              <h2 className="font-semibold">{game.title}</h2>
              {game.description ? (
                <p className="mt-1 text-sm text-slate-400">{game.description}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
