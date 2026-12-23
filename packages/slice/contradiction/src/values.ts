// Readers of values from outside and from rows. Pure.
import { frontMatterCarries, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** A text of any number of lines as a member wrote it, the space around it dropped; or `null` for one that is blank,
 *  longer than its bound in characters, or that a document cannot carry. It is never cut. */
export function textOf(value: string, most: number): string | null {
  const text = value.trim();
  const fits = shows(text) && [...text].length <= most;
  return fits && text.split(/\r?\n/).every((line) => frontMatterCarries(line)) ? text : null;
}
/** As `textOf`, for a text that may be left out: `undefined` for one that is given and malformed. */
export const textOrLeft = (value: string | null, most: number): string | null | undefined =>
  value === null ? null : (textOf(value, most) ?? undefined);
/** As `textOf`, for a text that stands on one line, as a title does. */
export function lineOf(value: string, most: number): string | null {
  const text = textOf(value, most);
  return text !== null && frontMatterCarries(text) ? text : null;
}

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
export const bit = (value: unknown): boolean => Number(value) === 1;

/** A value read from outside as a contract's type holds it: the same value, its brands kept. */
export const asData = <T>(value: unknown): T => value as T;
/** The digest two texts share when a reader would call them the same words. */
export const wordsKey = (words: string): string => sha256(words.normalize("NFC").trim().replace(/\s+/g, " "));
