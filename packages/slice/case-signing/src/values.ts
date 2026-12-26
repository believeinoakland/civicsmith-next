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
  if (!outcome.ok) throw new TypeError(`case-signing: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fields =
  (named: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(named, key)) &&
    Object.entries(named).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(named: Readonly<Record<string, Check>>) => {
  const holds = fields(named);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
