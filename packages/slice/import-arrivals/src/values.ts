// Readers of values from outside and from rows. Pure.
import { canonicalJson, frontMatterCarries, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { TextMalformed } from "@civicsmith/slice-import";
import { IMPORT_LIMITS, IMPORT_PAGE_MAX } from "@civicsmith/slice-import-keeping";
import { accept, type Judged, refuseTelling } from "./outcome.ts";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** A member's words as they wrote them, the space around them dropped; or a refusal of a text that is blank, longer than
 *  its bound in characters, or that the record cannot carry, which tells the field it is of. It is never cut. */
export function wordsOf(field: string, value: string): Judged<string, TextMalformed> {
  const text = value.trim();
  const [size, bound] = [[...text].length, IMPORT_LIMITS.textChars];
  if (size > bound) return refuseTelling("text_malformed", { size, bound }, { field });
  const carried = text.split(/\r?\n/).every((line) => line === "" || frontMatterCarries(line));
  return shows(text) && carried ? accept(text) : refuseTelling("text_malformed", {}, { field });
}

/** The reason of an act that nothing here can cut later, but with the edition whole: one that begins with a web address
 *  is refused, by the same code. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const reasonKept = (reason: string): Judged<string, TextMalformed> =>
  beginsWithAddress(reason) ? refuseTelling("text_malformed", {}, { field: "reason" }) : wordsOf("reason", reason);

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number = IMPORT_PAGE_MAX): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
/** A value of a contract's shape as the one text it has. */
export const written = (value: unknown): string => canonicalJson(plain(value));
export const bit = (value: unknown): boolean => Number(value) === 1;
export const msOf = (at: string): number => Date.parse(at);
