// What a text states that evidence can be asked for: its quotations, its dates, its figures and its names, in English.
// The same reader reads a sentence and what it cites, so two spellings of one date or one amount meet as one value.
//
// What it does not tell: a name of one ordinary capitalized word that opens a sentence, which looks like any other
// word there; a small count written in words ("two officials"), which is how anyone speaks of what they have just
// named, and which only `countsInWords` gives; and a day of the week.

import { decimalText, parseDecimal, parseFigure } from "@civicsmith/found-calc";
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import { numberNamer } from "@civicsmith/found-recognisers";
import { onlySeen } from "./visible.ts";

/** A text made ready to be compared: one form for each letter, mark and space, and nothing unseen left between them. */
export const plain = (text: string): string =>
  text
    .normalize("NFKC")
    .replace(/\p{Cf}/gu, "")
    .replace(/[‘’‛ʼ]/g, "'")
    .replace(/[“”„«»]/g, '"')
    .replace(/[‐‑‒–—―−]/g, "-")
    .replace(/\s+/g, " ")
    .trim();

/** Whether a reader would see no word in a text. */
export const blank = (text: string): boolean => plain(onlySeen(text)) === "";

const WORD = /[\p{Lu}\p{Ll}\p{Nd}]/u;
/** A word, or one mark or letter that is part of none. */
const TOKEN = /[\p{Lu}\p{Ll}\p{Nd}]+|\S/gu;

/** A text with each dash that breaks off a phrase set apart from the words beside it, so that none is read as the hyphen
 *  of a word or the minus of a figure. */
export const dashesApart = (text: string): string =>
  text.replace(/(?<!\p{Nd})(?:[—―]|--+)|(?:[—―]|--+)(?!\p{Nd})/gu, " $& ");

/** An instant with its time set apart from its date, as a sentence would write it. */
const timeApart = (text: string): string => text.replace(/(\d)T(?=\d{2}:\d{2})/g, "$1 ");

/** Whether a part of a text, found at a place, is whole there: neither end of it is met by more of the same word. */
function wholeAt(text: string, part: string, at: number): boolean {
  const before = text[at - 1];
  const after = text[at + part.length];
  return (
    !(before !== undefined && WORD.test(part[0] as string) && WORD.test(before)) &&
    !(after !== undefined && WORD.test(part[part.length - 1] as string) && WORD.test(after))
  );
}

/** How many places a part may stand and not be whole before a text of one phrase over and over is read as such. */
const TRIES = 64;

/** Whether a text holds another whole. */
export function holds(text: string, part: string): boolean {
  if (part === "") return false;
  let at = text.indexOf(part);
  for (let tries = 0; at !== -1 && tries < TRIES; tries++) {
    if (wholeAt(text, part, at)) return true;
    at = text.indexOf(part, at + 1);
  }
  return at !== -1 && holdsAmongMany(text, part, at);
}

/** The same, from a place on, reading each character once however often the part stands in the text (Knuth, Morris and
 *  Pratt). */
function holdsAmongMany(text: string, part: string, from: number): boolean {
  /** How much of the part is still matched where the character after a match of each length is another. */
  const back = new Int32Array(part.length + 1);
  for (let end = 1, matched = 0; end < part.length; end++) {
    while (matched > 0 && part.charCodeAt(end) !== part.charCodeAt(matched)) matched = back[matched] as number;
    if (part.charCodeAt(end) === part.charCodeAt(matched)) matched++;
    back[end + 1] = matched;
  }
  for (let end = from, matched = 0; end < text.length; end++) {
    while (matched > 0 && text.charCodeAt(end) !== part.charCodeAt(matched)) matched = back[matched] as number;
    if (text.charCodeAt(end) === part.charCodeAt(matched)) matched++;
    if (matched < part.length) continue;
    if (wholeAt(text, part, end + 1 - part.length)) return true;
    matched = back[matched] as number;
  }
  return false;
}

/** Texts asked for many parts, each as `holds` answers. A part is looked for only where the rarest of its words stands,
 *  so that many sentences over a long text do not each read it through. */
export class Phrases {
  readonly #text: string;
  readonly #asked = new Map<string, boolean>();
  #places: ReadonlyMap<string, readonly number[]> | null = null;

  /** Takes texts that `plain` made ready, which hold no line break, so no part is found across two of them. */
  constructor(texts: readonly string[]) {
    this.#text = texts.join("\n");
  }

  holds(part: string): boolean {
    const known = this.#asked.get(part);
    if (known !== undefined) return known;
    const answer = this.#find(part);
    this.#asked.set(part, answer);
    return answer;
  }

  #find(part: string): boolean {
    this.#places ??= Phrases.#placesIn(this.#text);
    let rarest: { readonly places: readonly number[]; readonly from: number } | null = null;
    for (const { 0: token, index } of part.matchAll(TOKEN)) {
      const places = this.#places.get(token);
      if (places === undefined) return false;
      if (rarest === null || places.length < rarest.places.length) rarest = { places, from: index };
    }
    if (rarest === null) return false;
    const { places, from } = rarest;
    return places.some((place) => {
      const at = place - from;
      return at >= 0 && this.#text.startsWith(part, at) && wholeAt(this.#text, part, at);
    });
  }

  static #placesIn(text: string): ReadonlyMap<string, readonly number[]> {
    const places = new Map<string, number[]>();
    for (const { 0: token, index } of text.matchAll(TOKEN)) {
      const held = places.get(token);
      if (held === undefined) places.set(token, [index]);
      else held.push(index);
    }
    return places;
  }
}

// ---- quotations ----

