// The periods, days and standings that a short text states: a file's name, its address, a heading. Pure. A text is told
// only where every word of it is known, by the words the profiles give (`RegisterWord`) and the names of months, and
// where it can be read one way: a word nobody knows may turn the rest round ("since 2020", "never final"). A pair of
// years that follow each other is an election cycle or one fiscal year, and "2024_01" a month or the first file of a
// year, so neither is told.
import type { FigureStanding } from "@civicsmith/found-calc";
import {
  type CivilPeriod,
  civilPeriod,
  comparePeriods,
  isCalendarDate,
  namedPeriod,
} from "@civicsmith/found-civil-time";
import { type LanguageWord, languageWords, type View } from "@civicsmith/found-jurisdictions";
import type * as C from "../contract.ts";

export type Stated<T> = { readonly is: T; readonly words: string };
/** What was found of one kind in a text: one thing, nothing, or what can't be told one way. */
export type OneOf<T> = Stated<T> | null | "unsure";
export type Says = {
  readonly period: OneOf<CivilPeriod>;
  readonly day: OneOf<string>;
  readonly standing: OneOf<FigureStanding>;
};

const YEAR = "(?:19|20)\\d\\d";
const GAP = "[-_ ]?";
const two = (figures: string): string => figures.padStart(2, "0");
const dayOf = (year: string, month: string, day: string): string | null => {
  const written = `${year}-${two(month)}-${two(day)}`;
  return isCalendarDate(written) ? written : null;
};
const periodOf = (date: string, unit: "month" | "quarter" | "year"): CivilPeriod => {
  const found = civilPeriod({ date, unit });
  if (!("start" in found)) throw new TypeError("register-list: a calendar day lies in no period");
  return { unit: found.unit, start: found.start, end: found.end };
};
const isOne = (a: CivilPeriod, b: CivilPeriod): boolean => {
  const stand = comparePeriods(a, b);
  return "same" in stand && stand.same === "yes";
};

/** One thing out of several statements of it. */
export function agreed<T>(all: readonly OneOf<T>[], isSame: (a: T, b: T) => boolean): OneOf<T> {
  let first: Stated<T> | null = null;
  for (const one of all) {
    if (one === "unsure") return "unsure";
    if (one === null) continue;
    if (first !== null && !isSame(first.is, one.is)) return "unsure";
    first ??= one;
  }
  return first;
}
export const agreedPeriod = (all: readonly OneOf<CivilPeriod>[]): OneOf<CivilPeriod> => agreed(all, isOne);
export const agreedDay = (all: readonly OneOf<string>[]): OneOf<string> => agreed(all, (a, b) => a === b);
export const agreedStanding = (all: readonly OneOf<FigureStanding>[]): OneOf<FigureStanding> =>
  agreed(all, (a, b) => a === b);

type Months = { readonly re: string; readonly of: (name: string) => string };
/** The names of months in the language of the team's place, `null` where the profiles hold no words of it. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
function monthsOf(view: View): Months | null {
  const held = languageWords(view);
  if (!held.ok) return null;
  const { months, month_abbreviations: short } = held.words.words;
  const all = [...months, ...short].filter((word): word is LanguageWord & { readonly value: number } =>
    Number.isInteger(word.value),
  );
  if (all.length === 0) return null;
  const isName = (word: LanguageWord, name: string) => new RegExp(`^(?:${word.pattern.re})$`, "iu").test(name);
  return {
    re: `(?:${all.map(({ pattern }) => `(?:${pattern.re})`).join("|")})`,
    of: (name) => two(String(all.find((word) => isName(word, name))?.value ?? 0)),
  };
}

/** What is technical in a name or an address and of no language: how a file is written or packed, and an opaque id. */
const TECHNICAL =
  /\.(?:csv|tsv|tab|txt|json|xls[xm]?|ods|zip|gz)(?![\p{L}\d])|(?<![\da-f])[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}(?![\da-f])/giu;
/** Marks that compare, choose or leave out: what stands beside one is asked for and not stated. */
const COMPARES = /[=<>!$~^*|]/;
/** Figures that may be a year's, or a year's last two. */
const YEARISH = /(?:19|20)\d\d|(?<!\d)\d\d(?!\d)/;
const formOf = (word: string): string => word.normalize("NFC").toLowerCase();

/** Reads texts by the words of one view and those its profiles give of files. `isName` is of a file's own name: a word
 *  there that nobody knows leaves the name unsure, whatever else it says, since it speaks of the file, while an address
 *  or a heading holds many that don't. */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
