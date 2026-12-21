// The shapes read from outside (a passage, a document's id, a member's text, plain JSON) and the limits on what a
// member writes. Pure: nothing here reads storage, the clock or the profiles.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CitedPassage } from "@civicsmith/substrate-entities";

/** The most characters a reason, a basis, a statement or how a fact was checked holds. */
export const PROSE_MAX = 2000;
/** The most characters a name, a method or a stated place holds. */
export const NAME_MAX = 400;
/** The most items one list from outside holds: concerns, rows, stages, facts. */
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

/** A member's text, trimmed, or `null` where it is blank or longer than the limit. */
export function memberText(value: unknown, max = PROSE_MAX): string | null {
  if (typeof value !== "string") return null;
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

/** An id or a key from outside, or `null`: text with no space or control character. Whether anything holds it is
 *  for the reader to say. */
export function idText(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? value : null;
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
 *  person reads, kept as given. Whether the call may see the document is asked of the record. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = idText(value.document);
  const extent = value.extent;
  if (document === null || !isObject(extent)) return null;
  if (typeof extent.kind !== "string" || !EXTENT_KINDS.has(extent.kind)) return null;
  if (typeof extent.ref !== "string" || extent.ref.trim().length === 0) return null;
  const json = asJson(extent);
  return json === undefined ? null : ({ document, extent: json } as unknown as CitedPassage);
}

/** A list from outside of at most the limit's items. */
export const boundedList = (value: unknown, max = LIST_MAX): readonly unknown[] | null =>
  Array.isArray(value) && value.length <= max ? value : null;

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
