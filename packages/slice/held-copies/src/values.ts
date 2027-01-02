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
  if (!outcome.ok) throw new TypeError(`held-copies: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    isObject(input) &&
    Object.keys(input).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(input, key) && check(input[key]))
      ? accept(input as A)
      : refuse("arguments_malformed");

/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or can't be kept. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
/** A column's text, or `null`. */
export const textOf = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));

const isShape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    parser(fields)(value).ok;
/** One of the four grounds on which something is removed for good. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
export const ground: Check = (value) =>
  [
    { ground: (one: unknown) => one === "unlawful_to_hold" || one === "confidential" },
    { ground: (one: unknown) => one === "court_order", order: text },
    { ground: (one: unknown) => one === "lawful_demand", demandKind: text, demand: text },
  ].some((fields) => isShape(fields)(value));
