// The text at a place, and what a citation of it is judged against.
import {
  type DocumentFacts,
  type Extent,
  extentCovers,
  extentRelation,
  type SheetRangeExtent,
} from "@civicsmith/found-passages";
import { type Cap, derivationCap } from "@civicsmith/found-text-chain";
import type { DocumentNotInUse, DocumentUnknown } from "@civicsmith/intake-capture";
import { useReader } from "@civicsmith/intake-file-safety";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { TextReader } from "@civicsmith/substrate-ties";
import type {
  Acquiring,
  BesideItem,
  CitedFacts,
  NoText,
  PassageOver,
  PassagePart,
  PassageText,
  PlaceFinding,
  PlaceNotText,
  PlaceOutside,
  ReadingReplaced,
  ReadingUnderWay,
  UnitsHeld,
  UnitsPosition,
} from "../contract.ts";
import { cornersOf } from "./cells.ts";
import { indexedOf } from "./landing.ts";
import { accept, refuse } from "./outcome.ts";
import { keyOf, pictureKey, placeFrom, within } from "./places.ts";
import { type PictureReadRow, unitRows } from "./reads.ts";
import { chainOf, type DocumentRow, documentRow, type ReadingRow } from "./rows.ts";
import { openText, textHeld } from "./sight.ts";
import { AcquisitionState } from "./state.ts";
import { BESIDE, PICTURE, UNIT } from "./tables.ts";
import { ANSWER_CHARS, BATCH_UNITS, json, position, readPosition } from "./values.ts";

type Part = PassageText["parts"][number];

const NO_FACTS: DocumentFacts = {
  container: null,
  pages: null,
  pageBoxes: null,
  paragraphs: null,
  slides: null,
  shapes: null,
  tables: null,
  sheets: null,
  parts: null,
  pageImages: null,
};

const partOf = (row: Row, text = String(row.text)): PassagePart => ({
  kind: row.kind as Part["kind"],
  says: row.says as Part["says"],
  place: json(row.place),
  text,
  hidden: Number(row.hidden) === 1,
  machineRead: Number(row.machine) === 1,
});

// ---- the units at a place ----

