// Whether a name, and what a table's cell holds, stand whole where they were read. Both are found by where they stand and
// not by how they look: a name that is cut from a longer one is somebody else's, and words cut from a line are no cell.

import { numbersIn } from "./figures.ts";
import { type Formed, formed, plainly, sentencesOf, wordsOf } from "./form.ts";
import { LISTS } from "./lists/index.ts";
import type { Readings } from "./readings.ts";
import { placeIn } from "./standing.ts";

const WORD_OF_NAME = "\\p{Lu}[\\p{L}\\p{N}'.-]*,?|§+|&|\\p{Sc}?\\d[\\p{L}\\d.,()/-]*";
const SMALL = "of|the|and|for|de|la|del";
/** A name alone, with the numbers and the words that names have in them: "Municipal Code § 3.04", "City of Port Ellery". */
const NAME_ALONE = new RegExp(
  `^(?=.*\\p{Lu})(?:${WORD_OF_NAME}|(?:${SMALL})(?! *$))(?: (?:${WORD_OF_NAME}|(?:${SMALL})(?! *$)))*$`,
  "u",
);
export const isNameAlone = (text: string): boolean => NAME_ALONE.test(text);

/** Whether what is written as a name, whatever its capitals, says nothing: it has no verb ("Mayor Took Bribes"), nor who
 *  did what to whom ("Payment To The Mayor"), nor after a comma what somebody is ("Bell, Convicted Felon"), and accuses
 *  nobody. Too few words tell of what language they are, so each is asked. */
export const isOnlyName = (name: string): boolean =>
  !accusesAsName(name) && !LISTS.some(({ inNames, grammar }) => inNames.tells(name, grammar));
/** Whether a name accuses ("Corrupt Mayor"), where a body may be named by what it deals with ("Fraud Prevention Unit"). */
export const accusesAsName = (name: string): boolean =>
  LISTS.some(({ inNames, verdict, accuses }) => {
    const bare = inNames.bare(plainly(name));
    return bare.search(verdict) !== -1 || bare.search(accuses) !== -1;
  });

/** What of the text as it was written stands between two places of its form. */
const between = ({ source, from, to }: Formed, after: number, before: number): string =>
  source.slice(after < 0 ? 0 : to[after], before >= from.length ? source.length : from[before]);
/** What parts two things on a page: a new line, or more than one space. */
const APART = /[\n\r\t\u2028\u2029|]| {2,}/u;

/** Whether a text is a number or an identifier alone, whose own marks tell where it ends. */
const isNumberAlone = (given: string): boolean =>
  /^(?:§+ ?)?\S*\d\S*$/u.test(given) || numbersIn(given).some(({ from, to }) => from === 0 && to === given.length);

