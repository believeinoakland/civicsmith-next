// The keyholder's public address: what a browser brings from a provider's page, or from the form a person fills in. It
// serves no page and answers no token. Every answer sends the browser on to the main program, or is empty.

import type { GiveCode, Returned } from "../contract.ts";
import { workerConfiguration } from "./configuration.ts";
import type { Brought, Deps, Settings } from "./deps.ts";
import { FORM_MAX_BYTES } from "./limits.ts";

export const GIVE_PATH = "/give";
export const FORM = { ticket: "ticket", given: "given" } as const;

/** On every answer: nothing of it is kept, framed or run, and the address, with what it carries, is told to nobody. */
const HEADERS = {
  "cache-control": "no-store",
  "content-security-policy": "default-src 'none'; frame-ancestors 'none'",
  "referrer-policy": "no-referrer",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
};

const empty = (status: number): Response => new Response(null, { status, headers: HEADERS });

/** Answers one request from outside the account. */
export async function answerBrowser(deps: Deps, request: Request): Promise<Response> {
  if (!deps.installed.ok) return empty(503);
  const { settings } = deps.installed;
  const { pathname, searchParams } = new URL(request.url);
  const { returnPath } = workerConfiguration;
  if (request.method === "GET" && pathname.startsWith(returnPath)) {
    const provider = pathname.slice(returnPath.length);
    if (!deps.providers.some((row) => row.id === provider)) return empty(404);
    const parameters = Object.fromEntries(searchParams);
    return finish(deps, settings, parameters.state ?? "", { by: "return", provider, parameters });
  }
  if (request.method === "POST" && pathname === GIVE_PATH) {
    const form = await formOf(request);
    if (form === null) return empty(400);
    return finish(deps, settings, form.get(FORM.ticket) ?? "", { by: "form", given: form.get(FORM.given) ?? "" });
  }
  return empty(404);
}

/** Reads a plain form, no more of it than one may hold; `null` for anything else. */
async function formOf(request: Request): Promise<URLSearchParams | null> {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (type !== "application/x-www-form-urlencoded" || request.body === null) return null;
  const decoder = new TextDecoder();
  let text = "";
  let read = 0;
  for await (const chunk of request.body as ReadableStream<Uint8Array>) {
    read += chunk.length;
    if (read > FORM_MAX_BYTES) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return new URLSearchParams(text + decoder.decode());
}

/** Hands what was brought to its connection, and sends the browser on with the receipt or the refusal. */
async function finish(deps: Deps, settings: Settings, ticket: string, brought: Brought): Promise<Response> {
  // A ticket is checked before any connection is reached, so a stranger's guess makes no object and wakes none.
  const connection = await settings.sealer.ticketFor(ticket);
  if (connection === null) return onward(settings, { refused: "ticket-unknown" });
  const finished = await deps.connection(connection).finish(connection, ticket, brought);
  return onward(settings, {
    connection,
    ...(finished.ok ? { receipt: finished.receipt } : { refused: finished.code satisfies GiveCode }),
  });
}

function onward(settings: Settings, returned: Returned): Response {
  const url = new URL(settings.returnTo);
  for (const [name, value] of Object.entries(returned)) url.searchParams.set(name, value);
  return new Response(null, { status: 303, headers: { ...HEADERS, location: url.href } });
}
