// The figures this package works by, and values as they enter and as rows hold them.
import { type Instant, instantAt, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { PositionMalformed } from "@civicsmith/slice-find";
import type { StandingPage } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

export const STANDING_LIMITS = Object.freeze({ words: 2_000, running: 50, known: 10_000, news: 500 } as const);
export const STANDING_KEPT_DAYS = 30;

const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;

/** How long a claim holds: longer than the platform lets a run go on. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM = 15 * MINUTE;
/** How long after a close that failed it is asked again. */
export const CLOSE_AGAIN = 60 * MINUTE;

/** The most pages of a search one run asks for, and the most of those for one question, so that one with much to go
 *  through leaves room for the rest. The platform's clock stands still while a program works, so no run can tell its
 *  own length. */
export const RUN_STEPS = 40;
export const QUESTION_STEPS = 10;
/** The most pages the member's own act asks for before it leaves the rest to the alarm. */
export const ACT_STEPS = 3;
/** How many pieces of news one run hands to the reader, and how many rows of upkeep one run settles, of each kind. */
export const HANDED_AT_ONCE = 10;
export const UPKEEP_AT_ONCE = 50;
/** How often one look may start again, its place having been lost, before it is given up until the next day. */
export const RESTARTS = 3;

/** The most a page of any read here holds. */
export const PAGE_MAX = 100;
/** How many things one page of news judges before it is given with what it has. What the caller sees nothing of is not
 *  counted: a page cut short by it would tell of it. `STANDING_LIMITS` alone bounds that. */
// canon:m3nb22 — A count is a disclosure
export const JUDGED_MAX = 5_000;

/** The longest ask that is kept, in characters of JSON: far past any whose parts are each within their bound. */
export const ASK_MAX = 100_000;

/** The reader's word for a reading that ended before it answered. It alone says nothing of the next: by every other the
 *  assistant no longer reads for the question. It is also what is said here of news no reading was begun on. */
export const READING_ENDED = "reading_ended" as string as ForeignCode;

export const parsed = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const written = (value: unknown): string => JSON.stringify(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const isSet = (value: unknown): boolean => Number(value) === 1;
/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;

/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");

/** What shows nothing: white space, controls and invisible marks. */
const UNSEEN = /[\s\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}\u2800]/gu;
/** What no text holds: half a character, and a control but the ends of lines and the tab. */
const NO_TEXT = /\p{Surrogate}|(?![\t\n\r])\p{Cc}/u;

/** Whether a text shows something, is text throughout, and holds at most so many characters. */
export const isSaid = (value: string, most: number): boolean =>
  value.length <= 2 * most && [...value].length <= most && !NO_TEXT.test(value) && value.replace(UNSEEN, "") !== "";

/** The values in lists of at most so many. */
export function* inBatches<T>(values: readonly T[], size: number): Generator<readonly T[]> {
  for (let from = 0; from < values.length; from += size) yield values.slice(from, from + size);
}

// ---- pages ----

/** Where a row stands in a read, the last first: when, and its id, which tells two of one instant apart. */
export type Place = { readonly ms: number; readonly id: string };
/** The place after which a read begins: nothing is later than this one. */
export const FIRST: Place = { ms: Number.MAX_SAFE_INTEGER, id: "" };

const PLACE = /^(\d{1,15})\.([A-Za-z0-9-]{1,64})$/;
export const placed = ({ ms, id }: Place): string => `${ms}.${id}`;
export function placeOf(after: string | null): Outcome<Place, PositionMalformed> {
  if (after === null) return accept(FIRST);
  const [, ms, id] = PLACE.exec(after) ?? [];
  return ms === undefined || id === undefined ? refuse("position_malformed") : accept({ ms: Number(ms), id });
}

export const limitOf = (limit: number, most = PAGE_MAX): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** The first items of a list, with the place of the last where more follow. */
export function pageOf<R, T>(
  rows: readonly R[],
  limit: number,
  read: (row: R) => T,
  place: (row: R) => Place,
): StandingPage<T> {
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return { items: page.map(read), next: rows.length > page.length && last !== undefined ? placed(place(last)) : null };
}
