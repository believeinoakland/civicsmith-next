// Makers of the shared result shapes, readers of values from outside, and what is passed on of another package's
// refusal. Pure.
import { type Accepted, frontMatterCarries, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { ForeignCode, OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import type { PackageName } from "@civicsmith/kernel-store";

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
  if (!outcome.ok) throw new TypeError(`watches: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** Another package's refusal as this one gives it: its code, and all it tells beside it. A code it tells as a fact is
 *  that package's, which is said here, since a reader takes an unnamed one for the op's own. */
export function passOn(
  refused: { readonly code: string } & OffendingItems,
  owner: PackageName,
): Refused<ForeignCode, OffendingItems> {
  const { code, items, heldFor, outside, browser, askAgain, facts } = refused;
  const told = facts?.map((fact): RefusalFact => (fact.code === undefined ? fact : { owner, ...fact }));
  return refuse(code as ForeignCode, {
    ...(items === undefined ? {} : { items }),
    ...(heldFor === undefined ? {} : { heldFor }),
    ...(outside === undefined ? {} : { outside }),
    ...(browser === undefined ? {} : { browser }),
    ...(askAgain === undefined ? {} : { askAgain }),
    ...(told === undefined ? {} : { facts: told }),
  });
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const word =
  (...words: readonly string[]): Check =>
  (value) =>
    words.includes(value as string);
/** A list that names something. */
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.length > 0 && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fieldsOf =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser = <A>(fields: Readonly<Record<string, Check>>) => {
  const holds = fieldsOf(fields);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};
export const ground: Check = either(
  fieldsOf({ ground: word("unlawful_to_hold", "confidential") }),
  fieldsOf({ ground: word("court_order"), order: text }),
  fieldsOf({ ground: word("lawful_demand"), demandKind: text, demand: text }),
);

/** A text as it was written, the space around it dropped; `null` for one that shows nothing or can't be kept. */
export function shownText(value: string): string | null {
  const line = value.trim();
  return /[^\s\p{Cc}\p{Cf}]/u.test(line) && frontMatterCarries(line) ? line : null;
}
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
