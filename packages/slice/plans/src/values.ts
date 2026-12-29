// Makers of the shared result shapes, and readers of values from outside. Pure.
import type { PortionPath } from "@civicsmith/found-passages";
import { type Accepted, frontMatterCarries, type Id, type Outcome, type Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type { TextMalformed, Wording } from "@civicsmith/slice-action";
import type { Disposition } from "../contract.ts";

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
  if (!outcome.ok) throw new TypeError(`plans: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

// ---- what a refusal tells (the contract's rule) ----

/** The ids a refusal concerns, as its items. */
export const naming = (...ids: readonly string[]) => ({ items: ids as readonly Id<string>[] });
const NAME = must(parsePackageName("@civicsmith/slice-plans"), "the package's name");
/** Anything else it tells, each by its name. A field at fault, as codes are written, and a state in the way are codes,
 *  told with whose word they are, since a package above hands them on; every other is a value as it stands. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const telling = (facts: Readonly<Record<string, string | number>>) => ({
  facts: Object.entries(facts).map(
    ([name, value]): RefusalFact =>
      name === "field" || name === "state"
        ? { name, code: String(value).replace(/[A-Z]/gu, (letter) => `_${letter.toLowerCase()}`), owner: NAME }
        : { name, value },
  ),
});
/** The code of how an option is decided, where it is the state in the way: `open` is said of a plan. */
export const dispositionTold = (as: Disposition): string => (as === "open" ? "undecided" : as);

// ---- arguments ----

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
/** Whatever comes: its own judge says what it is, and refuses by a code of its own. */
export const anything: Check = () => true;
export const oneOf =
  (...words: readonly unknown[]): Check =>
  (value) =>
    words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
export const listOf =
  (check: Check, least = 0): Check =>
  (value) =>
    Array.isArray(value) && value.length >= least && value.every(check);
export const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** An object that holds the fields named, each as its check says, and no other; one of `may` it may leave out. */
export const shaped =
  (fields: Readonly<Record<string, Check>>, may: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(fields, key) || Object.hasOwn(may, key)) &&
    Object.entries(may).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key])) &&
    Object.entries(fields).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments of that shape. It checks what each is; the act judges what it holds. */
export const parserOf =
  <A>(check: Check) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    check(input) ? accept(input as A) : refuse("arguments_malformed");
export const parser = <A>(fields: Readonly<Record<string, Check>>) => parserOf<A>(shaped(fields));

/** What a member writes, with the mark of the draft it began as. A mark left out is refused, never read as none. */
export const wording: Check = shaped({ words: text, drafted: (value) => parseDraftMark(value).ok });
/** Why a member does something: no machine drafts that, so a draft's mark on it is refused. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reason: Check = shaped({ words: text, drafted: oneOf(null) });
export const ground: Check = either(
  shaped({ ground: oneOf("unlawful_to_hold", "confidential") }),
  shaped({ ground: oneOf("court_order"), order: text }),
  shaped({ ground: oneOf("lawful_demand"), demandKind: text, demand: text }),
);

export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;

// ---- bounds ----

export const PLANS_PAGE_MAX = 200;
export const PLAN_MAX = Object.freeze({
  matters: 50,
  dates: 20,
  phases: 50,
  checkpointDays: 3650,
  title: 200,
  note: 2000,
  long: 8000,
} as const);

// ---- texts ----

/** A text judged: the space around it dropped, and the draft it began as. */
export type Text = { readonly words: string; readonly drafted: DraftMark | null };

/** Whether a text shows anything, and holds no control character but a tab and the ends of its lines. */
const canStand = (words: string): boolean =>
  /[^\s\p{Cc}\p{Cf}]/u.test(words) && !/[^\P{Cc}\t\n\r]/u.test(words) && !/\p{Cs}/u.test(words);

/** Judges a text by its bound, and one that is a `line`, such as a title, by whether a document's own head can carry it.
 *  `field` is what a refusal names it by. */
export function textOf(
  given: Wording,
  most: number,
  field: string,
  is: "line" | "text" = "text",
): Outcome<Text, TextMalformed, { readonly facts: readonly RefusalFact[] }> {
  const words = given.words.trim();
  if (!canStand(words) || (is === "line" && !frontMatterCarries(words)))
    return refuse("text_malformed", telling({ field }));
  const size = [...words].length;
  if (size > most) return refuse("text_malformed", telling({ field, size, bound: most }));
  return accept({ words, drafted: given.drafted });
}

// ---- days ----

/** The day so many days after another, on the calendar alone. */
export function daysAfter(day: string, days: number): string {
  const [year = 0, month = 1, of = 1] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, of + days)).toISOString().slice(0, 10);
}
/** The later of two days, or `null` where either isn't known. */
export const laterDay = (one: string | null, other: string | null): string | null =>
  one === null || other === null ? null : one > other ? one : other;

// ---- one spelling ----

/** A condition's words as they are compared: composed, the ends trimmed and the spaces joined. A phase's key is
 *  compared letter for letter, and an option's date by its key, so neither has a spelling of its own. */
export const conditionSpelled = (words: string): string => words.normalize("NFC").trim().replace(/\s+/gu, " ");

/** What a matter is about, held: its question; or its determination, the norm and the portion, by its parsed path. */
export type AboutHeld =
  | { readonly question: string }
  | { readonly determination: string; readonly norm: string; readonly portion: PortionPath | null };
/** One norm of a determination, as a matter is about it. */
export type OfNorm = Extract<AboutHeld, { readonly norm: string }>;
/** Whether two name one norm: a whole norm and a portion of it are two. */
export const sameNorm = (
  one: { readonly norm: string | null; readonly portion: PortionPath | null },
  other: { readonly norm: string | null; readonly portion: PortionPath | null },
): boolean => one.norm === other.norm && one.portion === other.portion;
/** A matter's key (the contract's rule "one matter"): a whole norm and a portion of it are two. */
export const matterKey = (about: AboutHeld): string =>
  JSON.stringify(
    "question" in about
      ? [about.question]
      : [about.determination, about.norm, ...(about.portion === null ? [] : [about.portion])],
  );

// ---- the pages of another package ----

type Page<T> = { readonly items: readonly T[]; readonly next: string | null };
/** Every item of a list that another package answers page by page, in its order, or `null` where it can't be read. */
export async function everyItem<T>(
  read: (after: string | null) => Promise<Outcome<Page<T>, string>>,
): Promise<readonly T[] | null> {
  const items: T[] = [];
  let after: string | null = null;
  do {
    const page: Outcome<Page<T>, string> = await read(after);
    if (!page.ok) return null;
    items.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return items;
}
