// The figures this package works by, and values as its rows hold them.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { ViewLimits } from "../contract.ts";

const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;

/** The longest one piece of work is waited for: it then goes on by itself, and what is next is begun. */
export const ANSWER_MS = 8_000;
/** How long one run works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** How long a claim on a piece of work stands: longer than a drawing may take. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM_MS = 20 * MINUTE;
/** How long after a failure that may pass a view is tried again, by how often it failed. */
export const retryAfter = (tries: number): number => Math.min(HOUR, 5 * MINUTE * 2 ** Math.min(tries, 6));
/** How often a view is tried by itself. */
export const TRIES_MOST = 5;
/** How soon file safety is asked again whether a file it is still reading is altered. */
export const JUDGED_AGAIN_MS = MINUTE;

// canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
export const VIEW_LIMITS: ViewLimits = Object.freeze({ pages: 500, textCharacters: 262_144, sheets: 20, cells: 5_000 });

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const written = (value: unknown): string => JSON.stringify(value);
/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");