// Curved single marks are read before they are made straight. A straight one opens a quotation only after a space and
// before a letter, and one between letters is an apostrophe. A quotation never closed runs to the end.
export const QUOTATION =
  /“([^”]*)(?:”|$)|«([^»]*)(?:»|$)|(?<!\d)"([^"]*)(?:"|$)|‘((?:[^‘’]|’(?=\p{L}))*)’(?!\p{L})|(?<=^|[\s([])'(?=\p{L})((?:[^']|(?<=\p{L})'(?=\p{L}))*)'(?!\p{L})/gu;

/** The quotations a text makes, each without the stop a sentence puts inside the closing mark. */
function quotationsIn(text: string): readonly string[] {
  return [...text.matchAll(QUOTATION)]
    .map((found) => timeApart(plain(found.slice(1).find((one) => one !== undefined) ?? "")).replace(/[.,]$/, ""))
    .filter((words) => words !== "");
}

// ---- dates ----

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH =
  "(?:January|February|March|April|May|June|July|August|September|October|November|December|(?:Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)(?:\\.|(?![\\p{L}])))";
const DAY = "(?:0?[1-9]|[12]\\d|3[01])";
const YEAR = "(?:1[89]|2[01])\\d{2}";
// A date may stand after a hyphen where another number does before it, as the second year of two.
const EDGE = "(?<![\\p{L}\\p{Nd}.,]|\\p{L}-)";
const END = "(?![\\p{Nd}]|[.,/]\\p{Nd})";
// `March 9, 1430 hours` gives a time after a day, and no year.
const NO_HOURS = "(?! ?(?:hours|hrs?|h)(?!\\p{L}))";

type Named = Readonly<Record<string, string | undefined>>;
const two = (digits: string): string => digits.padStart(2, "0");
const monthOf = (word: string): string => two(String(MONTHS.indexOf(word.slice(0, 3).toLowerCase()) + 1));

/** The times a clock's reading may name: `T14:30`; and, where neither half of the day is said, `t02:30` for either. */
function clock(hour: string, rest: string, half: string | undefined): readonly string[] {
  const at = Number(hour);
  if (half === undefined) return [`T${two(hour)}${rest}`, ...(at >= 1 && at <= 12 ? [`t${two(hour)}${rest}`] : [])];
  if (at < 1 || at > 12) return [`T${two(hour)}${rest}`];
  return [`T${two(String((at % 12) + (half.toLowerCase() === "p" ? 12 : 0)))}${rest}`];
}

/** Each way a date or a time of day is written, and the days, months, years or times it may name: `2024-03-05`,
 *  `2024-03`, `2024`, `--03-05` for a day with no year, `--03` for a month with none, and a time as `clock` gives it.
 *  The first that fits is taken. */
const DATES: readonly {
  readonly group: string;
  readonly form: string;
  readonly read: (named: Named) => readonly string[];
}[] = [
  // `FY24`, `FY 2023-24`: a year as an office writes its own.
  {
    group: "y12",
    form: `FY ?'?(?<y12>${YEAR}|\\d{2})(?:[-/](?<z12>\\d{4}|\\d{2}))?(?!\\p{Nd})`,
    read: ({ y12, z12 }) => {
      const [first, last] = [y12, z12].map((year) => (year?.length === 2 ? `20${year}` : year));
      return last === undefined ? [first as string] : [`${first}/${last}`];
    },
  },
  {
    group: "y1",
    form: `(?<y1>\\d{4})-(?<m1>0[1-9]|1[0-2])-(?<d1>${DAY})(?!\\p{Nd})`,
    read: ({ y1, m1, d1 }) => [`${y1}-${m1}-${two(d1 as string)}`],
  },
  { group: "y2", form: `(?<y2>\\d{4})-(?<m2>0[1-9]|1[0-2])(?![\\p{Nd}-])`, read: ({ y2, m2 }) => [`${y2}-${m2}`] },
  {
    group: "y3",
    form: `(?<n3>${MONTH}) (?<d3>${DAY})(?:st|nd|rd|th)?,? (?<y3>\\d{4})${NO_HOURS}${END}`,
    read: ({ n3, d3, y3 }) => [`${y3}-${monthOf(n3 as string)}-${two(d3 as string)}`],
  },
  {
    group: "y4",
    form: `(?<d4>${DAY})(?:st|nd|rd|th)? (?:(?:day )?of )?(?<n4>${MONTH}),? (?<y4>\\d{4})${NO_HOURS}${END}`,
    read: ({ n4, d4, y4 }) => [`${y4}-${monthOf(n4 as string)}-${two(d4 as string)}`],
  },
  {
    group: "y5",
    form: `(?<n5>${MONTH}),? (?<y5>\\d{4})${NO_HOURS}${END}`,
    read: ({ n5, y5 }) => [`${y5}-${monthOf(n5 as string)}`],
  },
  {
    // Which of the two is the month is not told by the numbers, so either reading is one the evidence may bear out.
    group: "y6",
    form: `(?<a6>\\d{1,2})/(?<b6>\\d{1,2})/(?<y6>\\d{4}|\\d{2})(?![\\p{Nd}/])`,
    read: ({ a6, b6, y6 }) => {
      const year = y6?.length === 2 ? `20${y6}` : y6;
      return [
        [a6, b6],
        [b6, a6],
      ]
        .filter(([month, day]) => Number(month) >= 1 && Number(month) <= 12 && Number(day) >= 1 && Number(day) <= 31)
        .map(([month, day]) => `${year}-${two(month as string)}-${two(day as string)}`);
    },
  },
  {
    group: "d7",
    form: `(?<n7>${MONTH}) (?<d7>${DAY})(?:st|nd|rd|th)?(?![\\p{L}\\p{Nd}%])(?![.,]\\p{Nd})`,
    read: ({ n7, d7 }) => [`--${monthOf(n7 as string)}-${two(d7 as string)}`],
  },
  {
    // None where the month has a day and a year of its own: "page 2 May 3, 2026".
    group: "d8",
    form: `(?<d8>${DAY})(?:st|nd|rd|th)? (?:(?:day )?of )?(?<n8>${MONTH})(?!\\p{L})(?!\\.? ${DAY}(?:st|nd|rd|th)?,? \\d{4}${NO_HOURS}${END})`,
    read: ({ n8, d8 }) => [`--${monthOf(n8 as string)}-${two(d8 as string)}`],
  },
  // A fiscal or a school year, as `2023-24`.
  {
    group: "y9",
    form: `(?<y9>${YEAR})-(?<z9>\\d{2})(?![\\p{Nd}-])`,
    read: ({ y9, z9 }) => [`${y9}/${(y9 as string).slice(0, 2)}${z9}`],
  },
  // A time of day is no count: `10:30` bears out neither ten nor thirty of anything.
  {
    group: "h10",
    form: `(?<h10>[01]?\\d|2[0-3]):(?<i10>[0-5]\\d)(?::(?<s10>[0-5]\\d)(?:\\.\\d+)?)?(?:Z(?!\\p{L})| ?(?<p10>[apAP])\\.?[mM](?!\\p{L})\\.?)?(?![\\p{Nd}:])`,
    read: ({ h10, i10, s10, p10 }) => clock(h10 as string, `:${i10}${s10 === undefined ? "" : `:${s10}`}`, p10),
  },
  {
    group: "h11",
    form: `(?<h11>0?[1-9]|1[0-2]) ?(?<p11>[apAP])\\.?[mM](?!\\p{L})\\.?`,
    read: ({ h11, p11 }) => clock(h11 as string, ":00", p11),
  },
  { group: "y0", form: `(?<y0>${YEAR})(?![\\p{L}\\p{Nd}%])(?![.,]\\p{Nd})`, read: ({ y0 }) => [y0 as string] },
];
const DATE = new RegExp(`${EDGE}(?:${DATES.map(({ form }) => form).join("|")})`, "gu");
// A month alone is a date only where a word before it makes it one: `may` and `march` are other words too.
const MONTH_ALONE = new RegExp(
  `\\b(?:in|since|until|by|during|through|before|after|last|next|early|late|of) (?<n>${MONTH})(?!\\p{L})(?! \\p{Nd})`,
  "gu",
);

type Dated = { readonly said: string; readonly from: number; readonly to: number; readonly days: readonly string[] };

/** A month written in capitals, as minutes and letterheads have it. */
const MONTH_IN_CAPITALS =
  /(?<!\p{L})(?:JANUARY|FEBRUARY|MARCH|APRIL|MAY|JUNE|JULY|AUGUST|SEPTEMBER|OCTOBER|NOVEMBER|DECEMBER|JAN|FEB|MAR|APR|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)(?!\p{L})/gu;

/** What tells the number of a thing from a day, by the very words and the one judgment that the days of a document are
 *  read by (`daysIn` of `found/rule-questions`). This package reads English, whatever place a case is of. */
// canon:8ghvb1 — Undetermined is a first-class answer
const isOfThing = (() => {
  const english = languageWords({ language: { value: "en" } } as unknown as View);
  if (!english.ok) throw new Error(`case-judging: no English words, ${english.code}`);
  return numberNamer(english.words);
})();
/** A number with no ending of a day's, before a month's name or "of" and one. */
const BARE_DAY = new RegExp(`^${DAY} (?<of>of )?(?=${MONTH})`, "u");
/** Where a line begins with such a number: `plain` makes one line of a text, and a name that heads a page is no name of
 *  the number beneath it. */
const DAY_BELOW = new RegExp(`(?=${DAY}\\s{1,2}(?:of\\s{1,2})?${MONTH})(?<=[\\r\\n][^\\S\\r\\n]*)`, "giu");
const LINE = "\u2424";

/** The dates a text gives. `every`: a thing's number before a month is read as its day too, for whoever looks for what may
 *  be told and not for what is shown. */
export function datesIn(written: string, every = false): readonly Dated[] {
  const text = written.replace(MONTH_IN_CAPITALS, (month) => `${month.slice(0, 1)}${month.slice(1).toLowerCase()}`);
  const found: Dated[] = [];
  for (const match of text.matchAll(DATE)) {
    const named = match.groups as Named;
    const days = DATES.find(({ group }) => named[group] !== undefined)?.read(named) ?? [];
    const [said, from] = [match[0], match.index];
    const bare = BARE_DAY.exec(said);
    const before = text.slice(Math.max(0, from - 90), from).replaceAll(LINE, "\n");
    // Of a thing's number and a month after it, the month is a date, and its year.
    if (!every && bare !== null && isOfThing(before, bare.groups?.["of"] !== undefined)) {
      const at = bare[0].length;
      const month = days.map((day) => day.slice(0, -3));
      found.push({ said: said.slice(at), from: from + at, to: from + said.length, days: month });
    } else if (days.length > 0) found.push({ said, from, to: from + said.length, days });
  }
  for (const match of text.matchAll(MONTH_ALONE)) {
    const month = (match.groups as Named)["n"] as string;
    const to = match.index + match[0].length;
    found.push({ said: month, from: to - month.length, to, days: [`--${monthOf(month)}`] });
  }
  return found;
}

/** Every way a date in the evidence may be spoken of: itself, its month, its year, and its day or month alone; and a
 *  time, itself, without its seconds, and without the half of the day it is in. */
function spokenOf(day: string): readonly string[] {
  const time = /^T(\d{2})(:\d{2})(:\d{2})?$/.exec(day);
  if (time !== null) {
    const [, hour = "", minute = "", second] = time;
    const either = `t${two(String(Number(hour) % 12 || 12))}`;
    const ends = second === undefined ? [minute] : [minute, `${minute}${second}`];
    return ends.flatMap((end) => [`T${hour}${end}`, `${either}${end}`]);
  }
  if (day.startsWith("t")) return [];
  const [, year, month, date] = /^(\d{4})?(?:-)?(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(day) ?? [];
  if (day.includes("/")) return [day, ...day.split("/")];
  return [
    day,
    ...(year === undefined ? [] : [year]),
    ...(year !== undefined && month !== undefined ? [`${year}-${month}`] : []),
    ...(month === undefined ? [] : [`--${month}`]),
    ...(month !== undefined && date !== undefined ? [`--${month}-${date}`] : []),
  ];
}

// ---- figures ----

/** One reading of a figure: its value in one spelling, with a minus sign where it is below nothing, and its unit:
 *  `percent`, `points` of a percentage, a currency's code, `digest` for a fingerprint, or `edition` for the number of
 *  one, which is a name and no amount. */
export type Reading = { readonly value: string; readonly unit: string | null };
export type Figure = {
  readonly said: string;
  readonly readings: readonly Reading[];
  /** Of a figure a sentence states: how it says that the amount isn't given to the last digit, `null` where it doesn't;
   *  and what the last place it prints is worth, `null` where it prints an amount in full. */
  readonly hedged?: Hedge | null;
  readonly place?: number | null;
};
/** `near` it either way; `over` it; `under` it and close, as `nearly` is; or `below` it, which may be far. */
type Hedge = "near" | "over" | "under" | "below";

const SMALL =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = ["twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const SCALES: Readonly<Record<string, number>> = {
  dozen: 12,
  hundred: 100,
  thousand: 1e3,
  million: 1e6,
  billion: 1e9,
  trillion: 1e12,
};
const SCALE = "thousand|million|billion|trillion";
const NUMBER_WORD = `(?:${[...SMALL, ...TENS, ...Object.keys(SCALES)].join("|")})`;
const MONEY_WORD = "(?:dollars?|euros?|pounds?|cents?)";
const SHARE_WORD = "(?:percentage[ -]points?|percent|per cent)";
const IN_DIGITS = `(?:(?<sign>[$€£¥]|(?:USD|EUR|GBP|CAD|AUD) )\\s?)?(?<digits>\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?|\\.\\d+)(?:(?<short>k|mn?|bn?)(?![\\p{L}\\p{Nd}])|[ -]?(?<scale>${SCALE})\\b)?(?<unit>\\s?%|[ -](?:${SHARE_WORD}|${MONEY_WORD})\\b)?`;
const IN_WORDS = `(?<words>\\b${NUMBER_WORD}(?:(?:(?<=hundred|thousand|million|billion) and |[ -])${NUMBER_WORD})*\\b)(?<unitWord>[ -](?:${SHARE_WORD}|${MONEY_WORD})\\b)?`;
// A fingerprint is one thing said, whose digits are no figures.
const IN_HEX = "(?<![\\p{L}\\p{Nd}])(?<digest>[0-9a-f]{64})(?![\\p{L}\\p{Nd}])";
const FIGURE = new RegExp(`${IN_HEX}|${IN_DIGITS}|${IN_WORDS}`, "giu");

const EDITION = "edition";
export const PERCENT = "percent";
export const POINTS = "points";
const DIGEST = "digest";
const ofEdition = (text: string, from: number): boolean =>
  /(?<!\p{L})edition (?:no\. |number )?$/iu.test(text.slice(Math.max(0, from - 17), from));

const value = (text: string): string | null => {
  const read = parseDecimal(text);
  if (read === null) return null;
  const written = decimalText(read);
  return written.includes(".") ? written.replace(/\.?0+$/, "") : written;
};

/** The number a run of number words comes to: `four hundred and twelve thousand` is 412000. */
function wordsValue(words: string): number {
  let total = 0;
  let part = 0;
  for (const word of words.toLowerCase().split(/[ -]+/)) {
    if (word === "and") continue;
    const scale = SCALES[word];
    const tens = TENS.indexOf(word);
    if (scale === undefined) part += tens >= 0 ? (tens + 2) * 10 : SMALL.indexOf(word);
    else if (scale < 1000) part = Math.max(part, 1) * scale;
    else {
      total += Math.max(part, 1) * scale;
      part = 0;
    }
  }
  return total + part;
}

const CURRENCIES: Readonly<Record<string, string>> = { dollar: "USD", euro: "EUR", pound: "GBP" };
function unitOf(written: string | undefined): string | null {
  const word = written?.replace(/^[ -]/, "").toLowerCase();
  if (word === undefined) return null;
  if (word === "%" || word === "percent" || word === "per cent") return PERCENT;
  if (word.startsWith("percentage")) return POINTS;
  return CURRENCIES[word.replace(/s$/, "")] ?? null;
}

// ---- the sign of a figure ----

type Signs = readonly ("" | "-")[];
const AS_WRITTEN: Signs = [""];
const BELOW: Signs = ["-"];
const EITHER: Signs = ["", "-"];
/** A value with its sign. Nothing has none. */
const signed = (sign: Signs[number], amount: string): string => (amount === "0" ? amount : `${sign}${amount}`);

// A hyphen after a word, a number or another mark that ends one joins the two, or is a range's.
const MINUS = /(?:(?<![\p{L}\p{M}\p{Nd}%)\]-])-|(?<![\p{L}\p{Nd}])(?<!\p{Nd} )(?:minus|negative) )$/iu;
const PLUS = /\+[$€£¥]?$/;
// Words by which a sentence says that an amount is taken away or lacking, so that `fell by 5%` says what a result of
// -5% does; and those that say the opposite, for the figure they stand nearer to.
const DIRECTION =
  /(?<!\p{L})(?:(?<fall>f[ae]ll(?:s|en|ing)?|drop(?:s|ped|ping)?|declin(?:e[sd]?|ing)|decreas(?:e[sd]?|ing)|reduc(?:e[sd]?|ing|tions?)|lower(?:s|ed|ing)?|less|fewer|cut(?:s|ting)?|shr(?:ank|unk|inks?|inking|inkage)|sank|sinks?|slid|slides?|slipp?(?:s|ed)?|plung(?:e[sd]?|ing)|dipp?(?:s|ed)?|diminish(?:e[sd])?|down|los(?:t|s|ses|es?|ing)|deficits?|short|shortfalls?|below|under|negative|minus|behind|overdr(?:awn|afts?)|ow(?:e[sd]?|ing)|debts?|sav(?:e[sd]?|ings?)|withdr(?:ew|awn|awals?))|rose|ris(?:e[ns]?|ing)|gr(?:ew|own?|ows|owing|owth)|increas(?:e[sd]?|ing)|gain(?:s|ed|ing)?|climb(?:s|ed|ing)?|jump(?:s|ed|ing)?|rais(?:e[sd]?|ing)|surplus(?:es)?)(?!\p{L})/giu;
