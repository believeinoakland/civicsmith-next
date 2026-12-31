// The keyholder's side of the binding: what the main program asks, checked as it enters, and the call to a provider.

import type {
  AddressNotPublic,
  Begun,
  CallCode,
  ConnectionMalformed,
  ConnectionName,
  GatewayProviderMalformed,
  KeyBegun,
  LastingKeyAbsent,
  LastingKeyBegun,
  LastingKeyState,
  OwnAiNameMalformed,
  PlaceMalformed,
  ProviderId,
  Receipt,
  Refused,
  StoreNotInstalled,
  TestCredential,
  TestMalformed,
  TestName,
  TokenWay,
  Unanswered,
} from "../contract.ts";
import { FORM, GIVE_PATHS } from "./browser.ts";
import type { ConnectionObject, Deps, Lent, Settings } from "./deps.ts";
import { emptyPlace, holdsKey, isGatewayProvider } from "./key-store.ts";
import { byLastingKey, nameOf, pagesFor } from "./lasting-key.ts";
import { BODY_MAX_BYTES, LAPSE_MS } from "./limits.ts";
import { forgetOwnAi, tellOwnAi } from "./own-ai.ts";
import { canSignIn } from "./sign-in.ts";
import { publicAddress } from "./test-key.ts";
import {
  ANSWERED_BY,
  type Fields,
  fieldsOf,
  isConnectionName,
  isOwnAiName,
  isStorePlace,
  isTestName,
  KEYHOLDER,
  PROVIDER,
  type RequestName,
} from "./wire.ts";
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
  if (name === "version") return answer(await versionOf(deps, settings));
  if (name === "begin-key" || name === "key-held" || name === "drop-key")
    return answer(await ofStore(deps, settings, name, fields));
  if (name === "tell-gateway" || name === "forget-at-gateway")
    return answer(await ofOwnAi(deps, settings, name, fields));
  if (name === "lasting-key" || name === "begin-lasting-key" || name === "drop-lasting-key")
    return answer(await ofLastingKey(deps, settings, name));
  if (name === "begin-test" || name === "end-test") return answer(await ofTest(deps, settings, name, fields));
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
const isCredential = (value: unknown) => value === "bearer" || value === "x-api-key";
const isWay = (value: unknown) => value === "sign-in" || value === "entered";

/** The parts of each request, and what each must be. */
const REQUESTS: Readonly<Record<RequestName, Readonly<Record<string, (value: unknown) => boolean>>>> = {
  version: {},
  begin: { connection: isText, provider: isText, way: isWay },
  confirm: { connection: isText, receipt: isText },
  state: { connection: isText },
  call: { connection: isText, route: isText, body: (value) => value === null || isText(value) },
  disconnect: { connection: isText },
  "begin-key": { place: isText, provider: isText },
  "key-held": { place: isText },
  "drop-key": { place: isText },
  "tell-gateway": { name: isText, address: isText },
  "forget-at-gateway": { name: isText },
  "lasting-key": {},
  "begin-lasting-key": {},
  "drop-lasting-key": {},
  "begin-test": { test: isText, address: isText, credential: isCredential },
  "end-test": { test: isText },
};

// canon:6hh8mt — Each member has its own version and rolls out on its own, so every verification establishes which build answered
async function versionOf(deps: Deps, settings: Settings) {
  const served = deps.providers.map(({ id, ways, signIn }) => ({
    id,
    ways: ways.filter((way) => way === "entered" || (signIn && canSignIn(signIn, settings.registrations.get(id)))),
  }));
  const keyStore = settings.keyStore !== null && (await deps.lastingKey().state()).state === "held";
  return { ok: true, build: deps.build, providers: served, keyStore };
}

const giveForm = ({ address }: Settings, what: keyof typeof GIVE_PATHS, ticket: string) => ({
  action: `${address}${GIVE_PATHS[what]}`,
  ticket,
  ticketField: FORM.ticket,
  givenField: FORM.given,
});

