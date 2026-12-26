// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { Accepted, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type { Wording } from "@civicsmith/slice-project-stances";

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
  if (!outcome.ok) throw new TypeError(`projects: ${what} was refused (${JSON.stringify(outcome)})`);
  return outcome.value;
}
/** What a refusal tells: the facts, each by its name; one that is a code is given as `{ code }`. */
export const facts = (
  told: Readonly<Record<string, string | number | null | { readonly code: string }>>,
): { readonly facts: readonly RefusalFact[] } => ({
  facts: Object.entries(told).map(([name, value]) =>
    typeof value === "object" && value !== null ? { name, code: value.code } : { name, value },
  ),
});

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const yesNo: Check = (value) => typeof value === "boolean";
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const oneOf =
  (...codes: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && codes.includes(value);
export const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds exactly the fields named. */
export const fields =
  (named: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(named, key)) &&
    Object.entries(named).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments that hold exactly the fields named. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(named: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(named)(input) ? accept(input as A) : refuse("arguments_malformed");
export const wording: Check = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });

/** A text as an act keeps it: the words, `null` once they are expunged, and the mark of a machine's draft of them. */
export type Text = { readonly words: string | null; readonly drafted: DraftMark | null };
/** Takes a text's field, the text as an act was given it, a reason bare and any other with its mark, and the most
 *  characters it may have, and returns it as it is kept, or refuses one that is blank or too long. The space around it
 *  is dropped, and nothing else of it changes. */
export function textOf(
  field: string,
  given: string | Wording,
  most: number,
): Outcome<Text, "text_malformed", { readonly facts: readonly RefusalFact[] }> {
  const { words: raw, drafted } = typeof given === "string" ? { words: given, drafted: null } : given;
  const words = raw.trim();
  const about = { field: { code: field } };
  const size = [...words].length;
  if (size > most) return refuse("text_malformed", facts({ ...about, size, bound: most }));
  // A text of marks that show nothing is blank to whoever reads it.
  return /[^\s\p{Cc}\p{Cf}]/u.test(words) ? accept({ words, drafted }) : refuse("text_malformed", facts(about));
}

/** Whether a text is a real day, written `YYYY-MM-DD`. */
export function isDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const at = new Date(`${day}T00:00:00Z`);
  return !Number.isNaN(at.getTime()) && at.toISOString().slice(0, 10) === day;
}
/** The first of two days given that is no day, or, where they are the wrong way round, the later one. */
export function dayAtFault(from: string | null, to: string | null): "from" | "to" | null {
  if (from !== null && !isDay(from)) return "from";
  if (to !== null && !isDay(to)) return "to";
  return from !== null && to !== null && from > to ? "to" : null;
}
/** What stands more than once in a list, each once. */
export const twiceIn = <T>(list: readonly T[]): readonly T[] => [
  ...new Set(list.filter((one, i) => list.indexOf(one) !== i)),
];
/** A limit as a page takes it. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