/** How far from a figure a word of its direction is looked for. */
const REACH = 160;
const SENTENCE_END = /[.!?;](?:\s|$)/;
// `fell to $500` gives where something came to, and not by how much. The second of two figures is of its own range.
const A_LEVEL = /(?<!\p{L})(?<![\p{Nd}%] )(?:to|from|at) $/u;

/** Gives the sign of each figure of a text, asked in their order: the one written; either, where it stands alone in
 *  parentheses, which is how accounts write one below nothing, or where the nearest word of direction in its sentence
 *  says that it fell; and otherwise none. */
function signsIn(text: string): (from: number, to: number) => Signs {
  const words = [...text.matchAll(DIRECTION)].map((match) => ({
    from: match.index,
    to: match.index + match[0].length,
    fall: match.groups?.["fall"] !== undefined,
  }));
  let next = 0;
  return (from, to) => {
    const before = text.slice(Math.max(0, from - 12), from);
    if (MINUS.test(before)) return BELOW;
    if (PLUS.test(before)) return AS_WRITTEN;
    if (before.endsWith("(") && text[to] === ")") return EITHER;
    if (A_LEVEL.test(before)) return AS_WRITTEN;
    while (next < words.length && (words[next] as (typeof words)[number]).to <= from) next++;
    const near = [
      { word: words[next - 1], between: (word: (typeof words)[number]) => [word.to, from] as const },
      { word: words[next], between: (word: (typeof words)[number]) => [to, word.from] as const },
    ].flatMap(({ word, between }) => {
      if (word === undefined) return [];
      const [start, end] = between(word);
      return end - start > REACH || SENTENCE_END.test(text.slice(start, end)) ? [] : [{ word, away: end - start }];
    });
    const [nearest] = near.sort((a, b) => a.away - b.away);
    return nearest?.word.fall === true ? EITHER : AS_WRITTEN;
  };
}

