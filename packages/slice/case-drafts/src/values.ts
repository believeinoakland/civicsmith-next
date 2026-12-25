// Readers of values from outside and from rows. Pure.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { TextMalformed } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { faultTold, overTold, type TextFault, type Told, tells } from "./told.ts";

export type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

const shows = (text: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(text);
const isPast = (text: string, most: number): boolean =>
  text.length > most && (text.length > 2 * most || [...text].length > most);

/** A text as it is kept, the space around it dropped; or the refusal of one that is blank, longer than its bound in
 *  characters, on several lines where it is one line, or that holds a control character other than a tab or a line
 *  break. It is never cut. */
function keptText(value: string, most: number, isLine: boolean): Outcome<string, TextMalformed, Told> {
  const text = value.trim();
  const fault = (why: TextFault) => refuse("text_malformed", tells(faultTold(why)));
  if (!isText(text)) return fault("not_plain");
  if (!shows(text)) return fault("blank");
  if (isPast(text, most)) return refuse("text_malformed", tells(...overTold([...text].length, most)));
  if (/[^\P{Cc}\t\n\r]/u.test(text)) return fault("not_plain");
  return isLine && /[\n\r\u2028\u2029]/.test(text) ? fault("several_lines") : accept(text);
}
export const wordsOf = (value: string, most: number) => keptText(value, most, false);
/** As `wordsOf`, for a text on one line. */
export const lineOf = (value: string, most: number) => keptText(value, most, true);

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

// What both runtimes give and the language does not declare.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

/** A text's bytes as UTF-8. */
export const utf8 = (text: string): Uint8Array => new TextEncoder().encode(text);
