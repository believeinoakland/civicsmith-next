// What the grammar allows: its bounds, the reading of a value as a field holds it, and whether a condition fits a
// field.
import { compare, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { FieldCondition, FieldHolds, Match, QueryField, Words } from "../contract.ts";

export const NEAR_DEFAULT = 10 as const;
export const NEAR_MAX = 100 as const;
export const NESTING_MAX = 32 as const;

/** What each kind of field may be asked besides that it holds a value and, for all but text, that it is one. */
export const ASKED: Readonly<Record<FieldHolds, { readonly compares: boolean; readonly ranges: boolean }>> = {
  text: { compares: false, ranges: false },
  date: { compares: true, ranges: true },
  number: { compares: true, ranges: true },
  grade: { compares: true, ranges: false },
  id: { compares: false, ranges: false },
  closed: { compares: false, ranges: false },
};

/** Whether a text has a letter or a digit in it, without which it matches nothing. */
export const hasWord = (text: string): boolean => /[\p{L}\p{N}]/u.test(text);

const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const isInstant = (text: string): boolean => INSTANT.test(text) && typeof localDay(text, "UTC") === "string";

const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

/** Whether a text is a number, whole or not. */
export const isNumber = (text: string): boolean => NUMBER.test(text);

/** A number's digits without the zeros around them. */
function digitsOf(text: string): string {
  const digits = text.replace(/\D/g, "").replace(/^0+/, "");
  let end = digits.length;
  while (digits[end - 1] === "0") end--;
  return digits.slice(0, end);
}

/** A typed number, or `null` where it is none or has more digits than a number here can hold, which would be read as
 *  another number. */
function numberOf(typed: string): number | null {
  if (!isNumber(typed)) return null;
  const read = Number(typed);
  const [held = ""] = read.toExponential().split("e");
  return Number.isFinite(read) && digitsOf(held) === digitsOf(typed) ? read : null;
}

/** A typed value as a field that is not free text holds it, in the one form a condition states, or `null` where it is
 *  not one. */
export function readValue(field: QueryField, typed: string): string | number | null {
  switch (field.holds) {
    case "date":
      return isCalendarDate(typed) || isInstant(typed) ? typed : null;
    case "number":
      return numberOf(typed);
    case "grade": {
      if (typed.toLowerCase() === "undetermined") return "undetermined";
      return /^[A-Da-d]$/.test(typed) ? typed.toUpperCase() : null;
    }
    case "closed":
      return field.values?.find((word) => word.toLowerCase() === typed.toLowerCase()) ?? null;
    case "id":
      return typed.trim() === "" ? null : typed;
    case "text":
      return null;
  }
}

/** Whether a range ends before it starts. A day against an instant is not judged: which comes first needs a zone. */
export function inverted(from: string | number, to: string | number): boolean {
  if (typeof from === "number" || typeof to === "number") return from > to;
  if (isCalendarDate(from) !== isCalendarDate(to)) return false;
  return isCalendarDate(from) ? from > to : compare(from, to) === "after";
}

const termFits = (term: Match): boolean =>
  term?.op === "term" && typeof term.text === "string" && hasWord(term.text) && typeof term.prefix === "boolean";

function matchFits(match: Match): boolean {
  if (match.op !== "near") return termFits(match);
  const { terms, within } = match;
  return (
    Array.isArray(terms) &&
    terms.length > 1 &&
    terms.every(termFits) &&
    Number.isInteger(within) &&
    within >= 0 &&
    within <= NEAR_MAX
  );
}

export function wordsFit(words: Words): boolean {
  if (typeof words !== "object" || words === null) return false;
  switch (words.op) {
    case "and":
    case "or":
      return Array.isArray(words.of) && words.of.length > 0 && words.of.every(wordsFit);
    case "not":
      return wordsFit(words.of);
    default:
      return matchFits(words);
  }
}

export function conditionFits(field: QueryField, condition: FieldCondition): boolean {
  if (condition.field !== field.name) return false;
  const asked = ASKED[field.holds];
  // A value is in its one form when reading it again changes nothing.
  const fits = (value: string | number): boolean =>
    typeof value === "number" ? field.holds === "number" && Number.isFinite(value) : readValue(field, value) === value;
  switch (condition.is) {
    case "present":
      return true;
    case "matching":
      return field.holds === "text" && matchFits(condition.match);
    case "=":
      if (condition.or !== undefined && (field.holds !== "id" || !condition.or.every(fits))) return false;
      return fits(condition.value);
    case ">":
    case ">=":
    case "<":
    case "<=":
      return asked.compares && condition.value !== "undetermined" && fits(condition.value);
    case "between":
      return asked.ranges && fits(condition.from) && fits(condition.to) && !inverted(condition.from, condition.to);
    default:
      return false;
  }
}
