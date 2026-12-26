// The shapes read from outside beside an obligation's fields (a passage, an id, a date, a member's text, plain JSON) and
// the limits on a list and a page. Pure: nothing here reads storage, the clock or the profiles.
import { bounds, type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import { TEXT_MAX } from "@civicsmith/substrate-obligation-forms";

/** The most items one list from outside holds, and the most one page answers. */
export const LIST_MAX = 500;
/** The most characters an id or a key from outside holds. */
const ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

/** A document cited whole. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
export const whole = (document: string): CitedPassage =>
  ({ document, extent: { kind: "document", ref: "the whole document" } }) as unknown as CitedPassage;

/** The value with each passage in one of the documents, wherever in it that stands, naming the document whole. */
export function placeless<T>(value: T, documents: { readonly has: (document: string) => boolean }): T {
  const cut = (one: unknown): unknown => {
    if (Array.isArray(one)) return one.map(cut);
    if (!isObject(one)) return one;
    if (typeof one.document === "string" && "extent" in one && documents.has(one.document)) return whole(one.document);
    return Object.fromEntries(Object.entries(one).map(([key, part]) => [key, cut(part)]));
  };
  return cut(value) as T;
}

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given, some of them optional. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** A member's text, trimmed, or `null` where it is not text, is blank or is longer than `TEXT_MAX`. */
export function memberText(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > TEXT_MAX ? null : trimmed;
}

/** A member's own reason, as `memberText` reads it, or `null` too where it begins with a web address: whatever keeps a
 *  reason here keeps it where nothing can cut it later. Every reason a member gives beside an obligation's fields is read
 *  by this, but the one for setting a proposal aside, which `kernel/work` reads; those within the fields are judged by
 *  `addressGiven` (`fields.ts`). */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = memberText(value);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

/** An id or a key from outside, or `null`: text with no space or control character. Whether anything holds it is
 *  for the reader to say. */
export function idText(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? value : null;
}

/** Whether a name is lower-case words of `[a-z0-9]` joined by underscores. */
export const isWords = (value: unknown): value is string =>
  typeof value === "string" && value.length <= ID_MAX && /^[a-z0-9]+(_[a-z0-9]+)*$/.test(value);

/** Every string a value from outside holds, keys included: what the hypothesis test is asked about. */
export function stringsIn(value: unknown, out: string[] = [], depth = 0): string[] {
  if (depth > DEPTH_MAX) return out;
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const item of value) stringsIn(item, out, depth + 1);
  else if (isObject(value))
    for (const [key, item] of Object.entries(value)) {
      out.push(key);
      stringsIn(item, out, depth + 1);
    }
  return out;
}

/** A passage from outside, or `null`: a document's id and an extent `found/passages` reads. Whether the call may see
 *  the document is asked of the record. */
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = idText(value.document);
  if (document === null) return null;
  const read = readExtent(value.extent);
  if (!read.ok) return null;
  return { document, extent: read.extent } as unknown as CitedPassage;
}

/** A world date-time from outside, `"shape"` where it is not one, or `"date"` where its value, precision or zone is
 *  not one `found/civil-time` reads. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
export function dateTime(value: unknown): AsJson<DateTime> | "shape" | "date" {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return "shape";
  const { precision, zone } = value;
  if (typeof value.value !== "string" || typeof zone !== "string") return "shape";
  if (precision !== "day" && precision !== "minute" && precision !== "second" && precision !== "edtf") return "date";
  const dt: DateTime = { value: value.value, precision, zone };
  if ("refused" in bounds(dt)) return "date";
  if (precision === "day" && !isCalendarDate(dt.value)) return "date";
  return dt;
}

/** The local days a date-time covers, earliest and latest, in its own zone: `null` at an end a band leaves open. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function dayBand(dt: AsJson<DateTime>): { readonly earliest: string | null; readonly latest: string | null } {
  if (dt.precision === "edtf") {
    const band = parseEdtf(dt.value);
    return "refused" in band ? { earliest: null, latest: null } : { earliest: band.earliest, latest: band.latest };
  }
  const day = dt.value.slice(0, 10);
  return isCalendarDate(day) ? { earliest: day, latest: day } : { earliest: null, latest: null };
}

/** The calendar day a number of days after (or before, when negative) the one given. */
export function addDays(day: string, days: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
}

/** An instant at the second, `YYYY-MM-DDTHH:MM:SSZ`, from milliseconds since the epoch. */
export const secondOf = (ms: number): string => new Date(ms).toISOString().replace(/\.\d{3}Z$/, "Z");

/** A whole number from 1 to the most given, or `null`. */
export const pageLimit = (value: number, max = LIST_MAX): number | null =>
  Number.isInteger(value) && value >= 1 && value <= max ? value : null;

/** Canonical JSON of a held value. */
export const canonical = (value: unknown): string => canonicalJson(value as JsonValue);
/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;

/** Whether a value is a calendar date, `YYYY-MM-DD`, naming a real day. */
export const isCalendarDateText = (value: unknown): value is string => isCalendarDate(value);
