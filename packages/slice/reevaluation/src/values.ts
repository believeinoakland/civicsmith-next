// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  frontMatterCarries,
  type Instant,
  type JsonValue,
  type Outcome,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { UNDERSTANDING_PAGE_MAX, TEXT_MAX as UNDERSTANDING_TEXT_MAX } from "@civicsmith/slice-understanding";

// The bounds of `slice/understanding`, held here by its types, so that the compiler keeps the two in step.
export const PAGE_MAX: typeof UNDERSTANDING_PAGE_MAX = 200;
export const TEXT_MAX: Pick<typeof UNDERSTANDING_TEXT_MAX, "reason"> = Object.freeze({ reason: 2000 });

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
  if (!outcome.ok) throw new TypeError(`reevaluation: ${what} was refused (${outcome.code})`);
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
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    isObject(input) &&
    Object.keys(input).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(input, key) && check(input[key]))
      ? accept(input as A)
      : refuse("arguments_malformed");

/** One or more texts. */
export const someTexts: Check = (value) => Array.isArray(value) && value.length > 0 && value.every(text);
export const ground: Check = (value) =>
  isObject(value) &&
  (value.ground === "unlawful_to_hold" ||
    value.ground === "confidential" ||
    (value.ground === "court_order" && text(value.order)) ||
    (value.ground === "lawful_demand" && text(value.demandKind) && text(value.demand)));
export const wording: Check = (value) => isObject(value) && text(value.words) && parseDraftMark(value.drafted).ok;
/** What to expunge from: the acts named, or something purged. */
export const what: Check = (value) =>
  isObject(value) && Object.keys(value).length === 1 && ("acts" in value ? someTexts(value.acts) : text(value.purged));

/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

/** One digest of several values in order, which no other values give, whatever they hold. */
export const digestOf = (...parts: readonly (string | number | null)[]): string => sha256(JSON.stringify(parts));

const ms = (at: Instant): number => Date.parse(at);
export const isAfter = (one: Instant, other: Instant): boolean => ms(one) > ms(other);
export const apart = (one: Instant, other: Instant): number => Math.abs(ms(one) - ms(other));
export const latestOf = (all: readonly (Instant | null | undefined)[]): Instant | null =>
  all.reduce<Instant | null>(
    (latest, one) => (one != null && (latest === null || isAfter(one, latest)) ? one : latest),
    null,
  );
export const written = (value: unknown): string => JSON.stringify(value);
export const readBack = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export type Json = JsonValue;
