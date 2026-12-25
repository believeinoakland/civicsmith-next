// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, frontMatterCarries, type Outcome, type Refused } from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`withholding: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, each as its check says. */
export const record =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser = <A>(fields: Readonly<Record<string, Check>>) => {
  const holds = record(fields);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
/** One of the four grounds, with the order or the demand it names. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const ground: Check = either(
  record({ ground: word("unlawful_to_hold", "confidential") }),
  record({ ground: word("court_order"), order: text }),
  record({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

/** Whether words say something. */
export const isSaid = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);
/** Whether words say something, and are no longer than may be kept. */
export const isWords = (value: string, most: number): boolean => isSaid(value) && [...value].length <= most;
/** Whether words can stand in the record, which keeps a reason as one line. */
export const isLine = (value: string, most: number): boolean => isWords(value, most) && frontMatterCarries(value);
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
