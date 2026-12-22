// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

/** A refusal, with what its case can say beside the code. */
export const refuse = <C extends string, D extends object = Record<never, never>>(
  code: C,
  detail: D = {} as D,
): Refused<C, D> => ({ ok: false, code, ...detail }) as Refused<C, D>;

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. It names no value, since one here
 *  may be a source's. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`sources: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
