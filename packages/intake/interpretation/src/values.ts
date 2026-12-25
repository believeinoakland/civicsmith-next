// Makers of the shared result shapes, and readers of values from outside. Pure.
import { WORDS_MAX } from "@civicsmith/intake-capture";
import { type Accepted, type JsonValue, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";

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

/** Every text in a JSON value, the names of its parts included; and, where asked, each number as it is written, since a
 *  telephone's may be sent as one. */
export function* textsIn(value: unknown, numbers = false): Iterable<string> {
  if (typeof value === "string" || (numbers && typeof value === "number")) yield String(value);
  else if (Array.isArray(value)) for (const one of value) yield* textsIn(one, numbers);
  else if (isObject(value))
    for (const [name, one] of Object.entries(value)) {
      yield name;
      yield* textsIn(one, numbers);
    }
}
/** Named facts whose every text can be held. */
export const facts: Check = (value) => isObject(value) && [...textsIn(value)].every(text);

/** Whether a text shows anything. */
export const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);
/** How long a text is, in characters. */
export const lengthOf = (value: string): number => [...value].length;
/** The reason a member gave, the space around it dropped; or why it is not taken. No cut of an address reaches it. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function reasonOf(value: string): Outcome<string, "words_malformed", OffendingItems> {
  const written = value.trim();
  if (beginsWithAddress(written)) return refuse("words_malformed");
  const size = lengthOf(written);
  if (shows(written) && size <= WORDS_MAX) return accept(written);
  const facts = [
    { name: "size", value: size },
    { name: "bound", value: WORDS_MAX },
  ];
  return refuse("words_malformed", { facts });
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
