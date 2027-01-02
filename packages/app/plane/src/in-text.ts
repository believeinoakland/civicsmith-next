// Whether the text at the passages cited holds the words that a member entered as its own, and the day that they read in
// it: what `substrate/obligations` and `substrate/time` ask as either is entered, and keep with it, and `slice/action-dates` at each read; and what they read in it
// of a person, which `substrate/people` asks; and whether they name anybody of some names, which `slice/breach-effects` asks.
import type { DateTime } from "@civicsmith/found-civil-time";
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import { type DateMatched, matchersOf } from "@civicsmith/found-recognisers";
import { citedFacts, passageParts, type TextKeeping } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DayGiven } from "@civicsmith/slice-action-dates";
import type { NamesReader } from "@civicsmith/slice-breach-effects";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { TextReader } from "@civicsmith/substrate-obligations";
import type { StatedInPassage, StatedReader } from "@civicsmith/substrate-people";
import type { DayReader } from "@civicsmith/substrate-time";

/** A place in a paper, as its text is asked for. */
export type Extent = Parameters<typeof passageParts>[3];
/** The text of some passages, piece by piece, and whether all that stands there was read, as it is written: not where a
 *  machine read any of it, which may have misread the very words. */
export type Read = { readonly pieces: readonly string[]; readonly isWhole: boolean };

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
export function textAt(text: TextKeeping, ctx: CallContext, passages: readonly CitedPassage[]): Read {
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
    const given = own.length > 0 ? own : all;
    const shown = given.flatMap(({ text: words, hidden }) => (hidden ? [] : [words]));
    // The lines of a page follow each other in its text, and are no pieces of it that something may part.
    if (given.every((one) => one.place.kind === "pdf-page" && one.place.rect !== undefined))
      pieces.push(...(shown.length === 0 ? [] : [shown.join("\n")]));
    else pieces.push(...shown);
    isWhole &&= given.every(({ hidden, machineRead }) => !hidden && !machineRead);
    isWhole &&= parts.value.read === "whole" && !showsRead(text, document, place);
  }
  return { pieces, isWhole };
}

/** Between two pieces of a text, which no text has. */
const SEAM = "\0";
/** Where a space stood, or a dash between two words: what is compared goes without it, and by it is told where a word ends. */
const GAP = "\u0001";
/** Words as they are compared, but for their gaps: with no hyphen between letters, which a line's end puts there too; in
 *  small letters, and without the brackets by which whoever quotes marks one that they changed; and with one form of each
 *  quote, dash and joined letter. */
const spelled = (words: string): string =>
  words
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\u00ad\u200b-\u200d\u2060\ufeff]+/gu, "")
    .replace(/\s+/gu, GAP)
    .replace(/[\u2018\u2019\u201b\u02bc]/gu, "'")
    .replace(/[\u201c-\u201f\u00ab\u00bb\u300c-\u300f]/gu, '"')
    .replace(/(?<=\p{L})[\u2012-\u2015](?=\p{L})/gu, GAP)
    .replace(/[\u2010-\u2015\u2212]/gu, "-")
    .replace(/[[\]]/gu, "")
    .replace(/(?<=\p{L}[\0\u0001]*)-(?=[\0\u0001]*\p{L})/gu, "");
/** The same without them, since a line's end and a file's own parts put some where none is written and none where one is. */
const plainly = (words: string): string => spelled(words).replaceAll(GAP, "");

/** What is one word or one number: letters, of a script that parts its words, or figures, with a letter after them ("12a"),
 *  or with more of them after a mark ("2.20.080", "5,000"). */
const ONE =
  /(?:(?![\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}])\p{L}\p{M}*)+|\d+(?:[.,-]\d+)*\p{L}?/gu;
