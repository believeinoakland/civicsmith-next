// Makers of the shared result shapes, readers of values from outside, and the judge of a text. Pure.
import { type Accepted, frontMatterCarries, type Id, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import { type OffendingItems, type RefusalFact, shapes } from "@civicsmith/kernel-ops";
import type { TextMalformed } from "@civicsmith/slice-docket";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string>(code: C, detail: OffendingItems): Refused<C, OffendingItems>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`docket-inbox: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells ----

/** What a refusal concerns, by ids. A suggestion's is no `Id`, and is named like any other. */
export const naming = (...ids: readonly string[]) => ({ items: ids as readonly Id<string>[] });
export const wrongField = (field: string): RefusalFact => ({ name: "field", code: field });

/** Refuses a text by the field it was given in, with its length and its bound where it is too long; `null` for one that
 *  can be kept as it stands. A line, as a name is, is also one that front matter carries, since a filing's text would. */
export function textRefused(
  field: string,
  text: string,
  most: number,
  form: "line" | "prose",
): Refused<TextMalformed, OffendingItems> | null {
  const size = [...text].length;
  if (size > most) {
    const facts = [wrongField(field), { name: "size", value: size }, { name: "bound", value: most }];
    return refuse("text_malformed", { facts });
  }
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(text);
  const kept = form === "line" ? frontMatterCarries(text) : !text.includes("\0");
  return shows && kept ? null : refuse("text_malformed", { facts: [wrongField(field)] });
}

// ---- values from outside ----

/** The runtime's own encoder; the package compiles without the runtime's types. */
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const bytes: Check = (value) => value instanceof Uint8Array;
export const oneOf =
  (words: readonly string[]): Check =>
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
/** A list that holds at least one. */
export const some =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check);
/** An object that holds exactly the fields named. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(
      ([key, check]) => Object.hasOwn(value, key) && check((value as Readonly<Record<string, unknown>>)[key]),
    );
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    record(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

export const said = shapes.text;
