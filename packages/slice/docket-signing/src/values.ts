// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  canonicalJson,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`docket signing: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** The one digest of a value: the same for whatever is equal as JSON. */
export const digestOf = (value: unknown) => sha256(canonicalJson(value as JsonValue));

// ---- what a parser checks ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
/** A number something is counted by, from one. */
export const count: Check = (value) => Number.isSafeInteger(value) && Number(value) >= 1;
export const flag: Check = (value) => typeof value === "boolean";
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const some =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const exactly =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));

export type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** It checks what each argument is; the act judges what it holds. */
export const parserOf =
  <A>(check: Check): Parser<A> =>
  (input) =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");

// ---- texts and limits ----

/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** Text in which only the words count: neither the space between them nor the case of a letter. */
export const plain = (value: string): string => value.normalize("NFC").replace(/\s+/gu, " ").trim().toLowerCase();
