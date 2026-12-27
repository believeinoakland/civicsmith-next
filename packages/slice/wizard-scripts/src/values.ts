// Makers of the shared result shapes, readers of values from outside, and the bounds of a script. Pure.
import type { Accepted, JsonValue, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";

export const SCRIPT_LIMITS: typeof C.SCRIPT_LIMITS = Object.freeze({
  steps: 200,
  name: 200,
  what: 300,
  why: 300,
  draft: 4_000,
  // One row holds a version's text, and the platform's row ends at two million bytes.
  body: 200_000,
  reason: 500,
  wish: 2_000,
  file: 1_000_000,
});

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** Refuses a script for what is wrong in one step, naming it and nothing of what it held. */
export const refuseStep = <C extends string>(code: C, step: number) =>
  refuse(code, { facts: [{ name: "step", value: step }] });
/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`wizard-scripts: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const oneOf =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const listOf =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named, each as its check has it. */
export const fields =
  (checks: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(checks: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(checks)(input) ? accept(input as A) : refuse("arguments_malformed");
export const ground: Check = (value) =>
  isObject(value) &&
  (value.ground === "unlawful_to_hold" ||
    value.ground === "confidential" ||
    (value.ground === "court_order" && text(value.order)) ||
    (value.ground === "lawful_demand" && text(value.demandKind) && text(value.demand)));
export const body: Check = fields({
  name: text,
  steps: listOf(
    fields({
      screen: text,
      act: orNull(text),
      what: orNull(text),
      why: orNull(text),
      draft: orNull(text),
      trip: orNull(text),
    }),
  ),
});

const shows = (value: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(value);
/** A text as it was written, the space around it dropped: `null` for a blank one, and refused where it is too long
 *  or holds a control character. A line holds no break; `lines` lets one through, and a tab. */
export function textOf(value: string | null, most: number, lines = false): Outcome<string | null, "text_malformed"> {
  if (value === null || !shows(value)) return accept(null);
  const kept = (lines ? value.replaceAll(/\r\n?/g, "\n") : value).trim();
  const barred = lines ? /[^\P{Cc}\n\t]/u : /[\p{Cc}\u2028\u2029]/u;
  return [...kept].length > most || barred.test(kept) || !text(kept) ? refuse("text_malformed") : accept(kept);
}

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** The size of a value as JSON, by which a page of long scripts is ended. */
export const sizeOf = (value: JsonValue): number => JSON.stringify(value).length;
