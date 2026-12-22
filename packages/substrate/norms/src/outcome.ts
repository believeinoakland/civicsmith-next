// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D): Refused<C, D> =>
  ({ ok: false, code, ...detail }) as Refused<C, D>;

/** The refusal of a position never made, as the reads registered with `kernel/dimension` give it. */
export const POSITION_MALFORMED = "position_malformed" as ForeignCode;

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`norms: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
