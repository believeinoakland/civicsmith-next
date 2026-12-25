// The periods and days that a short text states: a file's name, its address, a heading. Pure. A text is told only where
// it can be read one way. What reads as part of a period and can't be settled makes the text unsure, and whoever asks
// then says nothing: a pair of years that follow each other is an election cycle or one fiscal year, "2024_01" a month
// or the first file of a year, and a fiscal year begins when its body says.
import {
  type CivilPeriod,
  civilPeriod,
  comparePeriods,
  isCalendarDate,
  namedPeriod,
} from "@civicsmith/found-civil-time";
import { type LanguageWord, languageWords, type View } from "@civicsmith/found-jurisdictions";

export type Stated<T> = { readonly is: T; readonly words: string };
/** What was found of one kind in a text: one thing, nothing, or what can't be told one way. */
export type OneOf<T> = Stated<T> | null | "unsure";
export type Dates = { readonly period: OneOf<CivilPeriod>; readonly day: OneOf<string> };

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

/** Reads texts by the words of one view. */
export function datesReader(view: View): (text: string) => Dates {
  const months = monthsOf(view);
  const held = languageWords(view);
  const joining = held.ok ? held.words.words.range_words.map(({ pattern }) => `(?:${pattern.re})`) : [];
  const join = `(?:[-\u2013\u2014_]|${["(?!)", ...joining].join("|")})`;
  const between = new RegExp(`^[\\s_.,()-]*${join}?[\\s_.,()-]*$`, "iu");
  const again = (source: string) => new RegExp(source, "giu");

  return (text) => {
    // What was read is blanked, so that nothing in it is read twice, and every place stays where it was.
    let left = text;
    let isPeriodUnsure = false;
    let isDayUnsure = false;
    const days: (Stated<string> & { readonly from: number; readonly to: number })[] = [];
    const periods: Stated<CivilPeriod>[] = [];
    const take = (source: string, work: (groups: readonly string[], from: number, words: string) => boolean) => {
      left = left.replace(again(source), (words: string, ...rest: unknown[]) => {
        const at = rest.findIndex((one) => typeof one === "number");
        const groups = rest.slice(0, at).map((one) => String(one ?? ""));
        return work(groups, Number(rest[at]), words) ? "\u0000".repeat(words.length) : words;
      });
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
    // Folders by year, month and day tell when a file was put there, or what it holds.
    take(`(?<!\\d)${YEAR}/\\d{1,2}(?:/\\d{1,2})?(?!\\d)`, () => {
      isDayUnsure = true;
      return unsurePeriod();
    });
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
      take(
        `(?<!\\p{L})(${re})\\.?[-_ ]*(\\d{1,2})(?:st|nd|rd|th)?,?[-_ ]+(${YEAR})(?!\\d)`,
        ([m = "", d = "", y = ""], from, words) => day([dayOf(y, of(m), d)], from, words),
      );
      take(`(?<!\\d)(\\d{1,2})[-_ ]*(${re})\\.?,?[-_ ]*(${YEAR})(?!\\d)`, ([d = "", m = "", y = ""], from, words) =>
        day([dayOf(y, of(m), d)], from, words),
      );
    }

    // ---- periods ----
    take("(?<!\\p{L})(?:fy|fiscal)(?!\\p{L})", unsurePeriod);
    const quarter = ([y = "", q = ""]: readonly string[], words: string) =>
      period(periodOf(`${y}-${two(String(Number(q) * 3))}-01`, "quarter"), words);
    take(`(?<!\\d)(${YEAR})${GAP}q([1-4])(?![\\p{L}\\d])`, (found, _, words) => quarter(found, words));
    take(`(?<!\\p{L})q([1-4])${GAP}(${YEAR})(?!\\d)`, ([q = "", y = ""], _, words) => quarter([y, q], words));
    take(`(?<!\\d)([1-4])q${GAP}(${YEAR})(?!\\d)`, ([q = "", y = ""], _, words) => quarter([y, q], words));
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
      const asYear = /^(?:19|20)/.test(a) && dayOf(`${a}${b}`, c, "1") !== null;
      const asDay = [
        [a, b, c],
        [c, a, b],
        [c, b, a],
      ].some(([y = "", m = "", d = ""]) => dayOf(`20${y}`, m, d) !== null);
      if (!asYear) return true;
      return asDay ? unsurePeriod() : period(periodOf(`${a}${b}-${c}-01`, "month"), words);
    });
    take(`(?<!\\d)${YEAR}[-\u2013_]\\d{1,2}(?!\\d)`, unsurePeriod);
    take("(?<![\\p{L}\\d])(?:q[1-4]|[1-4]q|h[12]|quarter|(?:1st|2nd|3rd|4th))(?![\\p{L}\\d])", unsurePeriod);
    if (months !== null) take(`(?<!\\p{L})${months.re}(?!\\p{L})`, unsurePeriod);
    take(`(?<!\\d)(?<!(?<!\\p{L})\\p{L}{1,2})(${YEAR})(?![\\d\\p{L}])`, ([y = ""], _, words) =>
      period(periodOf(`${y}-01-01`, "year"), words),
    );
    take(`(?<!\\d)${YEAR}(?!\\d)`, unsurePeriod);

    // ---- two days that are a period's first and last ----
    const [first, last] = [...days].sort((a, b) => a.from - b.from);
    if (days.length === 2 && first !== undefined && last !== undefined) {
      const isJoined = between.test(text.slice(first.to, last.from)) && first.is < last.is;
      const range = isJoined ? namedPeriod(first.is, last.is) : null;
      if (range !== null && "unit" in range) {
        period(range, text.slice(first.from, last.to));
        days.length = 0;
      }
    }
    return {
      period: isPeriodUnsure ? "unsure" : agreedPeriod(periods),
      day: isDayUnsure ? "unsure" : agreedDay(days.map(({ is, words }) => ({ is, words }))),
    };
  };
}
