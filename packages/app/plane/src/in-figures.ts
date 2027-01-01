// Whether the words cited for a figure have its amount, and its year or day: what `substrate/money` asks as a figure of
// money is recorded, and `substrate/analysis` as one is typed into a calculation, and each keeps with it. A true figure of
// a government must never read as doubted, so an amount is found missing only where every number that stands there was
// read as a source may print one; whatever leaves a doubt is `null`.
import {
  compareDecimals,
  decimalText,
  type Figure,
  figureReading,
  parseDecimal,
  parseFigure,
} from "@civicsmith/found-calc";
import type { DateTime } from "@civicsmith/found-civil-time";
import { type LanguageWord, languageWords, type View } from "@civicsmith/found-jurisdictions";
import { type Matchers, matchersOf } from "@civicsmith/found-recognisers";
import type { TextKeeping } from "@civicsmith/intake-text";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import type { AccountingPeriod, FigureInText, FigureReader } from "@civicsmith/substrate-money";
import type { LimitReader } from "@civicsmith/substrate-norms";
import {
  daysOf,
  type Extent,
  givesDay,
  hasWords,
  isForeign,
  NAMED,
  RAISED,
  type Read,
  textAt,
  unnumbered,
} from "./in-text.ts";

type Span = { readonly start: number; readonly end: number };
/** An amount as a text prints it: what it is without its sign, whether it is below zero, and its currency: `undefined`
 *  where none stands by it, and `null` where that isn't sure. */
type Amount = {
  readonly value: string;
  readonly isBelow: boolean;
  readonly currency: string | null | undefined;
};
/** A number of a text, with its signs and its scale word; whether it is digits alone; and whether it may be an amount: a
 *  year, a date, a share of a hundred and a part of an identifier are none. A length of time alone (`isLength`) is no
 *  amount of money either, but may be any other figure. */
type Numbered = Span & Amount & { readonly isBare: boolean; readonly mayBe: boolean; readonly isLength: boolean };

/** Whether anything of some spans stands where another does, by one look at each for however many are asked. */
function standing(spans: readonly Span[]): (one: Span) => boolean {
  const all = [...spans].sort((a, b) => a.start - b.start);
  let furthest = 0;
  const ends = all.map(({ end }) => (furthest = Math.max(furthest, end)));
  return ({ start, end }) => {
    let [from, to] = [0, all.length];
    while (from < to) {
      const half = (from + to) >> 1;
      if ((all[half]?.start ?? end) < end) from = half + 1;
      else to = half;
    }
    return (ends[from - 1] ?? 0) > start;
  };
}
/** Words of a language's list as one pattern. */
const anyOf = (words: readonly LanguageWord[]): string => `(?:${words.map(({ pattern }) => pattern.re).join("|")})`;
const ofWords = (words: readonly LanguageWord[]): RegExp => new RegExp(`(?<!\\p{L})${anyOf(words)}(?!\\p{L})`, "giu");

/** A text with each digit in one form, and without the numbers of its notes that stand raised and what isn't seen in it. A
 *  sign that is a number by itself, as a half, is told as a letter, so that no digits beside it are read for the whole. */
const cleaned = (text: string): string =>
  text
    .replace(RAISED, "")
    .replace(/[\u00ad\u200b-\u200d\u2060\ufeff]+/gu, "")
    .replace(/[\p{No}\p{Nl}]/gu, ODD)
    .normalize("NFKC");
const ODD = "\u02ac";

/** Two years that a text joins as one: the first in full, whether they follow each other, and whether a slash and a
 *  second part that may be a month join them ("2011/12"). */
