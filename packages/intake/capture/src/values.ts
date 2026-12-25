// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, type Instant, instantAt, type Refused } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`capture: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

/** Whether words hold something a reader sees, are at most so long, and can be kept: no half of a surrogate pair has a
 *  form in UTF-8. */
export const isWords = (value: string, most: number): boolean =>
  /[^\s\p{Cc}\p{Cf}]/u.test(value) && [...value].length <= most && !/\p{Cs}/u.test(value);
/** Whether they are so and stand on one line. */
export const isLine = (value: string, most: number): boolean =>
  isWords(value, most) && !/[\p{Cc}\u2028\u2029]/u.test(value);

/** An instant in the one precision by which rows are put in order: two of unlike precision don't compare as text. */
export const inOrder = (at: Instant): Instant => instantAt(Date.parse(at), "millisecond");
