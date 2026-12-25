// The shapes read from outside (a member's text, plain JSON) and the limits on what a member writes. Pure: nothing here
// reads storage or the clock.
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

/** The most characters a reason or a denominator holds. */
export const PROSE_MAX = 2000;
/** The most characters a check's name or a known set's holds. */
export const NAME_MAX = 400;
/** The most items one page answers. */
export const LIST_MAX = 500;
/** How deep a value from outside is read. */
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
 *  whatever keeps a reason here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(value: unknown): string | null {
  const reason = memberText(value);
  return reason === null || beginsWithAddress(reason) ? null : reason;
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

/** A whole number from 1 to the most one page answers, or `null`. */
export const pageLimit = (value: number): number | null =>
  Number.isInteger(value) && value >= 1 && value <= LIST_MAX ? value : null;

/** Text from a row. */
export const text = (value: unknown): string => String(value);
/** JSON from a row. */
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
