// Makers of the shared result shapes, and readers of values from outside. Pure.
import { type Accepted, type Id, type IdKind, type Outcome, parseId, type Refused } from "@civicsmith/kernel-grammar";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { parseDraftMark } from "@civicsmith/kernel-work";
import type { OptionProposal } from "@civicsmith/slice-plans";

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export function refuse<C extends string>(code: C): Refused<C>;
export function refuse<C extends string, D extends object>(code: C, detail: D): Refused<C, D>;
export function refuse(code: string, detail: object = {}): Refused<string, object> {
  return { ok: false, code, ...detail };
}
/** A refusal that names what it concerns by its id. */
export const refuseOf = <C extends string>(code: C, ids: readonly string[]) =>
  refuse(code, { items: ids as readonly Id<string>[] });
/** A refusal of one part of what was given, named by its code, with whatever else is told of it. */
export const refuseField = <C extends string>(code: C, field: string, more: readonly RefusalFact[] = []) =>
  refuse(code, { facts: [{ name: "field", code: field } as const, ...more] });

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`plan-replies: ${what} was refused (${outcome.code})`);
  return outcome.value;
}

export type Check = (value: unknown) => boolean;
/** Text that can be held and read back as sent: half of a surrogate pair has no UTF-8 form. */
export const text: Check = (value) => typeof value === "string" && !/\p{Cs}/u.test(value);
export const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
export const flag: Check = (value) => typeof value === "boolean";
export const oneOf =
  (words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
export const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
export const listOf =
  (check: Check, bounds: { readonly least?: number; readonly most?: number } = {}): Check =>
  (value) =>
    Array.isArray(value) &&
    value.length >= (bounds.least ?? 0) &&
    value.length <= (bounds.most ?? Number.MAX_SAFE_INTEGER) &&
    value.every(check);
const isObject = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const either =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));
/** An object that holds exactly the fields named. */
export const fields =
  (each: Readonly<Record<string, Check>>): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(each, key)) &&
    Object.entries(each).every(([key, check]) => Object.hasOwn(value, key) && check(value[key]));
/** A parser of arguments of exactly these fields. It checks what each is; the act judges what it holds. */
export const parser =
  <A>(each: Readonly<Record<string, Check>>) =>
  (input: unknown): Outcome<A, "arguments_malformed"> =>
    fields(each)(input) ? accept(input as A) : refuse("arguments_malformed");
export const ground: Check = either(
  fields({ ground: oneOf(["unlawful_to_hold", "confidential"]) }),
  fields({ ground: oneOf(["court_order"]), order: text }),
  fields({ ground: oneOf(["lawful_demand"]), demandKind: text, demand: text }),
);

export const CATEGORIES = ["mitigation", "legal", "awareness", "journalistic", "grassroots", "other"] as const;
export const TIERS = ["file_freely", "file_with_caution", "not_without_counsel", "undetermined"] as const;
export const OFFERS = ["document", "chance_to_fix", "recognition"] as const;
const wording = fields({ words: text, drafted: (value) => parseDraftMark(value).ok });
const addressee = either(
  fields({ is: oneOf(["office"]), office: text }),
  fields({ is: oneOf(["press"]), role: text, outlet: text, name: orNull(text) }),
  fields({ is: oneOf(["organization", "civic_team"]), role: text, of: text }),
  fields({ is: oneOf(["audience"]), described: wording }),
  fields({ is: oneOf(["undetermined"]) }),
);
/** A date's basis, which says of a day before an event no reason why it matters. */
const basisGiven: Check = (value) => isObject(value) && !(value.basis === "dependency" && "why" in value);
const isProposal = fields({
  plan: text,
  states: fields({
    summary: text,
    detail: orNull(text),
    category: oneOf(CATEGORIES),
    serves: listOf(text),
    to: orNull(addressee),
    dates: listOf(fields({ says: text, basis: basisGiven })),
    tier: orNull(oneOf(TIERS)),
    lobbies: orNull(fields({ restores: orNull(text) })),
    takesUp: orNull(oneOf(OFFERS)),
  }),
  why: text,
  from: listOf(text),
});
/** A member's reason: no draft's mark goes with one. */
const reason = fields({ words: text, drafted: (value) => value === null });
/** The reasons a proposal leaves to whoever takes it up, by their form. */
export const reasonsLeft = fields({ nobodyYet: orNull(reason), dates: listOf(orNull(reason)) });
/** An option as it is proposed, or written in the place of one, by its form alone: `slice/plans` judges what it states. */
export const readsAsProposal = (value: unknown): value is OptionProposal => isProposal(value);

/** A text as it was written, its line breaks too, the space around it dropped; `null` for one that is blank or too
 *  long, or holds a control character but a tab and the ends of its lines, as `slice/plans` takes a text. Half of a
 *  surrogate pair was refused as it came in. */
export function wordsOf(value: string, most: number): string | null {
  const words = value.trim();
  const stands = /[^\s\p{Cc}\p{Cf}]/u.test(words) && !/[^\P{Cc}\t\n\r]/u.test(words);
  return stands && [...words].length <= most ? words : null;
}
/** What a refused text tells of itself: its length and the bound where it is too long, and else which one it is. */
export const refuseText = (field: string, value: string, most: number) => {
  const size = [...value.trim()].length;
  return refuseField(
    "text_malformed",
    field,
    size > most
      ? [
          { name: "size", value: size },
          { name: "bound", value: most },
        ]
      : [],
  );
};
export const limitOf = (value: number, most: number): number =>
  Number.isSafeInteger(value) && value >= 1 ? Math.min(value, most) : 1;
/** Whether an id has a kind's form. */
export const isOf = (kind: IdKind<string>, id: string): boolean => parseId(kind, id).ok;
