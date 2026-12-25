// The shapes read from outside (a passage, an id, a date, a member's text, plain JSON) and the limits on what a member
// writes. Pure: nothing here reads storage, the clock or the profiles.
import { bounds, type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue } from "@civicsmith/kernel-grammar";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";

/** The most characters a reason, a clause's naming, an act's words or a statement holds. */
export const PROSE_MAX = 2000;
/** The most items one list from outside holds, and the most one page answers. */
export const LIST_MAX = 500;
/** The most characters an id or a key from outside holds. */
const ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds exactly the keys given, some of them optional. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** A member's text, trimmed, or `null` where it is not text, is blank or is longer than the limit. */
export function memberText(value: unknown, max = PROSE_MAX): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > max ? null : trimmed;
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

/** The keys, anywhere in a value from outside, that name an amount: an obligation never holds one. */
const AMOUNT_KEYS = ["amount", "amounts", "sum", "total", "figure", "value_amount", "as_read", "currency"] as const;
export type AmountKey = (typeof AMOUNT_KEYS)[number];

/** The first key in a value from outside that names an amount, or `null`. */
export function amountKey(value: unknown, depth = 0): AmountKey | null {
  if (depth > DEPTH_MAX) return null;
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = amountKey(item, depth + 1);
      if (found !== null) return found;
    }
    return null;
  }
  if (!isObject(value)) return null;
  for (const [key, item] of Object.entries(value)) {
    const found = AMOUNT_KEYS.find((one) => one === key) ?? amountKey(item, depth + 1);
    if (found !== null) return found;
  }
  return null;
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

/** A list of passages from outside, or `null` where it is not a list, is too long, or any is not a passage. */
export function passages(value: unknown): readonly CitedPassage[] | null {
  if (!Array.isArray(value) || value.length > LIST_MAX) return null;
  const out: CitedPassage[] = [];
  for (const one of value) {
    const read = passage(one);
    if (read === null) return null;
    out.push(read);
  }
  return out;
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
