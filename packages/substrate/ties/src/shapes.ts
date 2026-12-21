// The limits on what a member writes, how text is folded for a search, and the shapes read from outside: a passage and
// a document's id. Pure: nothing here reads storage, the clock or the profiles.
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CitedPassage, DocumentId } from "@civicsmith/substrate-entities";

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

/** The kinds of extent the passage grammar names. */
const EXTENT_KINDS: ReadonlySet<string> = new Set([
  "document",
  "pdf-page",
  "sheet-cell",
  "sheet-range",
  "slide-shape",
  "doc-para",
  "doc-table",
  "image",
  "doc-part",
  "envelope",
]);

/** A passage from outside, or `null`: a document's id and an extent naming one of the grammar's kinds with a form a
 *  person reads, kept as given. The extent's own fields are the passage grammar's to judge; this package keeps the
 *  passage as a citation and reads no part of it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value)) return null;
  const document = documentId(value.document);
  const extent = value.extent;
  if (document === null || !isObject(extent)) return null;
  if (typeof extent.kind !== "string" || !EXTENT_KINDS.has(extent.kind)) return null;
  if (typeof extent.ref !== "string" || extent.ref.trim().length === 0) return null;
  if (Object.keys(value).some((key) => key !== "document" && key !== "extent")) return null;
  const json = asJson(extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** A value's key: the digest of its canonical JSON, so the same passage or reference given again is the same one. */
export const keyOf = (value: unknown): Sha256Hex => sha256(canonicalJson(value as JsonValue));
