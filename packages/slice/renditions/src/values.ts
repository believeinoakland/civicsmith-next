// The figures renditions works by, and values as they enter and as rows hold them.
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";

export const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;

export const TRANSLATED_MAX = 20_000;
export const MARK_AREAS_MAX = 100;
/** The longest reason a member writes here, in characters. */
const WORDS_MAX = 2_000;

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const written = (value: unknown): string => JSON.stringify(value);
export const writtenOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : JSON.stringify(value);
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const isSet = (value: unknown): boolean => Number(value) === 1;
/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;

/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");

/** Whether a value is text a member wrote that is not blank and is no longer than a reason is, one character outside the
 *  first plane counted once. */
export const said = (value: string): boolean =>
  value.trim() !== "" &&
  (value.length <= WORDS_MAX || (value.length <= 2 * WORDS_MAX && [...value].length <= WORDS_MAX));