// canon:qgypzy — A figure's standing is what its source says of it, and undetermined where the source says nothing
export function saysReader(view: View, given: readonly C.RegisterWord[]): (text: string, isName?: boolean) => Says {
  const months = monthsOf(view);
  const known = new Map(given.map(({ word, is }) => [formOf(word), is]));
  const quarters = [...known].flatMap(([word, is]) => (is === "quarter" && /^\p{L}+$/u.test(word) ? [word] : []));
  const held = languageWords(view);
  const joining = held.ok ? held.words.words.range_words.map(({ pattern }) => `(?:${pattern.re})`) : [];
  const join = `(?:[-\u2013\u2014_]|${["(?!)", ...joining].join("|")})`;
  const between = new RegExp(`^[\\s_.,()-]*${join}?[\\s_.,()-]*$`, "iu");

  return (asked, isName = false) => {
    // Of what is asked for in an address, one year of files is a statement; anything else may be a bound or a count.
    const text = asked
      .normalize("NFC")
      .replace(new RegExp(`^(\\p{L}+)=(${YEAR})$`, "u"), (all, key: string, year: string) =>
        known.get(formOf(key)) === "year" ? `${key} ${year}` : all,
      )
      .replace(TECHNICAL, (one) => " ".repeat(one.length));
    // What was read is blanked, so that nothing in it is read twice, and every place stays where it was.
    let left = text;
    let isPeriodUnsure = false;
    let isDayUnsure = false;
    const days: (Stated<string> & { readonly from: number; readonly to: number })[] = [];
    const periods: Stated<CivilPeriod>[] = [];
    const blank = (from: number, to: number): void => {
      left = left.slice(0, from) + "\u0000".repeat(to - from) + left.slice(to);
    };
    const take = (source: string, work: (groups: readonly string[], from: number, words: string) => boolean) => {
      for (const match of [...left.matchAll(new RegExp(source, "giu"))]) {
        const [words, ...groups] = match;
        if (
          work(
            groups.map((one) => one ?? ""),
            match.index,
            words,
          )
        )
          blank(match.index, match.index + words.length);
      }
    };
    const day = (found: readonly (string | null)[], from: number, words: string): boolean => {
      const read = [...new Set(found.filter((one) => one !== null))];
      if (read.length === 0) return false;
      if (read.length === 1) days.push({ is: String(read[0]), words, from, to: from + words.length });
      else {
        isDayUnsure = true;
        isPeriodUnsure = true;
      }
      return true;
    };
    const period = (is: CivilPeriod, words: string): boolean => periods.push({ is, words }) > 0;
    const unsurePeriod = (): boolean => {
      isPeriodUnsure = true;
      return true;
    };

    // ---- days ----
    take(`(?<!\\d)(${YEAR})([-_.])(\\d{1,2})\\2(\\d{1,2})(?!\\d)`, ([y = "", , m = "", d = ""], from, words) =>
      day([dayOf(y, m, d)], from, words),
    );
    take("(?<!\\d)(\\d{8})(?!\\d)", ([all = ""], from, words) =>
      day(
        [
          [all.slice(0, 4), all.slice(4, 6), all.slice(6)],
          [all.slice(4), all.slice(0, 2), all.slice(2, 4)],
          [all.slice(4), all.slice(2, 4), all.slice(0, 2)],
        ].map(([y = "", m = "", d = ""]) => (/^(?:19|20)/.test(y) ? dayOf(y, m, d) : null)),
        from,
        words,
      ),
    );
    take(`(?<!\\d)(\\d{1,2})([-_./])(\\d{1,2})\\2(${YEAR})(?!\\d)`, ([a = "", , b = "", y = ""], from, words) =>
      day([dayOf(y, a, b), dayOf(y, b, a)], from, words),
    );
    if (months !== null) {
      const { re, of } = months;
      take(`(?<!\\p{L})(${re})\\.?[-_ ]*(\\d{1,2}),?[-_ ]+(${YEAR})(?!\\d)`, ([m = "", d = "", y = ""], from, words) =>
        day([dayOf(y, of(m), d)], from, words),
      );
      take(`(?<!\\d)(\\d{1,2})[-_ ]*(${re})\\.?,?[-_ ]*(${YEAR})(?!\\d)`, ([d = "", m = "", y = ""], from, words) =>
        day([dayOf(y, of(m), d)], from, words),
      );
    }

    // ---- periods ----
    if (quarters.length > 0) {
      const q = `(?:${quarters.join("|")})`;
      const quarter = ([y = "", n = ""]: readonly string[], words: string) =>
        period(periodOf(`${y}-${two(String(Number(n) * 3))}-01`, "quarter"), words);
      take(`(?<!\\d)(${YEAR})${GAP}${q}${GAP}([1-4])(?![\\p{L}\\d])`, (found, _, words) => quarter(found, words));
      take(`(?<!\\p{L})${q}${GAP}([1-4])${GAP}(${YEAR})(?!\\d)`, ([n = "", y = ""], _, words) =>
        quarter([y, n], words),
      );
      take(`(?<!\\d)([1-4])${q}${GAP}(${YEAR})(?!\\d)`, ([n = "", y = ""], _, words) => quarter([y, n], words));
    }
    if (months !== null) {
      const { re, of } = months;
      const month = (y: string, m: string, words: string) => period(periodOf(`${y}-${of(m)}-01`, "month"), words);
      take(`(?<!\\p{L})(${re})\\.?,?[-_ ]*(${YEAR})(?!\\d)`, ([m = "", y = ""], _, words) => month(y, m, words));
      take(`(?<!\\d)(${YEAR})[-_ ]*(${re})(?!\\p{L})`, ([y = "", m = ""], _, words) => month(y, m, words));
    }
    take(`(?<!\\d)(${YEAR})\\s*${join}\\s*(${YEAR})(?!\\d)`, ([a = "", b = ""], _, words) => {
      const years = Number(b) - Number(a) > 1 ? namedPeriod(`${a}-01-01`, `${b}-12-31`) : null;
      return years !== null && "unit" in years ? period(years, words) : unsurePeriod();
    });
    take(`(?<!\\d)(${YEAR})-(0[1-9]|1[0-2])(?![-\\d])`, ([y = "", m = ""], _, words) =>
      period(periodOf(`${y}-${m}-01`, "month"), words),
    );
    take("(?<!\\d)(\\d\\d)(\\d\\d)(\\d\\d)(?!\\d)", ([a = "", b = "", c = ""], _, words) => {
      if (!/^(?:19|20)/.test(a) || dayOf(`${a}${b}`, c, "1") === null) return false;
      const isDay = [
        [a, b, c],
        [c, a, b],
        [c, b, a],
      ].some(([y = "", m = "", d = ""]) => dayOf(`20${y}`, m, d) !== null);
      return isDay ? unsurePeriod() : period(periodOf(`${a}${b}-${c}-01`, "month"), words);
    });
    if (months !== null) take(`(?<!\\p{L})${months.re}(?!\\p{L})`, unsurePeriod);
    take(`(?<!\\d)(${YEAR})(?!\\d)`, ([y = ""], _, words) => period(periodOf(`${y}-01-01`, "year"), words));

    // ---- two days that are a period's first and last ----
    const [first, last] = [...days].sort((a, b) => a.from - b.from);
    if (days.length === 2 && first !== undefined && last !== undefined) {
      const isJoined = between.test(text.slice(first.to, last.from)) && first.is < last.is;
      const range = isJoined ? namedPeriod(first.is, last.is) : null;
      if (range !== null && "unit" in range) {
        period(range, text.slice(first.from, last.to));
        blank(first.from, last.to);
        days.length = 0;
      }
    }

    // ---- the words beside them ----
    const standings: Stated<FigureStanding>[] = [];
    let isStrange = false;
    for (const [word] of left.matchAll(/[\p{L}\p{M}]+/gu)) {
      const is = known.get(formOf(word));
      if (is === undefined || is === "quarter") isStrange = true;
      else if (is !== "plain" && is !== "year") standings.push({ is, words: word });
    }
    const isAsked = COMPARES.test(text);
    const isDated = days.length > 0 || periods.length > 0 || YEARISH.test(text);
    const isDateUnsure = (isName && isStrange) || (isDated && (isStrange || isAsked || /\d/.test(left)));
    return {
      period: isDateUnsure || isPeriodUnsure ? "unsure" : agreedPeriod(periods),
      day: isDateUnsure || isDayUnsure ? "unsure" : agreedDay(days.map(({ is, words }) => ({ is, words }))),
      standing: isStrange || isAsked ? (isName || standings.length > 0 ? "unsure" : null) : agreedStanding(standings),
    };
  };
}
