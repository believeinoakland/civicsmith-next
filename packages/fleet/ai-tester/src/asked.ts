// Reads a request for a test, as it comes to the Worker and again to the container.

import { AI_PARTS } from "@civicsmith/found-ai-gate";
import type {
  AdapterUnknown,
  AddressRefused,
  AiTested,
  Money,
  PricesUnstated,
  TestAsked,
  TestMalformed,
} from "../contract.ts";
import { type AdapterName, CALLS, SETTINGS, TEST_ADAPTERS } from "./adapters.ts";
import { isCount, isFields, isTestId, isText } from "./wire.ts";

const isNamed = (v: unknown): v is string => isText(v) && v.trim() !== "" && v.length <= 500;
const isTextOrNull = (v: unknown): boolean => v === null || isText(v);
const isMoney = (v: unknown): v is Money =>
  isFields(v) &&
  isText(v.amount) &&
  v.amount.length <= 40 &&
  /^\d+(\.\d+)?$/.test(v.amount) &&
  isText(v.currency) &&
  /^[A-Z]{3}$/.test(v.currency);
const isPrice = (v: unknown): boolean =>
  isFields(v) &&
  isText(v.metered) &&
  isCount(v.units) &&
  v.units > 0 &&
  isMoney(v.price) &&
  (v.aboveInput === null || isCount(v.aboveInput));
const arePrices = (v: unknown): boolean =>
  isFields(v) && (v.known === false || (v.known === true && Array.isArray(v.value) && v.value.every(isPrice)));
const isOwnRun = (v: unknown): boolean =>
  isFields(v) &&
  (v.secret === null || (isText(v.secret) && v.secret.length >= 32)) &&
  isCount(v.each) &&
  v.each >= 1 &&
  v.each <= 100 &&
  Array.isArray(v.answersAs) &&
  v.answersAs.every(isText) &&
  (v.settings === null || isFields(v.settings));

function isWellFormed(v: unknown): v is TestAsked {
  if (!isFields(v)) return false;
  const { test, ai, withKey, parts, ceiling, team, own } = v;
  return (
    isTestId(test) &&
    isFields(ai) &&
    [ai.name, ai.model, ai.host].every(isNamed) &&
    isText(ai.address) &&
    isText(ai.adapter) &&
    arePrices(ai.prices) &&
    typeof withKey === "boolean" &&
    Array.isArray(parts) &&
    parts.length > 0 &&
    new Set(parts).size === parts.length &&
    parts.every((part) => (AI_PARTS as readonly unknown[]).includes(part)) &&
    isMoney(ceiling) &&
    /[1-9]/.test(ceiling.amount) &&
    (team === undefined || isTextOrNull(team)) &&
    (own === undefined || isOwnRun(own))
  );
}

/** The ends of names that a network keeps for itself, which the keyholder binds no key to either. */
const PRIVATE = /(^|\.)(localhost|local|internal|home\.arpa)$/;

/** The address, or `null` where nothing may be sent to it: only a public host by name is taken. It is a plain name, since
 *  the platform's gate takes a pattern where it takes a host, and `*` is a host to the address's own rules. */
export function addressOf(given: string): URL | null {
  if (!URL.canParse(given)) return null;
  const url = new URL(given);
  const { protocol, hostname, username, password, hash } = url;
  const isName = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/.test(hostname);
  const isOpen = isName && !PRIVATE.test(hostname);
  return protocol === "https:" && isOpen && username === "" && password === "" && hash === "" ? url : null;
}

/** The one address every call of a test goes to: the AI's, and after it the form's own path where that is not its end
 *  already. */
export function callsTo(address: URL, adapter: AdapterName): string {
  const url = new URL(address);
  const { path } = CALLS[adapter];
  const given = url.pathname.replace(/\/+$/, "");
  url.pathname = given.endsWith(path) ? given : `${given}${path}`;
  return url.href;
}

/** All that a price may be for: what a test uses, and a search of the provider's own, which it never asks for. */
const METERED = ["input", "output", "cache_read", "cache_write", "cache_write_long", "search"];

/** Whether the prices say what is sent and what is written from the first token, all in one currency, and nothing that a
 *  call could not be weighed by. */
function areEnough({ prices }: AiTested, { currency }: Money): boolean {
  if (!prices.known) return false;
  if (prices.value.some(({ price, metered }) => price.currency !== currency || !METERED.includes(metered)))
    return false;
  return ["input", "output"].every((metered) =>
    prices.value.some((line) => line.metered === metered && line.aboveInput === null),
  );
}

export function readAsked(
  value: unknown,
):
  | { readonly ok: true; readonly asked: TestAsked; readonly address: URL }
  | { readonly ok: false; readonly code: TestMalformed | AdapterUnknown | AddressRefused | PricesUnstated } {
  if (!isWellFormed(value)) return { ok: false, code: "test_malformed" };
  if (!TEST_ADAPTERS.some(({ name }) => name === value.ai.adapter)) return { ok: false, code: "adapter_unknown" };
  const taken = SETTINGS[value.ai.adapter as AdapterName];
  if (Object.keys(value.own?.settings ?? {}).some((name) => !taken.includes(name)))
    return { ok: false, code: "test_malformed" };
  const address = addressOf(value.ai.address);
  if (address === null) return { ok: false, code: "address_refused" };
  if (!areEnough(value.ai, value.ceiling)) return { ok: false, code: "prices_unstated" };
  return { ok: true, asked: value, address };
}

/** The service's address, from the tester's settings: `https://` and a host, with nothing after it. */
export function serviceOf(given: string | undefined): string | null {
  const url = given === undefined ? null : addressOf(given);
  return url === null || url.pathname !== "/" || url.search !== "" ? null : url.origin;
}

/** The public half of the key results are sealed to: 32 bytes of X25519, as base64url. */
export const isSealKey = (given: string): boolean => /^[\w-]{42}[AEIMQUYcgkosw048]$/.test(given);
