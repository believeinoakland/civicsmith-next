// Makers of the shared result shapes, and readers of values from outside. Pure.
import {
  type Accepted,
  frontMatterCarries,
  type JsonValue,
  type Outcome,
  type Refused,
} from "@civicsmith/kernel-grammar";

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
  if (!outcome.ok) throw new TypeError(`interpretation: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
/** Whatever JSON holds; what it means is judged by the act that takes it. */
export const json: Check = (value) => value !== undefined;
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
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
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

/** A reader's value as the JSON it is kept as: what JSON has no form for is left out. */
export const asJson = (value: unknown): JsonValue => (value === undefined ? null : JSON.parse(JSON.stringify(value)));

/** A list's items by what each goes by, the groups and the items in the order they came in. */
export function grouped<T, K>(items: Iterable<T>, by: (item: T) => K): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  for (const item of items) {
    const key = by(item);
    const group = groups.get(key);
    if (group === undefined) groups.set(key, [item]);
    else group.push(item);
  }
  return groups;
}
