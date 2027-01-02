// A text's sentences, so that an AI points at one by its number and the program sets its words. A sentence is a run of the
// text as it stands: it ends at its stop, at the next item of a list, at an empty line, at a heading's end, and at the end of a row
// of a table. A text is gone through once, however it is written.

import { inLine } from "@civicsmith/found-ai-exchange";
import { MONTH } from "./days.ts";

export type Sentence = {
  /** Its number, as an AI is told it. */
  readonly at: string;
  /** Its words on one line, as an AI is shown them. */
  readonly line: string;
  /** Where it stands in the text, whose own words `text.slice(from, to)` are. */
  readonly from: number;
  readonly to: number;
  /** Whether it is a piece of a longer one, which was cut. */
  readonly isCut: boolean;
  /** Where the sentence stands that it is a piece of, or that it is. */
  readonly whole: { readonly from: number; readonly to: number };
};
/** A sentence before it has a number, which it gets in the message that it stands in. */
export type Unnumbered = Omit<Sentence, "at">;

/** The longest that an AI is shown under one number. */
const LONGEST = 1500;
const SHORT =
  /(?:^|[\s("'[.])(?:No|Nos|Mr|Mrs|Ms|Dr|St|Sec|Secs|Ord|Res|Art|Ch|Inc|Co|Corp|Ltd|vs|e\.g|i\.e|cf|al|approx|\p{Lu})\.$/u;
/** What an item of a list begins with. */
export const ITEM = /^\s*(?:\(?(?:\p{L}|\d{1,2}|[ivx]{1,4})[.)]|[•*▪‣])\s+\S/u;
const ITEM_ALONE = /^\s*(?:\(?(?:\p{L}|\d{1,2}|[ivx]{1,4})[.)]|[•*▪‣])$/u;
const NEW = /^\s*["'“‘([]*[\p{Lu}\p{N}$]/u;

/** What a cell of a table holds at a line's end: an amount, a share or two figures running; or a day. */
const AMOUNT =
  "\\(?-?(?:\\$ ?\\d[\\d,]*(?:\\.\\d+)?|\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+\\.\\d{2})\\)?|\\d+(?:\\.\\d+)? ?%|\\d+(?: +\\d+)+";
const IN_WORDS = `(?:${MONTH}|${MONTH.toUpperCase()})`;
const DAY = `(?:\\d{1,2} ${IN_WORDS} \\d{4}|${IN_WORDS} \\d{1,2}, \\d{4}|\\d{1,2}/\\d{1,2}/\\d{4}|\\d{4}-\\d{2}-\\d{2})`;
const ENDS = new RegExp(`(?:^|\\s)(?:${AMOUNT}|${DAY})$`, "u");
/** A day, and behind it what begins as a cell does: with a small letter prose goes on. */
const BEGINS = new RegExp(`^${DAY}\\s+[^\\p{Ll}\\s]`, "u");
/** Such a word leads on to what stands behind it, on the same line or the next. */
const LEADS =
  /(?:(?<![\p{L}\p{N}])(?:a|about|after|and|approximately|at|before|between|by|dated|effective|for|from|in|is|least|most|nor|of|on|or|over|per|since|than|the|through|to|under|until|was|were|with|within|[Ss]ections?|[Ss]ecs?\.|[Cc]hapters?|[Aa]rticles?|[Rr]ules?|[Cc]odes?|[Oo]rdinances?|[Nn]os?\.)|§)$/u;
/** A word that states, denies or limits: a line that has one is prose, unless a tab or a bar shows its cells. */
const STATES =
  /(?<![\p{L}\p{N}])(?:shall|must|may|will|would|can|cannot|[Nn]ot|no|never|[Nn]either|nor|[Uu]nless|[Ii]f|[Ee]xcept|[Pp]rovided|only|is|are|was|were|be|been|has|have|had|that|which|who|\p{L}{2,6}n['’]t)(?![\p{L}\p{N}])/u;
/** Such a word at a line's end stands before what it denies or limits, unless it is a cell by itself, as "no" is in a column. */
const OPENS =
  /[^\s|] +(?:shall|must|may|will|would|can|cannot|not|no|never|neither|unless|if|except|provided|only|without|when|where|are|be|been|has|have|had|that|which|who|\p{L}{2,6}n['’]t)$/u;
/** Such a word at a line's beginning, in small letters, goes on with what the line before says, or takes it back. */
const CARRIES =
  /^\s*(?:unless|if|except|provided|but|and|or|nor|not|only|until|before|after|without|when|where|that|which|who)(?![\p{L}\p{N}])/u;
/** A number at a line's end, in figures or in words, with what stands before it there; and what may begin the next line as the rest of
 *  that amount: its scale, a share or a currency, which hardly begin anything else, or a unit, which a heading may begin with too. */
const ENDS_IN_NUMBER =
  /(?:^|[\s(])(?:(?:\p{Sc} ?)?\d[\d,]*(?:\.\d+)?|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:thir|four|fif|six|seven|eigh|nine)teen|(?:twen|thir|for|fif|six|seven|eigh|nine)ty(?:-(?:one|two|three|four|five|six|seven|eight|nine))?|hundred|thousand|million|billion))\)?$/iu;
const SCALE = /^\s*(?:hundred|thousand|million|billion|trillion|per ?cent|dollars?|cents?)(?![\p{L}\p{N}])/iu;
const UNIT =
  /^\s*(?:(?:business|working|calendar|court|school) )?(?:days?|weeks?|months?|years?|hours?|minutes?|miles?|feet|square feet|acres?|tons?|pounds?|gallons?)(?![\p{L}\p{N}])/iu;
/** Whether an amount breaks off at a line's end and goes on in the next. Before a unit the number has to be led up to, as in "within
 *  30", or to stand in brackets behind itself, as in "thirty (30)": "Item 12" and a heading "Hours" are no twelve hours. */
function goesOnInAmount(before: string, words: string): boolean {
  const number = ENDS_IN_NUMBER.exec(before);
  if (number === null) return false;
  if (SCALE.test(words)) return true;
  const ahead = before.slice(0, number.index).trimEnd();
  return UNIT.test(words) && !/\p{Sc}/u.test(number[0]) && (LEADS.test(ahead) || number[0].endsWith(")"));
}
/** Between two cells stands a tab or a bar, with spaces before it where a column is filled up. The mark of an item or a section is
 *  no cell. */
const GAP = /\S[^\S\t]*(?:\t| \| )\s*\S/u;
const MARK =
  /^(?:(?:§{1,2}|(?:[Ss]ection|SECTION|[Ss]ec\.|[Aa]rticle|ARTICLE)\s)\s*\S{1,12}|[^\s\p{L}\p{N}]{1,2}|[([]?[\p{L}\d]{1,4}[.)\]]\S{0,8})\s+/u;
/** A line is looked at near its ends alone, where it may be very long. */
const AT_AN_END = 40;
function showsCell(words: string): boolean {
  const own = words.trim();
  if (GAP.test(own.replace(MARK, ""))) return true;
  if (!NEW.test(own) || own.startsWith("(") || STATES.test(own)) return false;
  if (BEGINS.test(own.slice(0, AT_AN_END))) return true;
  const cut = Math.max(0, own.length - AT_AN_END);
  const end = own.slice(cut).search(ENDS);
  return end >= 0 && !LEADS.test(own.slice(0, cut + end).trimEnd());
}

/** The places where a line begins that isn't the going on of the one before it. */
function linesIn(text: string): readonly number[] {
  const lines: { readonly from: number; readonly words: string }[] = [];
  let longest = 0;
  for (let from = 0; from <= text.length; ) {
    const end = text.indexOf("\n", from);
    const to = end < 0 ? text.length : end;
    const words = text.slice(from, to);
    longest = Math.max(longest, words.trim().length);
    lines.push({ from, words });
    from = to + 1;
  }
  // A line that is filled runs on into the next.
  const filled = longest * 0.75;
  const shows = lines.map(({ words }) => showsCell(words));
  /** One alone is prose that happens to end so. */
  const isRow = (n: number): boolean => shows[n] === true && (shows[n - 1] === true || shows[n + 1] === true);
  return lines.slice(1).flatMap(({ from, words }, n) => {
    const before = lines[n]?.words.trim() ?? "";
    // An item that goes on with its lead's own sentence: "only after", "i. the contract is signed and", "ii. ...".
    const runsOn = /^\s*\S+\s+\p{Ll}/u.test(words) && !/(?:[.!?:;]|[;,] (?:and|or))$/.test(before);
    const isHeading = before.length < filled && NEW.test(words) && !/^\s*\(/.test(words) && !/[,\-–(]$/.test(before);
    if (words.trim() !== "" && !isRow(n + 1) && goesOnInAmount(before, words)) return [];
    const goesOn = before.endsWith(",") || LEADS.test(before) || OPENS.test(before) || CARRIES.test(words);
    const isApart = !goesOn && (isRow(n + 1) || (isRow(n) && NEW.test(words) && !/^\s*\(/.test(words)));
    return words.trim() === "" || before === "" || (ITEM.test(words) && !runsOn) || isHeading || isApart ? [from] : [];
  });
}
/** The places in a text where a sentence ends. */
function endsIn(text: string): readonly number[] {
  const lines = linesIn(text);
  const stops: number[] = [];
  let [line, begun] = [0, 0];
  for (const { index, 0: stop } of text.matchAll(/[.!?]["'”’)\]]*(?=\s)/g)) {
    for (; (lines[line] ?? text.length + 1) <= index; line++) begun = Math.max(begun, lines[line] ?? 0);
    const end = index + stop.length;
    if (!NEW.test(text.slice(end)) || SHORT.test(text.slice(Math.max(0, index - 12), index + 1))) continue;
    // The number of an item is no sentence.
    if (ITEM_ALONE.test(text.slice(begun, end))) continue;
    stops.push(end);
    begun = end;
  }
  return [...new Set([...lines, ...stops, text.length])].sort((one, other) => one - other);
}

type Run = Omit<Unnumbered, "line">;
/** So many signs after a space say how high it sorts. */
const NEXT = 30;
/** Where a run that is too long is cut: at the space of its second half whose next words sort highest, the last of those alike.
 *  So a word that was put into a long sentence moves the cuts near it, and those further on fall at the same words again. Where
 *  that half has no space, at the last one before it, or within a word that has none. */
function cutIn(text: string, from: number): number {
  let [cut, words] = [-1, ""];
  for (let at = from + LONGEST / 2; at <= from + LONGEST; at++) {
    if (!/\s/.test(text[at] ?? "")) continue;
    const next = text.slice(at + 1, at + 1 + NEXT).replace(/\s+/g, " ");
    if (cut < 0 || next >= words) [cut, words] = [at, next];
  }
  if (cut >= 0) return cut;
  const space = text.slice(from, from + LONGEST).search(/\s\S*$/);
  if (space > 0) return from + space;
  // Never between the two halves of one sign.
  return from + (/[\uD800-\uDBFF]/.test(text[from + LONGEST - 1] ?? "") ? LONGEST - 1 : LONGEST);
}
/** The run without the white space around it, cut where it is longer than an AI is shown under one number. */
function runsOf(text: string, begin: number, end: number): readonly Run[] {
  const whole = text.slice(begin, end);
  const to = begin + whole.trimEnd().length;
  let from = end - whole.trimStart().length;
  const isCut = to - from > LONGEST;
  const all = { from, to };
  const runs: Run[] = [];
  while (to - from > LONGEST) {
    const next = cutIn(text, from);
    runs.push({ from, to: from + text.slice(from, next).trimEnd().length, isCut, whole: all });
    for (from = next; /\s/.test(text[from] ?? ""); ) from++;
  }
  return from < to ? [...runs, { from, to, isCut, whole: all }] : runs;
}

/** A text's sentences in their order. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function sentencesIn(text: string): readonly Unnumbered[] {
  const ends = endsIn(text);
  return ends
    .flatMap((end, n) => runsOf(text, ends[n - 1] ?? 0, end))
    .map((run) => ({ ...run, line: inLine(text.slice(run.from, run.to)) }))
    .filter(({ line }) => line !== "");
}
/** One of them together with the one behind it, as the text has both. */
export function withNext(text: string, sentence: string): string | null {
  const all = sentencesIn(text);
  const at = all.findIndex(({ from, to }) => text.slice(from, to) === sentence);
  const [one, next] = [all[at], all[at + 1]];
  return one === undefined || next === undefined ? null : text.slice(one.from, next.to);
}
/** The same, each with its number, which `atOf` gives, from 1. */
export const sentencesOf = (text: string, atOf: (number: number) => string): readonly Sentence[] =>
  sentencesIn(text).map((one, n) => ({ ...one, at: atOf(n + 1) }));

const NAMED_HEADING =
  /^(?:(?:Section|SECTION|Sec\.|SEC\.|Article|ARTICLE|Chapter|CHAPTER|Part|PART|Division|DIVISION|Title|TITLE)\s+(?:\d|[IVXLC]+\b)|§)/;
/** The white space before a place in a text, back to the last word, or `null` where no word stands before it. */
function gapBefore(text: string, at: number): string | null {
  const before = text.slice(0, at).trimEnd();
  return before === "" ? null : text.slice(before.length, at);
}
/** The line that a place of a text stands in. */
function lineAt(text: string, at: number): string {
  const end = text.indexOf("\n", at);
  return text.slice(text.lastIndexOf("\n", at - 1) + 1, end < 0 ? text.length : end);
}
/** Whether the line in which a sentence begins is a row of a table: it shows a cell, and so does one next to it. */
function isRowAt(text: string, at: number): boolean {
  const [from, to] = [text.lastIndexOf("\n", at - 1) + 1, text.indexOf("\n", at)];
  const shows = (place: number): boolean => showsCell(lineAt(text, place));
  return shows(at) && ((from > 0 && shows(from - 1)) || (to >= 0 && shows(to + 1)));
}
/** Whether a sentence of a text is a heading, before which a long text may be cut: it begins its line, and is named as a section
 *  is, or is short, begins with a capital or a number, has no stop at its end, and is no row of a table. */
export function isHeading(text: string, { from, line }: Unnumbered): boolean {
  if (gapBefore(text, from)?.includes("\n") === false) return false;
  return (
    NAMED_HEADING.test(line) ||
    (line.length <= 80 && /^["'“‘([]*[\p{Lu}\p{N}]/u.test(line) && !/[.!?:;,]$/.test(line) && !isRowAt(text, from))
  );
}
/** Whether an empty line stands before a sentence. */
export const isAfterEmptyLine = (text: string, { from }: Unnumbered): boolean =>
  /\n[^\S\n]*\n/.test(gapBefore(text, from) ?? "");