/** What is asked of a place in the gateway's store. */
// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
async function ofStore(
  deps: Deps,
  settings: Settings,
  asked: "begin-key" | "key-held" | "drop-key",
  { place, provider }: Fields,
) {
  if (!isStorePlace(place)) return refused<PlaceMalformed>("place-malformed");
  if (settings.keyStore === null) return refused<StoreNotInstalled>("store-not-installed");
  const by = { ...deps, sealer: settings.sealer, at: settings.keyStore };
  if (asked === "key-held") return byLastingKey(by, (outside, at) => holdsKey(outside, at, place));
  if (asked === "drop-key") return byLastingKey(by, (outside, at) => emptyPlace(outside, at, place));
  if (!isGatewayProvider(provider)) return refused<GatewayProviderMalformed>("gateway-provider-malformed");
  if ((await deps.lastingKey().state()).state !== "held") return refused<LastingKeyAbsent>("lasting-key-absent");
  const lapsesAt = new Date(deps.now() + LAPSE_MS).toISOString();
  const ticket = await settings.sealer.slip("store", { place, provider, lapsesAt });
  return { ok: true, lapsesAt, give: giveForm(settings, "store", ticket) } satisfies KeyBegun;
}

/** What the account's gateway is to be told of a team's own AI, or to forget. */
// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
async function ofOwnAi(
  deps: Deps,
  settings: Settings,
  asked: "tell-gateway" | "forget-at-gateway",
  { name, address }: Fields,
) {
  if (!isOwnAiName(name)) return refused<OwnAiNameMalformed>("own-ai-name-malformed");
  const no = refused<StoreNotInstalled>("store-not-installed");
  const { sealer, keyStore: at } = settings;
  if (asked === "forget-at-gateway")
    return at === null ? no : byLastingKey({ ...deps, sealer, at }, (outside, its) => forgetOwnAi(outside, its, name));
  const open = publicAddress(address as string);
  if (open === null) return refused<AddressNotPublic>("address-not-public");
  return at === null
    ? no
    : byLastingKey({ ...deps, sealer, at }, (outside, its) => tellOwnAi(outside, its, name, open));
}

/** What is asked of the team's key to its Cloudflare account. */
async function ofLastingKey(
  deps: Deps,
  settings: Settings,
  asked: "lasting-key" | "begin-lasting-key" | "drop-lasting-key",
) {
  const its = deps.lastingKey();
  if (asked === "drop-lasting-key") {
    await its.drop();
    return { ok: true } as const;
  }
  const { keyStore } = settings;
  if (keyStore === null)
    return asked === "lasting-key"
      ? ({ ok: true, state: "no-gateway" } as const)
      : refused<StoreNotInstalled>("store-not-installed");
  const name = nameOf(keyStore);
  if (asked === "lasting-key") {
    const standing = await its.state();
    const state: LastingKeyState = standing.state === "none" ? standing : { ...standing, name };
    return { ok: true, ...state } as const;
  }
  const { ticket, lapsesAt } = await its.begin();
  const give = giveForm(settings, "lasting", ticket);
  return {
    ok: true,
    lapsesAt,
    give,
    pages: pagesFor(keyStore),
    gateway: keyStore.gateway,
    name,
  } satisfies LastingKeyBegun;
}

/** What is asked of the key of one test. */
// canon:6444ny — `fleet/ai-tester`: the locked container in which a team tests an AI that is not listed
async function ofTest(
  deps: Deps,
  settings: Settings,
  asked: "begin-test" | "end-test",
  { test, address, credential }: Fields,
) {
  if (!isTestName(test)) return refused<TestMalformed>("test-malformed");
  const its = deps.testKey(test as TestName);
  if (asked === "end-test") {
    await its.end();
    return { ok: true } as const;
  }
  const bound = publicAddress(address as string);
  if (bound === null) return refused<AddressNotPublic>("address-not-public");
  const begun = await its.begin(test, bound, credential as TestCredential);
  if (!begun.ok) return begun;
  const { ticket, lapsesAt } = begun;
  return { ok: true, lapsesAt, give: giveForm(settings, "test", ticket) } satisfies KeyBegun;
}

async function begin(settings: Settings, connection: ConnectionName, its: ConnectionObject, { provider, way }: Fields) {
  const opened = await its.begin(connection, provider as ProviderId, way as TokenWay);
  if (!opened.ok) return opened;
  const { lapsesAt, page, ends, ticket } = opened;
  const give = giveForm(settings, "connection", ticket);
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
