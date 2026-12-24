// The figures registers works by, and values as rows hold them and as pages give them.

import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { REASON_MAX } from "@civicsmith/slice-standing-acts";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

export { REASON_MAX };

/** The most kept in one file, in bytes: the published limit of a spreadsheet. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export const KEPT_FILE_MAX: number = boundOf("workbook", "bytes");
/** The most rows one kept file holds, so that its index is made within a Worker's memory. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const KEPT_ROWS_MAX = 100_000;

export const REGISTERS_PAGE_MAX = 200 as const;
export const ROWS_ANSWER_MAX = 4_194_304 as const;
export const REGISTER_LIMITS = Object.freeze({
  nameChars: 200,
  headingChars: 200,
  columns: 500,
  files: 200,
  rowBytes: 1_048_576,
} as const);
/** The most characters of one record of a source, whatever its columns, so that a mark left open is no whole file. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const RECORD_CHARS = 8_388_608;
export const FILTER_LIMITS = Object.freeze({ entries: 200, entryChars: 200 } as const);

/** The most of a file read in one go, where its source serves it only whole or its form can only be read whole. */
export const ONE_GO_MAX = 50_000_000;
/** How long a run works before it leaves the rest to the next, and how long its claim holds. */
export const RUN_MS = 15 * SECOND;
export const CLAIM_MS = 15 * MINUTE;
/** How long an answer to a fetch is waited for. */
export const ANSWER_MS = 30 * SECOND;
/** The most bytes of a source taken in one stretch. */
export const STRETCH_BYTES = 33_554_432;
/** The most bytes of rows set aside in one piece as a file arrives. */
export const PIECE_BYTES = 8_388_608;
export const PLAN_KEPT = WEEK;

/** How many documents another package answers about at once. */
export const AT_ONCE = 200;

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const written = (value: unknown): string => JSON.stringify(value);
export const writtenOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : JSON.stringify(value);
export const isSet = (value: unknown): boolean => Number(value) === 1;
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;
export const idOf = <P extends string = string>(value: unknown): Id<P> => String(value) as Id<P>;

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");
export const msOf = (instant: string): number => Date.parse(instant);

/** The earliest of the times that are held, or `null`. */
export const sooner = (...times: readonly (number | null)[]): number | null => {
  const held = times.filter((one) => one !== null);
  return held.length === 0 ? null : Math.min(...held);
};

/** When what waits since an instant is next asked about where no feed tells of it: the longer it has waited, the less
 *  often, from ten minutes to a day. */
export const nextCheck = (now: number, since: number): number =>
  now + Math.min(Math.max(now - since, 10 * MINUTE), DAY);

/** What shows nothing: white space, controls and invisible marks. */
const UNSEEN = /[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu;

/** Whether a text shows something, is whole, and holds at most so many characters. */
export const said = (value: string, most: number): boolean =>
  value.length <= most && !/\p{Cs}/u.test(value) && value.replace(UNSEEN, "") !== "";

/** Whether a text shows something and stands on one line. */
export const isLine = (value: string, most: number): boolean =>
  said(value, most) && !/[\n\r\u2028\u2029\v\f\u0085]/.test(value);

/** A limit as every read takes one. */
export const limitOf = (limit: number, most: number = REGISTERS_PAGE_MAX): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** A page of what is read in order, each item kept or passed over, with the place of the last one kept where another
 *  that is kept follows it. Nothing says what was passed over. */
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

/** The values in lists of at most so many. */
export function* inBatches<T>(values: readonly T[], size = AT_ONCE): Generator<readonly T[]> {
  for (let from = 0; from < values.length; from += size) yield values.slice(from, from + size);
}
