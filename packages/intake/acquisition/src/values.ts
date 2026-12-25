// Makers of the shared result shapes, and readers of what a foundation or the kernel makes. Pure.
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
  if (!outcome.ok) throw new TypeError(`acquisition: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** An instant in the one precision that rows here are ordered by. */
export const instantOf = (milliseconds: number): Instant => instantAt(milliseconds, "millisecond");
export const ordered = (at: Instant): Instant => instantOf(Date.parse(at));
/** The instant so many milliseconds after another. */
export const after = (at: Instant, milliseconds: number): Instant => instantOf(Date.parse(at) + milliseconds);
