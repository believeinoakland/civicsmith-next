// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  type Refused,
} from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that tells facts beyond its code. */
export const refuseWith = <C extends string>(code: C, facts: readonly RefusalFact[]) => refuse(code, { facts });

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`register imports: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
export const nameOf = (words: string): PackageName => must(parsePackageName(`@civicsmith/${words}`), words);

/** What a column holds as JSON, read back as what was written there. */
export const parsed = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const orNothing = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : parsed<T>(value);
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
export const written = (value: unknown): string | null => (value === null ? null : JSON.stringify(value));
/** One spelling of a value, whatever order its fields were given in, by which two are told to be the same. */
export const spelled = (value: JsonValue): string =>
  JSON.stringify(value, (_, held: unknown) =>
    isObject(held) ? Object.fromEntries(Object.entries(held).sort(([a], [b]) => (a < b ? -1 : 1))) : held,
  );

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (...values: readonly string[]): Check =>
  (value) =>
    values.includes(value as string);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const listOf =
  (check: Check, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fields =
  (named: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(named, key)) &&
    Object.entries(named).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** An object of which only the fields named are judged: what is inside a place in a document is its reader's to judge. */
export const having =
  (named: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) && Object.entries(named).every(([key, check]) => check(value[key]));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(named: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(named)(input) ? accept(input as A) : refuse("arguments_malformed");
/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new () => { decode(bytes: Uint8Array): string };
export const utf8 = (value: string): Uint8Array => new TextEncoder().encode(value);
export const textIn = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const yesOrNo: Check = (value) => typeof value === "boolean";
/** A limit of a page, from 1 to the most one holds. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** One of the grounds something may be expunged on, with the order or the demand it names. */
export const ground: Check = either(
  fields({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fields({ ground: oneOf("court_order"), order: text }),
  fields({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);
