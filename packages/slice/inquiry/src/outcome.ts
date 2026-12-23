// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Id, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

type Items = { readonly items?: readonly Id<string>[] };
/** Refuses with a code, and with what the refusal is about where the caller may be told. */
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: Items = {}): Refused<string, Items> {
  return { ok: false, code, ...detail };
}

/** The same refusal, with all it tells, under the code its reader knows it by. */
export const recode = <C extends string>(refused: Refused<string, Items>, code: C): Refused<C, Items> => ({
  ...refused,
  code,
});

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`inquiry: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
