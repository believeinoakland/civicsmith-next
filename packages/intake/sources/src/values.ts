// Values as they enter and as rows hold them: words, instants, addresses, and pages of a read.
import { WORDS_MAX } from "@civicsmith/intake-capture";
import { type Instant, type JsonValue, parseInstant } from "@civicsmith/kernel-grammar";
import { readAddress } from "./platform.ts";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** Whether text is not blank and holds at most so many characters. */
export const within = (value: string, most: number): boolean =>
  value.trim() !== "" && (value.length <= most || (value.length <= 2 * most && [...value].length <= most));

/** Whether text is words a person wrote that may be kept here. */
export const said = (value: string): boolean => within(value, WORDS_MAX);

export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const jsonOrNull = <T>(value: unknown): T | null =>
  value === null || value === undefined ? null : json<T>(value);
export const textOrNull = <T extends string = string>(value: unknown): T | null =>
  value === null || value === undefined ? null : (String(value) as T);
export const isSet = (value: unknown): boolean => Number(value) === 1;
export const bit = (value: boolean): 0 | 1 => (value ? 1 : 0);
export const written = (value: unknown): string => JSON.stringify(value);

/** The JSON of a value an op answers. */
export const plain = <T>(value: T): T & JsonValue => value as T & JsonValue;

/** An instant as milliseconds since the epoch. */
export const msOf = (at: string): number => Date.parse(at);

/** The UTC day of an instant, `YYYY-MM-DD`. */
export const dayOf = (at: string): string => new Date(msOf(at)).toISOString().slice(0, 10);

/** Text as an instant no later than now, or `null`. */
export function pastInstant(value: string, now: number): Instant | null {
  const at = parseInstant(value);
  return at.ok && msOf(at.value) <= now ? at.value : null;
}

/** Whether text is a day, `YYYY-MM-DD`, that has begun somewhere on earth: a member west or east of UTC names their
 *  own. */
export function isPastDay(value: string, now: number): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const begins = Date.parse(`${value}T00:00:00Z`);
  return !Number.isNaN(begins) && dayOf(new Date(begins).toISOString()) === value && begins <= now + 14 * HOUR;
}

/** Whether text is a web address anyone could follow. */
export function isWebAddress(value: string): boolean {
  if (!/^https?:\/\/[^\s]+$/i.test(value) || value.length > 4096) return false;
  const read = readAddress(value);
  return read?.hostname.includes(".") === true && read.username === "" && read.password === "";
}

/** How many of a page's items a limit asks for: as capture reads one. */
export const pageLimit = (limit: number, most: number): number =>
  limit > most ? most : Number.isInteger(limit) && limit >= 1 ? limit : 1;

/** How many of a feed's entries a limit asks for. */
export const feedLimit = (limit: number): number => pageLimit(limit, 1000);
