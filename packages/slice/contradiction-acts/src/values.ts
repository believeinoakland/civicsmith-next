// Small helpers for what is read from outside or from a row.
import { type Id, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";

export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
export const isText = (value: unknown): value is string => typeof value === "string";

export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
/** A value of a contract's shape as the plain JSON it is. */
export const plain = <T extends JsonValue = JsonValue>(value: unknown): T => value as T;
/** A value read from outside as a contract's type holds it: the same value, its brands kept. */
export const asData = <T>(value: unknown): T => value as T;
/** The digest two texts share when a reader would call them the same words. */
export const wordsKey = (words: string): string => sha256(words.normalize("NFC").trim().replace(/\s+/g, " "));
