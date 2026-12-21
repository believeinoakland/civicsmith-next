// The shapes law reads from outside: passages in `found/passages`' shape, calendar days and portion paths. Pure:
// nothing here reads storage or the clock.
import { type PortionPath, parsePortionPath, readExtent } from "@civicsmith/found-passages";
import type { CitedPassage, DocumentId } from "@civicsmith/substrate-entities";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** The most characters a document's id holds, as the core reads it. */
const DOCUMENT_ID_MAX = 200;

/** A passage from outside, or `null`: a document's id and an extent `found/passages`' `readExtent` reads, held as it
 *  reads it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  const keys = Object.keys(value);
  if (keys.length !== 2 || !keys.includes("document") || !keys.includes("extent")) return null;
  const document = value.document;
  if (typeof document !== "string" || document.length === 0 || document.length > DOCUMENT_ID_MAX) return null;
  if (!/^[^\s\p{C}]+$/u.test(document)) return null;
  const read = readExtent(value.extent);
  if (!read.ok) return null;
  const cited: CitedPassage = { document: document as DocumentId, extent: read.extent };
  return cited;
}

/** A portion's path from outside, `null` for the whole, or `undefined` where it is not a path. */
export function pathOrWhole(value: string | null): PortionPath | null | undefined {
  if (value === null) return null;
  const read = parsePortionPath(value);
  return read.ok ? read.path : undefined;
}

/** Whether a value is a calendar date, `YYYY-MM-DD`, naming a real day. */
export function calendarDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
