// The installation's own gateway and the account's Secrets Store, at Cloudflare's own service: what a key is stored by,
// and how the two are brought together.

import type { KeyStoreAt, Refused } from "../contract.ts";
import { type At, accountOf, type Service } from "./cloudflare.ts";
import type { Outside } from "./deps.ts";
import { type Fields, isFields } from "./wire.ts";

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

/** Whether an id Cloudflare gave can stand as one part of an address. */
export const isPart = (value: unknown): value is string =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value);
export const gatewayOf = (at: KeyStoreAt): string => `${accountOf(at)}/ai-gateway/gateways/${at.gateway}`;
export const storesOf = (at: KeyStoreAt): string => `${accountOf(at)}/secrets_store/stores`;

/** The gateway as a key is stored with it: the store it reads, `null` where it has none, and how it names a secret. */
export type Gateway = {
  readonly settings: Fields;
  readonly store: string | null;
  readonly naming: "id" | "internal_id";
  readonly named: string;
};

/** Reads the gateway, by the requests of the purpose given.
 *  https://developers.cloudflare.com/api/ai-gateway/gateways/methods/get/ */
export async function gatewayAt<Code extends string>(by: Service<Code>, outside: Outside, at: At) {
  const asked = await by.ask(outside, at, "GET", gatewayOf(at));
  if (!asked.ok) return asked;
  const settings = isFields(asked.value) ? asked.value : {};
  const { id, internal_id: internal, secret_name_format: naming, store_id: store } = settings;
  const named = naming === "id" ? id : internal;
  if ((naming !== "id" && naming !== "internal_id") || typeof named !== "string" || named === "")
    return refused(by.unreadable);
  return {
    ok: true,
    value: { settings, store: isPart(store) ? store : null, naming, named } satisfies Gateway,
  } as const;
}
/** What an update takes. The rest of what a gateway says of itself is Cloudflare's to set. */
const SETTINGS = [
  "authentication",
  "byok_only",
  "cache_invalidate_on_update",
  "cache_ttl",
  "collect_logs",
  "dlp",
  "guardrails",
  "log_classification",
  "log_management",
  "log_management_strategy",
  "logpush",
  "logpush_public_key",
  "multiprovider_enabled",
  "otel",
  "rate_limiting_interval",
  "rate_limiting_limit",
  "rate_limiting_technique",
  "retry_backoff",
  "retry_delay",
  "retry_max_attempts",
  "spend_limits",
  "stripe",
  "workers_ai_billing_mode",
  "zdr",
] as const;

/** Has the gateway read a store, and changes no other setting of it: an update states them all, so each is sent back as
 *  it stood. https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/ */
export function giveStore<Code extends string>(
  by: Service<Code>,
  outside: Outside,
  at: At,
  now: Fields,
  store: string,
) {
  const kept = Object.fromEntries(SETTINGS.filter((name) => now[name] !== undefined).map((name) => [name, now[name]]));
  const body = { ...kept, store_id: store };
  return by.ask(outside, at, "PUT", gatewayOf(at), { body });
}

/** The account's one store, `null` where it has none.
 *  https://developers.cloudflare.com/api/secrets-store/stores/methods/list/ */
export async function storeOf<Code extends string>(by: Service<Code>, outside: Outside, at: At) {
  const stores = await by.listed(outside, at, storesOf(at), ({ id }) => isPart(id));
  if (!stores.ok) return stores;
  return { ok: true, value: (stores.value[0]?.id as string | undefined) ?? null } as const;
}

/** Makes the account's store, whose name Cloudflare asks for and nothing reads.
 *  https://developers.cloudflare.com/api/secrets-store/stores/methods/create/ */
export async function makeStore<Code extends string>(by: Service<Code>, outside: Outside, at: At) {
  const made = await by.ask(outside, at, "POST", storesOf(at), { body: { name: "default_secrets_store" } });
  if (!made.ok) return made;
  const id = isFields(made.value) ? made.value.id : null;
  return isPart(id) ? ({ ok: true, value: id } as const) : refused(by.unreadable);
}
