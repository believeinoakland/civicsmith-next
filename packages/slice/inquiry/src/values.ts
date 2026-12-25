// Makers of the shared result shapes, and readers of arguments from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";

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
  if (!outcome.ok) throw new Error(`inquiry: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** A refusal passed on, but for the one code that what was asked can't meet: that one is a defect and throws. */
export function neverBy<K extends string, D extends object, X extends K>(
  refused: Refused<K, D>,
  defect: X,
): Refused<Exclude<K, X>, D> {
  if (refused.code === defect) throw new Error(`inquiry: the writing was refused as ${defect}`);
  return refused as unknown as Refused<Exclude<K, X>, D>;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check, { least = 0, most = Number.POSITIVE_INFINITY } = {}): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.length <= most && value.every(check);
export const oneOf =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object that holds exactly the fields named. */
export const fields =
  (each: Readonly<Record<string, Check>>): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.keys(value).every((key) => Object.hasOwn(each, key)) &&
    Object.entries(each).every(
      ([key, check]) => Object.hasOwn(value, key) && check((value as Readonly<Record<string, unknown>>)[key]),
    );
export const subject: Check = oneOf(fields({ entity: text }), fields({ document: text }));
export const drafted: Check = (value) => parseDraftMark(value).ok;

/** A parser of an op's arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
