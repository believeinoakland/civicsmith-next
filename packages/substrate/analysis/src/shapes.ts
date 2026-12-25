// The shapes read from outside (a passage, an id, a member's text, plain JSON) and the limits on what a member writes.
// Pure: nothing here reads storage, the clock or the profiles.
import { bounds, type DateTime } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";

/** The most characters a question, terms, a reason, a note or a method note's part holds. */
export const PROSE_MAX = 2000;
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

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this, but that of
 *  a proposal set aside, which `parseSettingAside` of `kernel/work` judges first. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = memberText(value);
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

/** An id or a key from outside, or `null`: text with no space or control character. Whether anything holds it is
 *  for the reader to say. */
export function idText(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0 || value.length > ID_MAX) return null;
  return /^[^\s\p{C}]+$/u.test(value) ? value : null;
}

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

/** A passage from outside, or `null`: a document's id and an extent `found/passages` reads. Whether the call may see
 *  the document, and whether it holds the extent, is asked of the record. */
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"])) return null;
  const document = idText(value.document);
  if (document === null) return null;
  const read = readExtent(value.extent);
  return read.ok ? ({ document, extent: read.extent } as unknown as CitedPassage) : null;
}

/** A date-time from outside, or `null`: a value civil time places at its precision in its zone. */
export function dateTimeOf(value: unknown): AsJson<DateTime> | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  if (typeof value.value !== "string" || typeof value.zone !== "string") return null;
  if (!["day", "minute", "second", "edtf"].includes(String(value.precision))) return null;
  const read = bounds(value as unknown as DateTime);
  return "refused" in read ? null : (value as unknown as AsJson<DateTime>);
}

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** Text from a row, or `null`. */
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;

/** A key from outside as a SHA-256 digest, or `null`. */
export const shaKey = (value: unknown): string | null =>
  typeof value === "string" && /^[0-9a-f]{64}$/.test(value) ? value : null;

/** A whole number from outside within the bounds given, or `null`. */
export const wholeIn = (value: unknown, low: number, high: number): number | null =>
  typeof value === "number" && Number.isInteger(value) && value >= low && value <= high ? value : null;
