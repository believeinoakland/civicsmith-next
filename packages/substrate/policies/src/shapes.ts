// The shapes policies reads from outside and from the core's detail: texts, passages in `found/passages`' shape, and
// the key segments a family is compared in. Pure: nothing here reads storage or the clock.
import { readExtent } from "@civicsmith/found-passages";
import type { CitedPassage } from "@civicsmith/substrate-entities";

export type Loose = { readonly [key: string]: unknown };

export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds every required key and nothing beyond the required and optional ones. */
export function keysAre(value: Loose, required: readonly string[], optional: readonly string[] = []): boolean {
  const keys = Object.keys(value);
  return required.every((key) => key in value) && keys.every((key) => required.includes(key) || optional.includes(key));
}

/** The most characters a family's field holds. */
export const FAMILY_FIELD_MAX = 200;
/** The most characters a target's words, or an issuer's name, hold. */
export const WORDS_MAX = 500;
/** The most passages a discretion's criteria name. */
export const CRITERIA_MAX = 50;

/** A text, trimmed, or `null` where it is not text, blank, or longer than the limit in characters. */
export function memberText(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length === 0 || [...trimmed].length > max ? null : trimmed;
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

/** A value as one segment of an instrument's key, as `found/passages` composes the key's segments (white space
 *  removed, a path separator written as a hyphen, lower-cased), so a family given in a citation's own spelling compares
 *  with the family read from the key. */
export const asSegment = (value: string): string => value.replace(/\s+/g, "").replace(/\//g, "-").toLowerCase();
