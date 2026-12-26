// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that tells one thing by name. */
export const refuseOver = <C extends string>(code: C, name: string, value: string | number | null) =>
  refuse(code, { facts: [{ name, value }] as readonly RefusalFact[] });
/** A refusal over one of the things given in order, which a fact names by its place from 0. */
export const atPlace = <R extends { readonly facts?: readonly RefusalFact[] }>(refusal: R, place: number) => ({
  ...refusal,
  facts: [...(refusal.facts ?? []), { name: "place", value: place }] as readonly RefusalFact[],
});
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`citing: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number";
export const flag: Check = (value) => typeof value === "boolean";
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
type Fields = Readonly<Record<string, Check>>;
/** An object that holds exactly the fields named, less any of those that may be left out. */
export const fields =
  (named: Fields, mayBeLeftOut: Fields = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(named, key) || Object.hasOwn(mayBeLeftOut, key)) &&
    Object.entries(named).every(([key, check]) => Object.hasOwn(value, key) && check(value[key])) &&
    Object.entries(mayBeLeftOut).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key]));
/** Any value that JSON has, its texts such as can be held: whoever reads it judges its form. */
export const json: Check = (value) =>
  value === null ||
  typeof value === "boolean" ||
  (typeof value === "number" && Number.isFinite(value)) ||
  text(value) ||
  (Array.isArray(value) && value.every(json)) ||
  (isObject(value) && Object.entries(value).every(([key, one]) => text(key) && json(one as JsonValue)));
/** The mark of a machine's draft, or `null`. */
export const draftMark: Check = (value) => parseDraftMark(value).ok;

/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(named: Fields, mayBeLeftOut: Fields = {}) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(named, mayBeLeftOut)(input) ? accept(input as A) : refuse("arguments_malformed");
