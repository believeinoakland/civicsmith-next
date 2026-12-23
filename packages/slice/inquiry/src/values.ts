// Readers of values from outside and from rows. Pure.
import { frontMatterCarries, type Id, type JsonValue } from "@civicsmith/kernel-grammar";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);
export const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);

/** A text as a document carries it, the space around it dropped; or `null` for one that is blank, longer than its
 *  bound in characters, on more than one line, or that front matter cannot carry. It is never cut. */
// canon:0c3kz4 — Front matter
export function lineOf(value: string, most: number): string | null {
  const text = value.trim();
  return shows(text) && [...text].length <= most && frontMatterCarries(text) ? text : null;
}

/** As `lineOf`, for a text that may be left out: `undefined` for one that is given and malformed. */
export function lineOrNull(value: string | null, most: number): string | null | undefined {
  return value === null ? null : (lineOf(value, most) ?? undefined);
}

export const isDay = (value: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(value);

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
