// How text is folded for comparison, the limits on what a member writes, and the shapes read from outside: a passage,
// a reference and a document's id. Pure: nothing here reads storage, the clock or the profiles.
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CitedPassage, DocumentId, Reference } from "../contract.ts";

/** The most characters a label or an alias holds. */
export const NAME_MAX = 200;
/** The most characters a reason, a justification or a stated basis holds. */
export const PROSE_MAX = 2000;
/** The most characters a reference's text, key or name holds. */
export const REFERENCE_MAX = 1000;
/** The most aliases one entity is created with. */
export const ALIASES_MAX = 100;
/** The most characters a document's id holds. */
const DOCUMENT_ID_MAX = 200;
/** How deep a value from outside may nest before it is refused as malformed. */
const DEPTH_MAX = 16;

/** Folds a name for comparison: letter case, spacing and punctuation fall away, and letters with their marks stay as
 *  written, so a false fold never puts one subject's name on another. */
// canon:phsvyt — Alias
export function fold(text: string): string {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

/** A member's text, trimmed, or `null` where it is blank, longer than the limit, or a name that folds to nothing, which
 *  nothing could ever be matched by. */
export function memberText(value: string, max: number, isName: boolean): string | null {
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > max) return null;
  if (isName && fold(trimmed).length === 0) return null;
  return trimmed;
}

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A value from outside as plain JSON, or `null` where it holds anything JSON cannot (a function, a number that is not
 *  finite, a cycle) or nests too deep. */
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
 *  the document sight's to say. */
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
 *  person reads, kept as given. The extent's own fields are the passage grammar's to judge, at the edge that read
 *  it; this package keeps the passage as a citation and reads no part of it. */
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

/** A citation as a read answers it: the passage, or `null` where it is none or the call may not see its document. */
export function citedIfSeen(json: unknown, sees: (document: DocumentId) => boolean): CitedPassage | null {
  if (json === null || json === undefined) return null;
  const cited = JSON.parse(String(json)) as CitedPassage;
  return sees(cited.document as DocumentId) ? cited : null;
}

/** A passage from outside where `null` stands for none, or `undefined` where the value is neither. */
export function passageOrNone(value: unknown): CitedPassage | null | undefined {
  if (value === null || value === undefined) return null;
  return passage(value) ?? undefined;
}

const referenceText = (value: unknown): string | null | undefined => {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string" || value.length > REFERENCE_MAX) return undefined;
  return value.trim().length === 0 ? null : value;
};

/** A reference from outside read in a document, or `null`: its passage in that document, its text (not blank), and its
 *  key and name, each text or `null`. */
// canon:hmwef1 — Reference to an entity
export function reference(value: unknown, document: DocumentId): Reference | null {
  if (!isObject(value)) return null;
  if (Object.keys(value).some((key) => !["passage", "text", "key", "name"].includes(key))) return null;
  const at = passage(value.passage);
  const text = referenceText(value.text);
  const key = referenceText(value.key);
  const name = referenceText(value.name);
  if (at === null || at.document !== document || text === undefined || text === null) return null;
  if (key === undefined || name === undefined) return null;
  return { passage: at, text, key, name };
}

/** A reference's key: the digest of its canonical JSON, so the same reference pushed again, or named again by a member,
 *  is the same one. */
export const referenceKey = (ref: Reference): Sha256Hex => sha256(canonicalJson(ref as unknown as JsonValue));
