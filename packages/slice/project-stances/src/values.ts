// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";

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
  if (!outcome.ok) throw new TypeError(`project-stances: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** Any value that JSON has, its texts such as can be held: whoever reads it judges its form. */
export const json: Check = (value) =>
  value === null ||
  typeof value === "boolean" ||
  number(value) ||
  text(value) ||
  (Array.isArray(value) && value.every(json)) ||
  (isObject(value) && Object.entries(value).every(([key, one]) => text(key) && json(one)));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>, mayBeLeftOut: Readonly<Record<string, Check>> = {}) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    isObject(input) &&
    Object.keys(input).every((key) => Object.hasOwn(fields, key) || Object.hasOwn(mayBeLeftOut, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(input, key) && check(input[key])) &&
    Object.entries(mayBeLeftOut).every(([key, check]) => !Object.hasOwn(input, key) || check(input[key]))
      ? accept(input as A)
      : refuse("arguments_malformed");
/** Why a text can't be kept as the act gives it, told by its field, with its size where that is what is wrong; or the
 *  text, the space around it dropped, which is never cut. */
export function textOf(
  value: string,
  most: number,
  field: string,
): Outcome<string, "text_malformed", { readonly facts: readonly RefusalFact[] }> {
  const line = value.trim();
  const size = [...line].length;
  const which = { name: "field", code: field };
  if (size > most)
    return refuse("text_malformed", {
      facts: [which, { name: "size", value: size }, { name: "bound", value: most }],
    });
  // Half of a surrogate pair has no UTF-8 form, so no file could give it back as it was sent.
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line) && !/\p{Cs}/u.test(line);
  return shows ? accept(line) : refuse("text_malformed", { facts: [which] });
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
