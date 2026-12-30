// Makers of the shared result shapes, readers of values from outside, and the judging of a text. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import { type PackageName, parsePackageName } from "@civicsmith/kernel-store";
import { isWebAddress } from "@civicsmith/slice-renditions";
import type * as C from "../contract.ts";
import { DOCKET_PAGE_MAX, DOCKET_TEXT_MAX } from "./bounds.ts";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<K extends string>(code: K): Refused<K>;
export function refuse<K extends string>(code: K, detail: OffendingItems): Refused<K, OffendingItems>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`docket: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** The package's own name. */
export const PACKAGE_NAME: PackageName = must(parsePackageName("@civicsmith/slice-docket"), "the package's name");

// ---- what a refusal tells ----

/** Which part of what was given a refusal is about, as a code, since its words are the edge's. */
export type Field =
  | "because"
  | "case"
  | "copy"
  | "document"
  | "edition"
  | "from"
  | "in_place_of"
  | "note"
  | "on"
  | "origin"
  | "public_at"
  | "reason"
  | "received"
  | "says"
  | "summary"
  | "where"
  | "why";
/** It names its owner, since what a refusal here tells is passed on whole by the packages above. */
export const fieldFact = (code: Field): RefusalFact => ({ name: "field", code, owner: PACKAGE_NAME });
export const editionFact = (edition: number): RefusalFact => ({ name: "edition", value: edition });

// ---- texts ----

/** What each text given is bound by, whose words are lines and whose is a name on one line alone. */
const TEXTS = {
  reason: { most: DOCKET_TEXT_MAX.reason, oneLine: false },
  why: { most: DOCKET_TEXT_MAX.reason, oneLine: false },
  from: { most: DOCKET_TEXT_MAX.name, oneLine: true },
  origin: { most: DOCKET_TEXT_MAX.origin, oneLine: false },
  public_at: { most: DOCKET_TEXT_MAX.origin, oneLine: true },
  note: { most: DOCKET_TEXT_MAX.note, oneLine: false },
  summary: { most: DOCKET_TEXT_MAX.summary, oneLine: false },
  says: { most: DOCKET_TEXT_MAX.says, oneLine: false },
} as const satisfies Partial<Record<Field, { readonly most: number; readonly oneLine: boolean }>>;
export type TextField = keyof typeof TEXTS;

/** Refuses a text that can't be kept as it was given; `null` for one that can. It is never cut or changed. */
export function textRefused(field: TextField, given: string): Refused<C.TextMalformed, OffendingItems> | null {
  const { most, oneLine } = TEXTS[field];
  const size = [...given].length;
  if (size > most) {
    const facts = [fieldFact(field), { name: "size", value: size }, { name: "bound", value: most }];
    return refuse("text_malformed", { facts });
  }
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(given);
  const breaks = /[\n\r\u2028\u2029]/u.test(given);
  // Half a surrogate pair has no form in UTF-8, and a control character none that a reader sees.
  const kept = !/\p{Cs}/u.test(given) && !/[^\P{Cc}\t\n\r]/u.test(given);
  return shows && kept && !(oneLine && breaks) ? null : refuse("text_malformed", { facts: [fieldFact(field)] });
}

/** Refuses where a document is said to be had by anybody: an address that is none of the web, or an office that is no text
 *  that can be kept; `null` for one that can be kept, and for a document of which that isn't said. */
// canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
export function placeRefused(printed: C.HomeDetailsPrinted | null): ReturnType<typeof textRefused> {
  if (printed?.is !== "public") return null;
  const { where } = printed;
  if ("office" in where) return textRefused("public_at", where.office);
  return isWebAddress(where.address) ? null : refuse("text_malformed", { facts: [fieldFact("public_at")] });
}

/** Refuses a reason that nothing could cut later, as `textRefused` does, and where it begins with a web address. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const lastingRefused = (given: string): ReturnType<typeof textRefused> =>
  textRefused("reason", given) ??
  (beginsWithAddress(given) ? refuse("text_malformed", { facts: [fieldFact("reason")] }) : null);

/** A name as two are compared: the same letters, however they were typed or spaced. */
export const nameOf = (name: string): string => name.normalize("NFC").trim().replace(/\s+/gu, " ");

// ---- values from outside ----

export type Check = (value: unknown) => boolean;
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const truth: Check = (value) => typeof value === "boolean";
export const oneOf =
  (...codes: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && codes.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const anyOf =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A value that holds exactly the fields named, each as its check asks. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A list of one or more, each as its check asks. */
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check);
/** How many of a list are answered: at most a page, and one at the least. */
export const limitOf = (limit: number): number =>
  Number.isInteger(limit) && limit > 0 ? Math.min(limit, DOCKET_PAGE_MAX) : 1;
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(fields: Readonly<Record<string, Check>>) => {
  const fits = record(fields);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    fits(input) ? accept(input as A) : refuse("arguments_malformed");
};
