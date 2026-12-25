// Makers of the shared result shapes, and readers of what a foundation or the kernel makes, and of values from outside.
// Pure.
import { type Accepted, type Instant, instantAt, type Outcome, type Refused } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`acquisition: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** An instant in the one precision that rows here are ordered by. */
export const instantOf = (milliseconds: number): Instant => instantAt(milliseconds, "millisecond");
export const ordered = (at: Instant): Instant => instantOf(Date.parse(at));
/** The instant so many milliseconds after another. */
export const after = (at: Instant, milliseconds: number): Instant => instantOf(Date.parse(at) + milliseconds);

/** How many a page holds, as it was asked for: no more than the most, and one for what is no positive whole number. */
export const limitOf = (asked: number, most: number): number =>
  Number.isSafeInteger(asked) && asked >= 1 ? Math.min(asked, most) : 1;

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** A list of at least one. */
export const someOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
/** An object of exactly the fields named, each by its check; those of the second list may be left out. */
export const object =
  (fields: Readonly<Record<string, Check>>, more: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.entries(value).every(([key, one]) => Object.hasOwn(fields, key) || more[key]?.(one) === true) &&
    Object.entries(fields).every(
      ([key, check]) => Object.hasOwn(value, key) && check((value as Readonly<Record<string, unknown>>)[key]),
    );
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>, more: Readonly<Record<string, Check>> = {}) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    object(fields, more)(input) ? accept(input as A) : refuse("arguments_malformed");
