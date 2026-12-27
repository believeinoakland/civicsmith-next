// What is read in words by the language and the zone of a list's place: amounts, days, counts, and which of them a list's
// words call by a name.
import { type Figure, parseFigure } from "@civicsmith/found-calc";
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { languageWords } from "@civicsmith/found-jurisdictions";
import { matchersOf } from "@civicsmith/found-recognisers";
import type { Day } from "../contract.ts";
import { breaksIn, endsBetween, hits } from "./phrases.ts";

/** An amount or a day found, with the word that calls it so where the list asks for one; `null` where what stands there
 *  makes no one amount or day. */
export type Value<T> = { readonly start: number; readonly end: number; readonly value: T | null };

/** The readings of one place. */
export type Reader = {
  readonly figures: (text: string, called: readonly string[]) => readonly Value<Figure>[];
  readonly days: (text: string, called: readonly string[]) => readonly Value<Day>[];
  /** The one whole number that a text gives, in digits or words; `null` for none, and `"several"` for more. */
  readonly count: (text: string) => number | null | "several";
  /** Where one thing said ends (`breaksIn`). */
  readonly breaks: (text: string) => readonly number[];
};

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

  function called<T>(text: string, all: readonly Value<T>[], others: readonly Value<unknown>[], by: readonly string[]) {
    if (by.length === 0) return all;
    const names = hits(text, { called: by });
    const between = [...all, ...others];
    const out: Value<T>[] = [];
    for (const v of all) {
      const name = names.findLast((n) => n.end <= v.start);
      if (!name || between.some((o) => o !== v && o.start >= name.end && o.end <= v.start)) continue;
      if (endsBetween(text, name.end, v.start, abbreviations)) continue;
      out.push({ ...v, start: name.start });
    }
    return out;
  }
  const amounts = (text: string): readonly Value<Figure>[] =>
    (matchers?.amounts(text) ?? []).map((m) => {
      const read = parseFigure(m.figure);
      if (!read.ok) return { start: m.start, end: m.end, value: null };
      const { ok: _, ...value } = read;
      return { start: m.start, end: m.end, value };
    });
  const dates = (text: string): readonly Value<Day>[] =>
    (matchers?.dates(text) ?? []).map((m) => ({
      start: m.start,
      end: m.end,
      value: elsewhere(text, m.start, m.end) ? null : m.date,
    }));

  return {
    breaks: (text) => breaksIn(text, abbreviations),
    figures: (text, by) => called(text, amounts(text), dates(text), by),
    days: (text, by) => called(text, dates(text), amounts(text), by),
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
