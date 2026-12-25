// The figures file safety works by, and values as they enter and as rows hold them.
import { type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { SafetyPage, ViewLimits } from "../contract.ts";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
// canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
export const WEEK = 7 * DAY;

/** The longest one piece of work is waited for: it then goes on by itself, and what is next is begun. */
export const ANSWER_MS = 8_000;
/** The longest a member who opens a file waits for the scan made first. */
export const OPENING_MS = 5_000;
/** How long one run works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** How long of that is given first to reading stored files whole. */
export const READ_MS = RUN_MS / 4;
/** The most bytes read of a file at once: a file that holds no more is read whole within a member's or a package's own
 *  call, and any other by `file-scan`, piece after piece. */
export const PIECE_BYTES = 8 * 1_048_576;
/** How soon after a file too large for one call was read whole `file-scan` doesn't read it again, whoever asks, so that
 *  asking again and again costs one reading in this time and no more. */
export const READ_REST_MS = 15 * MINUTE;
/** How long a claim on a piece of work stands: longer than a drawing or a scan may take. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM_MS = 20 * MINUTE;
/** How long after a failure that may pass a thing is tried again, by how often it failed. */
export const retryAfter = (tries: number): number => Math.min(HOUR, 5 * MINUTE * 2 ** Math.min(tries, 6));
/** How often a view or a copy is tried by itself. */
export const TRIES_MOST = 5;
/** How often a list is fetched anew, and signatures are asked for while there are none. */
export const LIST_MS = 6 * HOUR;
/** How soon after its last look the scanner is not asked for new signatures. */
export const SIGNATURES_REST_MS = 15 * MINUTE;

/** The longest reason a member writes here, in characters. */
export const WORDS_MAX = 2000;
/** The most items one page of a read holds. */
export const SAFETY_PAGE_MAX = 200;
export const MONTHLY_BUDGET = Object.freeze({ usual: 900, least: 1, most: 100_000 } as const);
// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export const VIEW_LIMITS: ViewLimits = Object.freeze({ pages: 500, textCharacters: 262_144, sheets: 20, cells: 5_000 });

/** Whether a value is text a member wrote that is not blank and holds at most `WORDS_MAX` characters. */
export const said = (value: string): boolean =>
  value.trim() !== "" &&
  (value.length <= WORDS_MAX || (value.length <= 2 * WORDS_MAX && [...value].length <= WORDS_MAX));

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const written = (value: unknown): string => JSON.stringify(value);
/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;

/** An instant as milliseconds since the epoch. */
export const msOf = (at: string): number => Date.parse(at);
/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");
/** An instant another program stated, in the form the record writes, or `null` where it states none. */
export const restated = (stated: string | null): Instant | null => {
  const ms = stated === null ? Number.NaN : Date.parse(stated);
  return Number.isFinite(ms) ? at(ms) : null;
};
/** The calendar month an instant is in, by UTC. */
export const monthOf = (ms: number): string => new Date(ms).toISOString().slice(0, 7);

const pageLimit = (limit: number): number =>
  limit > SAFETY_PAGE_MAX ? SAFETY_PAGE_MAX : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** A page of items taken in order, each kept or passed over, with the place of the last one kept where another
 *  follows it. Nothing says what was passed over. */
// canon:m3nb22 — A count is a disclosure
export function pageOf<R, T>(
  rows: Iterable<R>,
  limit: number,
  read: (row: R) => T | null,
  place: (row: R) => string,
): SafetyPage<T> {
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

/** The rows that follow the one at a place, or `null` where none is there. */
export function rowsAfter<R>(rows: readonly R[], after: string | null, place: (row: R) => string): readonly R[] | null {
  if (after === null) return rows;
  const found = rows.findIndex((row) => place(row) === after);
  return found < 0 ? null : rows.slice(found + 1);
}
