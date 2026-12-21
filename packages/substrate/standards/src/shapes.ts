// The shapes standards reads from outside and from the core: objects, texts, calendar days and passages in
// `found/passages`' shape. Pure: nothing here reads storage or the clock.
import { type Passage, passageWithin, readExtent } from "@civicsmith/found-passages";
import type { CitedPassage } from "@civicsmith/substrate-entities";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds every required key and nothing beyond the required and optional ones. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** A text, trimmed, or `null` where it is not text, blank, or longer than the limit in characters. */
export function trimmedText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || [...trimmed].length > max ? null : trimmed;
}

const CALENDAR_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** The day number (days since 1970-01-01) of a real calendar date written `YYYY-MM-DD`, or `null`. */
export function dayNumber(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const parts = CALENDAR_DATE.exec(value);
  if (parts === null) return null;
  const [year, month, day] = [Number(parts[1]), Number(parts[2]), Number(parts[3])];
  const at = new Date(Date.UTC(year, month - 1, day));
  // A year below 100 is moved by `Date.UTC`; setting it again keeps the year as written.
  at.setUTCFullYear(year);
  if (at.getUTCFullYear() !== year || at.getUTCMonth() !== month - 1 || at.getUTCDate() !== day) return null;
  return Math.round(at.getTime() / 86_400_000);
}

/** The most characters a document's id holds, as the core reads it. */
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

/** A passage from outside that lies within one of the passages held, or `null`. */
export function passageIn(value: unknown, held: readonly CitedPassage[]): CitedPassage | null {
  const read = passage(value);
  if (read === null) return null;
  const within = passageWithin(read as unknown as Passage<string>, held as unknown as readonly Passage<string>[]);
  return within ? read : null;
}
