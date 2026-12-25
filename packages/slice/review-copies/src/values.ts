// Readers of values from outside and from rows. Pure.
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const isText = (value: unknown): value is string => typeof value === "string" && !/\p{Cs}/u.test(value);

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
