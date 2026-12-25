// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D): Refused<C, D> =>
  ({ ok: false, code, ...detail }) as Refused<C, D>;

/** The value of an outcome that no lawful input can make a refusal; one is a defect and throws. */
export function must<T, C extends string>(outcome: Outcome<T, C, object>, what: string): T {
  if (!outcome.ok) throw new Error(`public-docket: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