/** The rows of a place's units, narrowed by what the place names, in the document's order. */
function* candidates(state: AcquisitionState, reading: string, place: Extent): Generator<Row> {
  const page = place.kind === "pdf-page" ? place.page : null;
  const para = place.kind === "doc-para" ? place.para : null;
  const slide = place.kind === "slide-shape" ? place.slide : null;
  const sheet = place.kind === "sheet-range" || place.kind === "sheet-cell" ? place.sheet : null;
  const table = place.kind === "doc-table" ? place.table : null;
  for (let after: readonly [number, number] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${UNIT} WHERE reading = ${reading} AND picture IS NULL AND (ord, sub) > (${after[0]}, ${after[1]}) AND (${page} IS NULL OR page = ${page}) AND (${para} IS NULL OR json_extract(place, '$.para') = ${para}) AND (${slide} IS NULL OR json_extract(place, '$.slide') = ${slide}) AND (${sheet} IS NULL OR json_extract(place, '$.sheet') = ${sheet}) AND (${table} IS NULL OR json_extract(cell, '$.table') = ${table}) ORDER BY ord, sub LIMIT 200`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < 200) return;
    after = [Number(last.ord), Number(last.sub)];
  }
}

/** The cells of a unit's rows that lie in a range, a line a row; `null` where none does. */
function cellsWithin(row: Row, range: string): string | null {
  const asked = cornersOf(range);
  const of = cornersOf(json<SheetRangeExtent>(row.place).range);
  const text = String(row.text);
  if (asked === null || of === null) return text;
  const numbers = json<readonly number[] | null>(row.line_rows ?? "null");
  const lines = text.split("\n").flatMap((line, n) => {
    const at = numbers?.[n] ?? of.top + n;
    if (at < asked.top || at > asked.bottom) return [];
    const cells = line.split("\t").slice(Math.max(0, asked.left - of.left), Math.max(0, asked.right - of.left + 1));
    return [cells.join("\t")];
  });
  return lines.length === 0 ? null : lines.join("\n");
}

/** What a document's reading has at a place, each piece by its own place. The words an engine read in a picture beside
 *  the text are given at the picture's place alone. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export function* partsAt(state: AcquisitionState, reading: ReadingRow, place: Extent): Generator<PassagePart> {
  const picture = pictureKey(place);
  if (picture !== null) {
    for (const row of state.rows(
      sql`SELECT * FROM ${UNIT} WHERE reading = ${reading.reading} AND picture = ${picture}`,
    ))
      yield partOf(row);
    return;
  }
  if (place.kind === "envelope") {
    // An item of the envelope is told by what stands beside the text, since a unit of it is placed by its part.
    for (const { items } of state.rows(
      sql`SELECT items FROM ${BESIDE} WHERE reading = ${reading.reading} AND what = 'envelope' ORDER BY n`,
    ))
      for (const item of json<readonly BesideItem[]>(items))
        if (item.of === "envelope" && item.text !== null && item.place !== null && isSame(item.place as Extent, place))
          yield {
            kind: kindOfItem(item.item),
            says: "envelope",
            place: item.place,
            text: item.text,
            hidden: false,
            machineRead: false,
          };
    return;
  }
  for (const row of candidates(state, reading.reading, place)) {
    if (place.kind === "sheet-range" || place.kind === "sheet-cell") {
      const text = cellsWithin(row, place.kind === "sheet-cell" ? place.cell : place.range);
      if (text !== null && String(row.kind) === "sheet-rows") yield partOf(row, text);
    } else if (place.kind === "doc-table") {
      if (place.cell === undefined || isSame(json<Extent>(row.cell), place)) yield partOf(row);
      // A rectangle of a page is placed by no reading, so the page's text stands for it, by its own place.
    } else if (place.kind === "pdf-page" || covers(place, placeFrom(row.place))) yield partOf(row);
  }
}

const isSame = (one: Extent, other: Extent): boolean => extentRelation(one, other) === "same";
const covers = (place: Extent, unit: Extent): boolean => extentCovers(place, unit) || extentCovers(unit, place);

const kindOfItem = (item: Extract<BesideItem, { of: "envelope" }>["item"]): Part["kind"] =>
  item === "comment" ? "comment" : item === "speaker-note" ? "speaker-note" : "tracked-deletion";

/** Which of some words stand at a place, letter for letter, each with whether a machine read any of them from a
 *  picture; `null` where the place has no text. The place is searched to its end, its pieces a line apart, and no more
 *  of it held at once than words may stand across. */
// canon:4dhsem — As it reads, the assistant proposes passages and connections, each tied to its exact quote
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function wordsAt(
  state: AcquisitionState,
  reading: ReadingRow,
  place: Extent,
  words: readonly string[],
): ReadonlyMap<string, { readonly machineRead: boolean }> | null {
  const left = new Set(words);
  const most = Math.max(0, ...words.map(({ length }) => length));
  const found = new Map<string, { readonly machineRead: boolean }>();
  let held: readonly { readonly text: string; readonly machine: boolean }[] = [];
  let hasText = false;
  for (const { text, machineRead } of partsAt(state, reading, place)) {
    held = [...held, { text: hasText ? `\n${text}` : text, machine: machineRead }];
    hasText = true;
    const all = held.map((one) => one.text).join("");
    for (const one of left) {
      const at = all.indexOf(one);
      if (at === -1) continue;
      left.delete(one);
      found.set(one, { machineRead: isMachineIn(held, at, at + one.length) });
    }
    if (left.size === 0) break;
    held = endOf(held, most - 1);
  }
  return hasText ? found : null;
}

/** How quotations stand at the places they are given with: with whether a machine read any of the words, `false` for one
 *  that is not there, `null` where the place has no text. Those of one place are looked for together. */
export function quotesAt(
  state: AcquisitionState,
  reading: ReadingRow,
  quotes: readonly { readonly place: Extent; readonly quote: string }[],
): readonly ({ readonly machineRead: boolean } | false | null)[] {
  const wanted = new Map<string, { readonly place: Extent; readonly words: string[] }>();
  const keys = quotes.map(({ place }) => keyOf(place));
  for (const [n, { place, quote }] of quotes.entries()) {
    const key = keys[n] ?? "";
    const one = wanted.get(key) ?? { place, words: [] };
    wanted.set(key, one);
    one.words.push(quote);
  }
  const found = new Map([...wanted].map(([key, { place, words }]) => [key, wordsAt(state, reading, place, words)]));
  return quotes.map(({ quote }, n) => {
    const there = found.get(keys[n] ?? "") ?? null;
    return there === null ? null : (there.get(quote) ?? false);
  });
}

/** Whether a machine read any of the pieces that hold the characters from one place to another. */
function isMachineIn(
  pieces: readonly { readonly text: string; readonly machine: boolean }[],
  from: number,
  to: number,
): boolean {
  let start = 0;
  return pieces.some(({ text, machine }) => {
    const begins = start;
    start += text.length;
    return machine && begins < to && start > from;
  });
}

/** The last characters of pieces that follow one another, still in pieces. */
function endOf<T extends { readonly text: string }>(pieces: readonly T[], characters: number): readonly T[] {
  const kept: T[] = [];
  let left = characters;
  for (const one of [...pieces].reverse()) {
    if (left <= 0) break;
    kept.unshift(one.text.length <= left ? one : { ...one, text: one.text.slice(-left) });
    left -= one.text.length;
  }
  return kept;
}

// ---- a passage ----

export function passageText(
  acquiring: Acquiring,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
): Outcome<
  PassageText,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText | PassageOver,
  { readonly characters?: number } & Partial<PlaceFinding>
> {
  const state = AcquisitionState.of(acquiring);
  const opened = textAt(state, ctx, document, place);
  if (!opened.ok) return opened;
  const reading = opened.value;
  const parts = [...partsAt(state, reading, place)].map(({ hidden: _, ...part }): Part => part);
  if (place.kind === "image" && parts.length === 0) return refuse("place_not_text");
  const characters = parts.reduce((n, { text }) => n + text.length, 0);
  if (characters > ANSWER_CHARS) return refuse("passage_over", { characters });
  return accept({
    reading: reading.reading,
    parts,
    cap: capAt(state, reading, place),
    machineRead: parts.some(({ machineRead }) => machineRead),
  });
}

/** The reading a place of a document has text in, or why there is none to give. */
function textAt(
  state: AcquisitionState,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
): Outcome<
  ReadingRow,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText,
  Partial<PlaceFinding>
> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return refuse(opened.code);
  const { reading } = opened.value;
  const held = within(place, reading.facts ?? NO_FACTS);
  if (!held.ok) return held;
  // canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
  if (place.kind === "image" && place.citedAs !== "text") return refuse("place_not_text");
  return accept(reading);
}

export function passageParts(
  acquiring: Acquiring,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
): Outcome<
  Iterable<PassagePart>,
  DocumentUnknown | DocumentNotInUse | NoText | PlaceOutside | PlaceNotText,
  Partial<PlaceFinding>
> {
  const state = AcquisitionState.of(acquiring);
  const opened = textAt(state, ctx, document, place);
  return opened.ok ? accept({ [Symbol.iterator]: () => partsAt(state, opened.value, place) }) : opened;
}

/** The cap of a place: a picture's by the chain of its words alone, any other's by the document's. */
// canon:xjzmzk — A reading's document-level tier is a floor, and the chain answers per page
export function capAt(state: AcquisitionState, reading: ReadingRow, place: Extent): Cap | null {
  const picture = pictureKey(place);
  if (picture === null) return reading.chain === null ? null : derivationCap(reading.chain, place);
  const row = state.row(
    sql`SELECT read FROM ${PICTURE} WHERE reading = ${reading.reading} AND picture = ${picture} AND unit IS NOT NULL`,
  );
  const chain = row === null ? null : chainOf(JSON.stringify(json<PictureReadRow>(row.read).chain));
  return chain === null ? null : derivationCap(chain);
}

// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export function citedFacts(acquiring: Acquiring, document: Id<string>): Outcome<CitedFacts, NoText | ReadingUnderWay> {
  const state = AcquisitionState.of(acquiring);
  const row = documentRow(state, document);
  if (row === null) return refuse("text_waiting");
  const held = textHeld(state, row);
  if (!held.ok) return held;
  const { reading } = held.value;
  if (reading.state === "landing") return refuse("reading_under_way");
  const pictures = state
    .rows(
      sql`SELECT place, read FROM ${PICTURE} WHERE reading = ${reading.reading} AND unit IS NOT NULL ORDER BY ord, sub`,
    )
    .flatMap((one) => {
      const chain = chainOf(JSON.stringify(json<PictureReadRow>(one.read).chain));
      return chain === null ? [] : [{ place: placeFrom(one.place), chain }];
    });
  return accept({
    capture: row.capture,
    reading: reading.reading,
    facts: reading.facts ?? NO_FACTS,
    chain: reading.chain,
    pictures,
  });
}

// ---- whether a text holds a value ----

/** Whether a document's text holds a value, asked by the package that joins documents by what they share. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function textReader(acquiring: Acquiring): TextReader {
  const state = AcquisitionState.of(acquiring);
  return async (ctx, document, value) => {
    const opened = openText(state, ctx, document);
    if (!opened.ok || value === "") return null;
    const { reading } = opened.value;
    const found = state.row(
      sql`SELECT 1 AS held FROM ${UNIT} WHERE reading = ${reading.reading} AND instr(text, ${value}) > 0 LIMIT 1`,
    );
    if (found !== null || isAcrossRuns(state, reading.reading, value)) return true;
    return reading.state === "held" && reading.left?.complete !== "partial" ? false : null;
  };
}

const RUNS_AT_ONCE = 500;

/** Whether a value stands across the seam of two runs of one long element. */
function isAcrossRuns(state: AcquisitionState, reading: string, value: string): boolean {
  let before: { readonly run: number; readonly end: string } | null = null;
  for (let after: readonly [number, number] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT ord, sub, json_extract(place, '$.run') AS run, substr(text, 1, ${value.length}) AS start, substr(text, -${value.length}) AS end FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) > (${after[0]}, ${after[1]}) AND json_extract(place, '$.run') IS NOT NULL ORDER BY ord, sub LIMIT ${RUNS_AT_ONCE}`,
    );
    for (const row of rows) {
      const run = Number(row.run);
      if (before !== null && run === before.run + 1 && `${before.end}${String(row.start)}`.includes(value)) return true;
      before = { run, end: String(row.end) };
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < RUNS_AT_ONCE) return false;
    after = [Number(last.ord), Number(last.sub)];
  }
}