type Pair = Span & {
  readonly first: number;
  readonly isInFull: boolean;
  readonly follow: boolean;
  readonly mayBeMonth: boolean;
};
const PAIR = /(?<!\d|\d[.,/-])(\d{4}|\d{2})\s?([-\u2010-\u2015/])\s?(\d{4}|\d{2})(?!\d|[-.,/]\d)/gu;
const MONTHS = 12;
function pairsIn(text: string): readonly Pair[] {
  return [...text.matchAll(PAIR)].flatMap((found) => {
    const [words, one = "", mark, other = ""] = found;
    const first = one.length === 4 ? Number(one) : 2000 + Number(one);
    if (first < 1700 || first > 2199 || (one.length === 2 && other.length === 4)) return [];
    return [
      {
        ...{ start: found.index, end: found.index + words.length, first, isInFull: one.length === 4 },
        follow: Number(other) === (other.length === 4 ? first + 1 : (first + 1) % 100),
        mayBeMonth: mark === "/" && other.length === 2 && Number(other) <= MONTHS,
      },
    ];
  });
}

/** Digits alone or parted in threes by commas, with nothing glued to them that may be more of the number. */
const DIGITS = /(?<![\p{L}\p{M}\p{N}]|\d[.,])(?:[1-9]\d{0,2}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?|\.\d+)(?!\d|[.,]\d)/gu;
/** What stands right before a number as a part of it: a minus sign or an opening bracket, before its currency or after. */
const FORE =
  /([-\u2212\u2013(])?(?:(?<![\p{L}\p{N}])([A-Z]{3})[^\S\n]|(\p{L}{0,3})([$\u00a3\u00a5\u20ac])[^\S\n]?)?([-\u2212\u2013(])?$/u;
const WORD = /^[^\S\n]?(\p{L}+)/u;
/** A currency after a number, and not that of the next one. */
const AFTER = /^[^\S\n]?(?:([$\u00a3\u00a5\u20ac])|([A-Z]{3})(?!\p{L}))(?![^\S\n]?\d)/u;
/** How much of a text is looked at before a number, and after one. */
const NEAR = 24;
const LONGEST_MONTH = 31;
const YEAR = /^(?:1[7-9]|2[01])\d{2}$/u;

const currencyOf = (mark: string): string | undefined => {
  const read = parseFigure(/^[A-Z]/u.test(mark) ? `1 ${mark}` : `${mark}1`);
  return read.ok ? read.currency : undefined;
};

/** Every number of a text, each read by `found/calc`. */
function numbersIn(text: string, { dates, periods }: Matchers, month: string): readonly Numbered[] {
  const isDated = standing([...dates(text), ...pairsIn(text)]);
  const isLength = standing(periods(text));
  const [beforeMonth, afterMonth] = [
    new RegExp(`^[^\\S\\n]?${month}(?!\\p{L})`, "iu"),
    new RegExp(`(?<!\\p{L})${month}\\.?[^\\S\\n]?$`, "iu"),
  ];
  return [...text.matchAll(DIGITS)].flatMap((found) => {
    const [digits] = found;
    const at = found.index;
    let end = at + digits.length;
    const after = (): string => text.slice(end, end + NEAR);
    const word = WORD.exec(after());
    const scaled = word === null ? null : parseFigure(`${digits} ${word[1]}`);
    // A letter that is glued on and no scale's may say anything of the number.
    if (word !== null && scaled?.ok !== true && !/^\s/u.test(word[0])) return [];
    const read = scaled?.ok === true ? scaled : parseFigure(digits);
    if (!read.ok || read.precision === "range") return [];
    if (word !== null && scaled?.ok === true) end += word[0].length;
    const marks: (string | null)[] = read.currency === undefined ? [] : [read.currency];
    const behind = AFTER.exec(after());
    const named = behind === null ? undefined : currencyOf(behind[1] ?? behind[2] ?? "");
    if (behind !== null && named !== undefined) {
      end += behind[0].length;
      marks.push(named);
    }
    const [fore = "", outer, code, letters = "", sign, inner] = FORE.exec(text.slice(Math.max(0, at - NEAR), at)) ?? [];
    const before = code === undefined && sign === undefined ? undefined : currencyOf(code ?? sign ?? "");
    // Letters glued to a sign make another currency of it, as "C$"; "US$" is its own.
    if (before !== undefined) marks.push(letters === "" || letters === "US" ? before : null);
    let start = at - fore.length;
    // A dash that joins it to what stands before is no minus sign.
    const beside = text[start - 1] ?? "";
    const isJoined = /^[-\u2212\u2013]/u.test(fore) && /[\p{L}\p{N}.,)]/u.test(beside);
    if (isJoined) start += 1;
    const signs = `${outer ?? ""}${inner ?? ""}`;
    const isBelow =
      (!isJoined && /[-\u2212\u2013]/u.test(signs)) ||
      (signs.includes("(") && after().startsWith(")")) ||
      /^[-\u2212](?=\s|$)/u.test(after());
    const isBare = marks.length === 0 && scaled?.ok !== true && /^\d+$/u.test(digits);
    const isPart =
      isJoined ||
      beside === "#" ||
      (/[-\u2010-\u2015/:]/u.test(beside) && /[\p{L}\p{N}]/u.test(text[start - 2] ?? "")) ||
      /^[-\u2010-\u2015/:][\p{L}\d]/u.test(after());
    const isOfMonth =
      Number(digits) <= LONGEST_MONTH &&
      (beforeMonth.test(after()) || afterMonth.test(text.slice(Math.max(0, at - NEAR), at)));
    const isNumber =
      !isDated({ start: at, end }) &&
      !/^[^\S\n]?[%\u2030]/u.test(after()) &&
      !(isBare && (YEAR.test(digits) || isPart || isOfMonth));
    const isOfTime = isBare && isLength({ start: at, end });
    const currency = marks.length > 1 && new Set(marks).size > 1 ? null : marks[0];
    const kinds = { mayBe: isNumber && !isOfTime, isLength: isNumber && isOfTime };
    return [{ start, end, value: read.value, isBelow, currency, isBare, ...kinds }];
  });
}

/** One amount, or both ends of a range, as what `parseFigure` read. */
const endsOf = (figure: Figure): readonly (Figure & { readonly value: string })[] => {
  if (figure.precision !== "range") return [figure];
  const isRounded = { low: figure.lowPrecision === "rounded", high: figure.highPrecision === "rounded" };
  return (["low", "high"] as const).map((end) => ({
    value: figure[end].replace(/^-/u, ""),
    sign: figure[end].startsWith("-") ? "-" : "+",
    precision: figure.approximate === true ? "approximate" : isRounded[end] ? "rounded" : "exact",
    ...(figure.currency !== undefined && { currency: figure.currency }),
  }));
};
const amountsOf = (figure: Figure): readonly Amount[] =>
  endsOf(figure).map(({ value, sign, currency }) => ({ value, isBelow: sign === "-", currency }));

const same = (one: string, other: string): boolean => {
  const [a, b] = [parseDecimal(one), parseDecimal(other)];
  return a !== null && b !== null && compareDecimals(a, b) === 0;
};
/** Digits with their point moved to the right. */
const shifted = (digits: string, by: number): string => {
  const [whole = "", part = ""] = digits.split(".");
  const all = whole + part.padEnd(by, "0");
  return `${all.slice(0, whole.length + by)}.${all.slice(whole.length + by) || "0"}`;
};
/** The powers of ten by which a table states its numbers: thousands, a hundred thousand, millions and so on. */
const POWERS = [0, 3, 5, 6, 7, 9, 12];
/** What a figure may stand for, without its sign: itself, or as much around it as it was rounded. */
function aroundOf(figure: Figure & { readonly value: string }): readonly [string, string] {
  const read = figureReading(
    figure.precision === "approximate"
      ? { value: figure.value, sign: "+", precision: "rounded" }
      : { ...figure, sign: "+" },
  );
  if (!read.ok) return [figure.value, figure.value];
  const text = (one: typeof read.lo): string => (one.n < 0n ? "0" : decimalText(one));
  return [text(read.lo), text(read.hi)];
}

/** Whether a number may be what a figure states, printed in another way: in thousands or the like, or with more of its
 *  digits than the figure has. */
function mayState(value: string, [low, high]: readonly [string, string]): boolean {
  const isWithin = (one: string, from: string, to: string): boolean => {
    const [a, b, c] = [parseDecimal(from), parseDecimal(one), parseDecimal(to)];
    return a !== null && b !== null && c !== null && compareDecimals(a, b) <= 0 && compareDecimals(b, c) <= 0;
  };
  return POWERS.some(
    (by) => isWithin(shifted(value, by), low, high) || isWithin(value, shifted(low, by), shifted(high, by)),
  );
}
/** The digits of a figure, one after another, without the noughts at the end of a part smaller than one, and without those
 *  before it, which a source that prints "95p" has none of. */
const digitsOf = (value: string): string =>
  (value.includes(".") ? value.replace(/\.?0+$/u, "") : value).replace(/\D/gu, "").replace(/^0+(?=\d)/u, "");
/** A number in a form that no reader here takes for what it is: with its power of ten ("1.5E+06"), or parts of one that a
 *  stroke parts ("3/4"). */
const UNREAD = /\d[Ee][+-]?\d|(?<![\d/])\d\/[2-9](?![\d/])/u;

/** Digits in groups, whatever parts them and whatever is glued to them, and a part smaller than one after a comma. */
const GROUPED = /(?<![\d.,])\d{1,3}(?:['\u2019.,\s]\d{2,3})+(?!\d)/gu;
const AFTER_COMMA = /(?<![\d.,])(\d+),(\d{1,2})(?!\d)/gu;
/** Every number that some digits may be together, though they are read as several, or as none: as "1 500", two columns of
 *  a row, or "1,5". */
function mayBeWhole(text: string): readonly string[] {
  const runs = [...text.matchAll(GROUPED)].flatMap(([run]) => {
    const groups = run.match(/\d+/gu) ?? [];
    return groups.flatMap((_, from) =>
      groups.slice(from + 1, from + GROUPS_MOST).map((_end, more) => groups.slice(from, from + more + 2).join("")),
    );
  });
  return [...runs, ...[...text.matchAll(AFTER_COMMA)].map(([, whole, part]) => `${whole}.${part}`)];
}
/** The most groups of digits that one amount has: those of a thousand billion. */
const GROUPS_MOST = 5;
/** Words that say a number below a hundred, or a part of one, and that the language's list of numbers lacks, since a sum
 *  of money is hardly told by them. */
const SAYS_NUMBER =
  /(?<!\p{L})(?:both|couple|dozens?|hal(?:f|ves)|once|pair|single|twice|(?:quarter|third|fourth|fifth|sixth|eighth|tenth)s?)(?!\p{L})/iu;
/** Below this an amount in words has no word of scale. */
const HUNDRED = parseDecimal("100");
const isBelowHundred = (value: string): boolean => {
  const read = parseDecimal(value);
  return read === null || HUNDRED === null || compareDecimals(read, HUNDRED) < 0;
};

/** How many of a unit of time the next one or a greater one has: seconds, minutes, hours, days, weeks, months, years. */
const TIMES = [5, 7, 12, 24, 30, 52, 60, 365, 3600];
/** A number that a word follows, as the unit it counts; or what a clock has after it. */
const COUNTS = /^(?:[^\S\n]|-)?\p{L}|^:\d/u;
/** Whether the numbers of a text may say a figure in another unit, since which unit any has isn't read: a length of time in
 *  a smaller or a greater one ("1 hour" of 60 minutes), or in two ("6:30", "1 hour 30 minutes"); and a share as a part of
 *  a whole ("9 of 10" of 90%). */
function mayBeConverted(
  text: string,
  numbers: readonly Numbered[],
  isOneSaid: boolean,
  isShare: boolean,
  [low, high]: readonly [string, string],
): boolean {
  const near = isShare ? 1 : 1e-6;
  const isIt = (one: number): boolean => one > Number(low) - near && one < Number(high) + near;
  const all = numbers.map(({ value, end }) => ({ is: Number(value), counts: COUNTS.test(text.slice(end, end + 2)) }));
  if (isShare) return all.some(({ is }, at) => isIt((100 * is) / (all[at + 1]?.is ?? 0)));
  return TIMES.some(
    (by) =>
      (isOneSaid && isIt(by)) ||
      all.some(({ is, counts }, at) => {
        const next = all[at + 1]?.is;
        if (!counts) return false;
        return isIt(is * by) || isIt(is / by) || (next !== undefined && (isIt(is * by + next) || isIt(is + next / by)));
      }),
  );
}

/** Whether a text has the amount of a figure, in any form in which a source may print one. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function givesAmount({ pieces, isWhole }: Read, figure: Figure, view: View): boolean | null {
  const [made, held] = [matchersOf(view), languageWords(view)];
  if (!made.ok || !held.ok) return null;
  const { matchers } = made;
  const words = held.words.words;
  const month = anyOf([...words.months, ...words.month_abbreviations]);
  const text = cleaned(pieces.join("\n"));
  const numbers = numbersIn(text, matchers, month);

  // Nobody states an amount of money by days, but any other figure may count them.
  const mayBeIt = ({ mayBe, isLength }: Numbered): boolean => mayBe || (isLength && figure.currency === undefined);
  const given: Amount[] = numbers.filter(mayBeIt);
  const joins = new RegExp(`^(?:\\s?[-\\u2010-\\u2015\\u2212]\\s?|\\s${anyOf(words.range_words)}\\s)$`, "iu");
  numbers.forEach((one, place) => {
    const next = numbers[place + 1];
    if (next === undefined || !joins.test(text.slice(one.end, next.start))) return;
    // Digits alone that are no amounts are none together either, as two parts of an account's number, or two years.
    if ([one, next].every((end) => end.isBare && !mayBeIt(end))) return;
    const range = parseFigure(`${text.slice(one.start, one.end)} to ${text.slice(next.start, next.end)}`);
    if (range.ok && range.precision === "range") given.push(...amountsOf(range));
  });
  const spans: Span[] = [...numbers];
  const isOfCurrency = standing(numbers.filter(({ currency }) => typeof currency === "string"));
  let isRead = true;
  for (const one of matchers.amounts(text)) {
    spans.push(one);
    const read = parseFigure(one.figure);
    if (!read.ok) isRead = false;
    // What brackets close in may be below zero; and an own sign says more of a number than the words do.
    else if (!one.bracketed && !isOfCurrency(one)) given.push(...amountsOf(read));
  }

  const isCounted =
    ofWords([...words.numbers, ...words.other_numbers]).test(text) ||
    (figure.currency === undefined && SAYS_NUMBER.test(text));
  /** Whether all that stands there is known for what it is, and something there is an amount. */
  const isSure = (): boolean => {
    if (!isWhole || !isRead || text.includes(ODD) || UNREAD.test(text) || /(?!\d)\p{Nd}|\p{Script=Han}/u.test(text))
      return false;
    const isSpoken = standing(spans);
    const isLeftOver = [...text.matchAll(ofWords(words.magnitudes))].some(
      ({ index, 0: word }) => word.length > 2 && !isSpoken({ start: index, end: index + word.length }),
    );
    if (isLeftOver || isForeign(view, text, NAMED)) return false;
    return pieces.some((piece) => {
      const line = /^\s*\d+\s*$/u.test(piece) ? piece : unnumbered(piece);
      return numbersIn(cleaned(line), matchers, month).some(mayBeIt);
    });
  };
  const digits = text.replace(/\D/gu, "");
  const together = mayBeWhole(text);
  // A figure typed in alone has no unit, and is held against the numbers as they stand.
  const hasUnit = figure.currency === undefined && figure.unit !== undefined;
  const isCountedTime = standing(hasUnit ? matchers.periods(text) : []);
  /** Whether a unit of time stands there without a number, as "an hour". */
  const isOneSaid =
    hasUnit &&
    [...text.matchAll(ofWords(words.time_units))].some(
      ({ index, 0: word }) => !isCountedTime({ start: index, end: index + word.length }),
    );

  const found = endsOf(figure).map((end): boolean | null => {
    const { value, sign, currency } = end;
    const isIt = (one: Amount): boolean =>
      same(one.value, value) &&
      (one.isBelow === (sign === "-") || same(value, "0")) &&
      (one.currency === undefined || currency === undefined || one.currency === currency);
    // Which unit a number has there isn't read, so a percentage is never told to be found by its number alone.
    const isShare = figure.unit === "percent";
    if (given.some(isIt)) return isShare ? null : true;
    const around = aroundOf(end);
    const mayStandThere =
      same(value, "0") ||
      digits.includes(digitsOf(value)) ||
      [...numbers, ...given].some(
        ({ value }) => mayState(value, around) || (isShare && mayState(shifted(value, 2), around)),
      ) ||
      together.some((one) => mayState(one, around)) ||
      (hasUnit && mayBeConverted(text, numbers, isOneSaid, isShare, around)) ||
      (isCounted && (isBelowHundred(value) || (hasUnit && !isShare)));
    return !mayStandThere && isSure() ? false : null;
  });
  return found.includes(false) ? false : found.includes(null) ? null : true;
}

const DAY_LONG = 86_400_000;
/** The fewest days of a period that is a year, and no band of days. */
const YEAR_LONG = 350;
/** The first of the two years that a figure's year joins; `null` where it is of one year, of some days or of none. */
function firstYear(stated: AccountingPeriod, days: readonly string[] | null): number | null {
  if ("undetermined" in stated)
    return pairsIn(cleaned(stated.fiscal.label)).find(({ follow }) => follow)?.first ?? null;
  const [from = "", to = ""] = days ?? [];
  const isYearLong = Date.parse(to) - Date.parse(from) >= YEAR_LONG * DAY_LONG;
  const first = Number(from.slice(0, 4));
  return isYearLong && Number(to.slice(0, 4)) === first + 1 ? first : null;
}

/** The forms in which the place's papers write a fiscal year. */
function yearForms(view: View): readonly RegExp[] {
  const forms = view.fiscal_year_forms;
  return (Array.isArray(forms) ? forms : []).flatMap((form) => {
    const { pattern } = form as { readonly pattern?: { readonly re?: unknown; readonly flags?: unknown } };
    if (typeof pattern?.re !== "string") return [];
    const flags = typeof pattern.flags === "string" ? pattern.flags : "";
    return [new RegExp(pattern.re, `${flags.replace("g", "")}g`)];
  });
}
/** What stands right before two years that are a fiscal year's. */
const FISCAL = /(?<!\p{L})FY[^\S\n]?$/iu;

/** Whether a text names a figure's year, or gives its day: `false` only where it names another surely. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function givesPeriod(read: Read, stated: AccountingPeriod, view: View): boolean | null {
  const [made, held] = [matchersOf(view), languageWords(view)];
  if (!made.ok || !held.ok) return null;
  const { period, fiscal } = stated;
  if (fiscal !== null && /\d{2}/u.test(fiscal.label) && hasWords(read, fiscal.label) === true) return true;
  const day = period === null ? null : givesDay(read, period as DateTime, view);
  if (day === true) return true;
  const days = period === null ? null : daysOf(period as DateTime);
  const text = cleaned(read.pieces.join("\n"));
  const first = firstYear(stated, days);
  if (first === null) {
    const isOneDay = days?.length === 1 && !("undetermined" in stated);
    return isOneDay && day === false && made.matchers.dates(text).length > 0 ? false : null;
  }

  const pairs = pairsIn(text);
  const isFiscal = ({ start }: Pair): boolean => FISCAL.test(text.slice(0, start));
  if (pairs.some((pair) => pair.follow && pair.first === first && (pair.isInFull || isFiscal(pair)))) return true;
  const ofYears = held.words.words.time_units.filter(({ value }) => value === "years");
  const yearWord = new RegExp(`(?<!\\p{L})${anyOf(ofYears)}[^\\S\\n]*$`, "iu");
  const isInForm = standing(
    yearForms(view).flatMap((form) =>
      [...text.matchAll(form)].map(({ index, 0: words }) => ({ start: index, end: index + words.length })),
    ),
  );
  const isSure = (pair: Pair): boolean => {
    if (!pair.follow || pair.mayBeMonth || !(pair.isInFull || isFiscal(pair))) return false;
    const before = text.slice(text.lastIndexOf("\n", pair.start - 1) + 1, pair.start);
    // Two years alone in a cell may be the number of a resolution or a contract, whose heading stands elsewhere.
    return isFiscal(pair) || yearWord.test(before) || isInForm(pair);
  };
  let [rest, from] = ["", 0];
  for (const { start, end } of pairs) {
    rest += `${text.slice(from, start)}\n`;
    from = end;
  }
  rest += text.slice(from);
  // A stretch of years ("2025-26 to 2028-29") has those between its ends too.
  const firsts = pairs.map((pair) => pair.first);
  const mayNameIt =
    pairs.some((pair) => !pair.follow) ||
    (Math.min(...firsts) <= first && first <= Math.max(...firsts)) ||
    [first, first + 1].some((year) => {
      const [century, own] = [String(year).slice(0, 2), String(year).slice(2)];
      return new RegExp(`(?<!\\d|\\d[.,])(?:${century})?${own}(?!\\d|[.,]\\d)`, "u").test(rest);
    });
  return read.isWhole && !mayNameIt && pairs.some(isSure) ? false : null;
}

/** Whether the words cited for a figure have it. Of some lines of a page a figure that they lack is looked for in the whole
 *  page too, since it may begin in them and go on in the next: then it can't be told. */
export function amountFound(
  readAt: (one: CitedPassage) => Read,
  passage: CitedPassage,
  figure: AsJson<Figure>,
  view: View,
  read: Read = readAt(passage),
): boolean | null {
  const ofAmount = (one: Read) => givesAmount(one, figure as Figure, view);
  const found = ofAmount(read);
  const page = found === false ? pageOf(passage) : null;
  if (page === null) return found;
  const onPage = ofAmount(readAt(page));
  return (figure.unit === "percent" ? onPage !== false : onPage === true) ? null : false;
}

/** The whole page, where a passage is some lines of it; else `null`. */
function pageOf(passage: CitedPassage): CitedPassage | null {
  const extent = passage.extent as unknown as Extent;
  if (extent.kind !== "pdf-page" || extent.rect === undefined) return null;
  return { ...passage, extent: { kind: extent.kind, ref: extent.ref, page: extent.page } as never };
}

/** What is found of a figure of money in the words cited for it: its amount, as `amountFound` has it, and its year or day,
 *  a day looked for in the whole page as the amount is. */
export function foundOf(
  readAt: (one: CitedPassage) => Read,
  passage: CitedPassage,
  { figure, period }: Parameters<FigureReader>[2],
  view: View,
): FigureInText {
  const ofPeriod = (one: Read) => givesPeriod(one, period, view);
  const read = readAt(passage);
  const found = { amount: amountFound(readAt, passage, figure, view, read), period: ofPeriod(read) };
  const isOneDay = period.period !== null && daysOf(period.period as DateTime)?.length === 1;
  const page = found.period === false && isOneDay ? pageOf(passage) : null;
  return page === null || ofPeriod(readAt(page)) !== true ? found : { ...found, period: null };
}

/** What `substrate/money` and `substrate/analysis` ask once, as a figure is entered, and keep with it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const figureReader =
  (text: TextKeeping, view: () => View): FigureReader =>
  async (ctx, passage, stated) =>
    foundOf((one) => textAt(text, ctx, [one]), passage, stated, view());

/** What `substrate/norms` asks once, as a norm with a target is declared: whether its limit stands in the words cited. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const limitReader =
  (text: TextKeeping, view: () => View): LimitReader =>
  async (ctx, passage, figure) =>
    amountFound((one) => textAt(text, ctx, [one]), passage, figure, view());
