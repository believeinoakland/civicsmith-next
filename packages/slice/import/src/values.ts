// Readers of values from outside and from rows. Pure.
import { canonicalJson, frontMatterCarries, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { IMPORT_LIMITS, IMPORT_PAGE_MAX } from "./limits.ts";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** A member's words as they wrote them, the space around them dropped; or `null` for a text that is blank, longer than
 *  its bound in characters, or that the record cannot carry. It is never cut. */
export function wordsOf(value: string): string | null {
  const text = value.trim();
  const carried = text.split(/\r?\n/).every((line) => line === "" || frontMatterCarries(line));
  return shows(text) && [...text].length <= IMPORT_LIMITS.textChars && carried ? text : null;
}

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most = IMPORT_PAGE_MAX): number =>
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
