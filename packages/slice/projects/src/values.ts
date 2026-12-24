// Readers of values from outside and from rows. Pure.
import { canonicalJson, type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

const shows = (text: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(text);
const isWithin = (text: string, most: number): boolean =>
  text.length <= most || (text.length <= 2 * most && [...text].length <= most);

/** A text as it is kept, the space around it dropped; or `null` for one that is blank, longer than its bound in
 *  characters, or holds a control character other than a tab or a line break. It is never cut. */
export function wordsOf(value: string, most: number): string | null {
  const text = value.trim();
  return isText(text) && shows(text) && isWithin(text, most) && !/[^\P{Cc}\t\n\r]/u.test(text) ? text : null;
}

/** As `wordsOf`, for a text on one line. */
export function lineOf(value: string, most: number): string | null {
  const text = wordsOf(value, most);
  return text === null || /[\n\r\u2028\u2029]/.test(text) ? null : text;
}

/** A text that may be left out: `null` where none is given, `undefined` for one that cannot be kept. */
export const wordsOrLeft = (value: string | null, most: number): string | null | undefined =>
  value === null ? null : (wordsOf(value, most) ?? undefined);

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  value > most ? most : Number.isSafeInteger(value) && value >= 1 ? value : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
/** The text two equal values share, whatever the order of their fields. */
export const keyOf = (value: unknown): string => canonicalJson(plain(value));
/** A short name for a value, the same at every reading. */
export const nameOf = (value: unknown): string => sha256(keyOf(value)).slice(0, 24);

/** The last of a list for which something holds. */
export const lastOf = <T>(list: readonly T[], holds: (one: T) => boolean): T | null => {
  for (let at = list.length - 1; at >= 0; at -= 1) if (holds(list[at] as T)) return list[at] as T;
  return null;
};