// `y0t5qf` asks that an amount says whether it is rounded; in a sentence these words do.
const HEDGED: readonly (readonly [Hedge, RegExp])[] = [
  [
    "near",
    /(?<!\p{L})(?:about|around|roughly|approximately|approx\.?|close to|some|an? estimated|circa) (?:an? |the )?$|~ ?$/iu,
  ],
  ["over", /(?<!\p{L})not? (?:less|fewer) than (?:an? |the )?$/iu],
  ["under", /(?<!\p{L})(?:nearly|almost|up to|as (?:much|many) as) (?:an? |the )?$/iu],
  ["below", /(?<!\p{L})(?:under|(?:less|fewer|not? more) than|below|at most) (?:an? |the )?$/iu],
  [
    "over",
    /(?<!\p{L})(?:more than|over|above|at least|upwards of|greater than|exceed(?:s|ed|ing)?|topp?(?:s|ed|ing)) (?:an? |the )?$/iu,
  ],
];
function hedgeOf(text: string, from: number, to: number): Hedge | null {
  const before = text.slice(Math.max(0, from - 24), from);
  const after = text.slice(to, to + 14);
  if (/^(?:\+| or more(?!\p{L}))/u.test(after)) return "over";
  if (/^(?:-odd| or so(?!\p{L}))/u.test(after)) return "near";
  return HEDGED.find(([, form]) => form.test(before))?.[0] ?? null;
}

