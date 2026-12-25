// The figures this package works by, and values as they enter and as rows hold them.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

/** The longest one piece of work is waited for: it then goes on by itself, and what is next is begun. */
export const ANSWER_MS = 8_000;
/** How long what a tool is asked for is put off while it is asked. One still being asked for then is
 *  joined, not asked for again. */
export const CLAIM_MS = 5 * MINUTE;
/** How long one run works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** How long a sealed key that no tool names may be of an adding still under way. */
export const ADDING_MS = 20 * MINUTE;
/** How long after a failure that may pass a thing is tried again, by how often it failed. */
export const retryAfter = (tries: number): number => Math.min(HOUR, 5 * MINUTE * 2 ** Math.min(tries, 6));
/** How often a list is fetched anew. */
export const LIST_MS = 6 * HOUR;
/** How long after its end the figures of an hour are still sent, being as long as file safety keeps its own. */
export const FIGURES_SENT_MS = 48 * HOUR;

/** The most items one page of a producer's holds. */
const PAGE_MAX = 200;
export const MONTHLY_BUDGET = Object.freeze({ usual: 900, least: 1, most: 100_000 } as const);

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const written = (value: unknown): string => JSON.stringify(value);

/** An instant as milliseconds since the epoch. */
export const msOf = (at: string): number => Date.parse(at);
/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");
/** The calendar month an instant is in, by UTC. */
export const monthOf = (ms: number): string => new Date(ms).toISOString().slice(0, 7);

/** A page of items taken in order, with the place of the last one where another follows it. */
export function pageOf<R, T>(
  rows: readonly R[],
  limit: number,
  read: (row: R) => T,
  place: (row: R) => string,
): { readonly items: readonly T[]; readonly next: string | null } {
  const most = limit > PAGE_MAX ? PAGE_MAX : Number.isInteger(limit) && limit >= 1 ? limit : 1;
  const [taken, last] = [rows.slice(0, most), rows[most - 1]];
  return { items: taken.map(read), next: rows.length > most && last !== undefined ? place(last) : null };
}
