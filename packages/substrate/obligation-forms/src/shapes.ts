// The shapes read from outside (a passage, an id, a date, a member's text, a key that names an amount) and the limits on
// what a member writes. Pure: nothing here reads storage, the clock or the profiles.
import { bounds, type DateTime, isCalendarDate } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";

/** The most characters a reason, a clause's naming, an act's words or a statement holds. */
export const TEXT_MAX = 2000;
/** The most items one list from outside holds. */
export const LIST_MAX = 500;
/** The most characters an id or a key from outside holds. */
const ID_MAX = 200;
/** How deep a value from outside is looked into for a key that names an amount. */
const DEPTH_MAX = 16;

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

/** An id or a key from outside, or `null`: text with no space or control character. Whether anything holds it is
 *  for the reader to say. */
export function idText(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? value : null;
}

/** Whether a name is lower-case words of `[a-z0-9]` joined by underscores. */
export const isWords = (value: unknown): value is string =>
  typeof value === "string" && value.length <= ID_MAX && /^[a-z0-9]+(_[a-z0-9]+)*$/.test(value);

/** Whether a value is one of a list's words. */
export const oneOf = <T extends string>(list: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (list as readonly string[]).includes(value);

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
