// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`run-web: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** A parser of arguments that hold one text and nothing else. Half of a surrogate pair has no UTF-8 form, so a text
 *  with one is refused. */
export const oneText =
  <A>(field: string) =>
  (input: unknown): Outcome<A, "arguments_malformed"> => {
    if (typeof input !== "object" || input === null || Array.isArray(input)) return refuse("arguments_malformed");
    const given = input as Readonly<Record<string, unknown>>;
    const value = given[field];
    return Object.keys(given).length === 1 && typeof value === "string" && !/\p{Cs}/u.test(value)
      ? accept(given as A)
      : refuse("arguments_malformed");
  };
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** The first characters of a text, none of them half of a pair. */
export const firstOf = (text: string, most: number): string => {
  const first = text.slice(0, most);
  return /[\uD800-\uDBFF]$/.test(first) ? first.slice(0, -1) : first;
};
