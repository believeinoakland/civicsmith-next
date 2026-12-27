// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, frontMatterCarries, type Id, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type { Wording } from "@civicsmith/slice-understanding";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
/** What a refusal tells beyond its code: the things that have an id, and whatever else by name. */
export type Told = { readonly items?: readonly Id<string>[]; readonly facts?: readonly RefusalFact[] };
export type RefusedWith<C extends string> = Refused<C, Told>;
export const refuse = <C extends string>(code: C, told: Told = {}): RefusedWith<C> => ({ ok: false, code, ...told });

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`aspirations: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fieldsOf =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(
  fields: Readonly<Record<string, Check>>,
): ((input: unknown) => Outcome<A, "arguments_malformed">) => {
  const check = fieldsOf(fields);
  return (input) => (check(input) ? accept(input as A) : refuse("arguments_malformed"));
};
export const wording: Check = fieldsOf({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** A member's reason, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven: Check = fieldsOf({ words: text, drafted: (value) => value === null });
export const ground: Check = either(
  fieldsOf({ ground: oneOf("unlawful_to_hold", "confidential") }),
  fieldsOf({ ground: oneOf("court_order"), order: text }),
  fieldsOf({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

// ---- texts ----

/** A text as an act keeps it. */
export type Kept = { readonly words: string; readonly drafted: DraftMark | null };
/** A text as it was written, the space around it dropped; or why it can't be kept, which names it by `field`. */
export function textOf(
  field: string,
  given: Wording,
  bound: number,
): { readonly ok: true; readonly value: Kept } | RefusedWith<"text_malformed"> {
  const words = given.words.trim();
  const named: RefusalFact = { name: "field", code: field };
  const size = [...words].length;
  if (size > bound)
    return refuse("text_malformed", {
      facts: [named, { name: "size", value: size }, { name: "bound", value: bound }],
    });
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(words);
  return shows && frontMatterCarries(words)
    ? accept({ words, drafted: given.drafted })
    : refuse("text_malformed", { facts: [named] });
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** Each once, in the order first given. */
export const once = <T>(values: readonly T[]): readonly T[] => [...new Set(values)];
