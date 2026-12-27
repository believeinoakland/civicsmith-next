// Whether what a case's rules give of a document stands in its extracted text, and whether that text says anything else
// that a question asks or a record was looked through for. The text is asked unit by unit, and then its units joined, so
// that whoever fills an answer and whoever checks it find the same places.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { canonicalExtent, contentAddress, type Extent, extentsBeside } from "@civicsmith/found-passages";
import {
  daysIn,
  type RuleList,
  sameSum,
  standsIn,
  sumsIn,
  termStands,
  wholeSentences,
} from "@civicsmith/found-rule-questions";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, listsOf } from "@civicsmith/slice-case-document";
import { type ExtractedUnit, type Material, type RuleAnswer, rowQuoted } from "@civicsmith/slice-case-facts";
import type { AnswerTextSearched, StatedFault, StatedParts } from "../contract.ts";
import { hasNoWords, readUnits, spaced } from "./extracted-text.ts";
import { isOfCells } from "./extracts.ts";
import { hasOutcome, type Read, type RuleAt, rulesOf, statedFault, wordsLaid, wordsOf } from "./of-rules.ts";
import { blank, holds } from "./stated.ts";

type Span = { readonly start: number; readonly end: number };
/** A stretch of a text by the units it runs over, each part by its place in that unit as `spaced` writes it. */
type Stretch = ReadonlyMap<number, Span>;

/** The most of a text read for one document, in characters, each time it is asked counted again. An honest case comes
 *  nowhere near. */
const ASKED = 2 ** 24;
/** The most places one passage's words are looked for at. */
const PLACES = 2 ** 12;
/** A year by itself, as a calendar names its own. */
const YEAR = /(?<!\d)(?:19|20)\d{2}(?!\d)/g;
/** About how long the words for one day are, in characters. */
const LINE = 2 ** 5;
/** What stands between two units asked together. */
const BREAK = "\n";

/** Where each character of a text stands once its white space is made one space. */
function spacedAt(text: string): readonly number[] {
  const at: number[] = [];
  let length = 0;
  let isApart = false;
  for (const mark of text.split("")) {
    const isSpace = /\s/.test(mark);
    if (!isSpace && isApart && length > 0) length++;
    if (!isSpace) isApart = false;
    at.push(length);
    if (isSpace) isApart = true;
    else length++;
  }
  at.push(length);
  return at;
}

/** The most of a text's end, from the beginning of a word on, in which a term doesn't stand; and the most of a text's
 *  beginning. One that stands there whole says nothing of whether another runs over to the next. */
function after(end: string, term: string): string {
  return termStands(end, term)
    ? longest(
        words(end).map(({ start }) => end.slice(start)),
        term,
      )
    : end;
}
function before(start: string, term: string): string {
  return termStands(start, term)
    ? longest(
        words(start)
          .map(({ end }) => start.slice(0, end))
          .reverse(),
        term,
      )
    : start;
}
const words = (text: string): readonly Span[] =>
  [...text.matchAll(/\S+/g)].map(({ index, 0: word }) => ({ start: index, end: index + word.length }));
/** The first of these in which a term doesn't stand, each being a part of the one before it, looked for by halves. */
function longest(texts: readonly string[], term: string): string {
  let [low, high] = [0, texts.length];
  while (low < high) {
    const middle = (low + high) >> 1;
    if (termStands(texts[middle] as string, term)) low = middle + 1;
    else high = middle;
  }
  return texts[low] ?? "";
}

/** One document's text, asked for what stands in it. */
class Asked {
  readonly #units: readonly ExtractedUnit[];
  readonly #texts: readonly string[];
  readonly #besideOf: (extent: Extent) => readonly number[];
  readonly #known = new Map<string, unknown>();
  readonly #offsets: readonly number[];
  readonly #joined: string;
  #left = ASKED;
  /** Whether something was left unasked, the text being too long for all of it. */
  isCutShort = false;

