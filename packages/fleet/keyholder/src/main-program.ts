// The keyholder's side of the binding: what the main program asks, checked as it enters, and the call to a provider.

import type {
  Begun,
  CallCode,
  ConnectionMalformed,
  ConnectionName,
  ProviderId,
  Receipt,
  Refused,
  TokenWay,
  Unanswered,
} from "../contract.ts";
import { FORM, GIVE_PATH } from "./browser.ts";
import type { ConnectionObject, Deps, Lent, Settings } from "./deps.ts";
import { BODY_MAX_BYTES } from "./limits.ts";
import { canSignIn } from "./sign-in.ts";
import { ANSWERED_BY, type Fields, fieldsOf, isConnectionName, KEYHOLDER, PROVIDER, type RequestName } from "./wire.ts";
import { withheld, withhold } from "./withhold.ts";

const answer = (value: object): Response =>
  Response.json(value, { headers: { [ANSWERED_BY]: KEYHOLDER, "cache-control": "no-store" } });
const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

/** Answers one request of the main program's. */
export async function answerMainProgram(deps: Deps, request: Request): Promise<Response> {
  const unknown = (field: string | null) =>
    answer({ ok: false, code: "request-unknown", field, build: deps.build } satisfies Unanswered);
  const name = new URL(request.url).pathname.slice(1);
  if (request.method !== "POST" || !Object.hasOwn(REQUESTS, name)) return unknown(null);
  const fields = fieldsOf(await request.text());
  if (fields === null) return unknown(null);
  if (!deps.installed.ok) return answer(deps.installed);
  const { settings } = deps.installed;

  const needs = REQUESTS[name as RequestName];
  const wrong = Object.keys(needs).find((field) => !needs[field]?.(fields[field]));
  if (wrong !== undefined) return unknown(wrong);
  if (name === "version") return answer(versionOf(deps, settings));
  const { connection } = fields;
  if (!isConnectionName(connection)) return answer(refused<ConnectionMalformed>("connection-malformed"));
  const its = deps.connection(connection);
  if (name === "call") return call(deps, settings, connection, its, fields);
  if (name === "begin") return answer(await begin(settings, connection, its, fields));
  if (name === "confirm") return answer(await its.confirm(connection, fields.receipt as Receipt));
  if (name === "state") return answer({ ok: true, ...(await its.state(connection)) });
  return answer(await its.disconnect(connection));
}

const isText = (value: unknown) => typeof value === "string";
const isWay = (value: unknown) => value === "sign-in" || value === "entered";

/** The parts of each request, and what each must be. */
const REQUESTS: Readonly<Record<RequestName, Readonly<Record<string, (value: unknown) => boolean>>>> = {
  version: {},
  begin: { connection: isText, provider: isText, way: isWay },
  confirm: { connection: isText, receipt: isText },
  state: { connection: isText },
  call: { connection: isText, route: isText, body: (value) => value === null || isText(value) },
  disconnect: { connection: isText },
};

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
function versionOf(deps: Deps, settings: Settings) {
  const served = deps.providers.map(({ id, ways, signIn }) => ({
    id,
    ways: ways.filter((way) => way === "entered" || (signIn && canSignIn(signIn, settings.registrations.get(id)))),
  }));
  return { ok: true, build: deps.build, providers: served };
}

async function begin(settings: Settings, connection: ConnectionName, its: ConnectionObject, { provider, way }: Fields) {
  const opened = await its.begin(connection, provider as ProviderId, way as TokenWay);
  if (!opened.ok) return opened;
  const { lapsesAt, page, ends, ticket } = opened;
  const give = { action: `${settings.address}${GIVE_PATH}`, ticket, ticketField: FORM.ticket, givenField: FORM.given };
  if (page === null) return { ok: true, lapsesAt, way: "entered", give } satisfies Begun;
  return ends === "returned"
    ? ({ ok: true, lapsesAt, way: "sign-in", page, ends, give: null } satisfies Begun)
    : ({ ok: true, lapsesAt, way: "sign-in", page, ends: "address-pasted", give } satisfies Begun);
}

/** Makes a call with the connection's token, and gives the provider's answer on. */
// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
async function call(
  deps: Deps,
  { sealer }: Settings,
  connection: ConnectionName,
  its: ConnectionObject,
  { route: name, body: given }: Fields,
): Promise<Response> {
  const no = (code: CallCode) => answer(refused(code));
  const body = given as string | null;

  const reach = async (lent: Lent): Promise<Response | CallCode> => {
    const row = deps.providers.find((each) => each.id === lent.provider);
    const route = row?.routes.find((each) => each.name === name);
    if (row === undefined || route === undefined) return "route-not-offered";
    if ((route.method === "GET") !== (body === null)) return "body-mismatch";
    if (body !== null && new TextEncoder().encode(body).length > BODY_MAX_BYTES) return "body-too-large";
    const token = await sealer.open(connection, "access", lent.access);
    if (token === null) return "token-unreadable";
    const headers = new Headers({ accept: "*/*", [row.credential.header]: `${row.credential.prefix}${token}` });
    if (body !== null) headers.set("content-type", "application/json");
    let response: Response;
    try {
      response = await deps.fetch(new Request(route.url, { method: route.method, headers, body, redirect: "manual" }));
    } catch {
      return "provider-unavailable";
    }
    if (response.status >= 300 && response.status < 400) {
      await response.body?.cancel();
      return "provider-redirected";
    }
    return givenOn(response, row.answerHeaders, token);
  };

  const lent = await its.lend(connection, null);
  if (!lent.ok) return no(lent.code);
  let answered = await reach(lent);
  if (answered instanceof Response && answered.status === 401 && lent.renewable) {
    await answered.body?.cancel();
    const next = await its.lend(connection, lent.serial);
    if (!next.ok) return no(next.code);
    answered = await reach(next);
  }
  return answered instanceof Response ? answered : no(answered);
}

/** The provider's answer as it is given on: its status, the headers named, and its body with the token kept out. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
function givenOn(response: Response, named: readonly string[], token: string): Response {
  // Every header but this one is the provider's own, and is told to the caller as that.
  const headers = new Headers({ [ANSWERED_BY]: PROVIDER });
  for (const name of named) {
    const value = response.headers.get(name);
    if (value !== null) headers.set(name, withheld(token, value));
  }
  return new Response(response.body?.pipeThrough(withhold(token)) ?? null, { status: response.status, headers });
}
