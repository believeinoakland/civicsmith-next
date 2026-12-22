// The gateway's store of keys, at Cloudflare's own service: a key is stored with a gateway under an alias, which is its
// place, and the gateway adds it to each call that names the alias. It is described at
// https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/ and in the reference of
// `ai-gateway/gateways/{gateway}/provider_configs` and `secrets_store`. What Cloudflare says of a failure is dropped: it
// may quote what it was sent.

import type { GatewayProvider, KeyGiveCode, Refused, StoreCode, StorePlace } from "../contract.ts";
import type { Outside, PlaceObject, Settings } from "./deps.ts";
import { STORE_WAIT_MS } from "./limits.ts";
import { isToken } from "./sign-in.ts";
import { type Fields, fieldsOf, isFields, isStorePlace } from "./wire.ts";

type At = NonNullable<Settings["keyStore"]>;
type Asked<T> = { readonly ok: true; readonly value: T } | Refused<StoreCode>;

const SERVICE = "https://api.cloudflare.com/client/v4/accounts";
/** The most entries a page of a list has, and the most pages read: more than the store has room for. */
const PAGE = 100;
const PAGES = 10;

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });
/** Statuses that say nothing of the request itself, so that asking again may do. */
const PASSING = new Set([408, 429]);

export const isGatewayProvider = (value: unknown): value is GatewayProvider =>
  typeof value === "string" && /^[a-z0-9_-]{1,100}$/.test(value);

/** Asks Cloudflare, and returns its `result`. With `goneToo`, that a thing is not there is an answer: `null`. */
async function ask(
  { fetch, limit }: Outside,
  { token }: At,
  method: "GET" | "POST" | "DELETE",
  url: string,
  { body, goneToo = false }: { readonly body?: Fields; readonly goneToo?: boolean } = {},
): Promise<Asked<unknown>> {
  const headers = new Headers({ authorization: `Bearer ${token}` });
  if (body !== undefined) headers.set("content-type", "application/json");
  let status: number;
  let answer: Fields | null;
  try {
    const given = body === undefined ? null : JSON.stringify(body);
    const response = await fetch(
      new Request(url, { method, headers, body: given, redirect: "manual", signal: limit(STORE_WAIT_MS) }),
    );
    status = response.status;
    answer = fieldsOf(await response.text());
  } catch {
    return refused("store-unavailable");
  }
  if (status >= 200 && status < 300 && answer?.success === true) return { ok: true, value: answer.result };
  if (goneToo && status === 404) return { ok: true, value: null };
  return refused(status >= 400 && status < 500 && !PASSING.has(status) ? "store-refused" : "store-unavailable");
}

/** Every entry of a list that `keep` takes. A list longer than is read is not one this keyholder can answer for. */
async function listed(
  outside: Outside,
  at: At,
  url: string,
  keep: (entry: Fields) => boolean,
): Promise<Asked<readonly Fields[]>> {
  const kept: Fields[] = [];
  for (let page = 1; page <= PAGES; page++) {
    const asked = await ask(outside, at, "GET", `${url}${url.includes("?") ? "&" : "?"}per_page=${PAGE}&page=${page}`);
    if (!asked.ok) return asked;
    if (!Array.isArray(asked.value)) return refused("store-unavailable");
    kept.push(...(asked.value as unknown[]).filter(isFields).filter(keep));
    if (asked.value.length < PAGE) return { ok: true, value: kept };
  }
  return refused("store-unavailable");
}

const keysOf = ({ account, gateway }: At): string =>
  `${SERVICE}/${account}/ai-gateway/gateways/${gateway}/provider_configs`;
const secretsOf = ({ account, store }: At): string => `${SERVICE}/${account}/secrets_store/stores/${store}/secrets`;
const keysAt = (outside: Outside, at: At, place: StorePlace) =>
  listed(outside, at, keysOf(at), ({ alias }) => alias === place);

export async function holdsKey(outside: Outside, at: At, place: StorePlace) {
  const keys = await keysAt(outside, at, place);
  return keys.ok ? ({ ok: true, held: keys.value.length > 0 } as const) : keys;
}

/** Puts the key a browser sent at the place its ticket names. */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
async function giveToStore(
  outside: Outside,
  at: At | null,
  { place, provider, lapsesAt }: Fields,
  key: string,
): Promise<{ readonly ok: true } | Refused<KeyGiveCode>> {
  // Marked by this keyholder, so in another form only where another build made it.
  if (at === null || !isStorePlace(place) || !isGatewayProvider(provider) || typeof lapsesAt !== "string")
    return refused("ticket-unknown");
  if (!(Date.parse(lapsesAt) > outside.now())) return refused("ticket-lapsed");
  if (!isToken(key)) return refused("token-malformed");
  const before = await holdsKey(outside, at, place);
  if (!before.ok) return before;
  if (before.held) return refused("place-taken");
  // Never the default: a call that names no place must find no key, and not somebody's.
  const body = { alias: place, provider_slug: provider, default_config: false, secret: key };
  const put = await ask(outside, at, "POST", keysOf(at), { body });
  return put.ok ? { ok: true } : put;
}

/** Returns the one place at which keys are given to it, one after another: two forms sent at once would each find the
 *  place empty, and Cloudflare is not known to refuse the second. */
export function placeOver(outside: Outside, at: At | null): PlaceObject {
  let last: Promise<unknown> = Promise.resolve();
  return {
    give(ticket, key) {
      const given = last.then(() => giveToStore(outside, at, ticket, key));
      last = given.catch(() => undefined);
      return given;
    },
  };
}

/** Takes a key out of the gateway, which deletes its secret from the store too, and then any secret of the place that an
 *  act cut short left there. A secret is known by its name, which ends in the alias, so one whose key is gone from the gateway
 *  already is found too, and no other than a place's ever is. */
export async function emptyPlace(outside: Outside, at: At, place: StorePlace) {
  const keys = await keysAt(outside, at, place);
  if (!keys.ok) return keys;
  for (const { id } of keys.value) {
    const gone = await removed(outside, at, keysOf(at), id);
    if (!gone.ok) return gone;
  }
  const secrets = await listed(
    outside,
    at,
    `${secretsOf(at)}?search=${place}`,
    ({ name }) => typeof name === "string" && [`_${place}`, `-${place}`].some((end) => name.endsWith(end)),
  );
  if (!secrets.ok) return secrets;
  for (const { id } of secrets.value) {
    const gone = await removed(outside, at, secretsOf(at), id);
    if (!gone.ok) return gone;
  }
  return { ok: true } as const;
}

const removed = (outside: Outside, at: At, url: string, id: unknown): Promise<Asked<unknown>> =>
  typeof id === "string" && id !== ""
    ? ask(outside, at, "DELETE", `${url}/${encodeURIComponent(id)}`, { goneToo: true })
    : Promise.resolve(refused("store-unavailable"));
