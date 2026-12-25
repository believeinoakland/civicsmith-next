// The figures find works by, and values as they enter and as rows hold them.
import { type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { utf8 } from "./platform.ts";

export const DOCUMENTS_NAMED_MAX = 200;
export const HITS_MAX = 200;
export const ASSISTANT_HITS_MAX = 50;
export const QUERY_MAX = 2_000;
export const NARROWED_MAX = 1_000;
export const EXCERPT_MAX = 300;
export const TALLY_MAX = 1_000;
export const VALUES_MAX = 100;
export const TERM_MAX = 200;
export const FIND_DOCUMENTS_MAX = 50;
export const SELECTION_TERM_SECONDS = 300;
export const SELECTION_ITEMS_MAX = 10_000;
export const SELECTIONS_MAX = 32;

/** The most documents another package answers for at once. */
export const DOCUMENTS_AT_ONCE = 200;
/** The most parts of a query that one statement of the index carries, and the most ways that parts which can each be
 *  met in several may come to together. */
// canon:3qjs2b — A query needing more arms than one statement allows is refused, with the reason
export const PARTS_MAX = 200;
export const WAYS_MAX = 64;

/** How many other holders of the same data one answer goes through: each has its words looked at, and once more for every
 *  document on the page that holds the same. */
export const HOLDERS_LOOKED = 400;

/** How many things of a lane one look goes through, and the most text it reads of them, in characters. */
// canon:13fwm1 — The tally is bounded and publishes its bound
export const LOOK_THINGS = 2_000;
export const LOOK_CHARS = 12_000_000;
/** How many looks one page takes before it is given with what it has; a count; and a selection of everything. */
export const PAGE_LOOKS = 3;
export const COUNT_LOOKS = 10;
export const SELECTION_LOOKS = 40;
/** How many pages of an owner's records are read to say which documents a look is narrowed to, and how many to say
 *  which of the documents gone through a record rests on that meets what is asked. */
export const NARROWING_PAGES = 10;
export const JUDGING_PAGES = 100;
/** The most of the changes the call may see that are read from the record itself. */
export const FRESH_MAX = 1_000;

/** The most bytes of an item that the index keeps in a row: the store takes 2,098,176 of them. */
export const KEPT_BYTES = 2_000_000;
/** How much of a text things are put in order by, in characters. */
export const ORDER_CHARS = 1_000;
/** The most characters of the ids that a statement is told to leave out. */
export const LEFT_OUT_CHARS = 1_000_000;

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

/** A limit as every read takes one: at most `most`, and one where it is no positive whole number. */
export const limitOf = (limit: number, most: number): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** Items in groups of at most so many. */
export function* inGroups<T>(items: readonly T[], size: number): Generator<readonly T[]> {
  for (let from = 0; from < items.length; from += size) yield items.slice(from, from + size);
}

/** What a text is ordered by: its beginning, cut between two characters, as the engine's `substr` cuts it. */
export const orderedBy = (text: string): string =>
  text.length <= ORDER_CHARS ? text : [...text.slice(0, 2 * ORDER_CHARS)].slice(0, ORDER_CHARS).join("");

/** Whether some texts together take at most so many bytes. */
export function fitIn(bytes: number, ...texts: readonly string[]): boolean {
  if (texts.reduce((sum, { length }) => sum + 3 * length, 0) <= bytes) return true;
  return texts.reduce((sum, text) => sum + utf8(text).length, 0) <= bytes;
}

/** The start of a text, at most so long and never ending in half a character. */
export function headOf(text: string, most: number): string {
  if (text.length <= most) return text;
  const last = text.charCodeAt(most - 1);
  return text.slice(0, last >= 0xd800 && last <= 0xdbff ? most - 1 : most);
}

/** The order the storage engine puts texts in: by character, one outside the first plane after every other. */
export function byText(a: string, b: string): number {
  const least = Math.min(a.length, b.length);
  for (let n = 0; n < least; n++) {
    const [x, y] = [a.charCodeAt(n), b.charCodeAt(n)];
    if (x === y) continue;
    const [isHigh, isHighToo] = [x >= 0xd800 && x <= 0xdfff, y >= 0xd800 && y <= 0xdfff];
    return isHigh === isHighToo ? x - y : isHigh ? 1 : -1;
  }
  return a.length - b.length;
}
