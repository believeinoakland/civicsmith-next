// Makers of the shared result shapes, the lengths of time this package goes by, and readers of a row's values. Pure.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";
import type { Row, SqlValue } from "@civicsmith/kernel-store";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`captured files: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

const MINUTE = 60_000;
export const DAY = 24 * 60 * MINUTE;
/** How long a file begun and not finished is kept after its last part. */
export const UNFINISHED = 8 * DAY;
// canon:amzw46 — A claim carries its time and expires by itself
/** A claim's term, longer than the platform lets one call go on; and so how long a put that was cut off may still land. */
export const TERM = 15 * MINUTE;
/** How long a consumer rests once the files could not be reached. */
export const REST = 5 * MINUTE;

export const textOrNull = (value: SqlValue | undefined): string | null =>
  value === null || value === undefined ? null : String(value);
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

export type { Row };