type Written = {
  /** Which of the figures found it is. */
  place: number;
  from: number;
  to: number;
  core: string;
  scale: string;
  unit: string | null;
  signs: Signs;
};

function inDigits(core: string, scale: string, unit: string | null, sign: string): Reading | null {
  // The engine that reads a figure as printed reads its amount, so a scale or a sign means here what it means there.
  const read = parseFigure(`${sign}${core}${scale === "" ? "" : ` ${scale}`}`);
  if (!read.ok || !("value" in read)) return null;
  const amount = value(read.value);
  return amount === null ? null : { value: amount, unit: unit ?? read.currency ?? null };
}

/** After a number word, that it is part of a longer one: two-thirds, a twenty-first, a three-year lease. */
const IN_A_WORD = /^-\p{L}/u;
/** The figures of a text, leaving out what is a date, an ordinal, or part of an id or of a word. Of number words,
 *  `all` takes every one; `stated` only those with a scale or a unit, which state an amount; and `counts` the others
 *  alone, with no figure in digits, and no `one`, which is another word for a thing just named. */
function figuresIn(text: string, dates: readonly Dated[], which: "all" | "stated" | "counts"): readonly Figure[] {
  const all = which === "all";
  const written: Written[] = [];
  const found: Figure[] = [];
  const signsAt = signsIn(text);
  const readingsOf = ({ value: amount, unit }: Reading, signs: Signs): readonly Reading[] =>
    signs.map((sign) => ({ value: signed(sign, amount), unit }));
  let next = 0;
  for (const match of text.matchAll(FIGURE)) {
    const from = match.index;
    const to = from + match[0].length;
    while (next < dates.length && (dates[next] as Dated).to <= from) next++;
    const date = dates[next];
    if (date !== undefined && date.from < to && date.to > from) continue;
    const { digest, sign, digits, short, scale, unit, words, unitWord } = match.groups as Named;
    if (which === "counts" && (words === undefined || /^one$/i.test(words) || IN_A_WORD.test(text.slice(to, to + 2))))
      continue;
    if (digest !== undefined) {
      found.push({ said: digest, readings: [{ value: digest.toLowerCase(), unit: DIGEST }] });
      continue;
    }
    if (words !== undefined) {
      const amounts = unitWord !== undefined || /dozen|hundred|thousand|million|billion|trillion/i.test(words);
      if (all || amounts === (which === "stated"))
        found.push({
          said: match[0],
          readings: readingsOf(
            {
              value: String(
                wordsValue(words) * (/(?<!\p{L})half an? $/iu.test(text.slice(0, from).slice(-8)) ? 0.5 : 1),
              ),
              unit: unitOf(unitWord) ?? (ofEdition(text, from) ? EDITION : null),
            },
            signsAt(from, to),
          ),
          ...(all ? {} : { hedged: hedgeOf(text, from, to), place: null }),
        });
      continue;
    }
    const before = text.slice(Math.max(0, from - 2), from);
    if (/[\p{L}\p{Nd}]-?$/u.test(before) && !/\p{Nd}-$/u.test(before)) continue;
    if (/\p{Lu}-\d{4}-$/u.test(text.slice(Math.max(0, from - 7), from))) continue;
    if (/^(?:st|nd|rd|th)(?!\p{L})/iu.test(text.slice(to, to + 3))) continue;
    // `the 1990s` is ten years, and no amount.
    if (/^(?:1[89]|2[01])\d0$/.test(digits as string) && /^s(?!\p{L})/u.test(text.slice(to, to + 2))) continue;
    // A letter that stands for a scale does so only of money: `5m` may be five metres.
    const scaled = scale ?? (short !== undefined && sign !== undefined ? short : "");
    const core = (digits as string).startsWith(".") ? `0${digits}` : (digits as string);
    const amount = inDigits(core, scaled, unitOf(unit), sign ?? "");
    if (amount === null) continue;
    const read = amount.unit === null && scaled === "" && ofEdition(text, from) ? { ...amount, unit: EDITION } : amount;
    const signs = signsAt(from, to);
    const said = `${before.endsWith("-") && signs === BELOW ? "-" : ""}${match[0].trim()}`;
    written.push({ place: found.length, from, to, core, scale: scaled, unit: read.unit, signs });
    // `points` alone may be a percentage's or a score's.
    const isPoints = read.unit === null && /^ points?(?!\p{L})/u.test(text.slice(to, to + 8));
    const decimals = core.split(".")[1]?.length ?? 0;
    const times = scaled === "" ? 1 : Number(read.value) / Number(core.replaceAll(",", ""));
    found.push({
      said,
      readings: [...readingsOf(read, signs), ...(isPoints ? readingsOf({ ...read, unit: POINTS }, signs) : [])],
      ...(all
        ? {}
        : {
            hedged: hedgeOf(text, from, to),
            place: scaled !== "" || read.unit === PERCENT || read.unit === POINTS ? times * 10 ** -decimals : null,
          }),
    });
  }
  // `$2 to 3 million` is two million to three, and either end may be read as the other's kind.
  const ranged = new Map<number, readonly Reading[]>();
  for (let i = 1; i < written.length; i++) {
    const [low, high] = [written[i - 1] as Written, written[i] as Written];
    if (!/^ ?(?:to|-|and) ?-?$/.test(text.slice(low.to, high.from))) continue;
    if (low.scale === "" && high.scale !== "") {
      const read = inDigits(low.core, high.scale, low.unit ?? high.unit, "");
      if (read !== null) ranged.set(low.place, readingsOf(read, low.signs));
    } else if (low.unit === null && high.unit !== null) {
      const read = inDigits(low.core, low.scale, high.unit, "");
      if (read !== null) ranged.set(low.place, readingsOf(read, low.signs));
    }
    if (high.unit === null && low.unit !== null) {
      const read = inDigits(high.core, high.scale, low.unit, "");
      if (read !== null) ranged.set(high.place, readingsOf(read, high.signs));
    }
  }
  return found.map((figure, place) => {
    const also = ranged.get(place);
    return also === undefined ? figure : { ...figure, readings: [...figure.readings, ...also] };
  });
}

// ---- names ----

