// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, type Outcome, type Refused, sha256 } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`question-reading: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** An outcome's value, or `null` for whatever refusal. */
export const orNull = <T>(outcome: { readonly ok: true; readonly value: T } | { readonly ok: false }): T | null =>
  outcome.ok ? outcome.value : null;

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const nullOr =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A parser of arguments that hold exactly the fields named. It checks what each is; the read judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    isObject(input) &&
    Object.keys(input).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(input, key) && check(input[key]))
      ? accept(input as A)
      : refuse("arguments_malformed");

/** The digest of several texts, none of which can be taken for part of another. */
export const digestOf = (...parts: readonly (string | number | null)[]): string => sha256(JSON.stringify(parts));
