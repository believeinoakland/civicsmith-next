// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export const refuse = <C extends string, D extends object = Record<never, never>>(code: C, detail?: D): Refused<C, D> =>
  ({ ok: false, code, ...detail }) as Refused<C, D>;

/** What one of the core's refusals says beyond its code, for the act that answers that refusal as its own: the document
 *  it concerns, why that document is held, the bound a passage lies outside, and the facts it tells of its own. */
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
export const whyOf = ({ items, heldFor, outside, facts }: OffendingItems): OffendingItems => ({
  ...(items === undefined ? {} : { items }),
  ...(heldFor === undefined ? {} : { heldFor }),
  ...(outside === undefined ? {} : { outside }),
  ...(facts === undefined ? {} : { facts }),
});

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`judgments: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
