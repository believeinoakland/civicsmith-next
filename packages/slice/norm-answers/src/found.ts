// How a document is searched: each unit of its current reading by itself, in the text's order, and then the units joined,
// each by one line break. What is found is kept by its place in that reading, never in words; another reading is searched
// anew, and until it was, whoever meets it searches.
import { type Extent, extentCovers, type Passage } from "@civicsmith/found-passages";
import type { ReadThrough, WordsRead } from "@civicsmith/found-rule-questions";
import { passageText, textsHeld, unitsHeld } from "@civicsmith/intake-text";
import { canonicalJson, type Id, type JsonValue } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { CONTENT_PAGE_MAX, contentNamed, contentWhere, type PieceNamed } from "@civicsmith/slice-content";
import { onceIn } from "./once.ts";
import { idOf, type State } from "./state.ts";
import { FOUND } from "./tables.ts";
import { readAs, written } from "./values.ts";

/** A place whose words, read by a machine, a member checked against the page, with those words. */
type Checked = { readonly place: Extent; readonly words: string };
const NOWHERE = { place: null, stale: null, madeBy: null, cap: null, how: null, cited: null, words: null };
/** Each such place of a document as it reads now. A piece whose words are of more than its place tells of none. */
// canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
const checkedIn = (state: State, document: string): readonly Checked[] =>
  onceIn(state, null, `held checked ${document}`, () => {
    const { contents, whole } = state.given;
    const pieces: PieceNamed[] = [];
    let after: string | null = null;
    do {
      const page = contentWhere(contents, whole(), { ...NOWHERE, document: idOf(document) }, after, CONTENT_PAGE_MAX);
      if (!page.ok) return [];
      for (const { piece } of page.value.items)
        if (piece.standing.attested && piece.current && !piece.typed && !piece.wordsWider)
          pieces.push({ document: idOf(document), address: piece.address });
      after = page.value.next;
    } while (after !== null);
    const checked: Checked[] = [];
    for (let at = 0; at < pieces.length; at += CONTENT_PAGE_MAX)
      for (const held of contentNamed(contents, whole(), pieces.slice(at, at + CONTENT_PAGE_MAX)))
        if (held !== null && !held.withdrawn && held.text.words !== null && held.text.whole)
          checked.push({ place: held.place, words: spaced(held.text.words) });
    return checked;
  });
export const spaced = (text: string): string => text.replace(/\s+/g, " ").trim();
/** Whether a member checked the words that a machine read at a place: by a place that holds it whole, and these words. */
export const isChecked = (state: State, document: string, place: Extent, words: string): boolean =>
  checkedIn(state, document).some((one) => extentCovers(one.place, place) && one.words.includes(spaced(words)));

/** The words at a place of a document as it reads now, `null` where they can't be read. */
export function textAt(state: State, passage: Passage<Id<string>>): WordsRead<Id<string>> | null {
  const key = `held words ${canonicalJson([passage.document, passage.extent] as unknown as JsonValue)}`;
  const read = onceIn(state, null, key, () =>
    passageText(state.given.text, state.given.whole(), passage.document, passage.extent),
  );
  if (!read.ok || read.value.read !== "whole" || read.value.parts.length === 0) return null;
  const words = read.value.parts.map(({ text }) => text).join("\n");
  if (!read.value.machineRead) return { passage, words, text: "own" };
  return { passage, words, text: isChecked(state, passage.document, passage.extent, words) ? "checked" : "machine" };
}

type Unit = { readonly place: Extent; readonly text: string; readonly read: WordsRead["text"] };
/** A document as it is searched: its reading, the units of its own text, and how far it was read. */
export type Searched = {
  readonly reading: string;
  readonly units: readonly Unit[];
  readonly through: ReadThrough;
  /** What the file says of its own and hides, as an office file may: no reader sees it, so it is searched for nothing but
   *  whether what is asked stands there (`hides`). */
  readonly hidden: readonly string[];
};
const NOTHING: Searched = Object.freeze({
  ...{ reading: "", units: Object.freeze([]), through: "part" as const },
  hidden: Object.freeze([]),
});
const BATCH = 500;