/** How far beside a place one is looked for. */
const NEAR = 40;
/** Whether some words stand in a text, `spelled`, from the start of a word to the end of one: "§ 1" isn't in "§ 12". */
function standsIn(text: string, sought: string): boolean {
  let whole = "";
  const parted = new Set<number>();
  for (const part of text.split(/[\0\u0001]+/u)) {
    whole += part;
    parted.add(whole.length);
  }
  const isCut = (at: number): boolean => {
    if (parted.has(at)) return false;
    let [from, to] = [at, at];
    while (from > 0 && at - from < NEAR && !parted.has(from)) from -= 1;
    while (to < whole.length && to - at < NEAR && !parted.has(to)) to += 1;
    return [...whole.slice(from, to).matchAll(ONE)].some(
      (one) => from + one.index < at && at < from + one.index + one[0].length,
    );
  };
  for (let at = whole.indexOf(sought); at >= 0; at = whole.indexOf(sought, at + 1))
    if (!isCut(at) && !isCut(at + sought.length)) return true;
  return false;
}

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
/** By what words say that they leave something out. */
const LEFT_OUT = /\.{3,}|\*{3,}/u;
/** Whether all that the words give stands in the text in their order, where they say that they leave something out. */
function isShortened(whole: string, sought: string): boolean {
  const given = sought.split(LEFT_OUT).filter((one) => one !== "");
  let at = 0;
  for (const one of given) {
    const found = whole.indexOf(one, at);
    if (found < 0) return false;
    at = found + one.length;
  }
  return given.length > 0;
}

/** Numbers that stand raised, as a note's. */
export const RAISED = /[\u00b2\u00b3\u00b9\u2070-\u2079]+/gu;
/** A piece without the numbers that a court's paper has at the start of its lines, and those of its notes, which a file
 *  often gives as plain figures right after a word ("ten days2 of this order"). */
