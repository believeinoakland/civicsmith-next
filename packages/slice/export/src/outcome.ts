// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string>(code: C): Refused<C> => ({ ok: false, code });

/** A refusal that tells more than its code. */
export const refuseWith = <C extends string>(
  code: C,
  ...facts: readonly RefusalFact[]
): Refused<C> & { readonly facts: readonly RefusalFact[] } => ({ ok: false, code, facts });

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`export: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
