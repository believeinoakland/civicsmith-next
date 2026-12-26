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
  if (!outcome.ok) throw new TypeError(`project-journal: ${what} was refused (${outcome.code})`);
  return outcome.value;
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
export const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
export const oneOf =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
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

/** A value that JSON can carry and that is read back as it was sent. */
export const json: Check = (value) =>
  value === null ||
  text(value) ||
  number(value) ||
  flag(value) ||
  (Array.isArray(value)
    ? value.every(json)
    : isObject(value) && Object.keys(value).every(text) && Object.values(value).every(json));

export const wording: Check = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });
export const selected: Check = either(
  fields({ record: text }),
  fields({ piece: fields({ document: text, address: text }) }),
);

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
  const wording = typeof given === "string" ? { words: given, drafted: null } : given;
  const words = wording.words.trim();
  const about = { name: "field", code: field } as const;
  const size = [...words].length;
  if (size > most)
    return refuse("text_malformed", {
      facts: [about, { name: "size", value: size }, { name: "bound", value: most }],
    });
  // A text of marks that show nothing is blank to whoever reads it.
  if (!/[^\s\p{Cc}\p{Cf}]/u.test(words)) return refuse("text_malformed", { facts: [about] });
  return accept({ words, drafted: wording.drafted });
}

/** A limit as a page takes it. */
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