/** One that is out of use, waits to be read or can't be read has no units, and was read in part. */
export const searchedIn = (state: State, document: string): Searched =>
  onceIn(state, null, `held text ${document}`, () => {
    const { text, whole } = state.given;
    const [held] = textsHeld(text, whole(), [idOf(document)]);
    if (held === null || held === undefined || typeof held === "string") return NOTHING;
    const units: Unit[] = [];
    let after: Parameters<typeof unitsHeld>[2] = null;
    const hidden: string[] = [];
    let reading = "";
    do {
      const batch = unitsHeld(text, idOf(document), after, BATCH);
      if (!batch.ok) return NOTHING;
      reading = batch.value.reading;
      for (const unit of batch.value.units)
        if (unit.says === "document" && unit.hidden) hidden.push(unit.text);
        else if (unit.says === "document")
          units.push({ place: unit.place, text: unit.text, read: unit.machineRead ? "machine" : "own" });
      after = batch.value.next;
    } while (after !== null);
    const isWhole = held.stands === "read" && held.complete === "whole";
    const read = units.map((unit) =>
      unit.read === "machine" && isChecked(state, document, unit.place, unit.text)
        ? { ...unit, read: "checked" as const }
        : unit,
    );
    const isUnchecked = read.some((one) => one.read === "machine");
    return { reading, units: read, through: !isWhole ? "part" : isUnchecked ? "unchecked" : "whole", hidden };
  });
/** Whether what a document hides holds what is asked: it was read in part then, since that may say otherwise. */
export const hides = (state: State, document: string, holds: (text: string) => boolean): boolean =>
  searchedIn(state, document).hidden.some(holds);

/** Whether a phrase stands in a text. */
type Stands = (text: string, phrase: string) => boolean;
type Stretch = { readonly start: number; readonly end: number };
/** What a text is asked, with the name under which what it finds is kept: a list's digest with a question, or a term. */
export type Asks = { readonly key: string; readonly find: (text: string) => readonly Stretch[] };
/** The offset in the joined text at which each unit begins, and the number of the unit that holds an offset. */
function joinedUnits(units: readonly Unit[]) {
  const starts: number[] = [];
  let length = 0;
  for (const { text } of units) {
    starts.push(length);
    length += text.length + 1;
  }
  const unitAt = (offset: number): number => {
    let [low, high] = [0, starts.length - 1];
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if ((starts[middle] ?? 0) <= offset) low = middle;
      else high = middle - 1;
    }
    return low;
  };
  return { text: units.map(({ text }) => text).join("\n"), unitAt };
}
/** What stands only where units are joined, by its place in the joined text. */
function overUnits(units: readonly Unit[], { find }: Asks): readonly Stretch[] {
  const { text, unitAt } = joinedUnits(units);
  return find(text).filter(({ start, end }) => unitAt(start) !== unitAt(Math.max(start, end - 1)));
}
/** Where it stands: `[unit, start, end]` of each place, and how many stand only where units are joined. */
type Places = { readonly places: readonly (readonly [number, number, number])[]; readonly joined: number };

function search(units: readonly Unit[], asks: Asks): Places {
  const places = units.flatMap(({ text }, n) => asks.find(text).map(({ start, end }) => [n, start, end] as const));
  return { places, joined: overUnits(units, asks).length };
}
/** What stands in a document of what is asked, as it reads now: kept from the last search of this very reading, or else
 *  searched. */
export function placesIn(state: State, document: string, asks: Asks): Places & { readonly in: Searched } {
  const all = searchedIn(state, document);
  const { reading } = all;
  const row = state.row(
    sql`SELECT places, joined FROM ${FOUND} WHERE document = ${document} AND asks = ${asks.key} AND reading = ${reading}`,
  );
  if (row !== null) return { places: readAs(row.places), joined: Number(row.joined), in: all };
  return { ...search(all.units, asks), in: all };
}
/** Words laid of a document. */
type LaidThere = Pick<WordsRead<Id<string>>, "passage" | "words" | "text">;
/** What stands of what is asked only where units are joined: each such place that words laid hold whole, as a part of
 *  these; and whether there is one that none does. */
