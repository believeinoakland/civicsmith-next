// Makers of the shared result shapes, what a refusal tells, and readers of values from outside. Pure.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import {
  type Accepted,
  canonicalJson,
  type Id,
  type JsonValue,
  type Outcome,
  type Refused,
} from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { PACKAGE_NAME } from "./name.ts";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export type Refusal<C extends string> = Refused<C, OffendingItems>;
/** Refuses by a code, with what the refusal tells beyond it. */
export const refuse = <C extends string>(code: C, detail: OffendingItems = {}): Refusal<C> => ({
  ok: false,
  code,
  ...detail,
});
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`action: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells ----

/** The parts of what an act is given, by which a refusal says which one is wrong. Each has its words in the edge tier. */
export type Field =
  | "name"
  | "asks"
  | "kind"
  | "role"
  | "holder"
  | "described"
  | "why"
  | "to"
  | "copied"
  | "partners"
  | "contact"
  | "press"
  | "embargo_until"
  | "release_at"
  | "seeks"
  | "stage"
  | "stake"
  | "rests"
  | "states"
  | "laws"
  | "citation"
  | "level"
  | "cites"
  | "day"
  | "what"
  | "when"
  | "reason"
  | "outcome"
  | "follows"
  | "at"
  | "by"
  | "held"
  | "account"
  | "spoken_by"
  | "answers"
  | "receipt"
  | "means"
  | "served_on"
  | "said_by"
  | "status"
  | "office_says"
  | "exemptions"
  | "amount"
  | "currency"
  | "fee_basis"
  | "revises"
  | "note"
  | "claims"
  | "says"
  | "arisen";
/** A code of this package's, told as a fact: with whose it is, since an act of another package's may hand it on. */
export const told = (name: string, code: string): RefusalFact => ({ name, code, owner: PACKAGE_NAME });
/** Which part is wrong, and the things it names, as they were given. */
export const atField = (field: Field, ...items: readonly string[]): OffendingItems => ({
  ...(items.length === 0 ? {} : { items: idsOf(...items) }),
  facts: [told("field", field)],
});
/** A part over its bound: how much it holds, and how much it may. */
export const overBound = (field: Field, size: number, bound: number): OffendingItems => ({
  facts: [told("field", field), { name: "size", value: size }, { name: "bound", value: bound }],
});
export const idsOf = (...given: readonly string[]): readonly Id<string>[] => given as readonly Id<string>[];

/** Refuses a list over its bound, or one that names a thing twice by its key. */
export function listRefused(field: Field, keys: readonly string[], bound: number): Refusal<C.TooMany> | null {
  if (keys.length > bound) return refuse("too_many", overBound(field, keys.length, bound));
  return new Set(keys).size < keys.length ? refuse("too_many", atField(field)) : null;
}
/** A value's one spelling, by which two are compared. */
export const spelled = (value: unknown): string => canonicalJson(value as JsonValue);

// ---- texts ----

export const TEXT_MAX: typeof C.ACTION_TEXT_MAX = Object.freeze({ long: 2000, note: 500, name: 200 });
/** The most one action holds of each. */
export const MAX: typeof C.ACTION_MAX = Object.freeze({
  copied: 20,
  partners: 20,
  laws: 12,
  rests: 50,
  states: 12,
  seeks: 12,
  claims: 50,
});

/** A text as it is kept, the space around it dropped; or why it can't be, by its field. It is never cut. */
export function lineOf(given: string, field: Field, most: number): Outcome<string, C.TextMalformed, OffendingItems> {
  const line = given.trim();
  const size = [...line].length;
  if (size > most) return refuse("text_malformed", overBound(field, size, most));
  // Half of a surrogate pair has no UTF-8 form, so no file could give it back as it was sent.
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line) && !/\p{Cs}/u.test(line);
  return shows ? accept(line) : refuse("text_malformed", atField(field));
}
export function wordingOf<Given extends C.Wording>(
  given: Given,
  field: Field,
  most: number,
): Outcome<Given, C.TextMalformed, OffendingItems> {
  const line = lineOf(given.words, field, most);
  return line.ok ? accept({ ...given, words: line.value }) : line;
}
export const wordingOrNull = <Given extends C.Wording>(
  given: Given | null,
  field: Field,
  most: number,
): Outcome<Given | null, C.TextMalformed, OffendingItems> =>
  given === null ? accept(null) : wordingOf(given, field, most);
/** Words of somebody else's that a member copies, such as an office's: they are nobody's draft. */
export const quotedOrNull = (
  given: string | null,
  field: Field,
  most: number,
): Outcome<string | null, C.TextMalformed, OffendingItems> =>
  given === null ? accept(null) : lineOf(given, field, most);
/** A role, which a member types whole. */
export const roleOf = (given: string, field: Field = "role"): Outcome<C.Wording, C.TextMalformed, OffendingItems> =>
  wordingOf({ words: given, drafted: null }, field, TEXT_MAX.name);

// ---- arguments ----

export type Check = (value: unknown) => boolean;
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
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
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, and of those in `may` any. It checks what each is; the act judges what it
 *  holds. */
export const shape =
  (fields: Readonly<Record<string, Check>>, may: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every(
      (key) => Object.hasOwn(fields, key) || (Object.hasOwn(may, key) && may[key]?.(value[key]) === true),
    ) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments by their check. */
export const parser =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, ArgumentsMalformed> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
export const wording: Check = shape({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** Why a member does something, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven: Check = shape({ words: text, drafted: (value) => value === null });
