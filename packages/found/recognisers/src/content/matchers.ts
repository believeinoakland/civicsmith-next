// The matchers of amounts, dates, periods and requirements. Each is composed once from the words of the view's
// language, and each search is anchored at a currency sign, a number, a month or a requiring word, so no stretch of a
// text is tried from every place in it. Number words are taken one at a time and joined by hand: a pattern of joined
// alternatives ("forty", "forty-five") could be read in many ways, and an adversary's text would try them all.

import { type LanguageWordKind, type LanguageWords, languageWords, type View } from "@civicsmith/found-jurisdictions";
import type {
  AmountMatched,
  DateMatched,
  Matched,
  Matchers,
  matchersOf as MatchersOf,
  PeriodMatched,
  WorkCount,
} from "../../contract.ts";
import { numberNamer } from "./numbered.ts";
import { languageEntries, usePiece, vocabRegex } from "./vocab.ts";

// A letter or digit of a word, in the Latin scripts.
const W = "A-Za-z0-9\\u00c0-\\u024f";
const NEVER = "(?!)";
const DASH = "[-\\u2010-\\u2014\\u2212]";
const DIGITS = "\\.?\\d(?:[\\d.,]*\\d)?";
// More groups of three digits, parted by spaces: another language's way to write one number, and no number in this one.
const SPACED = "(?: \\d{3}(?!\\d))+";

// The characters a matcher looks at, added to the count its maker was given, so that its work is asserted as a count.
type Spend = (chars: number) => void;

// The words of some kinds as one group, the longest first, so that a word is never read as the start of a longer one.
function words(view: View, ...kinds: readonly LanguageWordKind[]): string {
  const srcs = kinds
    .flatMap((kind) => languageEntries(view, kind))
    .map((w) => w.pattern.re)
    .filter((re) => vocabRegex({ re }) !== null)
    .sort((a, b) => b.length - a.length);
  return srcs.length ? `(?:${srcs.map((s) => `(?:${s})`).join("|")})` : NEVER;
}

// The value of the first word of some kinds that is the whole of `s`.
function valueIn(view: View, ...kinds: readonly LanguageWordKind[]): (s: string) => number | string | null {
  const held = kinds
    .flatMap((kind) => languageEntries(view, kind))
    .flatMap((w) => {
      const re = vocabRegex({ re: w.pattern.re }, (x) => `^(?:${x})$`, "i");
      return re && w.value !== undefined ? [{ re, value: w.value }] : [];
    });
  return (s) => held.find((w) => w.re.test(s))?.value ?? null;
}

// The text with each space and each single line break as one space, so offsets stand; a blank line still parts.
const flatten = (text: string): string => text.replace(/[^\S\n]/g, " ").replace(/(?<!\n)\n(?!\n)/g, " ");

const stickyAt = (re: RegExp, s: string, at: number): RegExpExecArray | null => {
  re.lastIndex = at;
  return re.exec(s);
};

/** A number in a text: its place, its digits as written (`null` for one in words), and its value, `null` where the
 *  words make no number or the digits are in groups parted by spaces. */
interface Numeral {
  readonly start: number;
  readonly end: number;
  readonly digits: string | null;
  readonly value: number | null;
}

// The value of number words: "one hundred twenty", "two million five hundred thousand". Each magnitude multiplies what
// stands before it and is smaller than the last; a word that cannot follow makes no number of them.
function composed(parts: readonly { readonly kind: "number" | "magnitude"; readonly value: number }[]): number | null {
  let total = 0;
  let current = 0;
  let last = Number.POSITIVE_INFINITY;
  for (const { kind, value } of parts) {
    if (kind === "number") {
      const follows =
        current === 0 ||
        (current % 100 === 0 && value < 100) ||
        (current % 100 >= 20 && current % 10 === 0 && value < 10);
      if (!follows) return null;
      current += value;
    } else if (value === 2) {
      if (current < 1 || current > 99) return null;
      current *= 100;
    } else {
      if (current < 1 || value >= last) return null;
      total += current * 10 ** value;
      current = 0;
      last = value;
    }
  }
  return Number.isSafeInteger(total + current) ? total + current : null;
}