const OPENERS: ReadonlySet<string> = new Set(
  `the a an this that these those it its we our ours us they their theirs them he him his she her hers i my me you your
  who whom whose which what when where why how whether in on at by for of from to into onto upon with within without about
  above across after against along among around as before behind below beneath beside besides between beyond despite during
  except inside like near off out outside over past per since than through throughout toward towards under until up via and
  but or nor so yet if though although because while unless whereas both each every either neither all any some many most
  much more less few fewer several no none nobody nothing not never one two three four five six seven eight nine ten
  another other others such same only even just also again once then there here now soon still today yesterday tomorrow
  later earlier meanwhile however therefore thus hence moreover furthermore instead indeed perhaps finally eventually
  afterwards afterward let everyone everybody someone somebody anyone anybody nowhere first second third last next former according`.split(
    /\s+/,
  ),
);
// Words that are written with a capital and name nobody: the pronoun, the months and the days.
const NOT_NAMES: ReadonlySet<string> = new Set([
  "I",
  ..."January February March April May June July August September October November December".split(" "),
  ..."Jan Feb Mar Apr Jun Jul Aug Sep Sept Oct Nov Dec".split(" "),
  ..."Monday Tuesday Wednesday Thursday Friday Saturday Sunday".split(" "),
]);
const STYLES = "Mr|Mrs|Ms|Mx|Dr|Prof|Hon|Rev|Sr|Jr|St|Gov|Sen|Rep|Lt|Sgt|Capt|Col|Gen";
/** Offices that stand before a person's name, which evidence may state apart from it. */
const OFFICES: ReadonlySet<string> = new Set(
  `mayor councilmember councilwoman councilman councilor supervisor commissioner governor senator representative president
  chair chairman chairwoman chairperson director judge justice sheriff chief officer attorney clerk manager administrator
  superintendent secretary treasurer professor doctor inspector auditor deputy vice member`.split(/\s+/),
);

const CAPITALIZED = "\\p{Lu}[\\p{L}\\p{M}]*(?:['-][\\p{L}\\p{M}]+)*";
const RUN = new RegExp(
  `(?<![\\p{L}\\p{Nd}])${CAPITALIZED}(?: (?:(?:of|the|and|for|de|del|la|van|von|du) ){0,2}${CAPITALIZED})*`,
  "gu",
);
/** A text as names are looked for in it: styles and the stops after initials left out, and possessives set apart. */
const forNames = (text: string): string =>
  text
    .replace(new RegExp(`(?<!\\p{L})(?:${STYLES})\\.? (?=\\p{Lu})`, "gu"), "")
    .replace(/(?<!\p{L})(\p{Lu})\.(?=[ \p{Lu}]|$)/gu, "$1 ")
    .replace(/ {2,}/g, " ");

const named = (word: string): boolean => /^\p{Lu}/u.test(word) && !NOT_NAMES.has(word) && !word.startsWith("I'");

/** The names a text states, each as the runs of words evidence may hold it in: any one way is enough, and in each
 *  every part is needed. */
type NameSaid = { readonly said: string; readonly ways: readonly (readonly string[])[] };