  constructor(units: readonly ExtractedUnit[]) {
    this.#units = units;
    this.#texts = units.map(({ text }) => spaced(text));
    this.#besideOf = extentsBeside(units.map(({ extent }) => extent));
    this.#joined = units.map(({ text }) => text).join(BREAK);
    const offsets: number[] = [];
    let at = 0;
    for (const { text } of units) {
      offsets.push(at);
      at += text.length + BREAK.length;
    }
    this.#offsets = offsets;
  }

  /** Whether there is that much left to ask. */
  #may(cost: number): boolean {
    this.#left -= cost;
    if (this.#left < 0) this.isCutShort = true;
    return this.#left >= 0;
  }
  /** What is made of the text once, `null` where it would cost more than is left. */
  #once<T>(key: string, cost: number, make: () => T): T | null {
    if (!this.#known.has(key)) this.#known.set(key, this.#may(cost) ? make() : null);
    return this.#known.get(key) as T | null;
  }

  /** The text beside an extent, and where in it each unit begins. */
  #beside(extent: Extent) {
    return this.#once(`beside ${canonicalExtent(extent)}`, this.#units.length, () => {
      const parts: { readonly unit: number; readonly from: number }[] = [];
      let text = "";
      for (const unit of this.#besideOf(extent)) {
        const own = this.#texts[unit] as string;
        if (own === "") continue;
        if (text !== "") text += " ";
        parts.push({ unit, from: text.length });
        text += own;
      }
      return { text, parts };
    });
  }

  /** The words that stand beside an extent. */
  textAt = (extent: Extent): string | null => this.#beside(extent)?.text ?? null;

  /** Whether words stand where they are said to, `null` where they weren't looked for. */
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  stands({ passage: { extent }, words }: Read): boolean | null {
    if (blank(words)) return hasNoWords(extent);
    const beside = this.#beside(extent);
    return beside === null
      ? null
      : this.#once(`words ${canonicalExtent(extent)} ${words}`, beside.text.length, () =>
          holds(beside.text, spaced(words)),
        );
  }

  /** Each stretch of the text that a passage gives. */
  given({ passage: { extent }, words }: Read): readonly Stretch[] {
    const beside = this.#beside(extent);
    const sought = spaced(words);
    if (beside === null || sought === "") return [];
    return (
      this.#once(`given ${canonicalExtent(extent)} ${sought}`, beside.text.length, () =>
        this.#stretches(beside, sought),
      ) ?? []
    );
  }
  #stretches(
    beside: { readonly text: string; readonly parts: readonly { readonly unit: number; readonly from: number }[] },
    sought: string,
  ): readonly Stretch[] {
    const found: Stretch[] = [];
    let first = 0;
    for (let at = beside.text.indexOf(sought); at >= 0 && found.length < PLACES; ) {
      const end = at + sought.length;
      const stretch = new Map<number, Span>();
      while ((beside.parts[first + 1]?.from ?? end) <= at) first++;
      for (let part = first; part < beside.parts.length; part++) {
        const { unit, from } = beside.parts[part] as (typeof beside.parts)[number];
        if (from >= end) break;
        const [start, stop] = [Math.max(at, from), Math.min(end, from + (this.#texts[unit] as string).length)];
        if (start < stop) stretch.set(unit, { start: start - from, end: stop - from });
      }
      found.push(stretch);
      at = beside.text.indexOf(sought, at + 1);
      // Of words that stand at more places than are looked for, nobody can say which they don't give.
      if (at >= 0 && found.length === PLACES) this.#may(Number.POSITIVE_INFINITY);
    }
    return found;
  }

  /** Every place at which something stands by a way of asking a text, within one unit and over several. */
  places(key: string, ask: (text: string) => readonly Span[]): readonly Stretch[] {
    const units = this.#units;
    return (
      this.#once(key, 2 * this.#joined.length, () => {
        const map = new Map<number, readonly number[]>();
        // White space at its ends is no part of it, as it is none of a passage.
        const partOf = (unit: number, from: number, to: number): Span => {
          const { text } = units[unit] as ExtractedUnit;
          const at = map.get(unit) ?? spacedAt(text);
          map.set(unit, at);
          const own = text.slice(from, to);
          const start = from + own.length - own.trimStart().length;
          const end = Math.max(start + 1, from + own.trimEnd().length);
          return { start: at[start] as number, end: (at[end - 1] as number) + 1 };
        };
        const within = units.flatMap(({ text }, unit) =>
          ask(text).map(({ start, end }): Stretch => new Map([[unit, partOf(unit, start, end)]])),
        );
        let first = 0;
        const across = ask(this.#joined).flatMap(({ start, end }): readonly Stretch[] => {
          while (first + 1 < units.length && (this.#offsets[first + 1] as number) <= start) first++;
          const stretch = new Map<number, Span>();
          for (let unit = first; unit < units.length && (this.#offsets[unit] as number) < end; unit++) {
            const from = this.#offsets[unit] as number;
            const { text } = units[unit] as ExtractedUnit;
            const [a, b] = [Math.max(0, start - from), Math.min(text.length, end - from)];
            if (a < b && text.slice(a, b).trim() !== "") stretch.set(unit, partOf(unit, a, b));
          }
          return stretch.size > 1 ? [stretch] : [];
        });
        return [...within, ...across];
      }) ?? []
    );
  }

  /** The units in which a term stands, and those over which it runs from one to the next. */
  items(term: string): { readonly within: readonly number[]; readonly across: readonly number[] } {
    const sought = spaced(term);
    // More than the term is long, so that no word is taken for whole that is cut there.
    const reach = 2 * sought.length + 16;
    // What is read about each unit's end is counted too, where a term is long.
    const cost = this.#joined.length + this.#units.length * Math.max(0, reach - 256);
    return (
      this.#once(`term ${term}`, cost, () => {
        const within = this.#units.flatMap(({ text }, unit) => (termStands(text, term) ? [unit] : []));
        const held = this.#texts.flatMap((text, unit) => (text === "" ? [] : [unit]));
        const across = held.flatMap((unit, place) => {
          const next = held[place + 1];
          if (next === undefined || sought === "") return [];
          // A term may run over more units than two, where those between are short.
          let start = "";
          for (let on = place + 1; on < held.length && start.length < reach; on++)
            start += `${start === "" ? "" : BREAK}${(this.#texts[held[on] as number] as string).slice(0, reach)}`;
          const end = (this.#texts[unit] as string).slice(-reach);
          return termStands(`${after(end, term)}${BREAK}${before(start, term)}`, term) ? [unit, next] : [];
        });
        return { within, across };
      }) ?? { within: [], across: [] }
    );
  }

  /** Whether words stand somewhere as they would once made longer to whole sentences, so that nothing was cut away which
   *  makes them say something else: by the text of the one unit they stand in, or of all where they run over several.
   *  Words that stand nowhere are judged otherwise. */
  isUncut(read: Read, widen: (text: string, of: Span) => Span): boolean {
    const found = this.given(read);
    if (found.length === 0) return true;
    /** Where a character stands in a unit as it was written: the last of those that are written as that one. */
    const placeIn = (unit: number, at: number): number => {
      const text = (this.#units[unit] as ExtractedUnit).text;
      const all = this.#once(`at ${unit}`, text.length, () => spacedAt(text));
      return all === null ? -1 : all.lastIndexOf(at, all.length - 2);
    };
    return found.some((one) => {
      const [first, last] = [[...one][0], [...one].at(-1)] as [[number, Span], [number, Span]];
      const isAlone = one.size === 1;
      const text = isAlone ? (this.#units[first[0]] as ExtractedUnit).text : this.#joined;
      if (!this.#may(text.length)) return true;
      const from = (unit: number): number => (isAlone ? 0 : (this.#offsets[unit] as number));
      const [start, end] = [placeIn(first[0], first[1].start), placeIn(last[0], last[1].end - 1)];
      if (start < 0 || end < 0) return true;
      const of = { start: from(first[0]) + start, end: from(last[0]) + end + 1 };
      const whole = widen(text, of);
      return spaced(text.slice(whole.start, whole.end)).length <= spaced(text.slice(of.start, of.end)).length;
    });
  }

  /** Whether a passage gives a unit whole. */
  isWhole = (unit: number, all: readonly Stretch[]): boolean =>
    !this.#may(all.length) ||
    all.some((one) => {
      const part = one.get(unit);
      return part !== undefined && part.start === 0 && part.end === (this.#texts[unit] as string).length;
    });

  /** Whether one of these passages gives a place whole. */
  isGiven = (place: Stretch, all: readonly Stretch[]): boolean =>
    !this.#may(all.length) || all.some((one) => isIn(place, one));

  /** The units that name a year outside a day, each with those years; `null` where they weren't looked for. */
  years = (
    place: Jurisdiction,
    key: string,
  ): readonly { readonly unit: number; readonly years: readonly string[] }[] | null =>
    this.#once(`years ${key}`, this.#joined.length, () =>
      this.#units.flatMap(({ text }, unit) => {
        let rest = text;
        for (const { start, end } of daysIn(text, place))
          rest = rest.slice(0, start) + " ".repeat(end - start) + rest.slice(end);
        const years = [...rest.matchAll(YEAR)].map(([year]) => year);
        return years.length === 0 ? [] : [{ unit, years }];
      }),
    );

  /** Every sum of money in the text, each once, in its units and, in `across`, over several. */
  sums(place: Jurisdiction, key: string): readonly { readonly sum: Sum; readonly isAcross: boolean }[] {
    const found = (text: string) =>
      sumsIn(text, place).map(({ start, end, figure }) => ({
        start,
        end,
        sum: { figure, words: text.slice(start, end) },
      }));
    return (
      this.#once(`sums ${key}`, 2 * this.#joined.length, () => {
        const all = new Map<string, { readonly sum: Sum; readonly isAcross: boolean }>();
        const put = (sum: Sum, isAcross: boolean): void => {
          const as = JSON.stringify([isAcross, sum.figure ?? spaced(sum.words)]);
          if (!all.has(as)) all.set(as, { sum, isAcross });
        };
        for (const { text } of this.#units) for (const { sum } of found(text)) put(sum, false);
        for (const { sum } of found(this.#joined)) if (sum.words.includes(BREAK)) put(sum, true);
        return [...all.values()];
      }) ?? []
    );
  }

  /** The days that the text names, each once; for one that can't be told, its words. */
  days = (place: Jurisdiction, key: string): readonly DayRead[] | null =>
    this.#once(`days ${key}`, this.#joined.length, () => {
      const all = this.#units.flatMap(({ text }) =>
        daysIn(text, place).map(({ start, end, day }) => day ?? { words: text.slice(start, end) }),
      );
      return [...new Map(all.map((one) => [JSON.stringify(one), one])).values()];
    });
  /** The days that the text names only where its units are joined, each once; for one that can't be told, its words. One
   *  that would take a part of a day that stands in a unit is none: in "2", "March 10, 2026" the number is a row's. */
  daysAcross = (place: Jurisdiction, key: string): readonly DayRead[] =>
    this.#once(`across ${key}`, 2 * this.#joined.length, () => {
      const within = this.#units.flatMap(({ text }, unit) => {
        const from = this.#offsets[unit] as number;
        return daysIn(text, place).map(({ start, end }) => ({ start: from + start, end: from + end }));
      });
      let next = 0;
      const all = daysIn(this.#joined, place).flatMap(({ start, end, day }): readonly DayRead[] => {
        while (next < within.length && (within[next] as Span).end <= start) next++;
        const isWithin = next < within.length && (within[next] as Span).start < end;
        return isWithin ? [] : [day ?? { words: this.#joined.slice(start, end) }];
      });
      return [...new Map(all.map((one) => [JSON.stringify(one), one])).values()];
    }) ?? [];

  /** Whether the text names a day, or one that can't be told and may be that. */
  names = (day: string, place: Jurisdiction, key: string): boolean | null => {
    const all = this.days(place, key);
    if (all === null) return null;
    const isIt = (one: DayRead): boolean => (typeof one === "string" ? one === day : mayBe(one.words, day, place));
    // What is asked of a day that can't be told is no longer than a line, and is asked again for each day.
    return this.#once(`names ${key} ${day}`, all.length * LINE, () => {
      if (all.some(isIt) || this.daysAcross(place, key).some(isIt)) return true;
      return this.isCutShort ? null : false;
    });
  };
}

