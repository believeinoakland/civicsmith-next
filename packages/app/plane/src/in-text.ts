// Whether the text at the passages cited holds the words that a member entered as its own, and the day that they read in
// it: what `substrate/obligations` and `substrate/time` ask as either is entered, and keep with it; and what they read in it
// of a person, which `substrate/people` asks.
import type { DateTime } from "@civicsmith/found-civil-time";
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import { type DateMatched, matchersOf } from "@civicsmith/found-recognisers";
import { citedFacts, passageParts, type TextKeeping } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { TextReader } from "@civicsmith/substrate-obligations";
import type { StatedInPassage, StatedReader } from "@civicsmith/substrate-people";
import type { DayReader } from "@civicsmith/substrate-time";

type Extent = Parameters<typeof passageParts>[3];
/** The text of some passages, piece by piece, and whether all that stands there was read, as it is written: not where a
 *  machine read any of it, which may have misread the very words. */
type Read = { readonly pieces: readonly string[]; readonly isWhole: boolean };

/** Whether a picture stands at a place whose words were read beside its text: they are given at the picture's own place
 *  alone, so that a place that shows one doesn't tell of them. */
function showsRead(text: TextKeeping, document: CitedPassage["document"], extent: Extent): boolean {
  if (extent.kind === "image") return false;
  const cited = citedFacts(text, document);
  if (!cited.ok) return true;
  const page = extent.kind === "pdf-page" ? extent.page : undefined;
  return cited.value.pictures.some(
    ({ place }) => page === undefined || place.kind !== "image" || place.page === undefined || place.page === page,
  );
}

/** Of the text as it is read now, whoever may read which of it: what is answered of it tells of the words given alone.
 *  What the file carries beside its text, as a comment or what was struck out, is no word of the paper's own, but where a
 *  passage is of that alone; and of what the file hides it isn't told that the paper says it. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
function textAt(text: TextKeeping, ctx: CallContext, passages: readonly CitedPassage[]): Read {
  const pieces: string[] = [];
  let isWhole = true;
  for (const { document, extent } of passages) {
    const place = extent as unknown as Extent;
    const parts = passageParts(text, ctx, document, place);
    if (!parts.ok) {
      isWhole = false;
      continue;
    }
    const all = [...parts.value];
    const own = all.filter(({ says }) => says === "document");
    for (const { text: words, hidden, machineRead } of own.length > 0 ? own : all) {
      if (!hidden) pieces.push(words);
      isWhole &&= !hidden && !machineRead;
    }
    isWhole &&= parts.value.read === "whole" && !showsRead(text, document, place);
  }
  return { pieces, isWhole };
}

/** Between two pieces of a text, which no text has. */
const SEAM = "\0";
/** Words as they are compared: with no space, since a line's end and a file's own parts put some where none is written and
 *  none where one is; with no hyphen between letters, which a line's end puts there too; in small letters, and without the
 *  brackets by which whoever quotes marks one that they changed; and with one form of each quote, dash and joined letter. */
const plainly = (words: string): string =>
  words
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\u00ad\u200b-\u200d\u2060\ufeff]+/gu, "")
    .replace(/[\u2018\u2019\u201b\u02bc]/gu, "'")
    .replace(/[\u201c\u201d\u201f]/gu, '"')
    .replace(/[\u2010-\u2015\u2212]/gu, "-")
    .replace(/[[\]]/gu, "")
    .replace(/(?<=\p{L})(\0?)-(\0?)(?=\p{L})/gu, "$1$2");

