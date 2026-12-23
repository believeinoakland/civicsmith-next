// The figures operations works by, and values as rows hold them and as pages give them.
import { type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const REASON_MAX = 2000;
export const OPERATIONS_PAGE_MAX = 200;
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export const FREQUENCIES: readonly C.Frequency[] = Object.freeze([
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "per_meeting",
]);
export const INTERVAL_HOURS = Object.freeze({ hourly: 1, daily: 24, weekly: 168, monthly: 720 });
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export const REMOVAL_WINDOW_HOURS = 24;
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
export const QUIET_LOOKS = 10;
export const STANDING_LIMITS = Object.freeze({
  titleChars: 200,
  descriptionChars: 2000,
  requestAddresses: 10,
  scopePrefixes: 20,
  listingPages: 10,
  terms: 20,
  termChars: 200,
  paths: 20,
  formats: 10,
  fetchesPerRun: 100,
  backlog: 1000,
  matchedChars: 2048,
} as const);
export const SILENT_RUNS = 4;
export const YIELD_ANOMALY = Object.freeze({ runsBefore: 4, over: 8, times: 3, least: 5, noneFrom: 2 } as const);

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

/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");
export const msOf = (instant: string): number => Date.parse(instant);

/** When what waits since an instant is next asked about where no feed tells of it: the longer it has waited, the less
 *  often, from ten minutes to a day. */
export const nextCheck = (now: number, since: number): number =>
  now + Math.min(Math.max(now - since, 10 * MINUTE), DAY);

/** What shows nothing: white space, controls and invisible marks. */
const UNSEEN = /[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu;

/** Whether a text shows something, is whole, and holds at most so many characters. */
export const said = (value: string, most: number): boolean =>
  value.length <= most && !/\p{Cs}/u.test(value) && value.replace(UNSEEN, "") !== "";

/** A limit as every read takes one. */
export const limitOf = (limit: number, most = OPERATIONS_PAGE_MAX): number =>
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
