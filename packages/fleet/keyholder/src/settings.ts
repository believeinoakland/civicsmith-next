// The installation's settings, read from what the program is deployed with.

import type { KeyStoreAt, SettingName } from "../contract.ts";
import type { Installed, Registered } from "./deps.ts";
import { SEALING_KEY_MIN } from "./limits.ts";
import { type Bytes, sealer } from "./seal.ts";
import { type Fields, fieldsOf, isFields } from "./wire.ts";

export type GivenSettings = {
  readonly [Name in Exclude<SettingName, "CONNECTIONS" | "PLACES" | "PROGRAM_SIGN_INS" | "TEST_KEYS">]?: string;
};

/** Takes text and returns the `https` address it is, or `null`. */
function secureUrl(value: string | undefined): URL | null {
  const url = URL.parse(value ?? "");
  return url?.protocol === "https:" && url.username === "" && url.password === "" && url.hash === "" ? url : null;
}

const isTexts = (fields: Fields): fields is Readonly<Record<string, string>> =>
  Object.values(fields).every((value) => typeof value === "string");

function registrationOf(value: unknown, secret: string | undefined): Registered | null {
  if (!isFields(value)) return null;
  const { by, client, name } = value;
  if (by === "client" && typeof client === "string" && client !== "") return { by, client, secret: secret ?? null };
  return by === "self" && typeof name === "string" && name !== "" ? { by, name, secret: null } : null;
}

/** Each a part of an address at Cloudflare's service, so none may hold more than such a part does. */
function keyStoreOf(text: string): KeyStoreAt | null {
  const { account, gateway, store } = fieldsOf(text) ?? {};
  const isPart = (value: unknown): value is string => typeof value === "string" && /^[a-z0-9_-]{1,64}$/.test(value);
  return isPart(account) && isPart(gateway) && isPart(store) ? { account, gateway, store } : null;
}

/** Takes the settings as deployed and returns them read, or names the first that is missing or cannot be used. */
export function settingsOf(given: GivenSettings, random: (length: number) => Bytes): Installed {
  const lacking = (setting: SettingName): Installed => ({ ok: false, code: "not-installed", setting });
  if ((given.SEALING_KEY ?? "").length < SEALING_KEY_MIN) return lacking("SEALING_KEY");
  const address = secureUrl(given.ADDRESS);
  if (address === null || address.pathname !== "/" || address.search !== "") return lacking("ADDRESS");
  const returnTo = secureUrl(given.RETURN_TO);
  if (returnTo === null) return lacking("RETURN_TO");
  const secrets = fieldsOf(given.CLIENT_SECRETS || "{}");
  if (secrets === null || !isTexts(secrets)) return lacking("CLIENT_SECRETS");
  const registrations = new Map<string, Registered>();
  const named = fieldsOf(given.REGISTRATIONS || "{}");
  if (named === null) return lacking("REGISTRATIONS");
  for (const [provider, value] of Object.entries(named)) {
    const registration = registrationOf(value, secrets[provider]);
    if (registration === null) return lacking("REGISTRATIONS");
    registrations.set(provider, registration);
  }
  const at = given.KEY_STORE ? keyStoreOf(given.KEY_STORE) : null;
  const token = given.KEY_STORE_TOKEN || null;
  if (at === null && (given.KEY_STORE || token !== null)) return lacking("KEY_STORE");
  if (at !== null && token === null) return lacking("KEY_STORE_TOKEN");
  return {
    ok: true,
    settings: {
      keyStore: at === null || token === null ? null : { ...at, token },
      address: address.origin,
      returnTo: returnTo.href,
      registrations,
      sealer: sealer(given.SEALING_KEY ?? "", random),
    },
  };
}