/** How far apart two parts of one passage may stand: a page's foot and the next one's head. */
const BETWEEN = 200;
/** The fewest letters that tell a part of some words. */
const PART = 3;
/** Whether the words go on past the end of a piece with something else between, as the foot of a page. */
function isParted(plain: string, sought: string): boolean {
  const reach = sought.length + BETWEEN;
  for (let at = plain.indexOf(SEAM); at >= 0; at = plain.indexOf(SEAM, at + 1)) {
    const before = plain.slice(Math.max(0, at - reach), at).replaceAll(SEAM, "");
    let [from, to] = [0, sought.length - 1];
    while (from < to) {
      const half = Math.ceil((from + to) / 2);
      if (before.includes(sought.slice(0, half))) from = half;
      else to = half - 1;
    }
    const after = plain.slice(at + 1, at + 1 + reach).replaceAll(SEAM, "");
    if (from >= PART && sought.length - from >= PART && after.includes(sought.slice(from))) return true;
  }
  return false;
}
/** Whether all that the words give stands in the text in their order, where they say that they leave something out. */
function isShortened(whole: string, sought: string): boolean {
  const given = sought.split(/\.{3,}/u).filter((one) => one !== "");
  let at = 0;
  for (const one of given) {
    const found = whole.indexOf(one, at);
    if (found < 0) return false;
    at = found + one.length;
  }
  return given.length > 0;
}

/** Whether a text has the words, `null` where it lacks them and wasn't read whole, or has them parted. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasWords({ pieces, isWhole }: Read, words: string): boolean | null {
  const sought = plainly(words).replace(/^["'.]+|(?:["']|\.{3,})+$/gu, "");
  if (sought === "") return null;
  const plain = plainly(pieces.join(SEAM));
  const whole = plain.replaceAll(SEAM, "");
  if (whole.includes(sought)) return true;
  return !isWhole || isParted(plain, sought) || isShortened(whole, sought) ? null : false;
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

const DAY_LONG = 86_400_000;
/** Whether a day may stand in words that no matcher takes, `rest` being the text with a seam in place of each date that one
 *  took: its number by such a date or by its year, as in "14 and 15 September" or in another language; its number with an
 *  ending; or its number and its month's, in either order. */
function mayStand(rest: string, day: string): boolean {
  const [year, month, date] = day.split("-").map(Number);
  const own = `(?<!\\d)0?${date}(?!\\d)`;
  const beside = `(?:${SEAM}|${year})`;
  const [d, m] = [`0?${date}`, `0?${month}`];
  const both = `(?:${d}\\s?[./-]\\s?${m}|${m}\\s?[./-]\\s?${d})`;
  const forms = [
    `${own}[^]{0,24}${beside}`,
    `${beside}[^]{0,24}${own}`,
    `(?<!\\d)${date}\\p{L}{1,3}(?!\\p{L})`,
    `(?<![\\d./-])${both}(?!\\d)`,
  ];
  return new RegExp(forms.join("|"), "u").test(rest);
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
  const [day = "", ...others] = days;
  if (!isWhole || others.length > 0 || !DAY.test(day)) return null;
  const [year, month, own] = day.split("-");
  const isOther = ({ date: its, words }: DateMatched): boolean => {
    if (its === null) return false;
    // Another place writes the day before the month, or after it.
    if (/^\d{1,2}[/-]\d/u.test(words) && its === `${year}-${own}-${month}`) return false;
    // An instant's day depends on the place it is read in.
    return date.precision === "day" || Math.abs(Date.parse(its) - Date.parse(day)) > DAY_LONG;
  };
  if (!found.every(isOther)) return null;
  let [rest, from] = ["", 0];
  for (const { start, end } of found) {
    rest += `${apart.slice(from, start)}${SEAM}`;
    from = end;
  }
  rest += apart.slice(from);
  return namesMonth(view, rest) !== false || LIKE_A_DATE.test(rest) || mayStand(rest, day) ? null : false;
}

const PLAIN: Readonly<Record<string, string>> = { ß: "ss", æ: "ae", œ: "oe", ø: "o", đ: "d", ð: "d", ł: "l", þ: "th" };
/** Words in small letters without the marks on them, which one paper prints and another leaves out, in the alphabets in
 *  which a mark is no letter of its own. */
const unmarked = (words: string): string =>
  words
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u0591-\u05c7\u064b-\u0652]+/gu, "")
    .replace(/[ßæœøđðłþ]/gu, (letter) => PLAIN[letter] ?? letter)
    .normalize("NFKC");
const AS_TWO: Readonly<Record<string, string>> = { ä: "ae", ö: "oe", ü: "ue", ø: "oe", å: "aa" };
/** The ways in which one paper or another writes a word: "Müller" as "Muller" or as "Mueller". */
const WAYS = [
  unmarked,
  (words: string): string =>
    unmarked(
      words
        .normalize("NFC")
        .toLowerCase()
        .replace(/[äöüøå]/gu, (letter) => AS_TWO[letter] ?? letter),
    ),
];
const wordsIn = (words: string): readonly string[] =>
  words
    .toLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word !== "");