/** A day that a text names, or the words of one that can't be told. */
type DayRead = string | { readonly words: string };
/** A sum of money as it stands in a text: the amount, `null` where none can be told, and its words. */
type Sum = { readonly figure: Parameters<typeof sameSum>[0] | null; readonly words: string };

/** Whether words for a day that can't be told may be for this one: with the year or the date that they lack they are
 *  read as it, or, where they can't be read so either, no number in them says otherwise. */
function mayBe(words: string, day: string, place: Jurisdiction): boolean {
  const [year, , date] = day.split("-").map(Number);
  for (const whole of [words, `${words} ${year}`, `${words}, ${year}`, `${date} ${words}`]) {
    const [read, ...more] = daysIn(whole, place);
    if (read === undefined || read.day === null || more.length > 0) continue;
    if (read.start === 0 && read.end === whole.length) return read.day === day;
  }
  const numbers = (words.match(/\d+/g) ?? []).map(Number);
  const [years, others] = [numbers.filter((one) => one > 999), numbers.filter((one) => one <= 999)];
  return (
    (years.length === 0 || years.includes(year as number)) && (others.length === 0 || others.includes(date as number))
  );
}

const isIn = (place: Stretch, given: Stretch): boolean =>
  [...place].every(([unit, { start, end }]) => {
    const part = given.get(unit);
    return part !== undefined && part.start <= start && end <= part.end;
  });

