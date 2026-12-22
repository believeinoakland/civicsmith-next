// The matchers of amounts, dates, periods and requirements. Each is composed once from the words of the view's
// language, and each search is anchored at a currency sign, a number, a month or a requiring word, so no stretch of a
// text is tried from every place in it. Number words are taken one at a time and joined by hand: a pattern of joined
// alternatives ("forty", "forty-five") could be read in many ways, and an adversary's text would try them all.

import { type LanguageWordKind, languageWords, type View } from "@civicsmith/found-jurisdictions";
import type {
  AmountMatched,
  DateMatched,
  Matched,
  Matchers,
  matchersOf as MatchersOf,
  PeriodMatched,
} from "../../contract.ts";
import { languageEntries, usePiece, vocabRegex } from "./vocab.ts";

// A letter or digit of a word, in the Latin scripts.
const W = "A-Za-z0-9\\u00c0-\\u024f";
const NEVER = "(?!)";
const DASH = "[-\\u2010-\\u2014\\u2212]";
const DIGITS = "\\.?\\d(?:[\\d.,]*\\d)?";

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
 *  words make no number. */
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

function numeralReader(view: View): (flat: string) => Numeral[] {
  const digits = new RegExp(`(?<![${W}.,/$€£¥%#])(?:\\d{1,3}(?:,\\d{3})+(?!,?\\d)|\\d+)(?:\\.\\d+)?`, "g");
  const word = new RegExp(
    `(?<![${W}])(?:(${words(view, "numbers", "other_numbers")})|(${words(view, "magnitudes")}))(?![${W}])`,
    "gi",
  );
  const numberOf = valueIn(view, "numbers", "other_numbers");
  const magnitudeOf = valueIn(view, "magnitudes");
  const conjunction = valueIn(view, "conjunctions");
  return (flat) => {
    const out: Numeral[] = [];
    for (const m of flat.matchAll(digits))
      out.push({ start: m.index, end: m.index + m[0].length, digits: m[0], value: Number(m[0].replace(/,/g, "")) });
    let run: { start: number; end: number; parts: { kind: "number" | "magnitude"; value: number }[] } | null = null;
    const close = (): void => {
      if (run) out.push({ start: run.start, end: run.end, digits: null, value: composed(run.parts) });
      run = null;
    };
    for (const m of flat.matchAll(word)) {
      const kind = m[1] !== undefined ? "number" : "magnitude";
      const value = kind === "number" ? numberOf(m[0]) : magnitudeOf(m[0]);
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

// A number's digits, moved two places down: what so many hundredths are.
function hundredth(digits: string): string {
  const [whole = "", part = ""] = digits.replace(/,/g, "").split(".");
  const w = whole.padStart(3, "0");
  return `${w.slice(0, -2)}.${w.slice(-2)}${part}`;
}

const isDate = (y: number, m: number, d: number): boolean => {
  const at = new Date(Date.UTC(y, m - 1, d));
  return m >= 1 && m <= 12 && d >= 1 && at.getUTCMonth() === m - 1 && at.getUTCDate() === d;
};
const dateText = (y: number, m: number, d: number): string | null =>
  isDate(y, m, d) ? `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}` : null;

// Whether the view's locale writes a day before its month in digits; null where it names none or puts the year first.
function dayFirst(view: View): boolean | null {
  const l = (view as unknown as { readonly locale?: { readonly value?: unknown } | null }).locale?.value;
  if (typeof l !== "string") return null;
  try {
    const order = new Intl.DateTimeFormat(l, { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" })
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

type Before = (flat: string, at: number) => string | null;
// The words of a kind that stand just before a place, with the space between.
function before(piece: string, after = ""): Before {
  const re = new RegExp(`(?<![${W}])${piece} {1,2}${after}$`, "i");
  return (flat, at) => re.exec(flat.slice(Math.max(0, at - 48), at))?.[0] ?? null;
}

function amountsOf(view: View, numerals: (flat: string) => Numeral[], joinedBy: RegExp): Matchers["amounts"] {
  const sign = words(view, "currency_signs");
  const magnitude = `(?: ?${words(view, "magnitudes")}(?![${W}]))?`;
  const one = `(?:(?<![${W}])[-\\u2212])?[A-Za-z]{0,3}${sign} ?-? ?${DIGITS}${magnitude}`;
  const signed = new RegExp(
    `${one}(?:(?: ?${DASH} ?| ${words(view, "range_words")} {1,2})${one}|${DASH}${DIGITS}(?!${DASH}?\\d)${magnitude})?`,
    "gi",
  );
  const prefixed = new RegExp(`[A-Za-z]{1,3}${sign}`, "gi");
  const qualifier = before(words(view, "amount_qualifiers"));
  const nameTail = new RegExp(
    `(?: ?(${words(view, "magnitudes")})(?![${W}]))?(?: {1,2}|-)(?:(${words(view, "currency_words")})|(${words(view, "currency_hundredths")}))(?![${W}])`,
    "iy",
  );
  const nameOf = valueIn(view, "currency_words");
  const hundredthOf = valueIn(view, "currency_hundredths");
  return (text) => {
    const flat = flatten(text);
    const out: AmountMatched[] = [];
    const add = (start0: number, end0: number, figure0: string): void => {
      const q = qualifier(flat, start0);
      let start = start0 - (q?.length ?? 0);
      let end = end0;
      let figure = `${q ?? ""}${figure0}`.replace(/\s+/g, " ");
      const bracketed = flat[start - 1] === "(" && flat[end] === ")";
      if (bracketed && flat.trim().length === end - start + 2) {
        start--;
        end++;
        figure = `(${figure})`;
      }
      out.push({ start, end, words: text.slice(start, end), figure, bracketed });
    };
    for (const m of flat.matchAll(signed)) {
      // Letters before a sign make another currency of it, unless the language has the two as one name.
      const figure = m[0].replace(prefixed, (p) => {
        const known = nameOf(p);
        return typeof known === "string" ? known : p;
      });
      add(m.index, m.index + m[0].length, figure);
    }
    const all = numerals(flat);
    for (let i = 0; i < all.length; i++) {
      const first = all[i] as Numeral;
      if (inRun(flat, first)) continue;
      const j = stickyAt(joinedBy, flat, first.end);
      const next = all[i + 1];
      const second = j && next && next.start === first.end + j[0].length ? next : null;
      const tail = (n: Numeral) => stickyAt(nameTail, flat, n.end);
      const joined = second ? tail(second) : null;
      const t = joined ?? tail(first);
      if (!t) continue;
      const last = joined && second ? second : first;
      const end = last.end + t[0].length;
      const s = t[2] !== undefined ? nameOf(t[2]) : hundredthOf(t[3] ?? "");
      const write = (n: Numeral): string | null => {
        const d = n.digits ?? (n.value === null ? null : String(n.value));
        if (d === null || typeof s !== "string") return null;
        if (t[3] !== undefined) return t[1] === undefined ? s + hundredth(d) : null;
        return `${s}${d}${t[1] ? ` ${t[1]}` : ""}`;
      };
      const figures = last === first ? [write(first)] : [write(first), write(last)];
      // An amount whose words make no number is given as written, and its reader says that it is none.
      add(first.start, end, figures.includes(null) ? flat.slice(first.start, end) : figures.join(" to "));
      if (last !== first) i++;
    }
    return apart(out);
  };
}

function datesOf(view: View): Matchers["dates"] {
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
  const year = "(?:, {0,2}| {1,2})(?<year>\\d{4})";
  const monthFirst = new RegExp(
    `${start}(?<month>${month})\\.? {1,2}${day}(?:(?: ?${DASH} ?(?<until>\\d{1,2})${ordinal}?)?${year})?${end}`,
    "gi",
  );
  const dayThenMonth = new RegExp(
    `${start}(?<day>\\d{1,2})(?<ordinal>${ordinal})? {1,2}(?<joiner>${words(view, "date_joiners")} {1,2})?(?<month>${month})(?![${W}])\\.?(?:${year})?${end}`,
    "gi",
  );
  const iso = new RegExp(`(?<![${W}./-])(\\d{4})-(\\d{2})-(\\d{2})(?=T\\d|(?![${W}]|-))`, "g");
  const numeric = new RegExp(
    `(?<![${W}./-])(\\d{1,2})(?:/(\\d{1,2})/(\\d{4}|\\d{2})|-(\\d{1,2})-(\\d{4}))(?![${W}]|[/-]\\d)`,
    "g",
  );
  const first = dayFirst(view);
  return (text) => {
    const flat = flatten(text);
    const out: DateMatched[] = [];
    const add = (m: RegExpMatchArray, date: string | null): void => {
      const s = m.index ?? 0;
      out.push({ start: s, end: s + m[0].length, words: text.slice(s, s + m[0].length), date });
    };
    for (const re of [monthFirst, dayThenMonth])
      for (const m of flat.matchAll(re)) {
        const g = m.groups ?? {};
        const month = monthOf(g.month ?? "");
        const day = Number(g.day);
        if (month === null || day < 1 || day > 31) continue;
        // A number before a month's name is its day only where the text says so, by an ending, a joining word or a year.
        if (re === dayThenMonth && !g.year && !g.ordinal && !g.joiner) continue;
        add(m, g.year && !g.until ? dateText(Number(g.year), month, day) : null);
      }
    for (const m of flat.matchAll(iso)) {
      const date = dateText(Number(m[1]), Number(m[2]), Number(m[3]));
      if (date) add(m, date);
    }
    for (const m of flat.matchAll(numeric)) {
      const [a, b] = [Number(m[1]), Number(m[2] ?? m[4])];
      const y = m[3] ?? m[5] ?? "";
      // Whether each order could be a day, judged in a leap year where the year is not written whole.
      const at = y.length === 4 ? Number(y) : 2000;
      const monthDay = isDate(at, a, b);
      const dayMonth = isDate(at, b, a);
      if (!monthDay && !dayMonth) continue;
      const byDay = monthDay && dayMonth && a !== b ? first : dayMonth && !monthDay;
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

function periodsOf(view: View, numerals: (flat: string) => Numeral[], joinedBy: RegExp): Matchers["periods"] {
  const unitTail = new RegExp(
    `(?: {0,2}|[-\\u2010\\u2011])(?:\\( ?(\\d[\\d,]*) ?\\) {0,2})?(${words(view, "time_units")})(?![${W}])`,
    "iy",
  );
  const unitOf = valueIn(view, "time_units");
  const limit = before(words(view, "time_limits"), `(?:${words(view, "articles")} {1,2})?`);
  return (text) => {
    const flat = flatten(text);
    const out: PeriodMatched[] = [];
    const all = numerals(flat);
    for (let i = 0; i < all.length; i++) {
      const first = all[i] as Numeral;
      if (inRun(flat, first)) continue;
      const j = stickyAt(joinedBy, flat, first.end);
      const next = all[i + 1];
      const second = j && next && next.start === first.end + j[0].length ? next : null;
      const joined = second ? stickyAt(unitTail, flat, second.end) : null;
      const t = joined ?? stickyAt(unitTail, flat, first.end);
      if (!t) continue;
      const unit = UNITS.find((u) => u === unitOf(t[2] ?? ""));
      if (!unit) continue;
      const end = (joined && second ? second.end : first.end) + t[0].length;
      const inDigits = t[1] === undefined ? first.value : Number(t[1].replace(/,/g, ""));
      const amount = joined || first.value === null || first.value !== inDigits ? null : first.value;
      const l = limit(flat, first.start)?.trim() ?? null;
      out.push({ start: first.start, end, words: text.slice(first.start, end), amount, unit, limit: l });
      while (i + 1 < all.length && (all[i + 1] as Numeral).start < end) i++;
    }
    return out;
  };
}

function requirementsOf(view: View): Matchers["requirements"] {
  const requires = new RegExp(`(?<![${W}])${words(view, "requirement_words")}(?![${W}])`, "gi");
  // Where a sentence may end: a stop and a space before what may open another; a blank line; a line that opens an entry
  // of a list.
  const stop =
    /[.;?!]["'\u201d\u2019)\]]*\s+(?=["'\u201c\u2018([]?[A-Z0-9\u00c0-\u00de])|\n[ \t\r]*\n|\n(?=[ \t]*(?:[\u2022\u25cf\u25aa*-][ \t]|\(?[A-Za-z0-9]{1,3}[.)][ \t]))/g;
  // Not after an abbreviation, the language's or legal text's, nor after an initial.
  const abbreviated = new RegExp(
    `(?:(?<![${W}])(?:${words(view, "abbreviations")}|${usePiece(view, "law_words", "abbreviation")})|(?<![${W}])[A-Z])$`,
  );
  return (text) => {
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
        out.push({ start, end: start + words.length, words });
        while (k < asks.length && (asks[k] as number) < to) k++;
      }
      from = next;
    };
    for (const m of text.matchAll(stop)) {
      if (m[0][0] === "." && abbreviated.test(text.slice(Math.max(from, m.index - 24), m.index))) continue;
      sentence(m.index + m[0].trimEnd().length, m.index + m[0].length);
    }
    sentence(text.length, text.length);
    return out;
  };
}

export const matchersOf: typeof MatchersOf = (view) => {
  const held = languageWords(view);
  if (!held.ok) return held;
  const numerals = numeralReader(view);
  const joinedBy = new RegExp(` {0,2}(?:${DASH} {0,2}|(?<= )${words(view, "range_words")} {1,2})`, "iy");
  return {
    ok: true,
    matchers: {
      language: held.words.language,
      amounts: amountsOf(view, numerals, joinedBy),
      dates: datesOf(view),
      periods: periodsOf(view, numerals, joinedBy),
      requirements: requirementsOf(view),
    },
  };
};
