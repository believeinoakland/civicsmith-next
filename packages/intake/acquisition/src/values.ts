// Every bound and wait of the package; the makers of the shared result shapes; and the readers of values from outside.
// Pure.
import { platformFigures, readBounds } from "@civicsmith/found-runtime-limits";
import { type Accepted, type JsonValue, type Outcome, type Refused, sha256 } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";

// ---- what the contract exports ----

export const WHAT_IS_READ: typeof C.WHAT_IS_READ = Object.freeze({
  always: Object.freeze(["profile", "text", "content"] as const),
  whenAsked: Object.freeze(["cells", "names", "dates", "agenda_files"] as const),
});
export const STEP_TRIES = 3;
export const ACQUISITION_PAGE_MAX = 200;
export const ASSISTANT_READS = Object.freeze({
  pages: 5,
  units: 200,
  cells: 2_000,
  items: 50,
  characters: 30_000,
} as const);
export const REREAD_DOCUMENTS_MAX = 200;
export const NAMES_MAX = 200;
export const TABLE_CELLS_MAX = 2_000;
export const CLEANED_MAX = 20_000;
export const PARTS_MAX = 50;
export const PROBE_CADENCE_DAYS = 30;

// ---- time, in milliseconds ----

export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
/** How long a step waits after its first failure and after its second: the third try ends within the hour. */
export const STEP_WAITS: readonly [number, number] = [5 * MINUTE, 25 * MINUTE];
/** How long a claim lasts: longer than the platform lets an alarm's firing run, which is a quarter of an hour. */
export const CLAIM_TERM = 20 * MINUTE;
/** How long a run goes on taking up work, and a turn beginning steps. What was begun by then ends. */
export const RUN_TIME = MINUTE;
/** How long a first reading may go on before who brought the document in is told that it ended. */
export const TOOK_LONG = 10 * MINUTE;
/** What has waited longer goes before whatever the rest serves. */
export const WAITED_LONG = DAY;

// ---- how much at once ----

/** The most pieces of work one run takes up. */
export const TURNS_MAX = 20;
/** The most rows a run weighs the order of; what waits behind them has waited less long. */
export const WEIGHED_MAX = 1_000;
/** The most units one transaction lands, and one call of the index is given. */
export const BATCH_UNITS = readBounds.reading.batch_units.standard;
/** The most bytes one transaction lands, the saved state of a reading among them. */
export const BATCH_BYTES = platformFigures.landBatchBytes;
/** The most characters (UTF-16 units) one row holds of a long value: at most three bytes each, well under the
 *  megabyte that every published figure for a value allows. */
export const PART_CHARACTERS = 250_000;
/** The longest text a unit's own row holds: a longer one, as of a picture full of words, is held in parts. */
export const UNIT_CHARACTERS = readBounds.reading.unit_chars.standard;
/** The most bytes of text one answer to a member carries, and one passage. */
export const ANSWER_BYTES = readBounds.reading.answer_bytes.standard;
export const ANSWER_CELLS = readBounds.reading.answer_cells.standard;
/** The most a kind's reader is given of a document's text, in characters. A register, JSON or cells over it are not cut. */
export const KIND_CHARACTERS = readBounds.capture.profile_text_bytes.standard;
/** The most references, facts or memberships one call of an op above takes. */
export const GIVEN_MAX = 500;
/** The most rows one call of a search passes over; the position it stops at reads on. */
export const PASSED_MAX = 2_000;

// ---- how long a text may be ----

/** The longest reason or justification of a member's, in characters (Unicode code points). */
export const REASON_MAX = 2_000;
/** The longest key, label, quote or text of a fact in a name proposed or stated. */
export const NAME_TEXT_MAX = 2_000;
/** The longest engine, version, probe, source or decision of a measurement. */
export const MEASUREMENT_TEXT_MAX = 200;
/** The most characters of JSON that the facts of one name take (`names_malformed`), and a measurement's inputs, or its
 *  scores (`arguments_malformed`). */
export const FACTS_CHARACTERS = 64 * 1024;
export const SCORES_CHARACTERS = 256 * 1024;

// ---- results ----

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. It names the code and never what was
 *  given, which may be a document's words. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`acquisition: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- values from outside ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A value of JSON, nested no deeper than any value here has cause to. */
export const json: Check = (value) => isJson(value, 0);
const isJson = (value: unknown, depth: number): boolean => {
  if (value === null || typeof value === "boolean" || number(value) || text(value)) return true;
  if (typeof value !== "object" || depth > 32) return false;
  if (Array.isArray(value)) return value.every((one) => isJson(one, depth + 1));
  const plain = Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null;
  return plain && Object.entries(value).every(([key, one]) => text(key) && isJson(one, depth + 1));
};
export const jsonObject: Check = (value) => isObject(value) && json(value);
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** A list of any length: how many it may hold is the act's to judge, with a code of its own. */
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
/** An object of exactly the fields named, and of those of `may` that it states. */
export const fields =
  (must: Readonly<Record<string, Check>>, may: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(must, key) || Object.hasOwn(may, key)) &&
    Object.entries(must).every(([key, check]) => Object.hasOwn(value, key) && check(value[key])) &&
    Object.entries(may).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key]));
export type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(must: Readonly<Record<string, Check>>, may: Readonly<Record<string, Check>> = {}): Parser<A> =>
  (input) =>
    fields(must, may)(input) ? accept(input as A) : refuse("arguments_malformed");
export const purpose: Check = fields({ question: orNull(text), project: orNull(text) });

/** A text a member wrote, in Unicode's composed form, the space around it dropped; `null` for one that shows nothing,
 *  is longer than `most` characters or can't be kept. It is never cut. */
export function wordsOf(value: string, most: number): string | null {
  const words = value.trim().normalize("NFC");
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(words);
  return shows && [...words].length <= most && text(words) ? words : null;
}
export const limitOf = (value: number, most: number = ACQUISITION_PAGE_MAX): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

/** How many bytes a text takes in UTF-8. */
export function bytesIn(value: string): number {
  let bytes = 0;
  for (let i = 0; i < value.length; i += 1) {
    const unit = value.charCodeAt(i);
    // Each half of a surrogate pair is counted as two of the four bytes of its character.
    bytes += unit < 0x80 ? 1 : unit < 0x800 || (unit >= 0xd800 && unit <= 0xdfff) ? 2 : 3;
  }
  return bytes;
}
/** The words a name is found by: cut at whatever is no letter, mark or digit, in one form and whatever their case. An
 *  accent counts. Used of the names kept and of the words asked for alike. */
export const foldedWords = (value: string): readonly string[] => [
  ...new Set(
    value
      .normalize("NFKC")
      .toLowerCase()
      .split(/[^\p{L}\p{M}\p{N}]+/u)
      .filter((word) => word !== ""),
  ),
];
/** JSON as it is stored; `undefined` fields are absent, as `kernel/grammar`'s canonical form asks. */
export const plain = <T>(value: T): JsonValue => JSON.parse(JSON.stringify(value)) as JsonValue;
export const digestOf = (value: string): string => sha256(value);
