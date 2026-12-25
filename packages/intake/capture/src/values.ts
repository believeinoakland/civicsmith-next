// Makers of the shared result shapes, and readers of values from outside. Pure.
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
  if (!outcome.ok) throw new TypeError(`capture: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/** Whether words hold something a reader sees, are at most so long, and can be kept: no half of a surrogate pair has a
 *  form in UTF-8. */
export const isWords = (value: string, most: number): boolean =>
  /[^\s\p{Cc}\p{Cf}]/u.test(value) && [...value].length <= most && !/\p{Cs}/u.test(value);
/** Whether they are so and stand on one line. */
export const isLine = (value: string, most: number): boolean =>
  isWords(value, most) && !/[\p{Cc}\u2028\u2029]/u.test(value);

/** An instant in the one precision by which rows are put in order: two of unlike precision don't compare as text. */
export const inOrder = (at: Instant): Instant => instantAt(Date.parse(at), "millisecond");

/** How many a page holds: a limit over the most is the most, and one that is no positive whole number is 1. */
export const pageOf = (limit: number, most: number): number =>
  Number.isSafeInteger(limit) && limit >= 1 ? Math.min(limit, most) : 1;

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no form in UTF-8. */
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
/** An object of exactly the fields named, each as its check asks. */
export const fields =
  (named: Readonly<Record<string, Check>>): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => Object.hasOwn(named, key)) &&
    Object.entries(named).every(([key, check]) => Object.hasOwn(value, key) && check((value as never)[key]));
/** A parser of an op's arguments. It checks what each is; the op judges what it holds. */
export const parser =
  <A>(named: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(named)(input) ? accept(input as A) : refuse("arguments_malformed");
