// Makers of the shared result shapes, so every item answers in one form.
import type { Accepted, Id, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });

/** What a refusal is about, where the caller may be told. */
export type Items = OffendingItems;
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

/** A refusal that tells facts of what has no id, each by its name: values, and codes that the edge has words for. */
export const refuseTelling = <C extends string>(
  code: C,
  values: Readonly<Record<string, string | number>>,
  codes: Readonly<Record<string, string>> = {},
): Refused<C, Items> => {
  const facts: RefusalFact[] = Object.entries(codes).map(([name, told]) => ({ name, code: told }));
  for (const [name, value] of Object.entries(values)) facts.push({ name, value });
  return refuse(code, { facts });
};

/** Returns an outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`import-arrivals: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
