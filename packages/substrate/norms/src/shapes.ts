// The shapes the core reads from outside and from its rows: texts, calendar days, world date-times read as bands of
// days, and passages in `found/passages`' shape. Pure: nothing here reads storage or the clock.

import type { DateTime } from "@civicsmith/found-civil-time";
import { bounds, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import { type Passage, passageWithin, readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson, CitedPassage, DocumentId } from "@civicsmith/substrate-entities";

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
/** The most characters a member's reason holds. */
export const REASON_MAX = 2000;
/** The longest reason the record takes for a release, as it counts it: by the text's `length`. */
export const RELEASE_REASON_MAX = 500;
/** The most characters a name, a place searched or a records request's reference holds. */
export const NAME_MAX = 500;

/** A member's text, trimmed, or `null` where it is not text, blank, or longer than the limit in characters. */
export function memberText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const size = charactersOf(value);
  return size === 0 || size > max ? null : value.trim();
}

/** A member's own reason, as `memberText` reads it, or `null` too where it begins with a web address: whatever keeps a
 *  reason here keeps it where nothing can cut it later. Every reason a member gives is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown, max: number = REASON_MAX): string | null {
  const reason = memberText(value, max);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

/** A web address of a site and nothing more, but for marks about it: no path, no query and no login. */
const SITE_ALONE = /^[^\p{L}\p{N}]*(?:https?:\/\/)?[^\s/?#@]+(?:\/[^\p{L}\p{N}]*)?$/iu;

/** Where a member says they looked for a norm, a place or a records request's reference, as `memberText` reads it, or
 *  `null` too where it begins with a web address and is more than a site's: what stands after the site may be the words
 *  searched for, and nothing can cut them later. A site's name alone holds none, and is a place like another. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function searchText(value: unknown): string | null {
  const words = memberText(value, NAME_MAX);
  return words === null || (beginsWithAddress(words) && !SITE_ALONE.test(words)) ? null : words;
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

/** A world date-time from outside, or `null`: a value at its precision and a zone that `found/civil-time` reads. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function dateTime(value: unknown): AsJson<DateTime> | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  const { precision, zone } = value;
  if (typeof value.value !== "string" || typeof zone !== "string") return null;
  if (precision !== "day" && precision !== "minute" && precision !== "second" && precision !== "edtf") return null;
  const dt: DateTime = { value: value.value, precision, zone };
  const read = bounds(dt);
  if ("refused" in read) return null;
  if (precision === "day" && !calendarDate(dt.value)) return null;
  return dt;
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

/** The calendar day a number of days after (or before, when negative) the one given. */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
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

/** Whether a name is lower-case words of `[a-z0-9]` joined by underscores. */
export const isWords = (value: unknown): value is string =>
  typeof value === "string" && /^[a-z0-9]+(_[a-z0-9]+)*$/.test(value);
