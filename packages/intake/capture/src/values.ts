// Values as they enter and as rows hold them: words, instants, the places pages of a read go on from, and plain JSON.
import { type Instant, type JsonValue, parseInstant } from "@civicsmith/kernel-grammar";
import type { CapturePage } from "../contract.ts";

/** The longest words a member writes with any act here, in characters. */
export const WORDS_MAX = 2000;

/** The most items one page of a read holds. */
export const CAPTURE_PAGE_MAX = 200;

/** Whether a value is text a member wrote that is not blank and holds at most `WORDS_MAX` characters. */
export const said = (value: string): boolean =>
  value.trim() !== "" &&
  (value.length <= WORDS_MAX || (value.length <= 2 * WORDS_MAX && [...value].length <= WORDS_MAX));

export const saidOrNull = (value: string | null): boolean => value === null || said(value);

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null => (value === null ? null : json<T>(value));
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
/** Whether a column that holds 1, 0 or nothing says yes, no or neither. */
export const flagOf = (value: unknown): boolean | null => (value === null ? null : Number(value) === 1);
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const written = (value: unknown): string => JSON.stringify(value);

/** An instant as milliseconds since the epoch. */
export const msOf = (at: Instant | string): number => Date.parse(at);

/** Whether a text is an instant no later than the one given. */
export function isPast(value: string, now: number): boolean {
  const at = parseInstant(value);
  return at.ok && msOf(at.value) <= now;
}

/** A limit as every read takes one. */
export const pageLimit = (limit: number): number =>
  limit > CAPTURE_PAGE_MAX ? CAPTURE_PAGE_MAX : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** One line of at most as many characters as the record takes for a reason; the words themselves are kept here whole. */
export function oneSentence(words: string): string {
  const line = words.replace(/\s+/gu, " ").trim();
  return line.length <= 500 ? line : `${[...line].slice(0, 240).join("")}…`;
}

/** A page of items taken in order, each kept or passed over, with the place of the last one kept where another
 *  follows it. Nothing says what was passed over. */
// canon:m3nb22 — A count is a disclosure
export function pageOf<R, T>(
  rows: Iterable<R>,
  limit: number,
  read: (row: R) => T | null,
  place: (row: R) => string,
): CapturePage<T> {
  const most = pageLimit(limit);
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

/** The JSON of a value an op answers, its absent fields left out. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;
