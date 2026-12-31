// Whether the text at the passages cited holds the words that a member entered as its own, and the day that they read in
// it: what `substrate/obligations` and `substrate/time` ask as either is entered, and keep with it.
import type { DateTime } from "@civicsmith/found-civil-time";
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import { type DateMatched, matchersOf } from "@civicsmith/found-recognisers";
import { passageParts, type TextKeeping } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { TextReader } from "@civicsmith/substrate-obligations";
import type { DayReader } from "@civicsmith/substrate-time";

/** The text of some passages, piece by piece, and whether all that stands there was read. */
type Read = { readonly pieces: readonly string[]; readonly isWhole: boolean };

/** Of the text as it is read now, whoever may read which of it: what is answered of it tells of the words given alone. */
function textAt(text: TextKeeping, ctx: CallContext, passages: readonly CitedPassage[]): Read {
  const pieces: string[] = [];
  let isWhole = true;
  for (const { document, extent } of passages) {
    const parts = passageParts(text, ctx, document, extent as never);
    if (parts.ok) for (const part of parts.value) pieces.push(part.text);
    isWhole &&= parts.ok && parts.value.read === "whole";
  }
  return { pieces, isWhole };
}

/** Words as they are compared: with no space, since a line's end and a file's own parts put some where none is written and
 *  none where one is, and with one form of each quote and dash. */
const plainly = (words: string): string =>
  words
    .replace(/[\s\u00ad\u200b\ufeff]+/gu, "")
    .replace(/[\u2018\u2019\u201b\u02bc]/gu, "'")
    .replace(/[\u201c\u201d\u201f]/gu, '"')
    .replace(/[\u2010-\u2015\u2212]/gu, "-");

/** Whether a text has the words, `null` where it lacks them and wasn't read whole. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasWords({ pieces, isWhole }: Read, words: string): boolean | null {
  const sought = plainly(words);
  if (sought === "") return null;
  if (plainly(pieces.join("")).includes(sought)) return true;
  return isWhole ? false : null;
}

/** Whether a text names a month, by the words of a language, `null` where it holds none. A name in small letters that the
 *  language writes with a capital is another word ("the Board may"). */
function namesMonth(view: View, text: string): boolean | null {
  const held = languageWords(view);
  if (!held.ok) return null;
  const words = [...held.words.words.months, ...held.words.words.month_abbreviations].map(({ pattern }) => pattern.re);
  const month = new RegExp(`(?<!\\p{L})(?:${words.join("|")})(?!\\p{L})`, "giu");
  const isSmall = words.some((word) => /^\p{Ll}/u.test(word));
  return [...text.matchAll(month)].some(([name]) => isSmall || !/^\p{Ll}/u.test(name));
}

/** Figures joined as a day may be in a form that no matcher reads surely, as "14.9.2026". */
const LIKE_A_DATE = /\d{1,4}\s?[./-]\s?\d{1,2}\s?[./-]\s?\d{1,4}/u;
const DAY = /^\d{4}-\d{2}-\d{2}/u;

/** The days that a date is told by: its own, or both ends of a stretch of days; `null` for any other imprecise one. */
function daysOf({ value, precision }: DateTime): readonly string[] | null {
  if (precision !== "edtf") return [value.slice(0, 10)];
  const ends = value.split("/");
  return ends.every((end) => /^\d{4}-\d{2}-\d{2}$/u.test(end)) ? ends : null;
}

/** Whether a text gives the day of a date, in any form in which the language of the team's place writes one. It is found
 *  not to only where the text was read whole, every date in it is told surely, and nothing else there looks like one: a
 *  month's name beside a day in words is told as neither. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function givesDay({ pieces, isWhole }: Read, date: DateTime, view: View): boolean | null {
  const made = matchersOf(view);
  const days = daysOf(date);
  if (!made.ok || days === null) return null;
  const { dates } = made.matchers;
  const apart = pieces.join("\n");
  const found: readonly DateMatched[] = dates(apart);
  const isGiven = (all: readonly DateMatched[]) => days.every((day) => all.some((one) => one.date === day));
  if (isGiven(found)) return true;
  // A file may part a day between two pieces of its text, and two that it joins may look like one.
  if (pieces.length > 1 && isGiven(dates(pieces.join("")))) return null;
  if (!isWhole || days.length > 1 || !DAY.test(days[0] ?? "") || found.some((one) => one.date === null)) return null;
  // An instant's day depends on the place it is read in.
  if (date.zone === "UTC" && date.precision !== "day") return null;
  let [rest, from] = ["", 0];
  for (const { start, end } of found) {
    rest += `${apart.slice(from, start)} `;
    from = end;
  }
  rest += apart.slice(from);
  return namesMonth(view, rest) !== false || LIKE_A_DATE.test(rest) ? null : false;
}

// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export const clauseReader =
  (text: TextKeeping): TextReader =>
  async (ctx, passages, words) =>
    hasWords(textAt(text, ctx, passages), words);

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export const dayReader =
  (text: TextKeeping, view: () => View): DayReader =>
  async (ctx, passage, date) =>
    givesDay(textAt(text, ctx, [passage]), date, view());