function namesIn(text: string): readonly NameSaid[] {
  // A possessive ends a name; what follows it is another's.
  const read = forNames(text)
    .replace(/'s(?!\p{L})/gu, " ¦")
    .replace(/'(?!\p{L})/gu, " |");
  const names: NameSaid[] = [];
  for (const match of read.matchAll(RUN)) {
    let words = match[0].split(" ");
    const opens = match.index === 0 || /[.!?] $/.test(read.slice(Math.max(0, match.index - 2), match.index));
    const trim = (): void => {
      const from = words.findIndex(named);
      words = from === -1 ? [] : words.slice(from);
      while (words.length > 0 && !named(words.at(-1) as string)) words = words.slice(0, -1);
    };
    if (opens && OPENERS.has((words[0] as string).toLowerCase())) words = words.slice(1);
    else if (opens && words.length === 1) {
      // One word that opens a sentence is taken for a name only where something beside its first letter says so.
      const word = words[0] as string;
      const owns = read.startsWith(" ¦", match.index + word.length);
      if (!owns && !/\p{Lu}.*\p{Lu}/u.test(word)) continue;
    }
    trim();
    if (words.length === 0) continue;
    const parts = words
      .join(" ")
      .split(/ and (?:the )?/)
      .filter((part) => part !== "");
    const split = parts.flatMap((part) => {
      const [office, ...rest] = part.split(" ");
      return OFFICES.has((office as string).toLowerCase()) && rest.length > 0
        ? [office as string, rest.join(" ")]
        : [part];
    });
    // A word such as `Approving` may stand before the first name of a sentence and be no part of it.
    const after =
      opens && words.length > 1 && /(?:ing|ly|ed)$/.test(words[0] as string) ? [words.slice(1).join(" ")] : [];
    const ways = [[words.join(" ")], parts, split, ...(after.length > 0 ? [after] : [])];
    names.push({ said: words.join(" "), ways });
  }
  return names;
}

// ---- both sides ----

/** What a sentence states, in the order it is looked for. */
export type Stated = {
  readonly quotations: readonly string[];
  readonly dates: readonly { readonly said: string; readonly days: readonly string[] }[];
  readonly figures: readonly Figure[];
  readonly names: readonly NameSaid[];
  readonly own: string;
};

/** A text without the half of the day its times are in, which is written in capitals and names nobody. */
const withoutHalves = (text: string): string => text.replace(/(\d) ?[ap]\.?m(?!\p{L})(\.?)/giu, "$1$2");

/** A sentence in its author's own words, its quotations taken out. */
export const ownWords = (text: string): string => timeApart(plain(dashesApart(text.replace(QUOTATION, " , "))));

export function statedIn(text: string): Stated {
  const own = ownWords(text);
  const dates = [...datesIn(own)].sort((a, b) => a.from - b.from);
  return {
    quotations: quotationsIn(text),
    dates,
    figures: figuresIn(own, dates, "stated"),
    names: namesIn(withoutHalves(own)),
    own,
  };
}

/** The counts under a hundred that a text, in its author's own words, writes out: `forty-five permits`. They are no part
 *  of `Stated`, since nobody is asked to show one, unless it is known to rest on a figure that wasn't found. */
const countsInWords = (own: string): readonly Figure[] =>
  figuresIn(
    own,
    [...datesIn(own)].sort((a, b) => a.from - b.from),
    "counts",
  );

// What bears a number, or is measured in time, and counts nobody: `section 4`, `wards 2, 3 and 5`, `aged 6 to 9`,
// `within 5 days`. After one thing, or an age, `and 5` may begin a count; after several it is another of them. `Number` is
// none of them, since `the applicants number 4` counts.
const NUMBERED =
  /(?<!\p{L})(?:(?:sections|articles|chapters|titles|rules|items|pages|pp\.|paragraphs|parts|lines|clauses|exhibits|tables|figures|steps|wards|districts|nos\.|§§) ?\d+(?:[.:(-]?[\p{L}\p{Nd}]+\)?)*(?:(?:, \d+[\p{L}\p{Nd}.()]*)*,? (?:and|or|to|through) \d+[\p{L}\p{Nd}()]*)?|(?:section|sec\.|article|chapter|title|rule|item|page|p\.|paragraph|part|line|clause|exhibit|table|figure|step|ward|district|no\.|§|#) ?\d+(?:[.:(-]?[\p{L}\p{Nd}]+\)?)*|(?:ages?|aged)(?: of)? ?\d+(?:-\d+| (?:to|through|or) \d+)?)/giu;
const IN_TIME = new RegExp(
  `(?<![\\p{L}\\p{Nd}.,])(?:\\d+(?:\\.\\d+)?|${NUMBER_WORD})[ -](?:(?:business|working|calendar|full) )?(?:days?|weeks?|months?|years?|hours?|minutes?)(?![\\p{L}])`,
  "giu",
);
// `one` is most often another word for a thing just named, or stands in `no one` and `one another`.
const ONE =
  /(?<![\p{L}-])(?<!(?:no|any|every|some|each|this|that|the|which) )one(?!\p{L}|-\p{L}| (?:another|hundred|thousand|million|billion|trillion|dozen)(?!\p{L}))/giu;

/** The whole numbers by which a sentence may count something in its author's own words, in figures or written out, each
 *  with how it is said. */
// canon:rh116q — Outside the team, a group of fewer than ten people is given as "fewer than ten"
export function countsSaid(sentence: string): readonly { readonly said: string; readonly count: number }[] {
  const own = ownWords(sentence).replace(NUMBERED, " ").replace(IN_TIME, " ");
  const dates = [...datesIn(own)].sort((a, b) => a.from - b.from);
  const found = [...figuresIn(own, dates, "stated"), ...figuresIn(own, dates, "counts")].flatMap(
    ({ said, readings: [first] }) =>
      first !== undefined && first.unit === null && /^-?\d+$/.test(first.value)
        ? [{ said, count: Math.abs(Number(first.value)) }]
        : [],
  );
  return [...found, ...[...own.matchAll(ONE)].map(([said]) => ({ said, count: 1 }))];
}

/** What evidence holds, ready to be asked. */
export type Held = {
  readonly texts: Phrases;
  readonly names: Phrases;
  readonly days: ReadonlySet<string>;
  readonly figures: ReadonlyMap<string, ReadonlySet<string | null>>;
  /** Values that stand alone as a whole text, as a calculation's result is printed: such a number carries no unit and
   *  may be a share, spoken of as a percentage. */
  readonly bare: ReadonlySet<string>;
  /** What the capitals of the names in it come to, read once and only where that is asked. */
  readonly initials: () => ReadonlySet<string>;
};

const nameForm = (text: string): string => forNames(plain(text)).toLowerCase();

export const namesHeld = (names: readonly string[]): Phrases => new Phrases(names.map(nameForm));

export function heldIn(all: readonly string[]): Held {
  const texts = all.map((text) => timeApart(plain(text)));
  const days = new Set<string>();
  const figures = new Map<string, Set<string | null>>();
  const bare = new Set<string>();
  let initials: ReadonlySet<string> | null = null;
  for (const text of all.map((one) => timeApart(plain(dashesApart(one.replace(DAY_BELOW, ` ${LINE} `)))))) {
    const dates = [...datesIn(text)].sort((a, b) => a.from - b.from);
    for (const date of dates) for (const day of date.days) for (const said of spokenOf(day)) days.add(said);
    for (const { readings } of figuresIn(text, dates, "all"))
      for (const { value: amount, unit } of readings) {
        const units = figures.get(amount) ?? new Set();
        units.add(unit);
        figures.set(amount, units);
      }
    const [, sign, alone] = /^(-?)(\d+(?:\.\d+)?)$/.exec(text) ?? [];
    const amount = alone === undefined ? null : value(alone);
    if (amount !== null) bare.add(signed(sign === "-" ? "-" : "", amount));
  }
  return {
    texts: new Phrases(texts),
    names: new Phrases(texts.map((text) => forNames(text).toLowerCase())),
    days,
    figures,
    bare,
    initials: () => {
      initials ??= initialsIn(texts);
      return initials;
    },
  };
}

/** A percentage as the share it is of one: 25 as 0.25. */
function shareOf(percentage: string): string | null {
  const read = parseDecimal(percentage.replace("-", ""));
  const share = read === null ? null : value(moved(decimalText(read)));
  return share === null ? null : signed(percentage.startsWith("-") ? "-" : "", share);
}
function moved(written: string): string {
  const [whole = "", part = ""] = written.split(".");
  const digits = whole.padStart(3, "0");
  return `${digits.slice(0, -2)}.${digits.slice(-2)}${part}`;
}

const figureHeld = ({ readings }: Figure, held: readonly Held[]): boolean =>
  readings.some(({ value: amount, unit }) =>
    held.some(({ figures, bare }) => {
      if (unit !== EDITION && bare.has(amount)) return true;
      if (unit === PERCENT && bare.has(shareOf(amount) ?? "")) return true;
      const units = figures.get(amount);
      if (units === undefined) return false;
      // An amount whose unit one side leaves out is not at odds with the other, but a percentage is no plain number.
      if (unit === null) return [...units].some((one) => one !== EDITION && one !== PERCENT && one !== POINTS);
      return units.has(unit) || (unit === POINTS && units.has(PERCENT)) || (unit !== PERCENT && units.has(null));
    }),
  );

/** What the last digit of an amount that isn't zero is worth, and five times that where it is a five. */
function grainOf(amount: string): number {
  const [whole = "", part = ""] = amount.replace("-", "").split(".");
  const digits = `${whole}${part}`;
  const zeros = digits.length - digits.replace(/0+$/, "").length;
  return (digits.at(-1 - zeros) === "5" ? 5 : 1) * 10 ** (zeros - part.length);
}
/** From where to where an amount may lie that a figure tells in words such as `about` and `nearly`, or rounded to the
 *  last place it prints; `null` where the figure is one amount and no other. It is used to compare sizes alone. */
export function spanOf({ hedged = null, place = null }: Figure, { value: amount }: Reading): Span | null {
  const size = Math.abs(Number(amount));
  const grain = grainOf(amount);
  if (hedged === "over") return [size, size + grain];
  // `less than 1%` is how anyone says a small part, however small, but not of nothing.
  if (hedged === "below" && size <= 1) return [Math.min(LEAST, size), size];
  if (hedged === "under" || hedged === "below") return [size - Math.min(grain, 0.15 * size), size];
  if (hedged === "near") return around(size, grain / 2);
  return place === null ? null : around(size, place / 2);
}
export type Span = readonly [number, number];
const LEAST = 1e-6;
const around = (size: number, half: number): Span => {
  const reach = Math.min(half, 0.1 * size);
  return [size - reach, size + reach];
};
/** Whether an amount lies in a span, what a computer's own rounding does to either let pass. */
export const lies = (size: number, [low, high]: Span): boolean =>
  size >= low - 1e-9 * Math.abs(low) && size <= high + 1e-9 * Math.abs(high);

/** Whether a unit in the evidence is no other than that of a figure. */
export const fitsUnit = (stated: string | null, held: string | null): boolean => {
  const shares = [PERCENT, POINTS];
  if (held === EDITION || held === DIGEST || stated === EDITION || stated === DIGEST) return false;
  if (stated === null || held === null) return !shares.includes((stated ?? held) as string);
  return stated === held || (stated === POINTS && held === PERCENT);
};
/** Whether evidence holds an amount that a figure tells as no more than near it. */
// canon:y0t5qf — Every amount states its precision: exact, rounded, approximate or a range
export const roundsHeld = (figure: Figure, held: readonly Held[]): boolean =>
  figure.readings.some((reading) => {
    const span = spanOf(figure, reading);
    if (span === null) return false;
    const isBelow = reading.value.startsWith("-");
    const fits = (amount: string, times: number): boolean =>
      amount.startsWith("-") === isBelow && lies(Math.abs(Number(amount)) * times, span);
    return held.some(
      ({ figures, bare }) =>
        [...figures].some(
          ([amount, units]) => [...units].some((unit) => fitsUnit(reading.unit, unit)) && fits(amount, 1),
        ) ||
        (reading.unit === PERCENT && [...bare].some((amount) => fits(amount, 100))),
    );
  });

/** Whether evidence holds a quotation, each part of it where the writer left words out or put some in brackets. */
const quotationHeld = (words: string, held: readonly Held[]): boolean => {
  const parts = words.split(/ ?(?:\.\.\.+|\[[^\]]*\][\p{L}\p{M}]*) ?/u).filter((part) => /[\p{L}\p{Nd}]/u.test(part));
  return held.some(({ texts }) => texts.holds(words) || (parts.length > 0 && parts.every((part) => texts.holds(part))));
};

/** Another way evidence may write a name: in the plural or the singular; and one of capitals alone for the words they
 *  stand for, or those words for it. An office, or a name of more words than one, may stand there in small letters. Any
 *  other keeps its capitals: `the bank` is no Mr. Banks, and `the` isn't short for Tom Henry Evans. */
function isWrittenSo(part: string, { texts, names, initials }: Held): boolean {
  const other = /s$/i.test(part) ? part.slice(0, -1) : `${part}s`;
  const one = part.toLowerCase().replace(/s$/, "");
  if (!TWO_NAMES.has(one) && texts.holds(other)) return true;
  if ((part.includes(" ") || OFFICES.has(one)) && names.holds(other.toLowerCase())) return true;
  if (/^\p{Lu}{3,8}$/u.test(part)) return initials().has(part);
  const short = initialsOf(part.split(" "));
  return short.length >= 3 && !OPENERS.has(short.toLowerCase()) && !SHORT_WORDS.has(short) && texts.holds(short);
}
/** Names that with an `s` are another's: Adam Chen is no Adams. */
const TWO_NAMES: ReadonlySet<string> = new Set(
  `adam andrew bank brook daniel david edward field henry jacob matthew michael peter phillip richard robert
  roger samuel simon stephen steven william wood`.split(/\s+/),
);
/** Common words that a paper written in capitals has, and that are short for no name. */
const SHORT_WORDS: ReadonlySet<string> = new Set(
  `WAS WERE HAS HAD HAVE ARE BEEN CAN MAY DID DOES WILL GOT GET SAW SEE SAID SAY PAY PAID ACT TAX FEE DUE NEW OLD DAY WAY
  PER SET PUT RAN MET MADE TERM DATE`.split(/\s+/),
);
const initialsOf = (words: readonly string[]): string =>
  words.flatMap((word) => (/^\p{Lu}/u.test(word) ? [word.slice(0, 1)] : [])).join("");
/** What the capitals of each run of up to eight names in a row come to. */
function initialsIn(texts: readonly string[]): ReadonlySet<string> {
  const found = new Set<string>();
  for (const text of texts)
    for (const [run] of forNames(text).matchAll(RUN)) {
      const all = initialsOf(run.split(" "));
      for (let from = 0; from < all.length; from++)
        for (let to = from + 3; to <= Math.min(all.length, from + 8); to++) found.add(all.slice(from, to));
    }
  return found;
}

/** Whether evidence holds a figure: its amount, or one near it where the text says that it isn't given to the last digit. */
export const figureStands = (figure: Figure, held: readonly Held[]): boolean =>
  figureHeld(figure, held) || (figure.hedged != null && roundsHeld(figure, held));

/** A text without each word that makes one of these names with the word beside it, as both do in `Three Rivers`. */
const withoutNames = (own: string, names: Phrases): string =>
  own.replace(RUN, (run) => {
    const words = run.split(" ");
    const isNamed = (one = "", next = ""): boolean =>
      one !== "" && next !== "" && names.holds(`${one} ${next}`.toLowerCase().replace(/'s?$/, ""));
    return words
      .map((word, at) =>
        isNamed(words[at - 1], word) || isNamed(word, words[at + 1]) ? "x".repeat(word.length) : word,
      )
      .join(" ");
  });
/** The counts written out in a text that nothing it is held to holds, and that stand among the figures of a calculation
 *  over one that wasn't found in the words cited for it (`unfound`). A number that is a part of one of `names` counts
 *  nothing, and no other words could be put in its place. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
export const countsUnfound = (
  own: string,
  held: readonly Held[],
  unfound: readonly Held[],
  names: Phrases,
): readonly Missing[] =>
  unfound.length === 0
    ? []
    : countsInWords(withoutNames(own, names))
        .filter((one) => figureStands(one, unfound) && !figureStands(one, held))
        .map((figure) => ({ is: "figure", said: figure.said, figure }));

/** One thing a text states that nothing it is held to holds. */
export type Missing =
  | { readonly is: "quotation"; readonly said: string }
  | { readonly is: "date"; readonly said: string; readonly days: readonly string[] }
  | { readonly is: "figure"; readonly said: string; readonly figure: Figure }
  | { readonly is: "name"; readonly said: string; readonly ways: NameSaid["ways"] };

/** Every quotation, date, figure and name of a text that nothing it cites holds, in that order. A name may also be among
 *  `names`. */
export function allNotHeld(stated: Stated, held: readonly Held[], names: Phrases): readonly Missing[] {
  const isDay = (day: string): boolean =>
    held.some((one) => one.days.has(day) || (one.figures.has(day) && /^\d{4}$/.test(day)));
  const known = (part: string): boolean => {
    const words = part.toLowerCase();
    return names.holds(words) || held.some((one) => one.names.holds(words) || isWrittenSo(part, one));
  };
  return [
    ...stated.quotations
      .filter((words) => !quotationHeld(words, held))
      .map((said) => ({ is: "quotation", said }) as const),
    ...stated.dates.filter(({ days }) => !days.some(isDay)).map((one) => ({ is: "date", ...one }) as const),
    ...stated.figures
      .filter((one) => !figureStands(one, held))
      .map((figure) => ({ is: "figure", said: figure.said, figure }) as const),
    ...stated.names
      .filter(({ ways }) => !ways.some((parts) => parts.every(known)))
      .map((one) => ({ is: "name", ...one }) as const),
  ];
}
