// The shapes this package reads from outside and from its rows: texts, calendar days, world date-times read as bands of
// days, and passages in `found/passages`' shape. Pure: nothing here reads storage or the clock.

import type { DateTime } from "@civicsmith/found-civil-time";
import { isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import { type Passage, parsePortionPath, passageWithin, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson, CitedPassage, DocumentId } from "@civicsmith/substrate-entities";
import type { PartTaken } from "../contract.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds every required key and nothing beyond the required and optional ones. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** The most characters a citation holds. */
export const CITATION_MAX = 200;
/** What ends a line; a citation holds none. */
export const LINE_BREAK = /[\r\n\u2028\u2029]/;
/** The most characters a member's reason holds. */
export const REASON_MAX = 2000;
/** The most characters a name holds. */
export const NAME_MAX = 500;

/** A member's text, trimmed, or `null` where it is not text, blank, or longer than the limit in characters. */
export function memberText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const size = charactersOf(value);
  return size === 0 || size > max ? null : value.trim();
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = memberText(value, REASON_MAX);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

/** How many characters a member's text holds, trimmed; none where it is not text. */
export const charactersOf = (value: unknown): number => (typeof value === "string" ? [...value.trim()].length : 0);

/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;

/** A passage from outside, or `null`: a document's id and an extent `found/passages`' `readExtent` reads, held as it
 *  reads it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = value.document;
  if (typeof document !== "string" || document.length === 0 || document.length > DOCUMENT_ID_MAX) return null;
  if (!/^[^\s\p{C}]+$/u.test(document)) return null;
  const read = readExtent(value.extent);
  if (!read.ok) return null;
  return { document, extent: read.extent } as unknown as CitedPassage;
}

/** How much of a norm was taken in, from outside, or `null` where that isn't said. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export function partTaken(value: unknown): PartTaken | null {
  if (!isObject(value)) return null;
  if (value.whole === true) return keysAre(value, ["whole"]) ? { whole: true } : null;
  if (value.whole !== false || !keysAre(value, ["whole", "path"])) return null;
  if (value.path === null) return { whole: false, path: null };
  const path = parsePortionPath(value.path);
  return path.ok ? { whole: false, path: path.path } : null;
}

/** A list of passages from outside, or `null` where it is not a list or any is not a passage. */
export function passages(value: unknown): readonly CitedPassage[] | null {
  if (!Array.isArray(value)) return null;
  const out: CitedPassage[] = [];
  for (const one of value) {
    const read = passage(one);
    if (read === null) return null;
    out.push(read);
  }
  return out;
}

/** Whether a held passage lies within the held text, by `found/passages`' `passageWithin`. A held passage is its JSON
 *  form, every one read by `readExtent`, so it is the passage it was. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
export function within(one: CitedPassage, text: readonly CitedPassage[]): boolean {
  return passageWithin(one as unknown as Passage<DocumentId>, text as unknown as readonly Passage<DocumentId>[]);
}

/** Whether a value is a calendar date, `YYYY-MM-DD`, naming a real day. */
export const calendarDate = (value: unknown): value is string => isCalendarDate(value);

/** The days that a bound may be which is written as a day, a month or a year (`YYYY-MM-DD`, `YYYY-MM`, `YYYY`), its first
 *  and its last; `null` for anything else. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function boundDays(value: unknown): { readonly first: string; readonly last: string } | null {
  if (typeof value !== "string" || !/^\d{4}(-(0[1-9]|1[0-2])(-\d{2})?)?$/.test(value)) return null;
  const { earliest, latest } = dayBand({ value, precision: "edtf", zone: "UTC" });
  return calendarDate(earliest) && calendarDate(latest) ? { first: earliest, last: latest } : null;
}

/** The local days a date-time covers, earliest and latest, in its own zone: `null` at an end a band leaves open or
 *  unknown. A day is itself; a minute or a second falls on its own local day; an EDTF value is read as its band. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function dayBand(dt: AsJson<DateTime>): { readonly earliest: string | null; readonly latest: string | null } {
  if (dt.precision === "edtf") {
    const band = parseEdtf(dt.value);
    return "refused" in band ? { earliest: null, latest: null } : { earliest: band.earliest, latest: band.latest };
  }
  const day = dt.value.slice(0, 10);
  return calendarDate(day) ? { earliest: day, latest: day } : { earliest: null, latest: null };
}

/** Canonical JSON of a held value. */
export const canonical = (value: unknown): string => canonicalJson(value as JsonValue);

/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;

/** Text from a row. */
export const text = (value: unknown): string => String(value);

/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/** The documents of the passages that a value names, wherever in it they stand. */
export function documentsIn(value: unknown): readonly string[] {
  if (Array.isArray(value)) return value.flatMap(documentsIn);
  if (!isObject(value)) return [];
  const own = typeof value.document === "string" ? [value.document] : [];
  return [...own, ...Object.values(value).flatMap(documentsIn)];
}
