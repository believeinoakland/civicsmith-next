// The figures following works by, and values as rows hold them and as pages give them.
import { type Id, type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import { INTERVAL_HOURS, OPERATIONS_PAGE_MAX, REASON_MAX } from "@civicsmith/slice-standing-acts";
import type { FollowCadence } from "../contract.ts";

export const SECOND = 1000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
export const WEEK = 7 * DAY;

export { REASON_MAX };

export const FOLLOW_LIMITS = Object.freeze({
  identifierChars: 100,
  keyChars: 200,
  listings: 10,
  prefixes: 20,
} as const);
export const SECOND_LOOK_NOTE_MAX = 500 as const;

export const CADENCES: readonly FollowCadence[] = Object.freeze(["daily", "weekly", "monthly"]);
/** How long a cadence lasts. */
// canon:3sh80y — The cadence vocabulary is closed, and an unknown value in a degraded record is treated as monthly
export const everyMs = (cadence: string): number =>
  INTERVAL_HOURS[CADENCES.find((one) => one === cadence) ?? "monthly"] * HOUR;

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
export const limitOf = (limit: number, most: number = OPERATIONS_PAGE_MAX): number =>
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
