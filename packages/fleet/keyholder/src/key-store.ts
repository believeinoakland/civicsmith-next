// The gateway's store of keys, at Cloudflare's own service. A key is a secret in the account's Secrets Store, under the
// name by which the gateway looks for it, and the gateway is told of it under an alias, which is its place; it adds the
// key to each call that names the alias. It is described at
// https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/ and in the reference of
// `ai-gateway/gateways`, `ai-gateway/gateways/{gateway}/provider_configs` and `secrets_store`.

import type { GatewayProvider, KeyGiveCode, KeyStoreAt, Refused, StoreCode, StorePlace } from "../contract.ts";
import { type At, accountOf, cloudflare, isRefusal } from "./cloudflare.ts";
import type { Outside, PlaceObject } from "./deps.ts";
import { type Gateway, gatewayAt, gatewayOf, isPart, storesOf } from "./gateway.ts";
import { type ByLastingKey, byLastingKey } from "./lasting-key.ts";
import { isToken } from "./sign-in.ts";
import { type Fields, isFields, isStorePlace } from "./wire.ts";

const service = cloudflare<StoreCode>((status) => (isRefusal(status) ? "store-refused" : "store-unavailable"));
const { ask, listed, removed } = service;
const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

/** What stands before a custom provider's slug where the gateway names it. */
const CUSTOM = "custom-";

export const isGatewayProvider = (value: unknown): value is GatewayProvider =>
  typeof value === "string" && /^[a-z0-9_-]{1,100}$/.test(value);

const keysOf = (at: At): string => `${gatewayOf(at)}/provider_configs`;
const secretsOf = (at: At, store: string): string => `${storesOf(at)}/${store}/secrets`;
const keysAt = (outside: Outside, at: At, place: StorePlace) =>
  listed(outside, at, keysOf(at), ({ alias }) => alias === place);

export async function holdsKey(outside: Outside, at: At, place: StorePlace) {
  const keys = await keysAt(outside, at, place);
  return keys.ok ? ({ ok: true, held: keys.value.length > 0 } as const) : keys;
}

/** The gateway's name for a provider in its secrets' names: its slug, but where secrets are named by internal ids a
 *  custom provider's own id.
 *  https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/create/, `provider_slug` */
async function slugOf(outside: Outside, at: At, { naming }: Gateway, provider: GatewayProvider) {
  if (naming === "id" || !provider.startsWith(CUSTOM)) return { ok: true, value: provider as string } as const;
  const name = provider.slice(CUSTOM.length);
  const url = `${accountOf(at)}/ai-gateway/custom-providers?search=${name}`;
  const found = await listed(outside, at, url, ({ slug }) => slug === name);
  if (!found.ok) return found;
  const id = found.value[0]?.id;
  return isPart(id) ? ({ ok: true, value: id } as const) : refused<StoreCode>("store-refused");
}

/** Takes away what an act cut short left in the store under a place's name. A secret is known by its name, which ends in
 *  the alias, so no other than a place's ever is found. */
async function forgetSecrets(outside: Outside, at: At, store: string, place: StorePlace) {
  const secrets = await listed(
    outside,
    at,
    `${secretsOf(at, store)}?search=${place}`,
    ({ name }) => typeof name === "string" && [`_${place}`, `-${place}`].some((end) => name.endsWith(end)),
  );
  if (!secrets.ok) return secrets;
  for (const { id } of secrets.value) {
    const gone = await removed(outside, at, secretsOf(at, store), id);
    if (!gone.ok) return gone;
  }
  return { ok: true } as const;
}

/** Puts the key a browser sent at the place its ticket names: in the store first, by the gateway's name for it and for
 *  the gateway alone, and then the gateway is told of it, which finds it by that name.
 *  https://developers.cloudflare.com/api/secrets-store/secrets/methods/create/ */
// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
async function giveToStore(
  outside: Outside,
  at: At,
  { place, provider, lapsesAt }: Fields,
  key: string,
): Promise<{ readonly ok: true } | Refused<KeyGiveCode>> {
  // Marked by this keyholder, so in another form only where another build made it.
  if (!isStorePlace(place) || !isGatewayProvider(provider) || typeof lapsesAt !== "string")
    return refused("ticket-unknown");
  if (!(Date.parse(lapsesAt) > outside.now())) return refused("ticket-lapsed");
  if (!isToken(key)) return refused("token-malformed");
  const before = await holdsKey(outside, at, place);
  if (!before.ok) return before;
  if (before.held) return refused("place-taken");
  const gateway = await gatewayAt(service, outside, at);
  if (!gateway.ok) return gateway;
  const { naming, named, store } = gateway.value;
  // The gateway was given one as the team's key was taken (`lasting-key.ts`), so somebody took it away since.
  if (store === null) return refused("store-refused");
  const slug = await slugOf(outside, at, gateway.value, provider);
  if (!slug.ok) return slug;
  const swept = await forgetSecrets(outside, at, store, place);
  if (!swept.ok) return swept;

  const name = naming === "id" ? `${named}_${slug.value}_${place}` : `cf-aig-${named}-${slug.value}-${place}`;
  // Cloudflare takes a list of secrets, and answers one.
  const secret = [{ name, value: key, scopes: ["ai_gateway"] }];
  const stored = await ask(outside, at, "POST", secretsOf(at, store), { body: secret });
  if (!stored.ok) return stored;
  // Never the default: a call that names no place must find no key, and not somebody's.
  const body = { alias: place, provider_slug: slug.value, default_config: false };
  const told = await ask(outside, at, "POST", keysOf(at), { body });
  // Without an answer the gateway may have been told, so what was stored stays for it, and the next form for the place
  // clears away what it finds. Refused, the key serves nobody. Whether it was cleared away is not said: it was refused.
  if (!told.ok && told.code === "store-refused") await forgetSecrets(outside, at, store, place);
  if (!told.ok) return told;
  // It says by what name it looks for the key: by another it would never find this one.
  const looksFor = isFields(told.value) ? told.value.secret_name : name;
  if (typeof looksFor !== "string" || looksFor === name) return { ok: true };
  await emptyPlace(outside, at, place);
  return refused("store-refused");
}

/** Returns the one place at which keys are given to it, one after another: two forms sent at once would each find the
 *  place empty, and Cloudflare is not known to refuse the second. */
export function placeOver({ at: its, ...by }: Omit<ByLastingKey, "at"> & { at: KeyStoreAt | null }): PlaceObject {
  let last: Promise<unknown> = Promise.resolve();
  return {
    give(ticket, key) {
      // Without a gateway no ticket was made here.
      if (its === null) return Promise.resolve(refused("ticket-unknown"));
      const given = last.then(() =>
        byLastingKey({ ...by, at: its }, (outside, at) => giveToStore(outside, at, ticket, key)),
      );
      last = given.catch(() => undefined);
      return given;
    },
  };
}

/** Takes a key out of the gateway, which deletes its secret from the store too, and then any secret of the place that an
 *  act cut short left there, whose key may be gone from the gateway already. */
export async function emptyPlace(outside: Outside, at: At, place: StorePlace) {
  const keys = await keysAt(outside, at, place);
  if (!keys.ok) return keys;
  for (const { id } of keys.value) {
    const gone = await removed(outside, at, keysOf(at), id);
    if (!gone.ok) return gone;
  }
  const gateway = await gatewayAt(service, outside, at);
  if (!gateway.ok) return gateway;
  const { store } = gateway.value;
  return store === null ? ({ ok: true } as const) : forgetSecrets(outside, at, store, place);
}
