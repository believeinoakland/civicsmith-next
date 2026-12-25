// Makers of the shared result shapes, readers of what a foundation or the kernel makes, and the one form in which what
// is no plain value is kept. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`text: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** Holds what a caller gave to what this package was promised of it. */
export function promised(holds: boolean, what: string): asserts holds {
  if (!holds) throw new TypeError(`text: ${what}`);
}

/** The name a kept map goes under: no fact kept here has a field of that name. */
const MAP = "$map";
/** A value as JSON, a map among it kept as its entries. */
export const packed = (value: unknown): string =>
  JSON.stringify(value, (_, part: unknown) => (part instanceof Map ? { [MAP]: [...part] } : part));
export const unpacked = (json: string): unknown =>
  JSON.parse(json, (_, part: unknown) =>
    typeof part === "object" && part !== null && MAP in part ? new Map(part[MAP] as [unknown, unknown][]) : part,
  );

/** How many bytes of UTF-8 a text takes. */
export function bytesOf(text: string): number {
  let bytes = text.length;
  for (let i = 0; i < text.length; i += 1) {
    const unit = text.charCodeAt(i);
    // Each half of a surrogate pair is two of the four bytes that the pair takes.
    if (unit >= 0x80) bytes += unit < 0x800 || (unit >= 0xd800 && unit <= 0xdfff) ? 1 : 2;
  }
  return bytes;
}

type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
/** Any value given: what it holds is judged by whoever reads it. */
export const json: Check = (value) => value !== undefined;
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const word =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
type Fields = Readonly<Record<string, Check>>;
/** Whether a value is an object that holds exactly the fields named. */
const holds = (fields: Fields, value: unknown): boolean => {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  const given = value as Readonly<Record<string, unknown>>;
  return (
    Object.keys(given).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(given, key) && check(given[key]))
  );
};
/** An object of one of several forms. */
export const oneOf =
  (...forms: readonly Fields[]): Check =>
  (value) =>
    forms.some((fields) => holds(fields, value));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the read judges what it holds. */
export const parser =
  <A>(fields: Fields) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(fields, input) ? accept(input as A) : refuse("arguments_malformed");
