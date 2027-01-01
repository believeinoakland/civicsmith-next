// The keyholder's public address: what a browser brings from a provider's page, or from the form a person fills in. It
// serves no page and answers no token. Every answer sends the browser on to the main program, or is empty.

import type { GiveCode, KeyGiveCode, KeyReturned, ProgramReturned, ProviderRow, Returned } from "../contract.ts";
import type { Brought, Deps, Settings } from "./deps.ts";
import { FORM_MAX_BYTES } from "./limits.ts";
import { isProgramSignInName, isStorePlace, isTestName, RETURN_PATH } from "./wire.ts";

/** Where each form is sent: a connection's, a key for the gateway's store, a test's key, the code of a sign-in in a
 *  provider's own program or the key that program runs by, and the team's key to its Cloudflare account. */
export const GIVE_PATHS = {
  connection: "/give",
  store: "/give-key",
  test: "/give-test",
  program: "/give-code",
  lasting: "/give-lasting",
} as const;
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
  if (request.method === "GET" && pathname.startsWith(RETURN_PATH)) {
    const row = deps.providers.find(({ id }) => id === pathname.slice(RETURN_PATH.length));
    if (row === undefined) return empty(404);
    const parameters = Object.fromEntries(searchParams);
    if (isDeclinedUnnamed(row, parameters)) return onward(settings, { refused: "declined" });
    return finish(deps, settings, parameters.state ?? "", { by: "return", provider: row.id, parameters });
  }
  if (request.method === "POST" && Object.values<string>(GIVE_PATHS).includes(pathname)) {
    const form = await formOf(request);
    if (form === null) return empty(400);
    const ticket = form.get(FORM.ticket) ?? "";
    const given = form.get(FORM.given) ?? "";
    if (pathname === GIVE_PATHS.connection) return finish(deps, settings, ticket, { by: "form", given });
    if (pathname === GIVE_PATHS.lasting) return lastingKey(deps, settings, ticket, given.trim());
    if (pathname === GIVE_PATHS.program) return codeToProgram(deps, settings, ticket, given.trim());
    return pathname === GIVE_PATHS.store
      ? keyToStore(deps, settings, ticket, given.trim())
      : keyToTest(deps, settings, ticket, given.trim());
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

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
async function keyToStore(deps: Deps, settings: Settings, ticket: string, key: string): Promise<Response> {
  const says = await settings.sealer.slipSays("store", ticket);
  if (says === null || !isStorePlace(says.place)) return onward(settings, { refused: "ticket-unknown" });
  const given = await deps.place(says.place).give(says, key);
  return onward(settings, { place: says.place, ...keyGiven(given) });
}

async function keyToTest(deps: Deps, settings: Settings, ticket: string, key: string): Promise<Response> {
  // As with a connection's, no object is reached by a stranger's guess.
  const says = await settings.sealer.slipSays("test", ticket);
  if (says === null || !isTestName(says.test)) return onward(settings, { refused: "ticket-unknown" });
  const given = await deps.testKey(says.test).give(says.test, ticket, key);
  return onward(settings, { test: says.test, ...keyGiven(given) });
}

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
async function codeToProgram(deps: Deps, settings: Settings, ticket: string, code: string): Promise<Response> {
  const says = await settings.sealer.slipSays("program", ticket);
  if (says === null || !isProgramSignInName(says.signIn)) return onward(settings, { refused: "ticket-unknown" });
  const given = await deps.programSignIn(says.signIn).give(says.signIn, ticket, code);
  return onward(settings, {
    signIn: says.signIn,
    ...(given.ok ? { given: "true" as const } : { refused: given.code }),
  });
}

/** Hands the team's key to its object, and says of it no more than whether it is kept. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
async function lastingKey(deps: Deps, settings: Settings, ticket: string, key: string): Promise<Response> {
  // As with a connection's, no object is reached by a stranger's guess.
  const isOurs = (await settings.sealer.slipSays("lasting", ticket)) !== null;
  const given = isOurs ? await deps.lastingKey().give(ticket, key) : ({ ok: false, code: "ticket-unknown" } as const);
  return onward(settings, { lasting: "true", ...(given.ok ? { given: "true" } : { refused: given.code }) });
}

const keyGiven = (given: { readonly ok: true } | { readonly ok: false; readonly code: KeyGiveCode }) =>
  given.ok ? ({ given: "true" } as const) : { refused: given.code };

function onward(settings: Settings, returned: Returned | KeyReturned | ProgramReturned): Response {
  const url = new URL(settings.returnTo);
  for (const [name, value] of Object.entries(returned)) url.searchParams.set(name, value);
  return new Response(null, { status: 303, headers: { ...HEADERS, location: url.href } });
}