export const unnumbered = (piece: string): string =>
  piece
    .replace(/^[^\S\n]*\d{1,3}(?=\s|$)/gmu, "")
    .replace(RAISED, "")
    .replace(/(?<=\p{L}{2}[.,;:'"\u2019\u201d)]{0,2})\d{1,2}(?![\p{L}\d])/gu, "");

/** Whether a text has the words, `null` where it lacks them and wasn't read whole, or has them parted, or only within
 *  longer ones. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasWords({ pieces, isWhole }: Read, words: string): boolean | null {
  const sought = plainly(words).replace(/^["'.]+|(?:["']|\.{3,})+$/gu, "");
  if (sought === "") return null;
  const text = spelled(pieces.join(SEAM));
  const plain = text.replaceAll(GAP, "");
  const whole = plain.replaceAll(SEAM, "");
  const isIn = whole.includes(sought);
  if (isIn && standsIn(text, sought)) return true;
  if (!isWhole || isIn || isParted(plain, sought) || isShortened(whole, sought)) return null;
  return plainly(pieces.map(unnumbered).join("\n")).includes(sought) ? null : false;
}

/** Whether a text names a month or a day of the week, by the words of a language, `null` where it holds none. A name in
 *  small letters that the language writes with a capital is another word ("the Board may"). */
function namesMonth(view: View, text: string): boolean | null {
  const held = languageWords(view);
  if (!held.ok) return null;
  const { months, month_abbreviations, weekdays } = held.words.words;
  const words = [...months, ...month_abbreviations, ...weekdays].map(({ pattern }) => pattern.re);
  const month = new RegExp(`(?<!\\p{L})(?:${words.join("|")})(?!\\p{L})`, "giu");
  const isSmall = words.some((word) => /^\p{Ll}/u.test(word));
  return [...text.matchAll(month)].some(([name]) => isSmall || !/^\p{Ll}/u.test(name));
}

/** The fewest words by which it is told whether a text is in a language, more of them where it names a day in that
 *  (`NAMED`), as a heading does; and the share of them that its small words are at least where it is: of a paper's
 *  sentences in English about a third, and of one in another language next to none. */
const TELLING = 3;
export const NAMED = 8;
const SHARE = 0.12;
/** Whether a text, without the dates found in it, may be in another language than the one whose words are held, or partly:
 *  a day named there in words is found by none of them. What has too few words to tell is taken to be in it. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function isForeign(view: View, text: string, fewest: number): boolean {
  const held = languageWords(view);
  if (!held.ok) return true;
  const { articles, continuation_words, connectors, sentence_words } = held.words.words;
  const small = [...articles, ...continuation_words, ...connectors, ...sentence_words].map(({ pattern }) => pattern.re);
  const isSmall = new RegExp(`^(?:${small.join("|")})$`, "iu");
  // A letter of a script that the words held aren't written in counts as a word, since such a script may part none.
  const words = text.match(/\p{Script=Latin}+|\p{L}/gu) ?? [];
  if (words.length < fewest) return false;
  // One letter alone is a small word of many languages.
  return words.filter((word) => word.length > 1 && isSmall.test(word)).length < words.length * SHARE;
}

/** The signs by which a day or a month is written in Chinese, Japanese and Korean. */
const DAY_SIGN = /[\u6708\u65e5\u865f\u53f7\uc6d4\uc77c]/u;

/** Figures joined as a day may be in a form that no matcher reads surely, as "14.9.2026". */
const LIKE_A_DATE = /\d{1,4}\s?[./-]\s?\d{1,2}\s?[./-]\s?\d{1,4}/u;
const DAY = /^\d{4}-\d{2}-\d{2}/u;

/** The days that a date is told by: its own, or both ends of a stretch of days; `null` for any other imprecise one. */
export function daysOf({ value, precision }: DateTime): readonly string[] | null {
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
 *  not to only where the text was read whole, in that language, every date in it is told surely, and nothing else there
 *  looks like one or sets a day: a month's name beside a day in words, a day of the week, or "within 30 days", by which a
 *  day is counted, is told as neither. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function givesDay({ pieces, isWhole }: Read, date: DateTime, view: View): boolean | null {
  const made = matchersOf(view);
  const days = daysOf(date);
  if (!made.ok || days === null) return null;
  const { dates, periods } = made.matchers;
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
  if (namesMonth(view, rest) !== false || LIKE_A_DATE.test(rest) || DAY_SIGN.test(rest)) return null;
  const isCounted = periods(apart).some(({ limit }) => limit !== null);
  const fewest = found.some(({ words }) => /\p{L}{3}/u.test(words)) ? NAMED : TELLING;
  return isCounted || mayStand(rest, day) || isForeign(view, rest, fewest) ? null : false;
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

/** A text without the days in it, nor the names of months beside figures and of the days of the week, by which a month is no
 *  name ("April") and no shortened one ("May" of "Mayor"); `null` where none can be looked for. */
function undated({ pieces }: Read, view: View): readonly string[] | null {
  const [made, held] = [matchersOf(view), languageWords(view)];
  if (!made.ok || !held.ok) return null;
  const { months, month_abbreviations, weekdays } = held.words.words;
  const any = (words: readonly { readonly pattern: { readonly re: string } }[]) =>
    `(?<!\\p{L})(?:${words.map(({ pattern }) => pattern.re).join("|")})(?!\\p{L})`;
  const month = any([...months, ...month_abbreviations]);
  const near = "[ \\t.,]*";
  const named = new RegExp(`${any(weekdays)}|(?<=\\d\\p{L}{0,2}${near})${month}|${month}(?=${near}\\d)`, "giu");
  // A name in small letters that the language writes with a capital is another word ("may 3 people").
  const isSmall = months.some(({ pattern }) => /^\p{Ll}/u.test(pattern.re));
  return pieces.map((piece) => {
    let [rest, from] = ["", 0];
    for (const { start, end } of made.matchers.dates(piece)) {
      rest += `${piece.slice(from, start)} `;
      from = end;
    }
    return (rest + piece.slice(from)).replace(named, (name) => (!isSmall && /^\p{Ll}/u.test(name) ? name : " "));
  });
}
/** Whether all letters of a shorter word stand in a longer one in their order, from its first: "dept" in "department". */
function isWithin(short: string, word: string): boolean {
  let at = 0;
  for (const letter of word) if (letter === short[at]) at += 1;
  return short.length < word.length && word.startsWith(short.slice(0, 1)) && at === short.length;
}
/** Whether a text may have a name by its first letters ("J. R.", "DPW"), or one of its words shortened ("Dept.", "Comm'r",
 *  "Supt"). `words` are those of the name that tell whose it is, in small letters; an abbreviation that stands for no name
 *  ("Mr.") shortens none. */
function mayShorten(text: string, name: readonly string[], words: readonly string[], view: View): boolean {
  const plain = text.normalize("NFKD").replace(/\p{M}+/gu, "");
  const large = name.filter((word) => !/^\p{Ll}{1,3}$/u.test(word));
  const isFirst = [name, large].some((some) => {
    const first = some.map((word) => word.normalize("NFKD").slice(0, 1).toUpperCase());
    // Another may stand between two of them, as of a name that the record lacks.
    const letters = first.join("[.\\s]*(?:\\p{Lu}[.\\s]*)?");
    return first.length > 1 && new RegExp(`(?<!\\p{L})${letters}(?!\\p{L})`, "u").test(plain);
  });
  if (isFirst) return true;
  const held = languageWords(view);
  const others = held.ok ? held.words.words.abbreviations.map(({ pattern }) => pattern.re) : [];
  const other = new RegExp(`^(?:${others.join("|")})\\.?$`, "iu");
  // Of letters that stand one by one, as in "5 P.M.", the first ones were looked for above.
  const alone = "(?<!(?<!\\p{L})\\p{L}\\.\\s?)\\p{L}\\.(?!\\s?\\p{L}\\.)";
  const shortened = new RegExp(`(?<![\\p{L}'\u2019])(?:\\p{L}[\\p{L}'\u2019]+\\.?|${alone})`, "gu");
  return [...plain.matchAll(shortened)].some(([found]) => {
    const isMarked = /['\u2019.]/u.test(found);
    if (other.test(found) || (!isMarked && /^\p{Ll}{1,3}$/u.test(found))) return false;
    const short = found.replace(/[^\p{L}]+/gu, "").toLowerCase();
    const isEnding = (word: string) => word.endsWith(short.slice(-1)) || (short.length >= 3 && word.startsWith(short));
    return words.some((word) => isWithin(short, word) && (isMarked || isEnding(word)));
  });
}
/** Whether a text has a word of some names that tells whose it is. That it has none is said only where no word of any may
 *  stand there, shortened, in another script or as a month's name; and where it holds nothing but a day, nobody is named
 *  there, whoever is asked of. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function hasOneOf(read: Read, names: readonly string[], view: View): ReturnType<NamesReader> {
  const rest = undated(read, view);
  const isDated = rest?.some((piece, at) => piece !== read.pieces[at]) === true;
  if (read.isWhole && isDated && !/\p{L}/u.test(rest?.join("") ?? "")) return "day_alone";
  const own = rest ?? read.pieces;
  const stands = (pieces: readonly string[], word: string) =>
    WAYS.map((way) => hasWords({ ...read, pieces: pieces.map(way) }, way(word)));
  // A number and a word of few letters may be another's.
  const tells = (word: string) => !/\p{N}/u.test(word) && (word.length > 3 || !LATIN.test(word));
  let isUntold = !read.isWhole || rest === null || names.length === 0;
  for (const name of names) {
    const all = name
      .normalize("NFC")
      .split(/[^\p{L}\p{M}\p{N}]+/u)
      .filter((word) => word !== "");
    // Beside capitals "of", "the" and "van" tell nobody.
    const words = all.filter((word) => !(/\p{Lu}/u.test(name) && /^\p{Ll}{1,3}$/u.test(word)));
    const telling = words.filter(tells);
    for (const word of words) {
      const has = stands(own, word);
      if (tells(word) && has.includes(true)) return "one";
      isUntold ||=
        has.some((one) => one !== false) || (/\p{L}/u.test(word) && stands(read.pieces, word).includes(true));
    }
    const short = telling.map(unmarked);
    isUntold ||= telling.length === 0 || mayWriteOtherwise(read, name) || mayShorten(own.join("\n"), all, short, view);
  }
  return isUntold ? null : "none";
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

/** Of what stands elsewhere in the paper nothing is said, since the words cited alone tell whose it is; and of one that is
 *  cited whole, which tells nobody where to look, it isn't read. */
// canon:vehp3e — Each participant cites the attestation that states it
export const namesReader =
  (text: TextKeeping, view: () => View): NamesReader =>
  (ctx, passage, names) =>
    passage.extent.kind === "document" ? null : hasOneOf(textAt(text, ctx, [passage]), names, view());

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
export const dayGiven =
  (text: TextKeeping, view: () => View): DayGiven =>
  (ctx, passage, date) => {
    const has = (one: CitedPassage) => givesDay(textAt(text, ctx, [one]), date, view());
    const found = has(passage);
    const { document, extent } = passage;
    if (found !== false || extent.kind !== "pdf-page" || extent.rect === undefined) return found;
    // Of some lines of a page: a day that the page gives may begin in them and go on in the next.
    const page = { kind: extent.kind, ref: extent.ref, page: extent.page };
    return has({ document, extent: page as never }) === true ? null : false;
  };
/** The same, for those who ask it once, as a day is entered. */
export const dayReader = (text: TextKeeping, view: () => View): DayReader => {
  const given = dayGiven(text, view);
  return async (ctx, passage, date) => given(ctx, passage, date);
};
