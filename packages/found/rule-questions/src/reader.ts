// What is read in words by the language and the zone of a list's place: amounts, days, counts, and which of them a list's
// words call by a name.
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { languageWords } from "@civicsmith/found-jurisdictions";
import { matchersOf } from "@civicsmith/found-recognisers";
import type { Day } from "../contract.ts";
import { type Doubts, doubtsOf, saidAt } from "./doubts.ts";
import { breaksIn, endsBetween, hits } from "./phrases.ts";

/** An amount or a day found, with the word that calls it so where the list asks for one; `null` where what stands there
 *  makes no one amount or day, or what is about it makes it doubtful that it is the one (`doubts.ts`): it then holds the
 *  words that do, so that it reads the same by itself. */
export type Value<T> = { readonly start: number; readonly end: number; readonly value: T | null };

/** The readings of one place. */
export type Reader = {
  readonly figures: (text: string, called: readonly string[]) => readonly Value<Figure>[];
  readonly days: (text: string, called: readonly string[]) => readonly Value<Day>[];
  /** The days on which something was done, none taken for one that only bounds it ("posted before 3 March 2026"). */
  readonly daysOfDeed: (text: string) => readonly Value<Day>[];
  /** What the words of the place's language make doubtful. */
  readonly doubts: Doubts;
  /** The one whole number that a text gives, in digits or words; `null` for none, and `"several"` for more. */
  readonly count: (text: string) => number | null | "several";
  /** Where one thing said ends (`breaksIn`). */
  readonly breaks: (text: string) => readonly number[];
};

/** A figure without the text it was read from, and without the zeros that end its decimals. */
export const figureKey = (f: Figure): string => {
  const plain = (n: string) => (n.includes(".") ? n.replace(/\.?0+$/, "") : n);
  return JSON.stringify(
    f.precision === "range"
      ? [plain(f.low), plain(f.high), f.lowPrecision ?? "exact", f.highPrecision ?? "exact", f.approximate ?? false]
      : [f.precision === "exact" ? plain(f.value) : f.value, f.sign, f.precision],
  ).concat(f.unit ?? "", " ", f.currency ?? "");
};

const NAMES = ["short", "long", "shortGeneric", "longGeneric", "shortOffset", "longOffset"] as const;
/** A clock's zone, as it stands after an hour. */
const ZONE = String.raw`(?:UTC|GMT|Z|[A-Z]{1,4}T|[+-]\d\d:?\d\d|[A-Z][a-z]+(?: (?:Standard|Daylight))? Time)`;
const HOUR = String.raw`\d{1,2}(?::\d\d){0,2}\s*(?:[ap]\.?\s?m\.?)?\s*\(?`;
const AFTER = new RegExp(String.raw`^(?:T|,?\s*(?:at\s+)?)${HOUR}(${ZONE})(?![\p{L}\p{N}])`, "u");
const BEFORE = new RegExp(String.raw`${HOUR}(${ZONE})\)?,?\s*(?:on\s+)?$`, "u");

/** Words that make an amount the most there is: "is not to exceed", "no more than", "not over". */
const CEILING =
  /(?:shall|will|may|must|is|are)?\s*(?:not|no|never)\s+(?:to\s+|be\s+)?(?:in\s+excess\s+of|exceed(?:ing)?|more\s+than|over|above|greater\s+than)/iu;

/** Every way that a zone's own clock is named, in winter and in summer. */
function clockNames(zone: unknown): ReadonlySet<string> {
  const names = new Set<string>();
  if (typeof zone !== "string") return names;
  try {
    for (const timeZoneName of NAMES)
      for (const locale of ["en-US", "en-CA", "en-GB"])
        for (const month of [0, 6]) {
          const parts = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName });
          const name = parts.formatToParts(Date.UTC(2026, month, 1)).find((p) => p.type === "timeZoneName")?.value;
          if (name)
            names
              .add(name)
              .add(name.replace(/^GMT(?=.)/, ""))
              .add(name.replace(/^GMT|:/g, ""));
        }
  } catch (e) {
    if (!(e instanceof RangeError)) throw e; // a zone that the runtime doesn't know has no names
  }
  return names;
}

/** Makes the readings of a place, once for all the texts of one call. Where no words are held for its language nothing
 *  is found. */
