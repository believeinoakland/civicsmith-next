// Makers of the shared result shapes, readers of values from outside, and the one spelling of a text. Pure.
import {
  type Accepted,
  canonicalJson,
  type Id,
  type JsonValue,
  type Outcome,
  type Refused,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { Wording } from "@civicsmith/slice-action";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal as an act makes one: its code, with what it concerns. */
export type Refusal<C extends string> = Refused<C, OffendingItems>;
/** A refusal that names what it concerns, by the id that was given. */
export const refuseAt = <C extends string>(code: C, ...things: readonly string[]) =>
  refuse(code, { items: things as readonly Id<string>[] });
/** The argument at fault, or the part of one, as a refusal tells it. */
export type Field =
  | "project"
  | "action"
  | "about"
  | "challenged"
  | "statement"
  | "findings"
  | "pressure"
  | "counsel"
  | "theories"
  | "says"
  | "remedy"
  | "norms"
  | "brief"
  | "reason"
  | "why";
/** A refusal that tells of a field, and of a bound passed with the size given. */
export const refuseOf = <C extends string>(code: C, field: Field, over?: { size: number; bound: number }) => {
  const facts: RefusalFact[] = [{ name: "field", code: field }];
  if (over !== undefined) facts.push({ name: "size", value: over.size }, { name: "bound", value: over.bound });
  return refuse(code, { facts });
};
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`counsel-packets: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** Sixty-four hexadecimal digits sealed under a secret, the same digits always alike: what they are crossed with is drawn
 *  from the secret and a mark of them, which stands before them. */
export function sealed(secret: string, digits: string): string {
  const mark = sha256(`${secret}\nmark\n${digits}`);
  return `${mark}${crossed(digits, sha256(`${secret}\nseal\n${mark}`))}`;
}
export const opened = (secret: string, kept: string): string =>
  crossed(kept.slice(64), sha256(`${secret}\nseal\n${kept.slice(0, 64)}`));
const crossed = (one: string, other: string): string =>
  (BigInt(`0x${one}`) ^ BigInt(`0x${other}`)).toString(16).padStart(64, "0");
/** The text two equal things share. */
export const keyOf = (value: unknown): string => canonicalJson(value as JsonValue);

// ---- readers of arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of what a check takes. It says what each part is; the act judges what it holds. */
export const parser =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
export const wording = record({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** A member's reason, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven = record({ words: text, drafted: (value) => value === null });
export const ground: Check = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

// ---- texts ----

declare const TextEncoder: new () => { encode(text: string): Uint8Array };
export const utf8 = (said: string): Uint8Array => new TextEncoder().encode(said);

const SHOWS = /[^\s\p{Cc}\p{Cf}]/u;
const CARRIED_BY_NO_DOCUMENT = /(?![\n\t])\p{Cc}/u;
/** Whether a text says nothing at all. */
export const isBlank = (value: string): boolean => !SHOWS.test(value);
/** A member's text in its one spelling, the space around it dropped; or why it can't be kept, which facts tell of. */
export function spelled(value: string, field: Field, most: number, counted: "characters" | "bytes" = "characters") {
  const said = value.replace(/\r\n?/g, "\n").normalize("NFC").trim();
  if (!SHOWS.test(said) || CARRIED_BY_NO_DOCUMENT.test(said)) return refuseOf("text_malformed", field);
  const size = counted === "bytes" ? utf8(said).length : [...said].length;
  return size > most ? refuseOf("text_malformed", field, { size, bound: most }) : accept(said);
}
export const wordingOf = (given: Wording, field: Field, most: number, counted?: "characters" | "bytes") => {
  const words = spelled(given.words, field, most, counted);
  return words.ok ? accept({ words: words.value, drafted: given.drafted }) : words;
};
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
