// The limits on what a member writes, how text is folded for a search, and the shapes read from outside: a passage and
// a document's id. Pure: nothing here reads storage, the clock or the profiles.
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { CitedPassage, DocumentId, Unchecked, UncheckedBound } from "@civicsmith/substrate-entities";

/** The most characters a theme's name holds. */
export const NAME_MAX = 200;
/** The most characters a basis, a reason, a test or a note holds: a few paragraphs, which keeps one row of the
 *  connection table small enough to read whole in a page of thousands. */
export const PROSE_MAX = 4000;
/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Folds text for a search: letter case, spacing and punctuation fall away. */
export function fold(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/** A member's text, trimmed, or `null` where it is blank or longer than the limit. */
export function memberText(value: string, max: number): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > max ? null : trimmed;
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this, but a
 *  proposed placement's note, whose words may be the assistant's. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: string): string | null {
  const reason = memberText(value, PROSE_MAX);
  return reason === null || beginsWithAddress(reason) ? null : reason;
}

/** A value from outside as plain JSON, or `undefined` where it holds anything JSON cannot or nests too deep. */
export function asJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > DEPTH_MAX) return undefined;
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items: JsonValue[] = [];
    for (const item of value) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      items.push(json);
    }
    return items;
  }
  if (isObject(value) && Object.getPrototypeOf(value) === Object.prototype) {
    const out: { [key: string]: JsonValue } = {};
    for (const [key, item] of Object.entries(value)) {
      const json = asJson(item, depth + 1);
      if (json === undefined) return undefined;
      out[key] = json;
    }
    return out;
  }
  return undefined;
}

/** A document's id from outside, or `null`: text with no space or control character. Whether the record holds it is
 *  the record's to say. */
export function documentId(value: unknown): DocumentId | null {
  if (typeof value !== "string" || value.length === 0 || value.length > DOCUMENT_ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? (value as DocumentId) : null;
}

/** A passage from outside, or `null`: a document's id and an extent of the passage grammar, kept as given. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  const document = documentId(value.document);
  if (document === null || !readExtent(value.extent).ok) return null;
  if (Object.keys(value).some((key) => key !== "document" && key !== "extent")) return null;
  const json = asJson(value.extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** The one shape a bound that went unchecked is kept and stated in. */
export const uncheckedBound = ({ within, level, why }: UncheckedBound): UncheckedBound => ({ within, level, why });

/** The mark a fact shows where the record could not check, when it was cited, that its passage lies in its document. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const uncheckedAt = (bound: UncheckedBound | null): Unchecked => (bound === null ? {} : { unchecked: bound });
/** The bound as a row holds it. */
export const boundIn = (row: { readonly unchecked?: unknown }): UncheckedBound | null =>
  row.unchecked === null || row.unchecked === undefined ? null : (JSON.parse(String(row.unchecked)) as UncheckedBound);
/** The mark as a row holds it. */
export const uncheckedOf = (row: { readonly unchecked?: unknown }): Unchecked => uncheckedAt(boundIn(row));
/** A bound as it is written in a row: its canonical JSON, or `null`. */
export const heldBound = (bound: UncheckedBound | null): string | null =>
  bound === null ? null : canonicalJson(bound);
/** The mark as a search shows it: the level the bound went unchecked at, and why. */
export const uncheckedParts = (bound: UncheckedBound | null) =>
  bound === null
    ? []
    : ([
        { part: "unchecked", value: bound.level },
        { part: "unchecked_why", value: bound.why },
      ] as const);

/** A value's key: the digest of its canonical JSON, so the same passage or reference given again is the same one. */
export const keyOf = (value: unknown): Sha256Hex => sha256(canonicalJson(value as JsonValue));