/** Whether a passage laid was cut out of its sentence. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
function isCut(
  asked: Asked,
  material: Sha256Hex,
  { question, laid, keeper }: RuleAnswer,
  list: RuleList,
  place: Jurisdiction,
): boolean {
  return [...laid, ...keeper]
    .filter(({ of }) => of.document === material)
    .flatMap(({ shows, day }) => [shows, ...(day === null ? [] : [day])])
    .filter(({ passage }) => passage.document === material)
    .some((read) => !asked.isUncut(read, (text, of) => wholeSentences(list, question, text, of, place)));
}

/** Whether the text of a document of one act alone says anything on a question that its answer doesn't give. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function isPassedOver(
  asked: Asked,
  material: Sha256Hex,
  { question, laid, keeper }: RuleAnswer,
  list: RuleList,
  by: string,
  place: Jurisdiction,
): boolean {
  const settling = list.questions.find((one) => one.question === question)?.settledBy ?? [];
  const alone = new Set(settling.filter(({ ofOneAct }) => ofOneAct).map(({ document }) => document));
  const ofIt = laid.filter(({ of }) => of.document === material);
  if (!ofIt.some(({ of }) => alone.has(of.as))) return false;
  const isReadWhole = ofIt.some(({ through }) => through === "whole");
  const given = [...ofIt, ...keeper.filter(({ of }) => of.document === material)]
    .flatMap(wordsLaid)
    .filter(({ passage }) => passage.document === material)
    .flatMap(asked.given.bind(asked));
  return asked
    .places(`asked ${by} ${question}`, (text) => standsIn(list, question, text, place))
    .some((one) => (one.size === 1 || isReadWhole) && !asked.isGiven(one, given));
}

/** Whether a document held for a day of a record has an item that names the act and that the look doesn't give whole, or
 *  names no such day. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function isRecordOtherwise(
  asked: Asked,
  material: Sha256Hex,
  { question, looks }: RuleAnswer,
  list: RuleList,
  sha256: Sha256Hex,
  place: Jurisdiction,
): boolean {
  const takes = list.questions.find((one) => one.question === question)?.takes;
  // What the list itself has a record searched by needs no passage.
  const own = takes !== undefined && "absence" in takes ? (takes.absence?.terms ?? []) : [];
  const phrases = own.flatMap((one) => ("words" in one ? one.words : []));
  return looks.some(({ listed, held, terms }) => {
    const hasDays = listed.some(({ days }) => days.length > 0);
    return held
      .filter(({ of }) => of.document === material)
      .some(({ day, through, named }) => {
        if (hasDays && asked.names(day, place, `${sha256}`) === false) return true;
        const given = named.filter(({ passage }) => passage.document === material).flatMap(asked.given.bind(asked));
        return [...terms.map(({ read }) => read.words), ...phrases].some((term) => {
          const { within, across } = asked.items(term);
          return [...within, ...(through === "whole" ? across : [])].some((unit) => !asked.isWhole(unit, given));
        });
      });
  });
}

/** Whether a list of a record's days says more of them than the look gives: a day that isn't told, or one that can't be
 *  told though the list is said to be read whole; or a year that isn't the one it is said to be of, or stands in more
 *  words than are given. */
// canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
function isListOtherwise(
  asked: Asked,
  material: Sha256Hex,
  { looks }: RuleAnswer,
  sha256: Sha256Hex,
  place: Jurisdiction,
): boolean {
  return looks
    .flatMap(({ listed }) => listed)
    .filter(({ of }) => of.document === material)
    .some(({ days, through, year }) => {
      const told = new Set(days.map(({ day }) => day));
      const isMore = asked
        .days(place, sha256)
        ?.some((one) => (typeof one === "string" ? !told.has(one) : through === "whole"));
      if (isMore === true) return true;
      const isToldNot = (one: DayRead): boolean => typeof one !== "string" || !told.has(one);
      if (through === "whole" && asked.daysAcross(place, sha256).some(isToldNot)) return true;
      if (year === null) return false;
      const naming = asked.years(place, sha256);
      const given = asked.given(year);
      // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
      if (naming === null) return false;
      return (
        new Set(naming.flatMap(({ years }) => years)).size > 1 || !naming.some(({ unit }) => asked.isWhole(unit, given))
      );
    });
}

/** Whether the document an amount was laid from holds a sum of money that its answer doesn't tell of. That each that is
 *  told is answered for, the working itself asks. */
// canon:1c4vfe — Where two documents disagree and neither ranks first, an outcome is stated only if both lead to it
function isSumUntold(
  asked: Asked,
  material: Sha256Hex,
  { question, laid }: RuleAnswer,
  list: RuleList,
  sha256: Sha256Hex,
  place: Jurisdiction,
): boolean {
  if (list.questions.find((one) => one.question === question)?.takes.kind !== "figure") return false;
  const sums = laid.flatMap(({ of, sums }) => (of.document === material && sums !== null ? [sums] : []));
  if (sums.length === 0) return false;
  const words = new Set(sums.flatMap(({ each }) => each.map(({ read }) => spaced(read.words))));
  const figures = [...words].flatMap((one) => sumsIn(one, place).flatMap(({ figure }) => figure ?? []));
  const isReadWhole = sums.some(({ through }) => through === "whole");
  return asked.sums(place, sha256).some(
    ({ sum: { figure, words: own }, isAcross }) =>
      // Where a sum runs over two units, a document said to be read whole wasn't.
      (!isAcross || isReadWhole) &&
      !(figure === null ? words.has(spaced(own)) : figures.some((one) => sameSum(one, figure))),
  );
}

