// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, canonicalJson, type JsonValue, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";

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
  if (!outcome.ok) throw new TypeError(`determinations: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells ----

/** The names by which a refusal here tells a fact; each has its words in the edge tier. */
export const FACT = { field: "field", size: "size", bound: "bound", reason: "reason" } as const;
const figure = (name: string, value: number): RefusalFact => ({ name, value });
/** Which field of what was given is at fault, by the name the op's arguments give it, which has its words there too. */
export const atField = (field: string): OffendingItems => ({ facts: [{ name: FACT.field, code: field }] });
/** Something over its bound: which field, how much it holds, and how much it may. */
export const overBound = (field: string, size: number, bound: number): OffendingItems => ({
  facts: [{ name: FACT.field, code: field }, figure(FACT.size, size), figure(FACT.bound, bound)],
});
/** Why, by a code of this package's. */
export const because = (code: string): OffendingItems => ({ facts: [{ name: FACT.reason, code }] });

// ---- arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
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
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. It checks what each is; the act judges what it holds. */
export const shape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments that hold exactly the fields named. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shape(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

// ---- what several ops are given alike ----

/** A text with its draft's mark, whose own form `parseDraftMark` judges (`words.ts`). */
export const wording: Check = (value) =>
  isObject(value) && text(value.words) && Object.hasOwn(value, "drafted") && Object.keys(value).length === 2;
/** Why a member does something, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven: Check = shape({ words: text, drafted: (value) => value === null });
export const piece: Check = shape({ document: text, address: text });
/** One row of a comparison, in a determination and in what is proposed for one alike. */
const ROW = {
  requires: piece,
  did: orNull(either(shape({ piece }), shape({ calculation: text }))),
  note: orNull(wording),
} as const;
export const row: Check = shape(ROW);
/** A row of a comparison, which says how the two sit. */
export const rowCompared: Check = shape({ ...ROW, reading: oneOf("aligns", "diverges", "open") });
/** What would be laid before a question. Whoever keeps what is laid reads it whole and judges it (`mayBeLaid`); here is
 *  asked only that it can be. */
const laidDocument: Check = shape({ document: text, as: text, marks: listOf(piece), dated: orNull(piece) });
export const lays: Check = either(
  shape({
    lays: oneOf("passage", "keeper"),
    of: laidDocument,
    shows: piece,
    day: orNull(piece),
    votes: orNull(shape({ inFavor: piece, against: piece, present: orNull(piece) })),
  }),
  shape({
    lays: oneOf("look"),
    listed: listOf(laidDocument),
    held: listOf(shape({ day: text, of: laidDocument })),
    terms: listOf(shape({ term: text, piece })),
  }),
);
export const evidence: Check = either(shape({ piece }), shape({ question: text }));
export const ground: Check = either(
  shape({ ground: oneOf("unlawful_to_hold", "confidential") }),
  shape({ ground: oneOf("court_order"), order: text }),
  shape({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

// ---- values kept in a column ----

export const written = (value: unknown): string => canonicalJson(value as JsonValue);
export const readAs = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const orNullText = <T extends string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
