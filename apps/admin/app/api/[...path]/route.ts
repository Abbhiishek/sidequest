import { env } from "cloudflare:workers";
import { proxyToApi } from "@sidequest/server/client";

// The API (auth included) is served same-origin through the service binding.
function proxy(request: Request) {
  return proxyToApi(request, env.API);
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
