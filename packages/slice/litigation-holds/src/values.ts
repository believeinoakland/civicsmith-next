// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { PressureKind } from "@civicsmith/slice-docket";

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
  if (!outcome.ok) throw new TypeError(`litigation-holds: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

/** Gives each its turn, so that one that fails stops no other, and answers whether any did something. A failure is
 *  thrown only where none did: then it is told, and nothing that can be done waits for it. */
export function eachInTurn<T>(all: Iterable<T>, turn: (one: T) => boolean): boolean {
  let some = false;
  const failed: unknown[] = [];
  for (const one of all) {
    try {
      some = turn(one) || some;
    } catch (failure) {
      failed.push(failure);
    }
  }
  if (!some && failed.length > 0) throw failed[0];
  return some;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const flag: Check = (value) => typeof value === "boolean";
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. It checks what each is; the act judges what it holds. */
export const shape =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key)) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments that hold exactly the fields named. */
export const parser =
  <A>(fields: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    shape(fields)(input) ? accept(input as A) : refuse("arguments_malformed");

/** A text with the mark of the draft it began as. */
export const wording: Check = shape({ words: text, drafted: (mark) => parseDraftMark(mark).ok });
/** A member's reason, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonGiven: Check = shape({ words: text, drafted: (mark) => mark === null });
const PRESSURE_KINDS: readonly PressureKind[] = ["legal", "retaliation", "discrediting", "other"];
export const pressure: Check = shape({ kind: (kind) => PRESSURE_KINDS.some((one) => one === kind), note: wording });
/** A list that names something. */
export const listOf =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
export const ground: Check = either(
  shape({ ground: (ground) => ground === "unlawful_to_hold" || ground === "confidential" }),
  shape({ ground: (ground) => ground === "court_order", order: text }),
  shape({ ground: (ground) => ground === "lawful_demand", demandKind: text, demand: text }),
);
/** A ground that no hold stops. */
export const destroying: Check = (value) => ground(value) && (value as { ground: unknown }).ground !== "confidential";
/** An id as it stands in an act: what could be none is refused, and nothing is looked up. */
export const shortId: Check = (value) => typeof value === "string" && value.length <= 200 && /^\S+$/.test(value);
export const shortIds: Check = (value) => Array.isArray(value) && value.length <= 1000 && value.every(shortId);
/** What a member says of each dispute. */
export const answers: Check = (value) =>
  Array.isArray(value) && value.length <= 200 && value.every(shape({ hold: text, bears: flag }));
export const heldAs: Check = either(shape({ document: text }), shape({ account: wording }));
export const heldOn: Check = either(
  shape({ action: text }),
  shape({ entry: text }),
  shape({ case: text, project: text }),
  shape({ project: text }),
);
/** Where pressure came, by the id of the one place it did. */
export const from: Check = either(shape({ entry: text }), shape({ filing: text }), shape({ pressure: text }));

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** A column's text, or `null`. */
export const textOf = (value: unknown): string | null => (value === null || value === undefined ? null : String(value));