function numeralReader(view: View, spend: Spend): (flat: string) => Numeral[] {
  // Not the minutes of a clock's time, nor what follows a sign of its own.
  const digits = new RegExp(
    `(?<![${W}.,/$€£¥%#]|\\d:)(?:\\d{1,3}${SPACED}(?!,\\d)|\\d{1,3}(?:,\\d{3})+(?!,?\\d)|\\d+)(?:\\.\\d+)?`,
    "g",
  );
  const number = words(view, "numbers", "other_numbers");
  const magnitude = words(view, "magnitudes");
  const word = new RegExp(
    `(?<![${W}])(?:(${number})|(${magnitude})|(${words(view, "other_articles")})(?= {1,2}${magnitude}(?![${W}])))(?![${W}])`,
    "gi",
  );
  const numberOf = valueIn(view, "numbers", "other_numbers");
  const magnitudeOf = valueIn(view, "magnitudes");
  const conjunction = valueIn(view, "conjunctions");
  return (flat) => {
    spend(2 * flat.length);
    const out: Numeral[] = [];
    for (const m of flat.matchAll(digits))
      out.push({
        start: m.index,
        end: m.index + m[0].length,
        digits: m[0],
        value: m[0].includes(" ") ? null : Number(m[0].replace(/,/g, "")),
      });
    let run: { start: number; end: number; parts: { kind: "number" | "magnitude"; value: number }[] } | null = null;
    const close = (): void => {
      if (run) out.push({ start: run.start, end: run.end, digits: null, value: composed(run.parts) });
      run = null;
    };
    for (const m of flat.matchAll(word)) {
      const kind = m[2] !== undefined ? "magnitude" : "number";
      const value = m[3] !== undefined ? 1 : kind === "number" ? numberOf(m[0]) : magnitudeOf(m[0]);
      // A magnitude's letter ("K") follows digits alone.
      if (typeof value !== "number" || (kind === "magnitude" && m[0].length < 3)) continue;
      if (run) {
        const r: { start: number; end: number; parts: { kind: "number" | "magnitude"; value: number }[] } = run;
        const gap = flat.slice(r.end, Math.min(m.index, r.end + 16));
        const joins =
          r.end + gap.length === m.index &&
          (/^(?: {1,2}|-)$/.test(gap) ||
            (r.parts.some((p) => p.kind === "magnitude") && conjunction(gap.trim()) === "and"));
        if (joins) {
          r.parts.push({ kind, value });
          r.end = m.index + m[0].length;
          continue;
        }
        close();
      }
      if (kind === "number") run = { start: m.index, end: m.index + m[0].length, parts: [{ kind, value }] };
    }
    close();
    return out.sort((a, b) => a.start - b.start);
  };
}

// Whether a number belongs to a name or a run before it ("COVID-19", "2025-30"). A range is read from its first number,
// so its second is never asked.
const inRun = (flat: string, n: Numeral): boolean =>
  /[-\u2010-\u2014]/.test(flat[n.start - 1] ?? "") && new RegExp(`[${W}]`).test(flat[n.start - 2] ?? "");

