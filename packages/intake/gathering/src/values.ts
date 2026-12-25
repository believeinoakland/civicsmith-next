// Makers of the shared result shapes, and readers of values from outside. Pure.
import { WORDS_MAX } from "@civicsmith/intake-capture";
import { type Accepted, type Outcome, parseSha256, type Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** How many items a page holds: a limit over the most is read as that, and one that is no positive whole number as 1. */
export const limitOf = (asked: number, most: number): number =>
  Number.isSafeInteger(asked) && asked > 0 ? Math.min(asked, most) : 1;
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`gathering: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** A refusal as one of the codes an item answers, its details kept; any other can't arise there, and throws. */
export function only<C extends string>(
  refused: { readonly ok: false; readonly code: string },
  codes: readonly C[],
  what: string,
): Refused<C> {
  if ((codes as readonly string[]).includes(refused.code)) return refused as Refused<C>;
  throw new TypeError(`gathering: ${what} was refused (${refused.code})`);
}

/** The reason a member gave, the space around it dropped, `null` for none; or why it is not taken. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function reasonOf(given: string | null | undefined): Outcome<string | null, "words_malformed", OffendingItems> {
  if (given === null || given === undefined) return accept(null);
  const written = given.trim();
  if (beginsWithAddress(written)) return refuse("words_malformed");
  const size = [...written].length;
  if (/[^\s\p{Cc}\p{Cf}]/u.test(written) && size <= WORDS_MAX) return accept(written);
  const facts = [
    { name: "size", value: size },
    { name: "bound", value: WORDS_MAX },
  ];
  return refuse("words_malformed", { facts });
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const count: Check = (value) => typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
export const number: Check = (value) => typeof value === "number";
export const file: Check = (value) => value instanceof Uint8Array;
export const digest: Check = (value) => parseSha256(value).ok;
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object of exactly the fields named, and of those that may be left out. */
export const record =
  (fields: Readonly<Record<string, Check>>, optional: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(Reflect.get(value, key))) &&
    Object.entries(value).every(
      ([key, held]) =>
        Object.hasOwn(fields, key) ||
        (Object.hasOwn(optional, key) && (held === undefined || optional[key]?.(held) === true)),
    );
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
