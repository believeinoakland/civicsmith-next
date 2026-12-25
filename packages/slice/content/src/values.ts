// The figures content works by, and values as they enter and as rows hold them.
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import { instantAt } from "@civicsmith/kernel-grammar";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

export const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const CONTENT_PAGE_MAX = 200;
export const KEPT_WORDS_MAX = 100_000;
export const TYPING_MAX = 100_000;
export const OBSERVATION_MAX = 100_000;
export const AROUND_MAX = 300;
export const NEWER_COMPARED_MAX = 20;
export const SIMILAR_AT = 0.7;

/** The longest reason, or account of what was compared, that a member writes here, in characters. */
export const WORDS_MAX = 2_000;
/** The most characters of a passage the assistant is given at once. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const ASSISTANT_CHARS = 30_000;
/** The longest place, as JSON: longer than any a reader makes. */
export const PLACE_CHARS_MAX = 10_000;
/** The most one page of a feed holds. */
export const FEED_MOST = 1_000;

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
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

/** Whether text holds at most so many characters, one outside the first plane counted once. */
export const within = (value: string, most: number): boolean =>
  value.length <= most || (value.length <= 2 * most && [...value].length <= most);
/** Whether a value is text a member wrote that is not blank and holds at most so many characters. */
export const said = (value: string, most: number = WORDS_MAX): boolean => value.trim() !== "" && within(value, most);
/** Whether words can be a reason that the record keeps, where it can't be cut later, so it begins with no address. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const isRecordReason = (value: string): boolean => said(value) && !beginsWithAddress(value);

/** Whether a typing or an account is not blank, and is no longer than what is kept with a piece, as that is counted. */
export const isKeepable = (value: string, most: number): boolean => value.trim() !== "" && value.length <= most;

/** The start of a text, at most so long and never ending in half a character. */
export function headOf(text: string, most: number): string {
  if (text.length <= most) return text;
  const last = text.charCodeAt(most - 1);
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? most - 1 : most);
}

/** A limit as every read takes one: at most `most`, and one where it is no positive whole number. */
export const limitOf = (limit: number, most: number = CONTENT_PAGE_MAX): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** A page of items taken in order, each kept or passed over, with the place of the last one kept where another that is
 *  kept follows it. Nothing says what was passed over. */
// canon:m3nb22 — A count is a disclosure
export function pageOf<R, T>(
  rows: Iterable<R>,
  limit: number,
  read: (row: R) => T | null,
  place: (row: R) => string,
): { readonly items: readonly T[]; readonly next: string | null } {
  const most = limitOf(limit);
  const items: T[] = [];
  let last: string | null = null;
  for (const row of rows) {
    const item = read(row);
    if (item === null) continue;
    if (items.length === most) return { items, next: last };
    items.push(item);
    last = place(row);
  }
  return { items, next: null };
}
