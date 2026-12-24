// Readers of values from outside and from rows. Pure.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import type { EntryDay } from "@civicsmith/slice-public-docket";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

/** Whether a text shows anything: more than white space, controls and invisible marks. */
const shows = (text: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(text);

/** A text as it is kept, the space around it dropped; or `null` for one that is blank, longer than its bound in
 *  characters, or holds a control character other than a tab or a line break. It is never cut. */
export function wordsOf(value: string, most: number): string | null {
  const text = value.trim();
  return isText(text) && shows(text) && [...text].length <= most && !/[^\P{Cc}\t\n\r]/u.test(text) ? text : null;
}
/** As `wordsOf`, for a text on one line. */
export function lineOf(value: string, most: number): string | null {
  const text = wordsOf(value, most);
  return text === null || /[\n\r\u2028\u2029]/.test(text) ? null : text;
}

/** A page's limit: a larger one is read as the most, and one that is no positive whole number as 1. */
export const limitOf = (value: number, most: number): number =>
  value > most ? most : Number.isSafeInteger(value) && value >= 1 ? value : 1;

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
export const caseId = (value: unknown): Id<"CASE"> => String(value) as Id<"CASE">;
export const bit = (value: unknown): boolean => Number(value) === 1;
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null => (value === null || value === undefined ? null : json(value));
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
/** The text two equal values share, whatever the order of their fields. */
export const keyOf = (value: unknown): string => canonicalJson(plain(value));

const DAY_MS = 86_400_000;
/** Whether a text is a day of the calendar, `YYYY-MM-DD`. */
export function isDay(value: string): value is EntryDay {
  const at = /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : Number.NaN;
  return !Number.isNaN(at) && new Date(at).toISOString().slice(0, 10) === value;
}
export const dayBefore = (day: EntryDay): EntryDay =>
  new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);
/** The first day it was anywhere on earth at an instant. */
export const earliestDay = (instant: string): EntryDay =>
  new Date(Date.parse(instant) - DAY_MS / 2).toISOString().slice(0, 10);

// What both runtimes give and the language does not declare.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new () => { decode(bytes: Uint8Array): string };
/** A text's bytes as UTF-8, and back. */
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
export const fromUtf8 = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);
