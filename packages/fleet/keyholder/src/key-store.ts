// The gateway's store of keys, at Cloudflare's own service: a key is stored with a gateway under an alias, which is its
// place, and the gateway adds it to each call that names the alias. It is described at
// https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/ and in the reference of
// `ai-gateway/gateways/{gateway}/provider_configs` and `secrets_store`.

import type { GatewayProvider, KeyGiveCode, Refused, StoreCode, StorePlace } from "../contract.ts";
import { type At, accountOf, cloudflare, isRefusal } from "./cloudflare.ts";
import type { Outside, PlaceObject } from "./deps.ts";
import { isToken } from "./sign-in.ts";
import { type Fields, isStorePlace } from "./wire.ts";

const { ask, listed, removed } = cloudflare<StoreCode>((status) =>
  isRefusal(status) ? "store-refused" : "store-unavailable",
);
const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

export const isGatewayProvider = (value: unknown): value is GatewayProvider =>
  typeof value === "string" && /^[a-z0-9_-]{1,100}$/.test(value);

const keysOf = (at: At): string => `${accountOf(at)}/ai-gateway/gateways/${at.gateway}/provider_configs`;
const secretsOf = (at: At): string => `${accountOf(at)}/secrets_store/stores/${at.store}/secrets`;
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
