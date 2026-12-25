// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}

/** A defect: nothing that was given is ever in its words. */
export const defect = (what: string): TypeError => new TypeError(`source parts: ${what}`);
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw defect(`${what} was refused (${outcome.code})`);
  return outcome.value;
}

export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A parser of arguments that hold exactly the texts named; the act judges what each says. */
export const parser =
  <A>(...names: readonly (keyof A & string)[]) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    isObject(input) &&
    Object.keys(input).length === names.length &&
    names.every((name) => Object.hasOwn(input, name) && typeof input[name] === "string")
      ? accept(input as A)
      : refuse("arguments_malformed");
