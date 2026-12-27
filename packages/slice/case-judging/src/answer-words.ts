// Whether what a case's rules give of a document stands in its extracted text, and whether that text says anything else
// that a question asks or a record was looked through for. The text is asked unit by unit, and then its units joined, so
// that whoever fills an answer and whoever checks it find the same places.

import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { canonicalExtent, contentAddress, type Extent, extentsBeside } from "@civicsmith/found-passages";
import { daysIn, type RuleList, standsIn, termStands, wholeSentences } from "@civicsmith/found-rule-questions";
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
const ASKED = 2 ** 25;
/** The most places one passage's words are looked for at. */
const PLACES = 2 ** 12;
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

  /** What is made of the text once, `null` where it would cost more than is left. */
  #once<T>(key: string, cost: number, make: () => T): T | null {
    if (!this.#known.has(key)) {
      this.#left -= cost;
      if (this.#left < 0) this.isCutShort = true;
      this.#known.set(key, this.#left < 0 ? null : make());
    }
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
    const found: Stretch[] = [];
    for (let at = beside.text.indexOf(sought); at >= 0 && found.length < PLACES; ) {
      const end = at + sought.length;
      const stretch = new Map<number, Span>();
      for (const { unit, from } of beside.parts) {
        const [start, stop] = [Math.max(at, from), Math.min(end, from + (this.#texts[unit] as string).length)];
        if (start < stop) stretch.set(unit, { start: start - from, end: stop - from });
      }
      found.push(stretch);
      at = beside.text.indexOf(sought, at + 1);
    }
    return found;
  }

  /** Every place at which something stands by a way of asking a text, within one unit and over several. */
  places(key: string, ask: (text: string) => readonly Span[]): readonly Stretch[] {
    const units = this.#units;
    return (
      this.#once(key, 2 * this.#joined.length, () => {
        const map = new Map<number, readonly number[]>();
        const partOf = (unit: number, start: number, end: number): Span => {
          const at = map.get(unit) ?? spacedAt((units[unit] as ExtractedUnit).text);
          map.set(unit, at);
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
    const reach = sought.length;
    return (
      this.#once(`term ${term}`, this.#joined.length, () => {
        const within = this.#units.flatMap(({ text }, unit) => (termStands(text, term) ? [unit] : []));
        const held = this.#texts.flatMap((text, unit) => (text === "" ? [] : [unit]));
        const across = held.flatMap((unit, place) => {
          const next = held[place + 1];
          if (next === undefined || reach === 0) return [];
          const [end, start] = [
            (this.#texts[unit] as string).slice(-reach),
            (this.#texts[next] as string).slice(0, reach),
          ];
          return termStands(`${end}${BREAK}${start}`, term) && !termStands(end, term) && !termStands(start, term)
            ? [unit, next]
            : [];
        });
        return { within, across };
      }) ?? { within: [], across: [] }
    );
  }

  /** Whether words stand somewhere in one unit as they would once made longer to whole sentences, so that nothing was cut
   *  away which makes them say something else. Words that run over units, or stand nowhere, are judged otherwise. */
  isUncut(read: Read, widen: (text: string, of: Span) => Span): boolean {
    const found = this.given(read);
    const alone = found.filter((one) => one.size === 1);
    if (alone.length === 0 || alone.length < found.length) return true;
    return alone.some((one) => {
      const [[unit, { start, end }]] = [...one] as [[number, Span]];
      const { text } = this.#units[unit] as ExtractedUnit;
      const at = this.#once(`at ${unit}`, text.length, () => spacedAt(text));
      if (at === null) return true;
      const whole = widen(text, {
        start: at.lastIndexOf(start, at.length - 2),
        end: at.lastIndexOf(end - 1, at.length - 2) + 1,
      });
      const words = spaced(text.slice(whole.start, whole.end));
      return words.length <= end - start;
    });
  }

  /** Whether a passage gives a unit whole. */
  isWhole = (unit: number, all: readonly Stretch[]): boolean =>
    all.some((one) => {
      const part = one.get(unit);
      return part !== undefined && part.start === 0 && part.end === (this.#texts[unit] as string).length;
    });

  /** Whether the text names a day, or one that can't be told. */
  names = (day: string, place: Jurisdiction, key: string): boolean | null => {
    const days = this.#once(`days ${key}`, this.#joined.length, () =>
      this.#units.flatMap(({ text }) => daysIn(text, place).map((one) => one.day)),
    );
    return days === null ? null : days.some((one) => one === null || one === day);
  };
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
  sha256: Sha256Hex,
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
    .places(`asked ${sha256} ${place.view.id} ${question}`, (text) => standsIn(list, question, text, place))
    .some((one) => (one.size === 1 || isReadWhole) && !given.some((passage) => isIn(one, passage)));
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
        const given = named.flatMap(asked.given.bind(asked));
        return [...terms.map(({ read }) => read.words), ...phrases].some((term) => {
          const { within, across } = asked.items(term);
          return [...within, ...(through === "whole" ? across : [])].some((unit) => !asked.isWhole(unit, given));
        });
      });
  });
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
  const row = listed?.travels.as === "register_extract" ? listed : null;
  const isRow = row !== null && extractedText === null;
  const faults = new Map<string, StatedFault>();
  let isGiven = false;
  /** Whether words aren't there, which nobody can say of a document whose text isn't carried. */
  const isElsewhere = (read: Read): boolean => {
    isGiven = true;
    if (isRow) return !isInRow(row, read);
    return extractedText !== null && (asked === null || asked.stands(read) === false);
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
    for (const answer of answers) {
      const isWrong = wordsOf(answer).filter(isOf).map(isElsewhere).includes(true);
      const isOtherwise =
        asked !== null &&
        list !== undefined &&
        place !== undefined &&
        (isCut(asked, material, answer, list, place) ||
          isPassedOver(asked, material, answer, list, rule.list.sha256, place) ||
          isRecordOtherwise(asked, material, answer, list, by.place.sha256, place));
      if (isWrong || isOtherwise) tell("answer_words_differ", answer.question);
      // A document held in which nothing names the act gives no words, and what it was searched for is told all the same.
      if (answer.looks.some(({ held }) => held.some(({ of }) => of.document === material))) isGiven = true;
    }
  }
  const searched: AnswerTextSearched =
    !isGiven || isRow
      ? "whole"
      : extractedText === null
        ? "not_carried"
        : asked?.isCutShort === true || listed?.travels.as === "covered_copy"
          ? "in_part"
          : "whole";
  return { faults: [...faults.values()], searched };
}
