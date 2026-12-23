// The figures acquisition works by, and values as they enter and as rows hold them.
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Instant, instantAt, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { AcquisitionPage, ASSISTANT_READS as Reads } from "../contract.ts";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export const STEP_TRIES = 3;
export const ACQUISITION_PAGE_MAX = 200;
export const REREAD_DOCUMENTS_MAX = 200;
export const NAMES_MAX = 200;
export const TABLE_CELLS_MAX = 2_000;
export const CLEANED_MAX = 20_000;
export const PARTS_MAX = 50;
export const PROBE_CADENCE_DAYS = 30;
/** The longest reason a member writes here, and the longest text of a name stated, in characters. */
export const WORDS_MAX = 2_000;
/** The longest name of an engine, a version, a probe, a decision or a source. */
export const FIELD_MAX = 200;

// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const ASSISTANT_READS: typeof Reads = Object.freeze({
  pages: 5,
  units: 200,
  cells: 2_000,
  items: 50,
  characters: 30_000,
});

/** How long one run of a consumer works before it leaves the rest to the next. */
export const RUN_MS = 20_000;
/** How long a claim on a piece of work stands: longer than a step may take, a worker's reading of a page included. */
// canon:amzw46 — A claim carries its time and expires by itself
export const CLAIM_MS = 15 * MINUTE;
/** How long after each failure that may pass a step is tried again: `STEP_TRIES` tries stand within an hour. */
export const retryAfter = (tries: number): number => (tries <= 1 ? 2 * MINUTE : 15 * MINUTE);
/** How long a document's first reading may go on with nobody told of its end. */
export const LONG_READING_MS = 10 * MINUTE;
/** How long work may wait before it goes ahead of what serves an objective. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export const WAITED_LONG_MS = DAY;

/** The most characters of a document's text its kind's reader is given at once. */
export const CONTENT_CHARS = 4 * 1024 * 1024;
/** The most characters of text one answer to a member holds, or one passage gives. */
export const ANSWER_CHARS = readBounds.reading.answer_bytes.standard;
export const BATCH_UNITS = readBounds.reading.batch_units.standard;
export const ANSWER_CELLS = readBounds.reading.answer_cells.standard;

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const numberOrNull = (value: unknown): number | null =>
  value === null || value === undefined ? null : Number(value);
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const written = (value: unknown): string => JSON.stringify(value);
export const writtenOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : JSON.stringify(value);
/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;
/** A code of another package's, carried where its contract can't be named. */
export const foreign = (code: string): ForeignCode => code as ForeignCode;

/** An instant as milliseconds since the epoch. */
export const msOf = (at: string): number => Date.parse(at);
/** Milliseconds since the epoch as an instant. */
export const at = (ms: number): Instant => instantAt(Math.max(0, ms), "millisecond");

/** Whether a value is text a member wrote that is not blank and holds at most so many characters. */
export const said = (value: string, most: number = WORDS_MAX): boolean =>
  value.trim() !== "" && (value.length <= most || (value.length <= 2 * most && [...value].length <= most));

// ---- pages of a read ----

const limitOf = (limit: number, most: number): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** What one answer may hold: so many items, and so many characters of what the document says. */
export interface Room {
  readonly items: number;
  readonly characters: number;
}

/** The room of one answer to a caller. */
// canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
export const roomFor = (ctx: CallContext, limit: number): Room =>
  ctx.class === "assistant"
    ? { items: limitOf(limit, ASSISTANT_READS.items), characters: ASSISTANT_READS.characters }
    : { items: limitOf(limit, ACQUISITION_PAGE_MAX), characters: ANSWER_CHARS };

/** A page of items taken in order, each kept or passed over, with the place of the last one kept where another
 *  follows it. It ends early rather than hold more characters than its room, and holds one item at least. Nothing says
 *  what was passed over. */
// canon:m3nb22 — A count is a disclosure
export function pageOf<R, T>(
  rows: Iterable<R>,
  room: Room,
  read: (row: R) => T | null,
  place: (row: R) => string,
): AcquisitionPage<T> {
  const items: T[] = [];
  let left = room.characters;
  let last: string | null = null;
  for (const row of rows) {
    const item = read(row);
    if (item === null) continue;
    const size = JSON.stringify(item).length;
    if (items.length === room.items || (items.length > 0 && size > left)) return { items, next: last };
    items.push(item);
    left -= size;
    last = place(row);
  }
  return { items, next: null };
}

/** A position made of whole numbers under a word that says whose it is, so that none is read by another read. */
export const position = (word: string, ...numbers: readonly number[]): string => `${word}.${numbers.join(".")}`;

/** The numbers of a position made under that word, or `null` where it is none of them. */
export function readPosition(value: string, word: string, count: number): readonly number[] | null {
  if (!value.startsWith(`${word}.`)) return null;
  const parts = value.slice(word.length + 1).split(".");
  const numbers = parts.map(Number);
  return parts.length === count && parts.every((part) => /^-?\d{1,16}$/.test(part)) ? numbers : null;
}
