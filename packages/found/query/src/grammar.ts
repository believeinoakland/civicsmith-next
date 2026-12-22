// What the grammar allows: its bounds, the reading of a value as a field holds it, and whether a condition fits a
// field.
import { compare, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import type { FieldCondition, FieldHolds, Match, QueryField } from "../contract.ts";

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

const INSTANT = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const isInstant = (text: string): boolean => INSTANT.test(text) && typeof localDay(text, "UTC") === "string";

const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

/** A typed value as a field that is not free text holds it, in the one form a condition states, or `null` where it is
 *  not one. */
export function readValue(field: QueryField, typed: string): string | number | null {
  switch (field.holds) {
    case "date":
      return isCalendarDate(typed) || isInstant(typed) ? typed : null;
    case "number": {
      const read = NUMBER.test(typed) ? Number(typed) : Number.NaN;
      return Number.isFinite(read) ? read : null;
    }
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

const termFits = (term: { readonly text: string }): boolean => hasWord(term.text);
const matchFits = (match: Match): boolean =>
  match.op === "term" ? termFits(match) : match.terms.length > 1 && match.terms.every(termFits);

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
