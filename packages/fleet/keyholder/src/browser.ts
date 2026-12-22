// The keyholder's public address: what a browser brings from a provider's page, or from the form a person fills in. It
// serves no page and answers no token. Every answer sends the browser on to the main program, or is empty.

import type { GiveCode, ProviderRow, Returned } from "../contract.ts";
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
    const row = deps.providers.find(({ id }) => id === pathname.slice(returnPath.length));
    if (row === undefined) return empty(404);
    const parameters = Object.fromEntries(searchParams);
    if (isDeclinedUnnamed(row, parameters)) return onward(settings, { refused: "declined" });
    return finish(deps, settings, parameters.state ?? "", { by: "return", provider: row.id, parameters });
  }
  if (request.method === "POST" && pathname === GIVE_PATH) {
    const form = await formOf(request);
    if (form === null) return empty(400);
    return finish(deps, settings, form.get(FORM.ticket) ?? "", { by: "form", given: form.get(FORM.given) ?? "" });
  }
  return empty(404);
}

/** Whether a return is that of a person who declined at a provider that then leaves `state` out, so that nothing says
 *  which connecting they declined. */
function isDeclinedUnnamed({ signIn }: ProviderRow, { state, code, error }: Readonly<Record<string, string>>): boolean {
  if (signIn === null || signIn.authorize.declinedWithState || state !== undefined || code !== undefined) return false;
  return error === undefined || error === "access_denied";
}

/** Reads a plain form, or `null` for anything else. Of one longer than a form may be, it gives the ticket, which comes
 *  first, and nothing for what was given, which is then refused as any other slip. */
async function formOf(request: Request): Promise<URLSearchParams | null> {
  const type = request.headers.get("content-type")?.split(";")[0]?.trim().toLowerCase();
  if (type !== "application/x-www-form-urlencoded" || request.body === null) return null;
  const decoder = new TextDecoder();
  let text = "";
  let read = 0;
  for await (const chunk of request.body as ReadableStream<Uint8Array>) {
    read += chunk.length;
    text += decoder.decode(chunk.subarray(0, FORM_MAX_BYTES - read + chunk.length), { stream: true });
    if (read > FORM_MAX_BYTES) {
      const ticket = new URLSearchParams(text).get(FORM.ticket);
      return new URLSearchParams({ [FORM.ticket]: ticket ?? "" });
    }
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
