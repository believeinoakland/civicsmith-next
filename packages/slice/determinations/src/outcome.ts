// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Id, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

/** What a refusal is about, where the caller may be told. */
export type Items = { readonly items?: readonly Id<string>[] };
export type Judged<T, C extends string> = Outcome<T, C, Items>;
export type Answer<T, C extends string> = Promise<Judged<T, C>>;

export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that names what it is about. */
export const refuseOf = <C extends string>(code: C, items: readonly string[]): Refused<C, Items> =>
  refuse(code, { items: items as readonly Id<string>[] });

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`determinations: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** Judges each of a list in turn, and answers all that was made of them or the first refusal. */
export function each<T, M, C extends string>(
  list: readonly T[],
  judge: (one: T, place: number) => Judged<M, C>,
): Judged<readonly M[], C> {
  const made: M[] = [];
  for (const [place, one] of list.entries()) {
    const judged = judge(one, place);
    if (!judged.ok) return judged;
    made.push(judged.value);
  }
  return accept(made);
}
