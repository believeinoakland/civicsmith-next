// The installation's own gateway and the account's Secrets Store, at Cloudflare's own service: what a key is stored by,
// and how the two are brought together.

import type { Refused } from "../contract.ts";
import { type At, accountOf, type Service } from "./cloudflare.ts";
import type { Outside } from "./deps.ts";
import { type Fields, isFields } from "./wire.ts";

const refused = <Code extends string>(code: Code): Refused<Code> => ({ ok: false, code });

/** Whether an id Cloudflare gave can stand as one part of an address. */
export const isPart = (value: unknown): value is string =>
  typeof value === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(value);
export const gatewayOf = (at: At): string => `${accountOf(at)}/ai-gateway/gateways/${at.gateway}`;
export const storesOf = (at: At): string => `${accountOf(at)}/secrets_store/stores`;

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