/** Whether the word right before a place, with nothing but a space between, is of the same name. */
function goesBefore(of: Formed, at: number): boolean {
  const { text } = of;
  if (/[-&]/u.test(text[at - 1] ?? "")) return true;
  if (text[at - 1] !== " " || APART.test(between(of, at - 2, at))) return false;
  const before = /(\S+) $/u.exec(text.slice(Math.max(0, at - 60), at))?.[1] ?? "";
  if (before === "&") return true;
  // A letter alone, or "St.", begins a name; any other point ends what stood before it.
  if (/^(?:\p{Lu}|St|Ste|Ft|Mt)\.$/u.test(before)) return true;
  if (!/^[\p{Lu}\p{Lt}]/u.test(before)) return false;
  // "On Tuesday Tom Reed", "In May Acme Paving".
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, at - 40)));
  if (numbersIn(text.slice(start, at)).some(({ is, to }) => is === "date" && start + to === at - 1)) return false;
  const [low = ""] = wordsOf(plainly(before)).map(({ word }) => word);
  const isTitle = LISTS.some(({ inNames }) => inNames.titles.has(low));
  if (isTitle || !/[\p{L}\p{N}'-]$/u.test(before)) return false;
  // "The", "On" and their like have a capital where a sentence begins.
  return !LISTS.some(({ inNames, grammar }) =>
    /'s$/u.test(before)
      ? inNames.bodies.has(low)
      : !grammar.denies.has(low) && (grammar.begins.has(low) || grammar.leading.has(low) || grammar.by.has(low)),
  );
}
/** Whether what is right after a place is of the same name: a word with a capital, or a number that is no figure or date. */
function goesAfter(of: Formed, end: number): boolean {
  const { text } = of;
  if (/^(?:-[\p{L}\p{N}]|&)/u.test(text.slice(end))) return true;
  if (text[end] !== " " || APART.test(between(of, end - 1, end + 1))) return false;
  if (/^ &/u.test(text.slice(end, end + 2))) return true;
  if (!/^ [\p{Lu}\d]/u.test(text.slice(end, end + 2))) return false;
  // Read from before the number, since what a number is of stands there.
  const from = Math.max(0, text.lastIndexOf(" ", Math.max(0, end - 40)));
  const isApart = numbersIn(text.slice(from, end + 40)).some(
    (one) => from + one.from === end + 1 && (one.is === "figure" || one.is === "date"),
  );
  return !isApart && /[\p{L}\p{N}')]$|(?:^| )(?:\p{Lu}|St|Ste|Ft|Mt)\.$/u.test(text.slice(Math.max(0, end - 4), end));
}

/** Whether a name stands at one place of this text: `whole`; `turned`, right after a word such as "former", by which it is
 *  no such thing; or, at each place, `cut` from a longer one. `null` where it doesn't stand there at all. */
export function standsWhole(name: string, of: Formed): "whole" | "turned" | "cut" | null {
  const { text } = of;
  let stands: "turned" | "cut" | null = null;
  for (let at = placeIn(name, of.text); at !== null; at = placeIn(name, of.text, at + 1)) {
    const end = at + name.length;
    if (isNumberAlone(name)) {
      if (text[at - 1] !== "-" && !/^-[\p{L}\p{N}]/u.test(text.slice(end))) return "whole";
      stands ??= "cut";
      continue;
    }
    // "The former Mayor Tom Reed" is no Mayor Tom Reed.
    const before = wordsOf(plainly(of.text.slice(Math.max(0, at - 30), at))).at(-1)?.word ?? "";
    const isTurned =
      !/[.;:?!]["')]* $/u.test(of.text.slice(Math.max(0, at - 4), at)) &&
      LISTS.some(({ grammar }) => grammar.others.has(before));
    const isJoined = /\n[^\S\n]*\n|\t|\|/u.test(between(of, at - 1, end).replace(/\r\n?/gu, "\n"));
    if (isJoined || goesBefore(of, at) || goesAfter(of, end)) stands ??= "cut";
    else if (isTurned) stands = "turned";
    else return "whole";
  }
  return stands;
}

const wordingOf = (readings: Readings): Formed[] => readings.all.flatMap(({ wording }) => wording);
/** Whether words were read whole as a name, capitals and all: what a text says in small letters is no name because the AI
 *  writes it so. */
export const isNameRead = (name: string, readings: Readings): boolean =>
  sentencesOf(formed(name)).length <= 1 && wordingOf(readings).some((of) => standsWhole(name, of) === "whole");
/** Whether a name of several words was read as a part of another's, and never whole. */
export function isNameCut(name: string, readings: Readings): boolean {
  if (!name.includes(" ")) return false;
  const all = wordingOf(readings).map((of) => standsWhole(name, of));
  return all.includes("cut") && !all.includes("whole") && !all.includes("turned");
}

/** Whether a field that says what something is called, or an identifier or a figure as it is printed, may stand; `null`
 *  where its words are written as none of these. */
export function namesIt(given: string, readings: Readings): "whole" | "cut" | "accuses" | null {
  if (!isNameAlone(given) && !isNumberAlone(given)) return null;
  if (!wordingOf(readings).some((of) => standsWhole(given, of) === "whole")) return "cut";
  return accusesAsName(given) ? "accuses" : "whole";
}
// ---- cells ----

type Side = "end" | "line" | "mark" | null;
/** Whether what a cell is said to hold stands somewhere on a page as one, by what is to either side of it: a gap, a stroke
 *  or another cell given with it (`mark`), the end of a line, or of all that stands together (`end`); `null` where its
 *  words aren't there. */
export function standsAsCell(cell: string, of: Formed, given: ReadonlySet<string>): boolean | null {
  const { text } = of;
  const lengths = [...new Set([...given].map((one) => one.length))];
  const side = (at: number, isBefore: boolean): Side => {
    let next = at;
    while (/[ |]/u.test(text[next] ?? "")) next += isBefore ? -1 : 1;
    if (text[next] === undefined) return "end";
    const gap = (isBefore ? between(of, next, at + 1) : between(of, at - 1, next)).replace(/\r\n?/gu, "\n");
    if (/\n[^\S\n]*\n/u.test(gap)) return "end";
    const isGiven = lengths.some((length) => {
      const from = isBefore ? next + 1 - length : next;
      const beside = text.slice(Math.max(0, from), from + length);
      return given.has(beside) && (!/[\p{L}\p{N}]/u.test(beside) || placeIn(beside, text, from) === from);
    });
    if (isGiven || /[\t|]/u.test(gap)) return "mark";
    if (/[\n\u2028\u2029]/u.test(gap)) return "line";
    return / {2,}/u.test(gap) ? "mark" : null;
  };
  let isThere = false;
  for (let at = placeIn(cell, text); at !== null; at = placeIn(cell, text, at + 1)) {
    isThere = true;
    const sides = [side(at - 1, true), side(at + cell.length, false)];
    if (sides.includes(null)) continue;
    if (sides.includes("mark") || sides.every((one) => one === "end")) return true;
  }
  return isThere ? false : null;
}
