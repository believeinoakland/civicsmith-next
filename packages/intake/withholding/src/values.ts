// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { RemovalClass } from "@civicsmith/intake-capture";
import { type Accepted, frontMatterCarries, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

/** The classes of a removal, as `RemovalClass` of `intake/capture` lists them. */
const CLASSES: Readonly<Record<RemovalClass, true>> = {
  identity: true,
  home_address: true,
  contact: true,
  health: true,
  child: true,
  financial_account: true,
  security: true,
  privileged: true,
  confidential_source: true,
  other: true,
};
export const REMOVAL_CLASSES: readonly string[] = Object.keys(CLASSES);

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
  if (!outcome.ok) throw new TypeError(`withholding: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const list =
  (check: Check, least: number, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.length <= most && value.every(check);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** How many bytes a value takes where it is kept as JSON, in UTF-8. */
export function bytesIn(value: unknown): number {
  let bytes = 0;
  for (const character of JSON.stringify(value)) {
    const point = character.codePointAt(0) ?? 0;
    bytes += point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
  }
  return bytes;
}
/** An object that holds exactly the fields named, each as its check says. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser = <A>(fields: Readonly<Record<string, Check>>) => {
  const holds = record(fields);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
/** One of the four grounds, with the order or the demand it names. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const ground: Check = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

const place = (value: unknown): boolean => Number.isSafeInteger(value) && Number(value) >= 0;
/** Where a removal is, by its form alone: whether the file has such a place is the redactor's to say. */
const removalPlace: Check = either(
  record({ at: word("extent"), extent: (value) => value !== undefined }),
  record({ at: word("extent"), extent: (value) => value !== undefined, chars: list(place, 2, 2) }),
  record({ at: word("area"), page: place, box: list(number, 4, 4) }),
  record({ at: word("page"), page: place }),
  record({ at: word("metadata"), field: text }),
);
/** The names that the formats themselves give a file's hidden fields: a PDF's, an office file's, an OpenDocument file's
 *  and a picture's. Each stands as its file has it, since `found/redaction` takes a field out by that name alone. */
export const HIDDEN_FIELDS: readonly string[] = [
  ...["Author", "Title", "Subject", "Keywords", "Creator", "Producer", "CreationDate", "ModDate"],
  ...["creator", "lastModifiedBy", "title", "subject", "description", "keywords", "category", "contentStatus"],
  ...["created", "modified", "lastPrinted", "revision", "version", "identifier", "language"],
  ...["Manager", "Company", "Template", "Application", "HyperlinkBase"],
  ...["initial-creator", "date", "creation-date", "printed-by", "print-date", "keyword", "generator", "editing-cycles"],
  ...["Artist", "Copyright", "ImageDescription", "DateTimeOriginal", "GPSInfo"],
];

/** One removal: where, its class and why. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const removal: Check = record({
  place: removalPlace,
  class: word(...REMOVAL_CLASSES),
  reason: text,
});

/** Whether words say something. */
export const isSaid = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);
/** Whether words say something, and are no longer than may be kept. */
export const isWords = (value: string, most: number): boolean => isSaid(value) && [...value].length <= most;
/** Whether words can stand in the record, which keeps a reason as one line. */
export const isLine = (value: string, most: number): boolean => isWords(value, most) && frontMatterCarries(value);
/** Whether words can be a reason that stays as it is given: it can't be cut later, so it begins with no address. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isReason = (value: string): boolean => !beginsWithAddress(value);
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
