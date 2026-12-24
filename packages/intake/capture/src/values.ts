// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  frontMatterCarries,
  type Outcome,
  parseInstant,
  parseSha256,
  type Refused,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";

export const WORDS_MAX = 2000;
/** What the record holds one sentence to. */
export const REASON_MAX = 500;
export const CAPTURE_PAGE_MAX = 200;
/** The most documents one act or one read of another package's takes. */
export const SET_MAX = 200;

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

// ---- what a parser checks ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
/** A size, a count or a place: a whole number from zero that can be held exactly. */
export const whole: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
export const flag: Check = (value) => typeof value === "boolean";
export const bytes: Check = (value) => value instanceof Uint8Array;
export const digest: Check = (value) => parseSha256(value).ok;
export const instant: Check = (value) => parseInstant(value).ok;
export const oneOf =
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
export const list =
  (check: Check, most = SET_MAX): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);
/** A list of one or more, no two alike: what a set act is given. */
export const setOf =
  (check: Check, most = SET_MAX): Check =>
  (value) =>
    list(check, most)(value) &&
    (value as readonly unknown[]).length > 0 &&
    new Set(value as []).size === (value as []).length;
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, and any of those that may be left out. */
export const shape =
  (fields: Readonly<Record<string, Check>>, left: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key) || Object.hasOwn(left, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key])) &&
    Object.entries(left).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key]));
/** A value JSON can hold, of no great depth: what is kept as given and read by another package. */
export const json: Check = (value) => isJson(value, 16);
const isJson = (value: unknown, deep: number): boolean =>
  value === null ||
  flag(value) ||
  number(value) ||
  text(value) ||
  (deep > 0 &&
    (Array.isArray(value)
      ? value.every((one) => isJson(one, deep - 1))
      : isObject(value) && Object.entries(value).every(([key, one]) => text(key) && isJson(one, deep - 1))));

/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shape(fields)(input) ? accept(input as A) : refuse("arguments_malformed");
export const ground: Check = either(
  shape({ ground: oneOf("unlawful_to_hold", "confidential") }),
  shape({ ground: oneOf("court_order"), order: text }),
  shape({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
export const weighing: Check = shape({
  classification: oneOf("fact", "analysis", "judgment"),
  criticality: oneOf("crucial", "supporting"),
});
export const purpose: Check = shape({ question: orNull(text), project: orNull(text) });

// ---- words ----

/** A line as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  return shows(line) && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
/** A member's words, which may be of several lines, the space around them dropped; `null` for `words_malformed`. */
export function wordsOf(value: string, most: number = WORDS_MAX): string | null {
  const words = value.trim();
  return shows(words) && text(words) && [...words].length <= most ? words : null;
}
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

export const limitOf = (value: number, most: number = CAPTURE_PAGE_MAX): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** A digest from another package, under this one's brand for it. */
export const digestOf = (value: string): Sha256Hex => must(parseSha256(value), "a digest");
