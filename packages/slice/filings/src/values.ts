// Makers of the shared result shapes, readers of values from outside, and the one spelling of what is kept (the
// contract's head, "one spelling"). Pure.
import { type Accepted, type JsonValue, type Outcome, type Refused, sha256 } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<K extends string>(code: K): Refused<K>;
export function refuse<K extends string, D extends object>(code: K, detail: D): Refused<K, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`filings: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- arguments ----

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
/** A value that holds exactly the fields named. */
export const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const exactly =
  (word: string): Check =>
  (value) =>
    value === word;
/** One of a closed list of codes. */
export const among = (...codes: readonly string[]): Check => either(...codes.map(exactly));
export const flag: Check = (value) => typeof value === "boolean";
/** A member's wording: its words, and the mark of the draft it began as, which is stated also where there is none. */
export const wording: Check = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(checks: Readonly<Record<string, Check>>) => {
  const holds = fields(checks);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
export const ground: Check = either(
  fields({ ground: exactly("unlawful_to_hold") }),
  fields({ ground: exactly("confidential") }),
  fields({ ground: exactly("court_order"), order: text }),
  fields({ ground: exactly("lawful_demand"), demandKind: text, demand: text }),
);

/** The most of one page: a limit past it is read as it, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

// ---- columns ----

/** A column's text, or `null`. */
export const textOf = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
/** A column that holds JSON this package wrote. */
export const jsonOf = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null => {
  const held = textOf(value);
  return held === null ? null : (JSON.parse(held) as T);
};
export const asJson = (value: unknown): JsonValue => value as JsonValue;

// ---- one spelling ----

/** Words as they are kept: composed, each line ending with `\n`. A fingerprint is of exactly these. */
// canon:7etyts — A joint text is approved by each team's own sending act, its fingerprint matching in each
export const spelled = (words: string): string => words.normalize("NFC").replace(/\r\n?/g, "\n");
export const fingerprintOf = (words: string): ReturnType<typeof sha256> => sha256(spelled(words));
/** A sentence is named by what this answers of its words: trimmed, its blanks filled. */
export const sentenceKey = (words: string): string => sha256(spelled(words).trim());
/** What two titles are compared by. */
export const titleKey = (title: string): string => spelled(title).trim().replace(/\s+/gu, " ").toLowerCase();

const BLANK = /\{\{([a-z_]+)\}\}/g;
/** What stands between double braces in words, each once, in its order; which of it names a blank the caller judges, so
 *  that a name that is slightly off is told of, and never printed in what is sent. */
export const blanksIn = (words: string): readonly string[] => [
  ...new Set([...words.matchAll(/\{\{(.*?)\}\}/gs)].map(([, name = ""]) => name)),
];
/** Words with the blanks that have a value filled, in one pass, so that a blank within a value stays as it is. */
// canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
export const filled = (words: string, values: ReadonlyMap<string, string | null>): string =>
  words.replace(BLANK, (blank, name: string) => values.get(name) ?? blank);

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
declare const TextDecoder: new () => { decode(bytes: Uint8Array): string };
export const textOfUtf8 = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
/** The length of a text in UTF-8. */
const bytesOf = (words: string): number => utf8(words).length;

type Bound = { readonly most: number; readonly in: "characters" | "bytes" };
/** A text as it is kept, or that it is blank, too long, or not one a document can carry, with which it was (`field`). A
 *  line is trimmed; words of more lines stay as they were written. */
export function wordsOf(
  value: string,
  field: string,
  bound: Bound,
): Outcome<string, "text_malformed", { readonly facts: readonly RefusalFact[] }> {
  const which: RefusalFact = { name: "field", code: field };
  const words = bound.in === "characters" ? spelled(value).trim() : spelled(value);
  // A tab and a new line are the only controls a text needs, and the only ones a page can show.
  const carried = !/\p{Cs}|(?![\n\t])\p{Cc}/u.test(words);
  if (!carried || !/[^\s\p{Cc}\p{Cf}]/u.test(words)) return refuse("text_malformed", { facts: [which] });
  const size = bound.in === "bytes" ? bytesOf(words) : [...words].length;
  return size <= bound.most
    ? accept(words)
    : refuse("text_malformed", {
        facts: [which, { name: "size", value: size }, { name: "bound", value: bound.most }],
      });
}
