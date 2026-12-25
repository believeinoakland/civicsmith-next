// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D): Refused<C, D> =>
  ({ ok: false, code, ...detail }) as Refused<C, D>;

/** What a refusal tells its caller of the argument it is about: its name. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export const aboutField = (field: string): { readonly facts: readonly RefusalFact[] } => ({
  facts: [{ name: "field", value: field }],
});

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`organisations: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
