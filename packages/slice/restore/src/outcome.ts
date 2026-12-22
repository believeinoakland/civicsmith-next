// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string>(code: C): Refused<C> => ({ ok: false, code });

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T, C extends string>(outcome: Outcome<T, C, object>, what: string): T {
  if (!outcome.ok) throw new TypeError(`restore: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
