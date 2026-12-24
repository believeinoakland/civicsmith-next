// Readers of values from outside and from rows. Pure.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a text can be held and read back as sent: no half of a surrogate pair, which has no UTF-8 form, and no
 *  control character but a tab and the ends of lines. */
const carries = (value: string): boolean => !/\p{Cs}|[^\P{Cc}\t\n\r]/u.test(value);
/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** A text as it was written, the space around it dropped; or `null` for one that is blank, longer than its bound in
 *  characters, or that cannot be kept as it stands. It is never cut. */
export function textOf(value: string, most: number): string | null {
  const text = value.trim();
  return shows(text) && carries(text) && [...text].length <= most ? text : null;
}
/** As `textOf`, with the space around it kept. */
export const verbatim = (value: string, most: number): string | null =>
  shows(value) && carries(value) && [...value].length <= most ? value : null;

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
/** The words two texts share when a reader would call them the same. */
export const sameWords = (a: string, b: string): boolean => folded(a) === folded(b);
const folded = (words: string): string => words.normalize("NFC").trim().replace(/\s+/g, " ");
/** The least and the most of two orders, for a comparison. */
export const compared = <T extends string | number>(a: T, b: T): number => (a < b ? -1 : a > b ? 1 : 0);