// ---- the units an index holds ----

export function unitsHeld(
  acquiring: Acquiring,
  document: Id<string>,
  after: UnitsPosition | null,
  limit: number,
): Outcome<UnitsHeld, DocumentUnknown | DocumentNotInUse | NoText | ReadingReplaced> {
  const state = AcquisitionState.of(acquiring);
  const row = documentRow(state, document);
  if (row === null) return refuse("document_unknown");
  // Out of use, the index holds nothing of it until it is told of its reading again.
  // canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
  if (!isUsed(state, row)) return refuse("document_not_in_use");
  const held = textHeld(state, row);
  if (!held.ok) return held;
  const { reading } = held.value;
  const from = after === null ? [reading.no, -1, 0] : readPosition(after, "units", 3);
  if (from === null || from[0] !== reading.no) return refuse("reading_replaced");
  const most = Math.min(Math.max(1, Math.trunc(limit) || 1), BATCH_UNITS);
  const rows = unitRows(state, reading.reading, [from[1] ?? 0, from[2] ?? 0], false, most + 1);
  const units = rows.slice(0, most);
  const last = units.at(-1);
  const count = state.row(sql`SELECT COUNT(*) AS n FROM ${UNIT} WHERE reading = ${reading.reading}`);
  return accept({
    reading: reading.reading,
    landing: reading.state === "landing",
    held: Number(count?.n ?? 0),
    units: units.map(indexedOf),
    next:
      rows.length > most && last !== undefined
        ? (position("units", reading.no, Number(last.ord), Number(last.sub)) as UnitsPosition)
        : null,
  });
}

/** Whether a document's capture is in use now, asked for a function that is given no context to ask with. */
const isUsed = (state: AcquisitionState, { document, capture }: DocumentRow): boolean =>
  useReader(state.given.safety)(document, [capture]).use === "released";
