// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Id, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string> {
  return { ok: false, code, ...detail };
}

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`projects: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** What an op or a judgment answers: its value, or a code with the items it names. */
export type Judged<T, C extends string> = Outcome<T, C, { readonly items?: readonly Id<string>[] }>;
export type Answer<T, C extends string> = Promise<Judged<T, C>>;

/** Reads what a map holds of a key, making it where it holds none. */
export function remembered<K, V>(held: Map<K, V>, key: K, make: () => V): V {
  const had = held.get(key);
  if (had !== undefined || held.has(key)) return had as V;
  const made = make();
  held.set(key, made);
  return made;
}
