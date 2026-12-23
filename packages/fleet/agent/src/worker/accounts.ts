// The bindings of this worker's own deployment by which an account is called: which there are, and where each leads. No
// other binding is ever called for an account, so no name a call presents can reach the desk or an object here.

import { isFields, isText, parsed } from "../values.ts";

export type Fetches = { fetch(url: string, init: RequestInit): Promise<Response> };
export type AccountBinding = {
  readonly by: "federated" | "reference";
  readonly address: string | null;
  readonly binding: Fetches;
};

const FIXED = new Set(["STRETCHES", "DESK", "AI", "GATEWAY_ID", "KEYHOLDER", "ACCOUNTS", "VERSION"]);

const isFetches = (value: unknown): value is Fetches =>
  typeof value === "object" && value !== null && typeof (value as { fetch?: unknown }).fetch === "function";

/** The address a setting states, `null` where it states none, or `undefined` where it states one that can't be used. */
function addressIn(stated: unknown): string | null | undefined {
  if (stated === undefined || stated === null) return null;
  return isText(stated) && URL.canParse(stated) && new URL(stated).protocol === "https:" ? stated : undefined;
}

/** Takes the setting and what the worker was deployed with, and returns each account's binding that is there. One listed
 *  with an address that can't be used is left out, since it must not be called at another. */
export function accountsIn(setting: string | undefined, env: object): ReadonlyMap<string, AccountBinding> {
  const listed = setting === undefined ? undefined : parsed(setting);
  const found = new Map<string, AccountBinding>();
  for (const [name, stated] of Object.entries(isFields(listed) ? listed : {})) {
    if (FIXED.has(name) || !isFields(stated) || (stated.by !== "federated" && stated.by !== "reference")) continue;
    const binding = (env as { readonly [name: string]: unknown })[name];
    const address = addressIn(stated.address);
    if (address !== undefined && isFetches(binding)) found.set(name, { by: stated.by, address, binding });
  }
  return found;
}
