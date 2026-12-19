import { hc } from "hono/client";
import type { AppType } from "./app.ts";

/**
 * Origin used when calling the API through a service binding. The binding routes the request,
 * so the host only has to be accepted by the server's dev server (see vite.config.ts).
 */
export const SERVICE_BINDING_HOST = "api.internal";

type ServiceBinding = {
  fetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
};

/** The incoming request whose cookies and host the API call acts for. */
type ForwardFrom = { url: string; headers: Headers };

/** Typed RPC client for the server API. Pre-computed type keeps editors fast as routes grow. */
export type ApiClient = ReturnType<typeof hc<AppType>>;

function forwardedHeaders(from: ForwardFrom): Record<string, string> {
  const url = new URL(from.url);
  const cookie = from.headers.get("cookie");

  return {
    "x-forwarded-host": url.host,
    "x-forwarded-proto": url.protocol.slice(0, -1),
    ...(cookie ? { cookie } : {}),
  };
}

/** Calls the API over HTTP, e.g. from the browser (`createApiClient(location.origin)`). */
export function createApiClient(...args: Parameters<typeof hc>): ApiClient {
  return hc<AppType>(...args);
}

/**
 * Calls the API Worker through a service binding (`env.API`) from client or admin server code.
 * Pass the incoming request to act as the signed-in user.
 */
export function createServiceApiClient(binding: ServiceBinding, from?: ForwardFrom): ApiClient {
  return hc<AppType>(`https://${SERVICE_BINDING_HOST}`, {
    fetch: binding.fetch.bind(binding),
    ...(from ? { headers: forwardedHeaders(from) } : {}),
  });
}

/**
 * Forwards a browser request for `/api/*` to the API Worker unchanged, adding the forwarded host
 * so Better Auth sets cookies and OAuth callbacks for the app's own domain.
 */
export function proxyToApi(request: Request, binding: ServiceBinding): Promise<Response> {
  const url = new URL(request.url);
  const headers = new Headers(request.headers);
  headers.set("x-forwarded-host", url.host);
  headers.set("x-forwarded-proto", url.protocol.slice(0, -1));

  return binding.fetch(`https://${SERVICE_BINDING_HOST}${url.pathname}${url.search}`, {
    method: request.method,
    headers,
    body: request.body,
    // Hand OAuth redirects back to the browser instead of following them here.
    redirect: "manual",
  });
}