export function readerOf(place: Jurisdiction): Reader {
  const made = matchersOf(place.view);
  const found = languageWords(place.view);
  const words = found.ok ? found.words.words : null;
  const matchers = made.ok ? made.matchers : null;
  const abbreviations = [...(words?.abbreviations ?? []), ...(words?.other_abbreviations ?? [])].map(
    (w) => new RegExp(String.raw`(?:^|[^\p{L}])(?:${w.pattern.re})$`, "iu"),
  );
  const zone = place.view.time_zone as { readonly value?: unknown } | undefined;
  let clocks: ReadonlySet<string> | null = null;
  const elsewhere = (text: string, start: number, end: number): boolean => {
    const named =
      AFTER.exec(text.slice(end, end + 60))?.[1] ?? BEFORE.exec(text.slice(Math.max(0, start - 60), start))?.[1];
    if (!named) return false;
    clocks ??= clockNames(zone?.value);
    return !clocks.has(named);
  };
  const numbers = [...(words?.numbers ?? []), ...(words?.other_numbers ?? [])];

  const doubts = doubtsOf(place);

  /** What is written in the place of an amount, beyond what was read as one: a digit misread as a letter ("$72,O00"),
   *  digits parted, or more decimals than money has; `null` for nothing. */
  function misread(text: string, v: Value<Figure>): number | null {
    const more = /^(?:,?[\p{L}\p{N}]|, ?\d| \d{3}(?!\d)| \d{1,3},\d{3})\S*/u.exec(text.slice(v.end, v.end + 60));
    if (more) return v.end + more[0].length;
    return v.value && "value" in v.value && /\.\d{3,}$/.test(v.value.value) ? v.end : null;
  }
  /** Where the words end that make an amount a rate, or a part of more. */
  function rated(text: string, v: Value<Figure>): number | null {
    if (!doubts) return v.end;
    const more =
      /^\s*[/+]\s*\S+/u.exec(text.slice(v.end, v.end + 60)) ?? doubts.rate.exec(text.slice(v.end, v.end + 60));
    return more ? v.end + more[0].length : null;
  }
  const unsettled = <T>(v: Value<T>, end = v.end, start = v.start): Value<T> => ({ start, end, value: null });

  /** Why the value that a name stands before may not be what it calls so: another value beside it, as in a row of a
   *  table or two that are joined, or words between that speak of something else. */
  function doubted<T>(
    text: string,
    v: Value<T>,
    after: readonly Value<T>[],
    gap: string,
    kind: "figure" | "day",
    alike: (a: T, b: T) => boolean,
  ): Value<T> | null {
    // A name so far before it calls nothing so for certain.
    if (!doubts || v.value === null || gap.length > 300) return unsettled(v);
    let last = v.end;
    for (const next of after) {
      const between = text.slice(last, next.start);
      const same = next.value !== null && alike(v.value, next.value);
      const joined = doubts.together.test(between) && !endsBetween(text, last, next.start, abbreviations);
      if (!same && (joined || !/[\p{L}\p{N};]/u.test(between))) return unsettled(v, next.end);
      if (!same || /[\p{L}\p{N};]/u.test(between)) break;
      last = next.end;
    }
    const plain = gap.replace(/\([^()]*\)/gu, " ");
    const other =
      /,[^\p{L}]*\p{L}/u.test(plain) ||
      /^\s*:.*\p{L}.*:/su.test(plain) ||
      /(?:_{2,}|\.{4,}|…|\[\s*\])[\s\S]*\p{L}/u.test(plain);
    if (other || (!/:\s*$/u.test(plain) && doubts.joiner.test(kind === "day" ? plain : plain.replace(CEILING, " "))))
      return unsettled(v);
    if (kind === "day") return doubts.besideDay.test(gap) ? unsettled(v) : null;
    return doubts.besideAmount.test(gap) && !CEILING.test(gap) ? unsettled(v) : null;
  }

  function called<T>(
    text: string,
    all: readonly Value<T>[],
    others: readonly Value<unknown>[],
    by: readonly string[],
    kind: "figure" | "day",
    alike: (a: T, b: T) => boolean,
  ) {
    if (by.length === 0) return all;
    const breaks = breaksIn(text, abbreviations);
    const names = hits(text, { called: by });
    const between = [...all, ...others];
    const out: Value<T>[] = [];
    for (const [i, v] of all.entries()) {
      const name = names.findLast((n) => n.end <= v.start);
      if (!name || between.some((o) => o !== v && o.start >= name.end && o.end <= v.start)) continue;
      if (endsBetween(text, name.end, v.start, abbreviations)) continue;
      // Nothing but spaces and marks between: a table's or a form's line may end there.
      const gap = text.slice(name.end, v.start);
      const near = !/[\p{L}\p{N};]/u.test(gap);
      if (!near && breaks.some((b) => b >= name.end && b < v.start)) continue;
      const said = kind === "day" ? saidAt(text, name.start, doubts) : { how: "so", start: name.start };
      const own = { ...v, start: said.start };
      out.push(said.how === "so" ? (doubted(text, own, all.slice(i + 1), gap, kind, alike) ?? own) : unsettled(own));
    }
    return out;
  }
  const amounts = (text: string): readonly Value<Figure>[] =>
    (matchers?.amounts(text) ?? []).map((m) => {
      const read = parseFigure(m.figure);
      if (!read.ok) return { start: m.start, end: m.end, value: null };
      const { ok: _, ...value } = read;
      const v = { start: m.start, end: m.end, value };
      const end = misread(text, v) ?? rated(text, v);
      return end === null ? v : unsettled<Figure>(v, end);
    });
  const dates = (text: string): readonly Value<Day>[] =>
    (matchers?.dates(text) ?? []).map((m) => ({
      start: m.start,
      end: m.end,
      value: elsewhere(text, m.start, m.end) ? null : m.date,
    }));

  return {
    breaks: (text) => breaksIn(text, abbreviations),
    doubts,
    figures: (text, by) =>
      called(text, amounts(text), dates(text), by, "figure", (a, b) => figureKey(a) === figureKey(b)),
    days: (text, by) => called(text, dates(text), amounts(text), by, "day", (a, b) => a === b),
    daysOfDeed: (text) =>
      dates(text).map((d) =>
        doubts?.besideDay.test(text.slice(Math.max(0, d.start - 60), d.start)) ? unsettled(d) : d,
      ),
    count(text) {
      const seen = new Set<number>();
      for (const m of text.matchAll(/(?<![\p{L}\p{N}.,])\d+(?![\p{L}\p{N}]|[.,]\d)/gu)) seen.add(Number(m[0]));
      for (const w of numbers)
        if (new RegExp(String.raw`(?<![\p{L}\p{N}-])(?:${w.pattern.re})(?![\p{L}\p{N}]|-\p{L})`, "iu").test(text))
          seen.add(Number(w.value));
      return seen.size === 0 ? null : seen.size === 1 ? ([...seen][0] as number) : "several";
    },
  };
}
