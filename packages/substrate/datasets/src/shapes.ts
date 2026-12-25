// The shapes read from outside (an id, a date, a member's text, plain JSON) and the limits on what a member writes.
// Pure: nothing here reads storage, the clock or the profiles.
import { bounds, type DateTime, isCalendarDate } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson } from "@civicsmith/substrate-entities";

/** The most characters a question, a reason or a saved query's words hold. */
export const PROSE_MAX = 2000;
/** The most characters a column's name, its unit, a vintage's key or a value given for every row holds. */
export const NAME_MAX = 400;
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
export function memberText(value: string, max = PROSE_MAX): string | null {
  const trimmed = value.trim();
  return trimmed.length === 0 || trimmed.length > max ? null : trimmed;
}

/** What a member gives as an act's reason, as `memberText` reads it, or `null` too where it begins with a web address:
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: string): string | null {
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

/** A date-time from outside, or `null`: a value civil time places at its precision in its zone. */
export function dateTimeOf(value: unknown): AsJson<DateTime> | null {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return null;
  if (typeof value.value !== "string" || typeof value.zone !== "string") return null;
  if (!["day", "minute", "second", "edtf"].includes(String(value.precision))) return null;
  const read = bounds(value as unknown as DateTime);
  return "refused" in read ? null : (value as unknown as AsJson<DateTime>);
}

/** The day of a local or a UTC date-time written `YYYY-MM-DDTHH:MM[:SS][Z]`, or `null` where it is none: its day and its
 *  time are each a real one. */
export function dayOfDateTime(value: string): string | null {
  const [day = "", clock = ""] = value.split("T");
  return isCalendarDate(day) && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?Z?$/.test(clock) ? day : null;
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

/** A position from outside a read of rows numbered from 1 made, or `null`; `null` given reads as the start, 0. */
export function seqAfter(after: string | null): number | null {
  if (after === null) return 0;
  return /^(0|[1-9]\d{0,14})$/.test(after) ? Number(after) : null;
}
