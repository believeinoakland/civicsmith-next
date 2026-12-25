// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
/** A refusal, with what it tells beyond its code. */
export const refuse = <C extends string>(code: C, detail: OffendingItems = {}): Refused<C, OffendingItems> => ({
  ok: false,
  code,
  ...detail,
});
/** What a refusal tells of a text or a list over its limit: its size and the limit. */
export const over = (size: number, bound: number): readonly RefusalFact[] => [
  { name: "size", value: size },
  { name: "bound", value: bound },
];
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`following: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const word =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every((one) => check(one));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** An object told from others of its kind by the word in its field `of`, with the other fields of that word. */
export const oneOf = (kinds: Readonly<Record<string, Readonly<Record<string, Check>>>>): Check => {
  const checks = new Map(Object.entries(kinds).map(([of, fields]) => [of, record({ of: text, ...fields })]));
  return (value) => isObject(value) && typeof value.of === "string" && checks.get(value.of)?.(value) === true;
};
/** One of several shapes. */
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    record(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

export const sizeOf = (value: string): number => [...value].length;
/** Whether a text says nothing that can be seen. */
export const isBlank = (value: string): boolean => !/[^\s\p{Cc}\p{Cf}]/u.test(value);
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
