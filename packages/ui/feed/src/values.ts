// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`feed: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const listOf =
  (check: Check, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const holds = (input: unknown, fields: Readonly<Record<string, Check>>): boolean =>
  isObject(input) &&
  Object.keys(input).every((key) => Object.hasOwn(fields, key)) &&
  Object.entries(fields).every(([key, check]) => Object.hasOwn(input, key) && check(input[key]));
export const shape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    holds(value, fields);
/** A parser of arguments that hold exactly the fields of one of the shapes given. It checks what each is; the act judges
 *  what it holds. */
export const parser =
  <A>(...shapes: readonly Readonly<Record<string, Check>>[]) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shapes.some((fields) => holds(input, fields)) ? accept(input as A) : refuse("arguments_malformed");

/** What a member wrote, on one line, the space around it dropped; `null` for one that shows nothing or is too long. */
// canon:r84qwh — Every field of a task is bounded at the write, and a malformed task is refused before it lands
export function lineOf(value: string, most: number): string | null {
  const line = value.replace(/[\s\p{Cc}]+/gu, " ").trim();
  return /[^\s\p{Cf}]/u.test(line) && [...line].length <= most ? line : null;
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** The one order of texts here: by code unit, the same wherever it runs. */
export const byText = (one: string, other: string): number => (one < other ? -1 : one > other ? 1 : 0);
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