/** Whether a text has a few words, such as a name or a town: `null` where their letters stand only within others, as "Ely"
 *  in "freely". */
function hasFew(read: Read, words: string): boolean | null {
  if (hasWords(read, words) !== true) return hasWords(read, words);
  const parts = wordsIn(words);
  const apart = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${parts.join("[^\\p{L}\\p{N}]*")}(?![\\p{L}\\p{M}\\p{N}])`, "u");
  return ["", " "].some((seam) => apart.test(read.pieces.join(seam).normalize("NFKC").toLowerCase())) ? true : null;
}

const LATIN = /\p{Script=Latin}/u;
const OTHER = /(?=\p{L})[^\p{Script=Latin}\p{Script=Common}]/u;
/** Whether a text has letters of another script than some words, in which it may write them. */
const mayWriteOtherwise = ({ pieces }: Read, words: string): boolean =>
  pieces.some((piece) => (LATIN.test(words) && OTHER.test(piece)) || (OTHER.test(words) && LATIN.test(piece)));

/** Whether a text has what a member read in it of a person. A name may be written there in another way, so it is found
 *  missing only where none of its words is there, and a name or a town only where the text is in its script; a birth or a
 *  death by its day, in any form, or by its year alone. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export function hasStated(text: Read, { kind, value }: StatedInPassage, view: View): boolean | null {
  const ways = WAYS.map((way) => ({ read: { ...text, pieces: text.pieces.map(way) }, value: way(value) }));
  const each = ways.map((way) => hasFew(way.read, way.value));
  if (each.includes(true)) return true;
  const has = each.includes(null) ? null : false;
  if (has === null && !text.isWhole) return null;
  if (kind === "name") {
    const isNone = ways.every((way) => {
      const words = wordsIn(way.value).filter((word) => word.length > 1);
      return words.length > 0 && words.every((word) => hasWords(way.read, word) === false);
    });
    return isNone && !mayWriteOtherwise(text, value) ? false : null;
  }
  if (kind === "locality") return has === false && mayWriteOtherwise(text, value) ? null : has;
  if (kind === "contact") return has;
  const year = /^\d{2}(\d{2})$/u.exec(value.trim())?.[1];
  if (year !== undefined) return hasWords(text, year) === false ? false : null;
  const made = matchersOf(view);
  const [day, ...others] = made.ok ? made.matchers.dates(value) : [];
  if (day === undefined || day.date === null || others.length > 0) return null;
  return givesDay(text, { value: day.date, precision: "day", zone: "UTC" }, view);
}

/** The whole of a paper. */
const WHOLE: Extent = { kind: "document", ref: "the whole document" };
/** What is found of the text at the passages cited; what stands elsewhere in a paper than there is nothing that it
 *  lacks. */
function foundAt(
  text: TextKeeping,
  ctx: CallContext,
  passages: readonly CitedPassage[],
  has: (read: Read) => boolean | null,
): boolean | null {
  const found = has(textAt(text, ctx, passages));
  if (found !== false) return found;
  const papers = new Set(passages.flatMap(({ document, extent }) => (extent.kind === "document" ? [] : [document])));
  const isElsewhere = [...papers].some(
    (document) => has(textAt(text, ctx, [{ document, extent: WHOLE as never }])) === true,
  );
  return isElsewhere ? null : false;
}

// canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
export const clauseReader =
  (text: TextKeeping): TextReader =>
  async (ctx, passages, words) =>
    foundAt(text, ctx, passages, (read) => hasWords(read, words));

// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export const statedReader =
  (text: TextKeeping, view: () => View): StatedReader =>
  async (ctx, passage, stated) =>
    foundAt(text, ctx, [passage], (read) => hasStated(read, stated, view()));

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export const dayReader =
  (text: TextKeeping, view: () => View): DayReader =>
  async (ctx, passage, date) =>
    givesDay(textAt(text, ctx, [passage]), date, view());
