// The shapes judgments reads from outside and from the core's answers: objects, texts, passages in `found/passages`'
// shape, calendar dates, and the day a date-time falls on. Pure: nothing here reads storage or the clock.
import { readExtent } from "@civicsmith/found-passages";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { CitedPassage } from "@civicsmith/substrate-entities";

export type Loose = { readonly [key: string]: unknown };

export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds every required key and nothing beyond the required and optional ones. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** A text, trimmed, or `null` where it is not text, blank, or longer than the limit in characters. */
export function memberText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || [...trimmed].length > max ? null : trimmed;
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown, max: number): string | null {
  const reason = memberText(value, max);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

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

/** Whether a value is a real calendar date written `YYYY-MM-DD`. */
export function calendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCFullYear(year);
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** The local day a date-time names in its own zone, or `null` where it names no single day: a day, or a minute or
 *  second whose wall-clock value begins with its day; an EDTF value only when it is one exact day, since a band of
 *  days is never narrowed to one of them. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function dayOf(value: unknown): string | null {
  if (!isObject(value) || typeof value.value !== "string") return null;
  const day = value.value.slice(0, 10);
  if (value.precision === "edtf" || value.precision === "day")
    return value.value === day && calendarDate(day) ? day : null;
  if (value.precision === "minute" || value.precision === "second") return calendarDate(day) ? day : null;
  return null;
}
