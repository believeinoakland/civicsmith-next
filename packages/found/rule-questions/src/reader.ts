// What is read in words by the language and the zone of a list's place: amounts, days, counts, and which of them a list's
// words call by a name.
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { languageWords } from "@civicsmith/found-jurisdictions";
import { matchersOf } from "@civicsmith/found-recognisers";
import type { Day } from "../contract.ts";
import {
  boundOf,
  dayLike,
  dayOfDeed,
  dayStands,
  daysTold,
  isKnown,
  links,
  mayGive,
  type Own,
  type Purpose,
  type Stretch,
  sentencesOf,
  spansOf,
  wordsHeld,
} from "./known.ts";
import { hits } from "./phrases.ts";

/** An amount or a day found; `null` where what stands there makes no one amount or day, or where its sentence holds words
 *  that aren't known (`known.ts`), so that it can't be told whether it is the one. */
export type Value<T> = Stretch & { readonly value: T | null };

/** The readings of one place. */
export type Reader = {
  /** The amounts, or the days, that the question's own words call so; each there is where it has none. */
  readonly figures: (text: string, own: Own) => readonly Value<Figure>[];
  readonly days: (text: string, own: Own) => readonly Value<Day>[];
  /** The days on which something was done, none taken for one that only bounds it ("posted before 3 March 2026"). */
  readonly daysOfDeed: (text: string, own: Own) => readonly Value<Day>[];
  /** Every amount of money that stands in a text, whatever is said of it. */
  readonly amounts: (text: string) => readonly Value<Figure>[];
  /** Every day that stands in a text, whatever is said of it. */
  readonly dates: (text: string) => readonly Value<Day>[];
  /** The same, with what looks like a day and gives none, as "2 March": its value is `null`. */
  readonly daysSeen: (text: string) => readonly Value<Day>[];
  /** The one whole number that a text gives, in digits or words; `null` for none, and `"several"` for more. */
  readonly count: (text: string) => number | null | "several";
  readonly sentences: (text: string, own: Own) => readonly Stretch[];
  /** Whether everything a sentence says is known, but for what `covers` holds. */
  readonly known: (text: string, purpose: Purpose, own: Own, covers?: readonly Stretch[]) => boolean;
  /** Whether the words of the place's language are held: without them nothing is read. */
  readonly held: boolean;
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

const parted = (s: string) => s.replace(/(?<=\p{L})[-\u2010\u2011](?=\p{L})/gu, " ");

const NAMES = ["short", "long", "shortGeneric", "longGeneric", "shortOffset", "longOffset"] as const;
/** A clock's zone, as it stands after an hour. */
const ZONE = String.raw`(?:UTC|GMT|Z|[A-Z]{1,4}T|[+-]\d\d:?\d\d|[A-Z][a-z]+(?: (?:Standard|Daylight))? Time)`;
const HOUR = String.raw`\d{1,2}(?::\d\d){0,2}\s*(?:[ap]\.?\s?m\.?)?\s*\(?`;
const AFTER = new RegExp(String.raw`^(?:T|,?\s*(?:at\s+)?)${HOUR}(${ZONE})(?![\p{L}\p{N}])`, "u");
const BEFORE = new RegExp(String.raw`${HOUR}(${ZONE})\)?,?\s*(?:on\s+)?$`, "u");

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

const readers = new WeakMap<Jurisdiction, Reader>();
/** The readings of a place, made once for each: a document is asked unit by unit. */
export function readerOf(place: Jurisdiction): Reader {
  const known = readers.get(place) ?? makeReader(place);
  readers.set(place, known);
  return known;
}
/** Makes the readings of a place. Where no words are held for its language nothing is found. */
function makeReader(place: Jurisdiction): Reader {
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

  const held = wordsHeld(place);
  const sentences = (text: string, own: Own) => sentencesOf(text, own, abbreviations);
  const known: Reader["known"] = (text, purpose, own, covers = []) => {
    if (!held) return false;
    const days = dates(text);
    if (purpose === "filed" && daysTold(text, days, own.phrases).length > 0) return true;
    // In a keeper's writing the words that lead to a day and say how far it reaches, and those that join two days to a
    // span, are known there, and nowhere else.
    const led =
      purpose === "kept"
        ? [...days.map((d) => ({ ...d, start: boundOf(text, d)?.start ?? d.start })), ...spansOf(text, days)]
        : days;
    return isKnown(text, purpose, own, [...covers, ...amounts(text), ...led]);
  };

  /** The values that the question's own words call so: each that one of them stands before in its sentence, with no
   *  other value between. It counts only where the whole sentence is known, nothing but a few words stands between the
   *  two, and no other amount that isn't called so stands beside it. */
  function called<T>(
    text: string,
    find: (text: string) => readonly Value<T>[],
    besides: (text: string) => readonly Value<unknown>[],
    own: Own,
    kind: "figure" | "day",
    keyOf: (value: T) => string,
  ): readonly Value<T>[] {
    const out: Value<T>[] = [];
    for (const s of sentences(text, own)) {
      const said = text.slice(s.start, s.end);
      const all = find(said);
      const names = hits(said, { own: own.phrases });
      // "A $72,000 not-to-exceed amount": the same words, joined by hyphens or not.
      const hyphened = names.length === 0 && hits(parted(said), { own: own.phrases.map(parted) }).length > 0;
      if (all.length === 0) {
        // What isn't read isn't passed over for what isn't there.
        const named = own.phrases.length > 0;
        if (named === (names.length > 0 || hyphened) && mayGive(said, kind, named))
          out.push({ start: s.start, end: s.end, value: null });
        continue;
      }
      const between = [...all, ...besides(said)];
      const mine = all.flatMap((v) => {
        if (own.phrases.length === 0) return [{ v, stands: kind === "figure" || dayStands(said, v.start, own) }];
        const name = names.findLast((n) => n.end <= v.start);
        if (!name || between.some((o) => o !== v && o.start >= name.end && o.end <= v.start)) return [];
        return [{ v, stands: links(said.slice(name.end, v.start), kind) }];
      });
      // One that stands there otherwise ("a $72,000 not-to-exceed amount") isn't passed over.
      if (mine.length === 0 && (names.length > 0 || hyphened)) out.push({ start: s.start, end: s.end, value: null });
      const keys = new Set(mine.flatMap(({ v }) => (v.value === null ? [] : [keyOf(v.value)])));
      const alone = kind === "day" || all.every((v) => v.value !== null && keys.has(keyOf(v.value)));
      const plain = alone && known(said, kind === "figure" ? "paid" : "filed", own);
      for (const { v, stands } of mine)
        out.push({ start: s.start, end: s.end, value: plain && stands ? v.value : null });
    }
    return out;
  }
  const amounts = (text: string): readonly Value<Figure>[] =>
    (matchers?.amounts(text) ?? []).map((m) => {
      const read = parseFigure(m.figure);
      if (!read.ok) return { start: m.start, end: m.end, value: null };
      const { ok: _, ...value } = read;
      // More decimals than money has: a digit misread.
      const odd = "value" in value && /\.\d{3,}$/.test(value.value);
      return { start: m.start, end: m.end, value: odd ? null : value };
    });
  const dates = (text: string): readonly Value<Day>[] =>
    (matchers?.dates(text) ?? []).map((m) => ({
      start: m.start,
      end: m.end,
      value: elsewhere(text, m.start, m.end) ? null : m.date,
    }));

  const daysSeen = (text: string): readonly Value<Day>[] => {
    const read = dates(text);
    const more = dayLike(text).filter((d) => !read.some((r) => r.start < d.end && d.start < r.end));
    return [...read, ...more.map((d) => ({ ...d, value: null }))].sort((a, b) => a.start - b.start);
  };

  return {
    held,
    sentences,
    known,
    amounts,
    dates,
    daysSeen,
    figures: (text, own) => called(text, amounts, dates, own, "figure", figureKey),
    days: (text, own) =>
      sentences(text, own).flatMap((s) => {
        const said = text.slice(s.start, s.end);
        const told =
          held && daysSeen(said).length === dates(said).length ? daysTold(said, dates(said), own.phrases) : [];
        const all = told.length > 0 ? told : called(said, dates, amounts, own, "day", (d) => d);
        return all.map((v) => ({ ...s, value: v.value }));
      }),
    daysOfDeed: (text, own) =>
      sentences(text, own).flatMap((s) => {
        const said = text.slice(s.start, s.end);
        return daysSeen(said).map((d) => ({ ...s, value: dayOfDeed(said, d, own) ? d.value : null }));
      }),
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
