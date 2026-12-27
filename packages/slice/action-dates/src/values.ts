// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";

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
  if (!outcome.ok) throw new TypeError(`action-dates: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const truth: Check = (value) => typeof value === "boolean";
/** A part whose shape is judged where it is used, by a code that says what is wrong. */
export const given: Check = (value) => value !== undefined;
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const oneOf =
  (...words: readonly unknown[]): Check =>
  (value) =>
    words.includes(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, and any of those that may be left out. */
export const holding =
  (fields: Readonly<Record<string, Check>>, leaves: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key) || Object.hasOwn(leaves, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key])) &&
    Object.entries(leaves).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key]));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the op judges what it holds. */
export const parser = <A>(fields: Readonly<Record<string, Check>>) => {
  const holds = holding(fields);
  return (input: unknown): Outcome<A, "arguments_malformed"> =>
    holds(input) ? accept(input as A) : refuse("arguments_malformed");
};

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

/** A column's text, or `null`. */
export const textOf = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
/** A column that holds JSON this package wrote. */
export const jsonOf = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const asJson = (value: unknown): JsonValue => value as JsonValue;

/** Which part of what was given a refusal is about, each with its word in `edge/words`. */
export type Field =
  | "basis"
  | "cites"
  | "claims"
  | "demand_kind"
  | "entry"
  | "event"
  | "ground"
  | "law"
  | "laws"
  | "level"
  | "citation"
  | "met_on"
  | "norm"
  | "note"
  | "of"
  | "office"
  | "on"
  | "progression"
  | "proposed"
  | "reason"
  | "said"
  | "says"
  | "seeks"
  | "stage"
  | "why";
const NAME = must(parsePackageName("@civicsmith/slice-action-dates"), "the package's name");
/** What a refusal tells beyond its code: which part of what was given is wrong, and more where there is more. The part is
 *  told with whose word it is, since a package above hands it on. */
export const inField = (
  field: Field,
  more: Readonly<Partial<Record<"size" | "bound", number>>> = {},
): { facts: RefusalFact[] } => ({
  facts: [
    { name: "field", code: field, owner: NAME },
    ...Object.entries(more).map(([name, value]) => ({ name, value })),
  ],
});
