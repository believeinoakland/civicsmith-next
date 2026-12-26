// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, frontMatterCarries, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
/** Refuses by a code, with what the refusal tells beyond it. */
export const refuse = <C extends string>(code: C, detail: OffendingItems = {}): Refused<C, OffendingItems> => ({
  ok: false,
  code,
  ...detail,
});
export type Refusal<C extends string> = Refused<C, OffendingItems>;

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok)
    throw new TypeError(
      `success-records: ${what} was refused (${outcome.code}) ${JSON.stringify((outcome as { findings?: unknown }).findings ?? "")}`,
    );
  return outcome.value;
}

/** Refuses for the field at fault, told as a code. */
export const fieldRefused = <C extends string>(code: C, field: string): Refusal<C> =>
  refuse(code, { facts: [{ name: "field", code: field }] });
/** Refuses what is over its bound. */
export function overBound(field: string, size: number, bound: number): Refusal<"too_many"> | null {
  const facts: readonly RefusalFact[] = [
    { name: "field", code: field },
    { name: "size", value: size },
    { name: "bound", value: bound },
  ];
  return size > bound ? refuse("too_many", { facts }) : null;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fields =
  (of: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(of, key)) &&
    Object.entries(of).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(of: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(of)(input) ? accept(input as A) : refuse("arguments_malformed");

export const wording: Check = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });
export const evidence: Check = either(
  fields({ piece: fields({ document: text, address: text }) }),
  fields({ question: text }),
);
export const ground: Check = either(
  fields({ ground: (value) => value === "unlawful_to_hold" || value === "confidential" }),
  fields({ ground: (value) => value === "court_order", order: text }),
  fields({ ground: (value) => value === "lawful_demand", demandKind: text, demand: text }),
);

/** A text as it was written, the space around it dropped; `null` for one that is blank, too long or that a document
 *  can't carry. */
export function lineOf(value: string, most: number): string | null {
  const line = value.trim();
  const shows = /[^\s\p{Cc}\p{Cf}]/u.test(line);
  return shows && [...line].length <= most && frontMatterCarries(line) ? line : null;
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