/** Whether a record can answer a question. */
function isOfRecord(list: RuleList, question: string): boolean {
  const takes = list.questions.find((one) => one.question === question)?.takes;
  return takes === undefined || ("absence" in takes && takes.absence !== null);
}

/** Whether a document was left out as saying nothing of what is asked though it does. Of a question that a record can
 *  answer it may be a paper of that record which was left out, and then what it says is of other acts. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
function isLeftOutWrongly(
  asked: Asked,
  { question }: { readonly question: string },
  list: RuleList,
  by: string,
  place: Jurisdiction,
): boolean {
  return asked.places(`asked ${by} ${question}`, (text) => standsIn(list, question, text, place)).length > 0;
}

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
function isInRow(material: Material, { passage: { document: capture, extent }, words: quoted }: Read): boolean {
  const address = contentAddress(capture, extent, null, sha256);
  const row = rowQuoted(material, { capture, extent, chain: null, quoted, address });
  return row !== null && isOfCells(quoted, row);
}

export function checkAnswerWords(
  document: CaseDocument,
  parts: StatedParts,
  material: Sha256Hex,
  extractedText: string | null,
): { readonly faults: readonly StatedFault[]; readonly searched: AnswerTextSearched } {
  const listed = listsOf(document).materials.get(material);
  const units = extractedText === null ? null : readUnits(extractedText);
  const asked = units === null ? null : new Asked(units);
  /** Whether what is carried as its text is none, in which nothing can be looked for. */
  const isNoText = extractedText !== null && units === null;
  const row = listed?.travels.as === "register_extract" ? listed : null;
  const isRow = row !== null && extractedText === null;
  const faults = new Map<string, StatedFault>();
  let isGiven = false;
  /** Whether words aren't there, which nobody can say of a document whose text isn't carried. */
  const isElsewhere = (read: Read): boolean => {
    isGiven = true;
    if (isRow) return !isInRow(row, read);
    return isNoText || (asked !== null && asked.stands(read) === false);
  };
  for (const { of: rule, determination, rule: at } of rulesOf(document)) {
    const tell = (check: "answer_words_differ" | "rule_words_differ", question: string | null): void => {
      const fault = statedFault(check, { ...({ determination, rule: at } satisfies RuleAt), question, material });
      faults.set(JSON.stringify(fault), fault);
    };
    const holding = rule.heldIn.filter((one) => one.document === material);
    if (rule.words !== null && holding.length > 0) {
      isGiven = true;
      const beside = asked === null ? [] : holding.map(({ extent }) => asked.textAt(extent));
      const isHeld = beside.includes(null) || termStands(beside.join(BREAK), rule.words);
      if (extractedText !== null && !isHeld) tell("rule_words_differ", null);
    }
    if (!hasOutcome(rule)) continue;
    const { answers, by } = rule;
    const isOf = ({ passage }: Read): boolean => passage.document === material;
    if ([...by.actShownBy, ...by.dated.map(({ read }) => read)].filter(isOf).some(isElsewhere))
      tell("answer_words_differ", null);
    const list = parts.lists.get(rule.list.sha256);
    const place = parts.places.get(by.place.sha256);
    // By both digests: two profiles of one place may read a text otherwise.
    const read = `${rule.list.sha256} ${by.place.sha256}`;
    for (const answer of answers) {
      const isWrong = wordsOf(answer).filter(isOf).map(isElsewhere).includes(true);
      const isOtherwise =
        asked !== null &&
        list !== undefined &&
        place !== undefined &&
        (isCut(asked, material, answer, list, place) ||
          isPassedOver(asked, material, answer, list, read, place) ||
          isSumUntold(asked, material, answer, list, by.place.sha256, place) ||
          isListOtherwise(asked, material, answer, by.place.sha256, place) ||
          isRecordOtherwise(asked, material, answer, list, by.place.sha256, place));
      if (isWrong || isOtherwise) tell("answer_words_differ", answer.question);
      // A document held in which nothing names the act gives no words, and what it was searched for is told all the same.
      if (answer.looks.some(({ held }) => held.some(({ of }) => of.document === material))) {
        isGiven = true;
        if (isNoText) tell("answer_words_differ", answer.question);
      }
    }
    if (list === undefined || place === undefined) continue;
    for (const one of rule.leftOut) {
      if (one.document !== material || one.why !== "says_nothing" || isOfRecord(list, one.question)) continue;
      // Of one whose text can't be searched it is told that it wasn't.
      isGiven = true;
      if (isNoText || (asked !== null && isLeftOutWrongly(asked, one, list, read, place)))
        tell("answer_words_differ", one.question);
    }
  }
  const searched: AnswerTextSearched =
    !isGiven || isRow
      ? "whole"
      : extractedText === null
        ? "not_carried"
        : asked?.isCutShort === true
          ? "too_long"
          : listed?.travels.as === "covered_copy"
            ? "in_part"
            : "whole";
  return { faults: [...faults.values()], searched };
}
