// Where words stand in a text as that text has them: whole words, and no part of a figure.

import { numbersIn } from "./figures.ts";
import { asWritten, type Formed } from "./form.ts";

const WORD = /[\p{L}\p{N}]/u;
const DIGIT = /\p{Nd}/u;
/** How far a figure may reach to either side of a place in it. */
const REACH = 60;

/** Whether a place in a text is within a figure, its scale and its unit: between "$5" and "million". */
function partsFigure(text: string, at: number): boolean {
  const start = Math.max(0, at - REACH);
  // From where a word begins, so that no figure is read from its middle.
  const from = start === 0 ? 0 : start + Math.max(0, text.slice(start, at).search(/(?<=\s)\S/u));
  return numbersIn(text.slice(from, at + REACH)).some(
    (one) => one.is === "figure" && from + one.from < at && from + one.to > at,
  );
}

/** Whether a stretch begins and ends where words and figures do: it cuts no word, takes no part of a figure for the
 *  whole ("12" of "12,500", of "-12" or of "12 percent"), and so says what the text says there. */
function whole(text: string, from: number, to: number): boolean {
  const first = text[from] ?? "";
  const last = text[to - 1] ?? "";
  const before = text[from - 1] ?? "";
  const after = text[to] ?? "";
  if (WORD.test(first) && WORD.test(before)) return false;
  if (WORD.test(last) && WORD.test(after)) return false;
  if (DIGIT.test(first)) {
    if (/[.,]/.test(before) && DIGIT.test(text[from - 2] ?? "")) return false;
    if (before === "-" && !WORD.test(text[from - 2] ?? "")) return false;
    if (/\p{Sc}/u.test(before)) return false;
  }
  if (DIGIT.test(last) && /[.,]/.test(after) && DIGIT.test(text[to + 1] ?? "")) return false;
  return !partsFigure(text, from) && !partsFigure(text, to);
}

/** Takes a text in the one form and a text it is looked for in, and returns the first place where it stands whole, as
 *  that text has it, or `null`. */
export function standsIn(sought: string, held: Formed): string | null {
  const at = placeIn(sought, held.text);
  return at === null ? null : asWritten(held, at, at + sought.length);
}

/** Where in a text in the one form another is first found whole, from a place on, or `null`. */
export function placeIn(sought: string, text: string, after = 0): number | null {
  if (!WORD.test(sought)) return null;
  for (let at = text.indexOf(sought, after); at !== -1; at = text.indexOf(sought, at + 1)) {
    if (whole(text, at, at + sought.length)) return at;
  }
  return null;
}
