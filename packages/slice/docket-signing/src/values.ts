// Makers of the shared result shapes, what a refusal tells beyond its code, and readers of values from outside. Pure.
import { type Accepted, type Outcome, parseSha256, type Refused, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`docket-signing: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** A refusal with everything it tells (rule: what a refusal tells). */
export type Told<C extends string> = Refused<C, OffendingItems>;
export const fact = (name: string, value: string | number): RefusalFact => ({ name, value });
/** Which field of what was given is wrong, as a code, since its words are the edge's. */
export const fieldFact = (code: string): RefusalFact => ({ name: "field", code });
export const refuseWith = <C extends string>(
  code: C,
  facts: readonly RefusalFact[],
  items: OffendingItems["items"] = [],
): Told<C> => refuse(code, { ...(items.length === 0 ? {} : { items }), ...(facts.length === 0 ? {} : { facts }) });

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
/** The number of an edition or an entry: they are counted from one. */
export const ordinal: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 1;
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const anyOf =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** That a value is a list of no fewer than `least`, each of which a check takes. */
export const listOf =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
export const exactly =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** That a value is an object of exactly the fields named. */
export const shaped =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of what a check takes. It judges the shape alone; the act judges what it holds. */
export const parser =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");

/** A digest a caller names, or `null` for a text that is none and so names nothing held. */
export function digestOf(value: string): Sha256Hex | null {
  const parsed = parseSha256(value);
  return parsed.ok ? parsed.value : null;
}
/** How long a text is, in characters as a person counts them. */
export const lengthOf = (value: string): number => [...value].length;
/** Whether a text holds anything a reader would see. */
export const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);
