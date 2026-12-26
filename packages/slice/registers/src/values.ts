// Makers of the shared result shapes, digests, and readers of values from outside. Pure.
import {
  type Accepted,
  canonicalJson,
  type JsonValue,
  type Outcome,
  type Refused,
  type Sha256Hex,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";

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
  if (!outcome.ok) throw new TypeError(`registers: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** What must be there; its absence is a defect. */
export function there<T>(value: T | null | undefined, what: string): T {
  if (value === null || value === undefined) throw new TypeError(`registers: ${what} is missing`);
  return value;
}
export const packageNamed = (words: string): PackageName =>
  must(parsePackageName(`@civicsmith/${words}`), "a package's name");

// ---- what a refusal tells ----

export const said = (name: string, value: string | number): RefusalFact => ({ name, value });
export const coded = (name: string, code: string): RefusalFact => ({ name, code });

// ---- texts and digests ----

export const jsonOf = (value: unknown): string => canonicalJson(value as JsonValue);
export const wholeDigest = (value: unknown): Sha256Hex => sha256(jsonOf(value));
/** A digest cut to 128 bits: a register's rows are many, and two that differ share one by no chance that counts. */
export const digestOf = (value: unknown): string => wholeDigest(value).slice(0, 32);
export const sizeOf = (text: string): number => [...text].length;
export const isBlank = (text: string): boolean => !/[^\s\p{Cc}\p{Cf}]/u.test(text);
/** The one form two headings are compared in: `found/register-files` tells a file's without a byte-order mark, outer
 *  blanks or quotation marks, and one a member writes is freed of them here. */
export const headingForm = (heading: string): string =>
  heading
    .replace(/^[\s\uFEFF"]+|[\s"]+$/gu, "")
    .normalize("NFC")
    .toLowerCase();
/** Words by which two texts are compared: without case, accents or marks, a blank between. */
export const folded = (text: string): string =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
export const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);
export function grouped<T, K>(items: Iterable<T>, keyOf: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = keyOf(item);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [item]);
    else group.push(item);
  }
  return groups;
}

// ---- the shape of arguments ----

export type Check = (value: unknown) => boolean;
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const oneOf =
  (...words: readonly unknown[]): Check =>
  (value) =>
    words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object that holds exactly the fields named. */
export const shape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const texts = listOf(text);
export const flag: Check = (value) => typeof value === "boolean";
const bounds = shape({ from: orNull(text), to: orNull(text) });
export const rowFilter = shape({
  names: orNull(texts),
  organizations: orNull(texts),
  identifiers: orNull(
    listOf(
      shape({ is: oneOf("filer", "license", "docket", "registration", "other"), space: orNull(text), value: text }),
    ),
  ),
  amount: orNull(bounds),
  days: orNull(bounds),
  places: orNull(texts),
  entryKinds: orNull(texts),
});
export const ground = either(
  shape({ ground: oneOf("unlawful_to_hold", "confidential") }),
  shape({ ground: oneOf("court_order"), order: text }),
  shape({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shape(fields)(input) ? accept(input as A) : refuse("arguments_malformed");
const when: Check = either(
  text,
  shape({ value: text, precision: oneOf("day", "minute", "second", "edtf"), zone: text }),
);
const covers = either(
  shape({ covers: oneOf("as_it_stands") }),
  shape({
    covers: oneOf("period"),
    period: shape({
      unit: oneOf("day", "week", "month", "quarter", "year", "fiscal_year", "named"),
      start: text,
      end: text,
    }),
  }),
);
export const settled = shape({
  covers,
  date: either(oneOf("withdrawn", null), shape({ on: when, reason: text })),
  standing: either(
    oneOf("withdrawn", null),
    shape({ standing: oneOf("undetermined") }),
    shape({
      standing: oneOf("partial", "preliminary", "final", "amended"),
      words: text,
      passage: either(
        shape({ in: oneOf("headings", "name", "address") }),
        shape({ in: oneOf("line"), line: (value) => Number.isSafeInteger(value) && Number(value) >= 1 }),
        shape({ in: oneOf("document"), document: text, place: isObject }),
      ),
    }),
  ),
});

// ---- bytes ----

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new () => { decode(bytes: Uint8Array): string };
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
export const textIn = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
