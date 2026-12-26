// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  type Refused,
} from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that tells more than its code (rule: what a refusal tells). */
export const refuseFor = <C extends string>(code: C, ...facts: readonly RefusalFact[]) => refuse(code, { facts });
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`case-evidence: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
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
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, each as its check asks. */
export const fields =
  (each: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(each, key)) &&
    Object.entries(each).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(each: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(each)(input) ? accept(input as A) : refuse("arguments_malformed");

/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function textOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
/** Why a text can't be kept as it stands, told by what its writer needs to mend it. */
export const textRefused = (field: string, value: string, most: number) => {
  const size = [...value.trim()].length;
  return size > most
    ? refuseFor(
        "text_malformed",
        { name: "field", value: field },
        { name: "size", value: size },
        { name: "bound", value: most },
      )
    : refuseFor("text_malformed", { name: "field", value: field });
};
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** A value kept as text in a row. */
export const json = (value: unknown): string => JSON.stringify(value);
export const fromJson = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const asJson = (value: unknown): JsonValue => JSON.parse(JSON.stringify(value)) as JsonValue;
export const unique = <T>(values: Iterable<T>): readonly T[] => [...new Set(values)];

/** The part of some bytes a range names, a range past the end cut there. */
export function rangeOf(bytes: Uint8Array, range: { readonly offset: number; readonly length: number }) {
  const { offset, length } = range;
  if (
    !Number.isSafeInteger(offset) ||
    !Number.isSafeInteger(length) ||
    offset < 0 ||
    length < 1 ||
    offset > bytes.length
  )
    return refuse("range_malformed");
  return accept({ bytes: bytes.slice(offset, offset + length), size: bytes.length });
}
/** Bytes as a row holds them, and back. */
export const toText = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
export const toBytes = (held: string): Uint8Array =>
  Uint8Array.from({ length: held.length / 2 }, (_, at) => Number.parseInt(held.slice(at * 2, at * 2 + 2), 16));
/** A text's bytes, in UTF-8. */
export function utf8(words: string): Uint8Array {
  const bytes: number[] = [];
  for (const letter of words) {
    const code = letter.codePointAt(0) ?? 0;
    if (code < 0x80) bytes.push(code);
    else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 63));
    else if (code < 0x10000) bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
    else bytes.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 63), 0x80 | ((code >> 6) & 63), 0x80 | (code & 63));
  }
  return Uint8Array.from(bytes);
}
