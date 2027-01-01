// Makers of the shared result shapes, and readers of values from outside. Pure.
import { localDay } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import {
  type Accepted,
  canonicalJson,
  type Id,
  type JsonValue,
  type Outcome,
  type Refused,
} from "@civicsmith/kernel-grammar";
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
  if (!outcome.ok) throw new TypeError(`norm-answers: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells ----

/** The names by which a refusal here tells a fact; each has its words in the edge tier. */
export const FACT = {
  ...{ field: "field", size: "size", bound: "bound", reason: "reason" },
  ...{ words: "words", page: "page", para: "para", readBy: "read_by", given: "value", earliest: "earliest" },
} as const;
const figure = (name: string, value: number): RefusalFact => ({ name, value });
/** Which field of what was given is at fault, by the name the op's arguments give it, which has its words there too. */
export const atField = (field: string): OffendingItems => ({ facts: [{ name: FACT.field, code: field }] });
/** Something over its bound: which field, how much it holds, and how much it may. */
export const overBound = (field: string, size: number, bound: number): OffendingItems => ({
  facts: [{ name: FACT.field, code: field }, figure(FACT.size, size), figure(FACT.bound, bound)],
});
/** A day that can't be: the one given; the first that could be, where the call may be told it; and its field, if it has one. */
export const wrongDay = (given: string, earliest: string | null, field?: string): OffendingItems => ({
  facts: [
    ...(field === undefined ? [] : [{ name: FACT.field, code: field }]),
    { name: FACT.given, value: given },
    ...(earliest === null ? [] : [{ name: FACT.earliest, value: earliest }]),
  ],
});
/** Why, by a code of this package's; and in which documents, by which words, whether a machine alone read these there,
 *  and at which place, where that is told. */
export const because = (
  code: string,
  at: {
    readonly documents?: readonly string[];
    readonly words?: string;
    readonly read?: WordsRead["text"];
    readonly place?: Extent;
  } = {},
): OffendingItems => {
  const { documents = [], words, read, place } = at;
  return {
    ...(documents.length > 0 && { items: documents.map((one) => one as Id<string>) }),
    facts: [
      { name: FACT.reason, code },
      ...(words === undefined ? [] : [{ name: FACT.words, value: words }]),
      ...(read === "machine" ? [{ name: FACT.readBy, code: read }] : []),
      ...(place?.kind === "pdf-page" ? [figure(FACT.page, place.page)] : []),
      ...(place?.kind === "doc-para" ? [figure(FACT.para, place.para)] : []),
    ],
  };
};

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
export const piece: Check = shape({ document: text, address: text });
export const ground: Check = either(
  shape({ ground: oneOf("unlawful_to_hold", "confidential") }),
  shape({ ground: oneOf("court_order"), order: text }),
  shape({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

/** A document as a member lays it, and what is laid of it. */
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

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

/** The day of an instant in a zone, `null` where the zone gives none. A fraction of a second, which a stamp has and a civil
 *  date doesn't take, is dropped. */
export function dayOfInstant(instant: string, zone: string): string | null {
  const day = localDay(`${instant.slice(0, 19)}Z`, zone);
  return typeof day === "string" ? day : null;
}

// ---- values kept in a column ----

export const written = (value: unknown): string => canonicalJson(value as JsonValue);
export const readAs = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const orNullText = <T extends string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