// Whether a minus sign stands on a number: one that nothing but a space or an opening mark stands before.
const isMinus = (flat: string, at: number): boolean =>
  /[-\u2212]/.test(flat[at - 1] ?? "") && /^[\s(["'\u2018\u201c]?$/.test(flat[at - 2] ?? "");

// Four digits that commonly are a calendar year, which is then no count of anything.
const isYear = (digits: string | null): boolean => /^(?:1[7-9]|2[01])\d{2}$/.test(digits ?? "");

/** How two numbers are joined: as the ends of a range, by a dash with no space or by another joiner; or as two that
 *  stand side by side ("30 or 60"). */
type Joined = "tight" | "range" | "or" | "and";
type Joiner = (flat: string, at: number) => { readonly end: number; readonly how: Joined } | null;

function joiner(view: View): Joiner {
  // A hyphen left hanging before the joining word ("30- to 60-day") is the unit's own.
  const re = new RegExp(
    `[-\\u2010\\u2011]? {1,2}(?:(${words(view, "range_words")})|(${words(view, "conjunctions")})) {1,2}|( {0,2}${DASH} {0,2})`,
    "iy",
  );
  const conjunction = valueIn(view, "conjunctions");
  return (flat, at) => {
    const m = stickyAt(re, flat, at);
    if (!m) return null;
    const [all, range, beside, dash] = m;
    const how = beside !== undefined ? (conjunction(beside) === "and" ? "and" : "or") : "range";
    return { end: at + all.length, how: range === undefined && dash?.length === 1 ? "tight" : how };
  };
}

/** A number, or two joined, and what follows it: `clear` is whether it is said once, or twice alike ("thirty (30)"). */
interface Quantity<T> {
  readonly first: Numeral;
  readonly second: Numeral | null;
  readonly how: Joined | null;
  readonly clear: boolean;
  readonly end: number;
  readonly tail: T;
}

// Reads the quantity that starts at one of a text's numbers, where `tail` finds what it is a quantity of.
function quantityAt<T extends { readonly end: number }>(
  flat: string,
  all: readonly Numeral[],
  i: number,
  joins: Joiner,
  tail: (at: number) => T | null,
): Quantity<T> | null {
  // One number, and the same said again in brackets after it.
  const restated = (k: number): { n: Numeral; end: number; clear: boolean; next: number } | null => {
    const n = all[k];
    if (!n) return null;
    const open = stickyAt(/ {0,2}\( ?/y, flat, n.end);
    const again = all[k + 1];
    const close = open && again?.start === n.end + open[0].length ? stickyAt(/ ?\)/y, flat, again.end) : null;
    return close && again
      ? { n, end: again.end + close[0].length, clear: n.value !== null && n.value === again.value, next: k + 2 }
      : { n, end: n.end, clear: n.value !== null, next: k + 1 };
  };
  const one = restated(i);
  if (!one) return null;
  const j = joins(flat, one.end);
  const two = j ? restated(one.next) : null;
  // A year before "and" is no number of what follows.
  if (j && two && two.n.start === j.end && !((j.how === "and" || j.how === "or") && isYear(one.n.digits))) {
    const t = tail(two.end);
    if (t) return { first: one.n, second: two.n, how: j.how, clear: one.clear && two.clear, end: t.end, tail: t };
  }
  const t = tail(one.end);
  return t && { first: one.n, second: null, how: null, clear: one.clear, end: t.end, tail: t };
}

// A number's digits, moved two places down: what so many hundredths are.
function hundredth(digits: string): string {
  const [whole = "", part = ""] = digits.replace(/,/g, "").split(".");
  const w = whole.padStart(3, "0");
  return `${w.slice(0, -2)}.${w.slice(-2)}${part}`;
}
// And two places up: what so many hundreds are.
function hundreds(digits: string): string {
  const [whole = "", part = ""] = digits.replace(/,/g, "").split(".");
  const w = `${whole}${part.slice(0, 2).padEnd(2, "0")}`.replace(/^0+(?=\d)/, "");
  return part.length > 2 ? `${w}.${part.slice(2)}` : w;
}

const isDate = (y: number, m: number, d: number): boolean => {
  const at = new Date(Date.UTC(y, m - 1, d));
  return m >= 1 && m <= 12 && d >= 1 && at.getUTCMonth() === m - 1 && at.getUTCDate() === d;
};
const dateText = (y: number, m: number, d: number): string | null =>
  isDate(y, m, d) ? `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null;

// Whether the view's locale writes a day before its month in digits; null where it names no region, or one this machine
// holds no form for, or puts the year first. A machine asked for a locale it does not hold answers by its own, so what it
// answered for is compared with what was asked.
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
function dayFirst(view: View): boolean | null {
  const locale = view.locale;
  const tag = locale && typeof locale === "object" && "value" in locale ? locale.value : null;
  if (typeof tag !== "string") return null;
  try {
    const form = new Intl.DateTimeFormat(tag, { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" });
    const asked = new Intl.Locale(tag);
    const held = new Intl.Locale(form.resolvedOptions().locale);
    if (!asked.region || asked.region !== held.region || asked.language !== held.language) return null;
    const order = form
      .formatToParts(new Date(0))
      .map((p) => p.type)
      .filter((t) => t === "day" || t === "month" || t === "year");
    return order[2] === "year" ? order[0] === "day" : null;
  } catch {
    return null;
  }
}

// In reading order, the earlier and then the longer kept where two overlap.
function apart<T extends Matched>(found: T[]): T[] {
  found.sort((a, b) => a.start - b.start || b.end - a.end);
  let end = -1;
  return found.filter((f) => {
    if (f.start < end) return false;
    end = f.end;
    return true;
  });
}

// The most characters before a place that words standing before it are looked for in.
const BEFORE = 48;
type Before = (flat: string, at: number) => RegExpExecArray | null;
// The words of a kind that stand just before a place (group 1), with what may come between and the space after.
function before(piece: string, between = ""): Before {
  const re = new RegExp(`(?<![${W}])(${piece}) {1,2}${between}$`, "i");
  return (flat, at) => re.exec(flat.slice(Math.max(0, at - BEFORE), at));
}

/** One amount as written: its figure, as `found/calc` reads one; whether a magnitude scales it, and its value where none
 *  does; and whether it can be read in one way. */
interface Money {
  readonly end: number;
  readonly figure: string;
  readonly scaled: boolean;
  readonly value: number;
  readonly clear: boolean;
}

function amountsOf(
  view: View,
  numerals: (flat: string) => Numeral[],
  joins: Joiner,
  spend: Spend,
): Matchers["amounts"] {
  const sign = words(view, "currency_signs");
  const magnitude = words(view, "magnitudes");
  const signedSrc = `((?<![${W}])[-\\u2212])?([A-Za-z]{0,3}${sign}) ?(-?) ?(${DIGITS})`;
  const signed = new RegExp(signedSrc, "gi");
  const signedHere = new RegExp(signedSrc, "iy");
  // A number that is no date's, percentage's or word's.
  const bareHere = new RegExp(`(${DIGITS})(?=${magnitude}(?![${W}])|(?![${W}%/:]|(?:${DASH}|[.,])?\\d))`, "iy");
  const spaced = new RegExp(SPACED, "y");
  const scale = new RegExp(`( {0,2}|[-\\u2010\\u2011])(${magnitude})(?: {1,2}(${magnitude}))?(?![${W}])`, "iy");
  const numbered = new RegExp(`-\\d{1,2}(?![\\d.,]| ?${magnitude}(?![${W}]))`, "iy");
  const scaleOf = valueIn(view, "magnitudes");
  const prefixed = new RegExp(`^[A-Za-z]{1,3}${sign}$`, "i");
  const qualifier = before(words(view, "amount_qualifiers"));
  const opener = before(words(view, "range_openers"));
  const name = new RegExp(
    `(?: {1,2}|-)(?:(${words(view, "currency_words")})|(${words(view, "currency_hundredths")}))(?![${W}])`,
    "iy",
  );
  const nameOf = valueIn(view, "currency_words");
  const hundredthOf = valueIn(view, "currency_hundredths");

  // Digits and the magnitude after them, from where the digits end.
  const scaledAt = (flat: string, digits: string, at: number): Money => {
    const value = Number(digits.replace(/,/g, ""));
    const plain: Money = { end: at, figure: digits, scaled: false, value, clear: true };
    const groups = stickyAt(spaced, flat, at);
    if (groups) return { ...plain, end: at + groups[0].length, clear: false };
    const m = stickyAt(scale, flat, at);
    if (!m) return plain;
    const [all, gap = "", first = "", second] = m;
    const end = at + all.length;
    if (first.length < 3 && gap) {
      // A letter standing apart may be a word of its own: a grade ("$500 K-12 stipend") or a street ("$500 B Street").
      if (gap.trim() || stickyAt(numbered, flat, end)) return plain;
      if (/^ {1,2}[A-Z][a-z]/.test(flat.slice(end, end + 4))) return { ...plain, end, clear: false };
    }
    const hundred = scaleOf(first) === 2;
    if (second !== undefined && !hundred) return { ...plain, end, clear: false };
    const word = hundred ? second : first;
    return {
      end,
      figure: `${hundred ? hundreds(digits) : digits}${word === undefined ? "" : ` ${word}`}`,
      scaled: true,
      value: Number.POSITIVE_INFINITY,
      clear: true,
    };
  };
  const signedAt = (flat: string, m: RegExpExecArray): Money => {
    const [all, minus = "", mark = "", inner = "", digits = ""] = m;
    const n = scaledAt(flat, digits, m.index + all.length);
    // Letters before a sign make another currency of it, unless the language has the two as one name.
    const known = prefixed.test(mark) ? nameOf(mark) : null;
    return { ...n, figure: `${minus}${typeof known === "string" ? known : mark}${inner}${n.figure}` };
  };

  return (text) => {
    const flat = flatten(text);
    spend(3 * flat.length);
    // Where the text's own first and last characters stand.
    const from = flat.search(/\S/);
    const to = flat.trimEnd().length;
    const out: AmountMatched[] = [];
    // `figure` null is one that cannot be read, or can be read in two ways.
    const add = (start0: number, end0: number, figure0: string | null): void => {
      const q = qualifier(flat, start0)?.[0] ?? "";
      spend(BEFORE + end0 - start0);
      let start = start0 - q.length;
      let end = end0;
      let figure = `${q}${figure0 ?? `${flat.slice(start0, end0)} ?`}`.replace(/\s+/g, " ");
      const bracketed = flat[start - 1] === "(" && flat[end] === ")";
      if (bracketed && start - 1 === from && end + 1 === to) {
        start--;
        end++;
        figure = `(${figure})`;
      }
      out.push({ start, end, words: text.slice(start, end), figure, bracketed });
    };

    signed.lastIndex = 0;
    for (let m = signed.exec(flat); m; m = signed.exec(flat)) {
      const start = m.index;
      const first = signedAt(flat, m);
      let end = first.end;
      let figure: string | null = first.clear ? first.figure : null;
      const j = joins(flat, first.end);
      const next = j && (stickyAt(signedHere, flat, j.end) ?? stickyAt(bareHere, flat, j.end));
      if (j && next) {
        const own = next.length > 2;
        const second = own ? signedAt(flat, next) : scaledAt(flat, next[1] ?? "", j.end + next[0].length);
        const range = `${first.figure} to ${second.figure}`;
        // A magnitude that only the second carries is commonly both numbers' own.
        const shared = second.scaled && !first.scaled;
        const beside = j.how === "and" || j.how === "or";
        const opened = beside && opener(flat, start) !== null;
        // Two numbers with one sign and no magnitude may be the ends of a range, or an amount and a count of something.
        const count = !own && !second.scaled;
        let joined: string | null | undefined;
        if (j.how === "tight") joined = range;
        else if (count) joined = !first.scaled && second.value > first.value && !(beside && !opened) ? null : undefined;
        else if (!beside || opened) joined = range;
        else if (shared && (!own || (j.how === "or" && first.value < 1000))) joined = null;
        if (joined !== undefined) {
          end = second.end;
          figure = first.clear && second.clear ? joined : null;
        }
      }
      add(start, end, figure);
      signed.lastIndex = end;
    }

    const all = numerals(flat);
    for (let i = 0; i < all.length; i++) {
      const n = all[i] as Numeral;
      if (inRun(flat, n)) continue;
      const q = quantityAt(flat, all, i, joins, (at) => {
        const m = stickyAt(name, flat, at);
        if (m) return { end: at + m[0].length, m, scale: null };
        const s = stickyAt(scale, flat, at);
        const after = s && stickyAt(name, flat, at + s[0].length);
        return s && after ? { end: at + s[0].length + after[0].length, m: after, scale: s[0] } : null;
      });
      if (!q) continue;
      const { m, scale: scaleText } = q.tail;
      const mark = m[1] !== undefined ? nameOf(m[1]) : hundredthOf(m[2] ?? "");
      const minus = isMinus(flat, n.start) ? "-" : "";
      const write = (x: Numeral, last: boolean): string | null => {
        const d = x.digits ?? (x.value === null ? null : String(x.value));
        if (d === null || typeof mark !== "string") return null;
        const scaled = last && scaleText !== null ? scaledAt(`${d}${scaleText}`, d, d.length) : null;
        if (m[2] !== undefined) return scaled ? null : mark + hundredth(d);
        return scaled && !scaled.clear ? null : `${mark}${scaled?.figure ?? d}`;
      };
      const beside = q.how === "and" || q.how === "or";
      const clear = q.clear && !(beside && !opener(flat, n.start - minus.length));
      const figures = q.second ? [write(n, false), write(q.second, true)] : [write(n, true)];
      add(n.start - minus.length, q.end, clear && !figures.includes(null) ? minus + figures.join(" to ") : null);
      while (i + 1 < all.length && (all[i + 1] as Numeral).start < q.end) i++;
    }
    return apart(out);
  };
}

/** How much of a text before a number is given to `numberNamer`. */
const NAMED_BEFORE = 90;

function datesOf(view: View, language: LanguageWords, spend: Spend): Matchers["dates"] {
  const isOfThing = numberNamer(language);
  const entries = (["months", "month_abbreviations"] as const).flatMap((k) => languageEntries(view, k));
  const month = words(view, "months", "month_abbreviations");
  const held = entries.flatMap((e) => {
    const re = vocabRegex({ re: e.pattern.re }, (x) => `^(?:${x})$`, "i");
    // A language that writes its months small is taken at its word; one that capitalizes them means another word.
    return re && typeof e.value === "number" ? [{ re, value: e.value, small: /^[a-z]/.test(e.pattern.re) }] : [];
  });
  const monthOf = (s: string): number | null => {
    const e = held.find((h) => h.re.test(s));
    return e && (e.small || !/^[a-z\u00df-\u00f6\u00f8-\u00ff]/.test(s)) ? e.value : null;
  };
  const ordinal = `(?:${words(view, "ordinal_suffixes")})`;
  const day = `(?<day>\\d{1,2})${ordinal}?`;
  const start = `(?<![${W}])(?:${words(view, "weekdays")},? {1,2})?`;
  const end = `(?![${W}]|[:/.,]\\d)`;
  const year = "(?<tail>(?:, {0,2}| {1,2})(?<year>\\d{4}))";
  const joins = `(?: ?${DASH} ?| {1,2}(?:${words(view, "range_words", "conjunctions")}) {1,2})`;
  const monthFirst = new RegExp(
    `${start}(?<month>${month})\\.? {1,2}${day}(?:(?:${joins}(?<until>\\d{1,2})${ordinal}?)?${year})?${end}`,
    "gi",
  );
  const dayThenMonth = new RegExp(
    `${start}(?<day>\\d{1,2})(?<ordinal>${ordinal})? {1,2}(?<joiner>${words(view, "date_joiners")} {1,2})?(?<month>${month})(?![${W}])(?:\\.?${year})?${end}`,
    "gi",
  );
  const iso = new RegExp(`(?<![${W}./-])(\\d{4})-(\\d{2})-(\\d{2})(?=T\\d|(?![${W}]|-))`, "g");
  const short = new RegExp(
    `(?<![${W}./-])(?<day>\\d{1,2})-(?<month>${month})\\.?-(?<year>\\d{4}|\\d{2})(?![${W}]|-)`,
    "gi",
  );
  // A date in slashes may be joined to another by a hyphen with no space.
  const slashed = "\\d{1,2}/\\d{1,2}/(?:\\d{4}|\\d{2})(?!\\d)";
  const numeric = new RegExp(
    `(?<![${W}./])(?<!(?<!/\\d{2}|/\\d{4})-)(\\d{1,2})(?:/(\\d{1,2})/(\\d{4}|\\d{2})(?![${W}]|/\\d|-(?!${slashed})\\d)|-(\\d{1,2})-(\\d{4})(?![${W}]|[/-]\\d))`,
    "g",
  );
  const unit = new RegExp(` {0,2}${words(view, "time_units")}(?![${W}])`, "iy");
  // Whether four digits after a day are its year. A count may stand there too ("On March 3 2500 residents came"): one
  // that is no likely year is that, and so is one of a unit of time, or a round one that a word follows with no comma.
  const isYearHere = (flat: string, digits: string, end: number, comma: boolean): boolean =>
    isYear(digits) &&
    !stickyAt(unit, flat, end) &&
    (comma || !digits.endsWith("00") || !/^ {1,2}[a-z]/.test(flat.slice(end, end + 3)));
  const first = dayFirst(view);
  return (text) => {
    const flat = flatten(text);
    spend(6 * flat.length);
    const out: DateMatched[] = [];
    const add = (m: RegExpMatchArray, date: string | null, length = m[0].length, from = 0): void => {
      const s = (m.index ?? 0) + from;
      const end = (m.index ?? 0) + length;
      out.push({ start: s, end, words: text.slice(s, end), date });
    };
    /** Where a month stands that a day and a year follow. */
    const whole = new Set<number>();
    for (const re of [monthFirst, dayThenMonth])
      for (const m of flat.matchAll(re)) {
        const g = m.groups ?? {};
        const monthAt = m.index + m[0].indexOf(g.month ?? "", re === dayThenMonth ? m[0].search(/\d/) : 0);
        const month = monthOf(g.month ?? "");
        const day = Number(g.day);
        if (month === null || day < 1 || day > 31) continue;
        const end = (m.index ?? 0) + m[0].length;
        const tail = g.year && isYearHere(flat, g.year, end, (g.tail ?? "").startsWith(",")) ? "" : (g.tail ?? "");
        const year = tail ? undefined : g.year;
        // A number before a month's name is its day only where the text says so, by an ending, a joining word or a year.
        if (re === dayThenMonth && !year && !g.ordinal && !g.joiner) continue;
        // Nor is it where the month has a day and a year of its own: "Resolution 12 of May 3, 2026".
        if (re === monthFirst && year) whole.add(monthAt);
        if (re === dayThenMonth && !year && whole.has(monthAt)) continue;
        // The number of a thing is no day: the month and its year are left, and the day isn't told.
        if (re === dayThenMonth && year && !g.ordinal && !/\S\s+\S/.test(g.joiner ?? "")) {
          const at = (m.index ?? 0) + m[0].search(/\d/);
          spend(NAMED_BEFORE);
          if (isOfThing(text.slice(Math.max(0, at - NAMED_BEFORE), at), g.joiner !== undefined)) {
            add(m, null, m[0].length, monthAt - m.index);
            continue;
          }
        }
        // With no year, a second day after the first is not known to be one.
        const length = g.until && !year ? m[0].length - (tail.length + g.until.length) : m[0].length - tail.length;
        const read = m[0].slice(0, length).replace(new RegExp(`${joins}$`, "i"), "").length;
        add(m, year && !g.until ? dateText(Number(year), month, day) : null, read);
      }
    for (const m of flat.matchAll(short)) {
      const g = m.groups ?? {};
      const month = monthOf(g.month ?? "");
      const day = Number(g.day);
      if (month === null || day < 1 || day > 31) continue;
      add(m, g.year?.length === 4 ? dateText(Number(g.year), month, day) : null);
    }
    // Whether two numbers are a month's and a day's, though the month may lack that day.
    const isMonthDay = (m: number, d: number): boolean => m >= 1 && m <= 12 && d >= 1 && d <= 31;
    for (const m of flat.matchAll(iso))
      if (isMonthDay(Number(m[2]), Number(m[3]))) add(m, dateText(Number(m[1]), Number(m[2]), Number(m[3])));
    for (const m of flat.matchAll(numeric)) {
      const [a, b] = [Number(m[1]), Number(m[2] ?? m[4])];
      const y = m[3] ?? m[5] ?? "";
      const monthDay = isMonthDay(a, b);
      const dayMonth = isMonthDay(b, a);
      if (!monthDay && !dayMonth) continue;
      const byDay = monthDay && dayMonth && a !== b ? first : dayMonth && !monthDay;
      const at = Number(y);
      add(m, y.length !== 4 || byDay === null ? null : byDay ? dateText(at, b, a) : dateText(at, a, b));
    }
    return apart(out);
  };
}

const UNITS: readonly PeriodMatched["unit"][] = [
  "minutes",
  "hours",
  "days",
  "business_days",
  "weeks",
  "months",
  "years",
];

// The units a calendar year's number stands before as a name ("the 2025 year-end report"), never as a count.
const YEARLY: ReadonlySet<PeriodMatched["unit"]> = new Set(["weeks", "months", "years"]);

function periodsOf(
  view: View,
  numerals: (flat: string) => Numeral[],
  joins: Joiner,
  spend: Spend,
): Matchers["periods"] {
  const unitHere = new RegExp(`(?: {0,2}|[-\\u2010\\u2011])(${words(view, "time_units")})(?![${W}])`, "iy");
  const unitOf = valueIn(view, "time_units");
  const between = [
    words(view, "articles", "other_articles"),
    words(view, "relative_periods"),
    words(view, "amount_qualifiers"),
  ]
    .map((w) => `(?:${w} {1,2})?`)
    .join("");
  const limit = before(words(view, "time_limits", "other_time_limits"), between);
  return (text) => {
    const flat = flatten(text);
    spend(flat.length);
    const out: PeriodMatched[] = [];
    const all = numerals(flat);
    for (let i = 0; i < all.length; i++) {
      const first = all[i] as Numeral;
      if (inRun(flat, first)) continue;
      const q = quantityAt(flat, all, i, joins, (at) => {
        const m = stickyAt(unitHere, flat, at);
        const unit = m && UNITS.find((u) => u === unitOf(m[1] ?? ""));
        return m && unit ? { end: at + m[0].length, unit } : null;
      });
      if (!q) continue;
      const { unit } = q.tail;
      if (YEARLY.has(unit) && isYear((q.second ?? first).digits)) continue;
      // A minus sign before a length of time may be a list's own mark, so it leaves the number unsaid.
      const minus = isMinus(flat, first.start);
      const start = first.start - (minus ? 1 : 0);
      const amount = q.second || !q.clear || minus ? null : first.value;
      spend(BEFORE + q.end - start);
      out.push({
        start,
        end: q.end,
        words: text.slice(start, q.end),
        amount,
        unit,
        limit: limit(flat, start)?.[1] ?? null,
      });
      while (i + 1 < all.length && (all[i + 1] as Numeral).start < q.end) i++;
    }
    return out;
  };
}

function requirementsOf(view: View, spend: Spend): Matchers["requirements"] {
  const requires = new RegExp(`(?<![${W}])${words(view, "requirement_words")}(?![${W}])`, "gi");
  // Where a sentence may end: a stop and a space before what may open another; a blank line; a line that opens an entry
  // of a list, by a bullet, by up to three characters in brackets, or by a number, a letter or a small roman numeral and
  // a stop ("No." and "Inc." open none). A semicolon ends nothing: what follows it is the same sentence's.
  const stop =
    /[.?!]["'\u201d\u2019)\]]*\s+(?=["'\u201c\u2018([]?[A-Z0-9\u00c0-\u00de])|\n[ \t\r]*\n|\n(?=[ \t]*(?:[\u2022\u25cf\u25aa*-][ \t]|(?:\(?[A-Za-z0-9]{1,3}\)|(?:\d{1,3}|[A-Za-z]|[ivx]{1,5}|[IVX]{1,5})\.)[ \t]))/g;
  // Not after an abbreviation, the language's or legal text's, nor after an initial.
  const abbreviated = new RegExp(
    `(?:(?<![${W}])(?:${words(view, "abbreviations", "other_abbreviations", "month_abbreviations")}|${usePiece(view, "law_words", "abbreviation")})|(?<![${W}])[A-Z])$`,
  );
  return (text) => {
    spend(2 * text.length);
    const out: Matched[] = [];
    const asks = [...text.matchAll(requires)].map((m) => m.index);
    if (!asks.length) return out;
    let k = 0;
    let from = 0;
    const sentence = (to: number, next: number): void => {
      if (k < asks.length && (asks[k] as number) < to) {
        const raw = text.slice(from, to);
        const start = from + raw.length - raw.trimStart().length;
        const words = raw.trim();
        spend(raw.length);
        out.push({ start, end: start + words.length, words });
        while (k < asks.length && (asks[k] as number) < to) k++;
      }
      from = next;
    };
    for (const m of text.matchAll(stop)) {
      spend(m[0].length + 24);
      if (m[0][0] === "." && abbreviated.test(text.slice(Math.max(from, m.index - 24), m.index))) continue;
      sentence(m.index + m[0].trimEnd().length, m.index + m[0].length);
    }
    sentence(text.length, text.length);
    return out;
  };
}

/** The matchers of a view, their work added to `work` where a caller gives one. */
export function matchersOf(view: View, work?: WorkCount): ReturnType<typeof MatchersOf> {
  const held = languageWords(view);
  if (!held.ok) return held;
  const spend: Spend = (chars) => {
    if (work) work.chars += chars;
  };
  const numerals = numeralReader(view, spend);
  const joins = joiner(view);
  return {
    ok: true,
    matchers: {
      language: held.words.language,
      amounts: amountsOf(view, numerals, joins, spend),
      dates: datesOf(view, held.words, spend),
      periods: periodsOf(view, numerals, joins, spend),
      requirements: requirementsOf(view, spend),
    },
  };
}