export function overUnitsBy(state: State, document: string, asks: Asks, laid: readonly LaidThere[]) {
  const { joined, in: all } = placesIn(state, document, asks);
  if (joined === 0) return { held: [], isOther: false };
  const { text } = joinedUnits(all.units);
  const spans = laid.flatMap((read) => {
    const at: (Stretch & { readonly read: LaidThere })[] = [];
    for (
      let start = text.indexOf(read.words);
      start >= 0 && read.words !== "";
      start = text.indexOf(read.words, start + 1)
    )
      at.push({ start, end: start + read.words.length, read });
    return at;
  });
  const each = overUnits(all.units, asks).map(({ start, end }) => {
    const by = spans.find((one) => one.start <= start && end <= one.end);
    return by === undefined ? null : { ...by.read, words: text.slice(start, end) };
  });
  return { held: each.filter((one) => one !== null), isOther: each.includes(null) };
}
/** The places at which something runs over units and takes in no part of what stands whole in one: of "2" and then "March
 *  10, 2026" the number is a row's. */
export function runningOver<T extends Stretch>(units: readonly Unit[], find: (text: string) => readonly T[]) {
  const { text, unitAt } = joinedUnits(units);
  let from = 0;
  const within = units.flatMap((unit) => {
    const each = find(unit.text).map(({ start, end }) => ({ start: from + start, end: from + end }));
    from += unit.text.length + 1;
    return each;
  });
  return find(text)
    .filter(
      ({ start, end }) =>
        unitAt(start) !== unitAt(Math.max(start, end - 1)) && !within.some((one) => one.start < end && start < one.end),
    )
    .map((one) => ({ ...one, words: text.slice(one.start, one.end) }));
}
/** Whether a term runs over from one unit to the next, or further where those between are short, though it may stand
 *  whole in another as well. */
export function runsOver(units: readonly { readonly text: string }[], term: string, stands: Stands): boolean {
  const texts = units.map(({ text }) => spaced(text)).filter((text) => text !== "");
  // More than the term is long, so that no word is taken for whole that is cut there.
  const reach = 2 * spaced(term).length + 16;
  return texts.some((text, n) => {
    let next = "";
    for (let on = n + 1; on < texts.length && next.length < reach; on++)
      next += `${next === "" ? "" : "\n"}${(texts[on] ?? "").slice(0, reach)}`;
    // One that stands whole at an end says nothing of whether another runs over there.
    let [end, start] = [text.slice(-reach), next];
    while (stands(end, term)) end = end.includes(" ") ? end.slice(end.indexOf(" ") + 1) : "";
    while (stands(start, term)) start = start.slice(0, Math.max(0, start.search(/\s\S*$/)));
    return start !== "" && stands(`${end}\n${start}`, term);
  });
}
/** The row by which what was found is kept, for whoever writes. */
export const placesRow = (
  document: string,
  asks: Asks,
  { places, joined, in: { reading } }: ReturnType<typeof placesIn>,
) =>
  sql`INSERT INTO ${FOUND} (document, asks, reading, places, joined) VALUES (${document}, ${asks.key}, ${reading}, ${written(places)}, ${joined}) ON CONFLICT (document, asks) DO UPDATE SET reading = excluded.reading, places = excluded.places, joined = excluded.joined`;

/** The words of one stretch of a unit, by the place of the unit. */
export const wordsIn = (document: string, unit: Unit, start = 0, end = unit.text.length): WordsRead<Id<string>> => ({
  passage: { document: idOf(document), extent: unit.place },
  words: unit.text.slice(start, end),
  text: unit.read,
});
/** Whether every phrase stands somewhere in what was read of a document. */
export function holdsAll(state: State, document: string, phrases: readonly string[], stands: Stands): boolean {
  const joined = searchedIn(state, document)
    .units.map(({ text }) => text)
    .join("\n");
  return phrases.every((phrase) => stands(joined, phrase));
}
/** Who read the phrases that stand in a document: a machine alone, where they don't all stand in words that are the file's
 *  own or that a member checked. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function phrasesRead(
  state: State,
  document: string,
  phrases: readonly string[],
  stands: Stands,
): "own" | "machine" {
  const sure = searchedIn(state, document)
    .units.filter(({ read }) => read !== "machine")
    .map(({ text }) => text)
    .join("\n");
  return phrases.every((phrase) => stands(sure, phrase)) ? "own" : "machine";
}
/** Whether every phrase stands in it, or, where it wasn't read whole, or by a machine that may have misread them, whether they may. */
export const mayHold = (state: State, document: string, phrases: readonly string[], stands: Stands): boolean =>
  phrases.length === 0 || searchedIn(state, document).through !== "whole" || holdsAll(state, document, phrases, stands);
