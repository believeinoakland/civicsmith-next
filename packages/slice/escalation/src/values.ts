// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Id, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { ACTION_TEXT_MAX } from "@civicsmith/slice-action";
import type { Reason } from "../contract.ts";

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
  if (!outcome.ok) throw new TypeError(`escalation: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
/** What a refusal names, and what else it tells. Things of every kind are named by their ids alone. */
export const naming = (items: readonly string[], facts: readonly RefusalFact[] = []): OffendingItems => ({
  ...(items.length === 0 ? {} : { items: items as readonly Id<string>[] }),
  ...(facts.length === 0 ? {} : { facts }),
});

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const holding =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    holding(fields)(input) ? accept(input as A) : refuse("arguments_malformed");
/** A member's reason, given bare: one with the mark of a machine's draft is none. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reason: Check = holding({ words: text, drafted: (value) => value === null });
export const ground: Check = (value) =>
  [
    holding({ ground: oneOf(["unlawful_to_hold", "confidential"]) }),
    holding({ ground: oneOf(["court_order"]), order: text }),
    holding({ ground: oneOf(["lawful_demand"]), demandKind: text, demand: text }),
  ].some((form) => form(value));

/** The longest reason, held to its owner's by the compiler. */
export const REASON_MAX: (typeof ACTION_TEXT_MAX)["long"] = 2000;
/** A reason as it was written, the space around it dropped; or what is wrong with it. One that `nothingCuts` once it is
 *  kept may not begin with a web address. */
export function reasonOf(value: string, nothingCuts = false): Outcome<string, "text_malformed", OffendingItems> {
  const words = value.trim();
  const size = [...words].length;
  const facts: RefusalFact[] = [{ name: "field", value: "reason" }];
  if (size > REASON_MAX) facts.push({ name: "size", value: size }, { name: "bound", value: REASON_MAX });
  const stands = /[^\s\p{Cc}\p{Cf}]/u.test(words) && size <= REASON_MAX;
  return stands && !(nothingCuts && beginsWithAddress(words)) ? accept(words) : refuse("text_malformed", { facts });
}
export const wordingOf = (given: Reason): Outcome<Reason, "text_malformed", OffendingItems> => {
  const words = reasonOf(given.words);
  return words.ok ? accept({ words: words.value, drafted: null }) : words;
};
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

export const written = (value: JsonValue | object): string => JSON.stringify(value);
/** What a row of this package's own holds as JSON. */
export const parsed = <T>(value: unknown): T => JSON.parse(String(value)) as T;
