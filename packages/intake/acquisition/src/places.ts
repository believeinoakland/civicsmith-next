// What stands at a place of a document: its bounds, the units and the text there, the chain that text was made by and
// the cap that chain computes. Every answer that takes a place, and every quote held to one, goes through here.
import {
  checkExtentBounds,
  citedAs,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type ExtentUnreadable,
  extentRelation,
  type Rect,
  readExtent,
  type SheetFacts,
} from "@civicsmith/found-passages";
import { type Cap, type Chain, derivationCap } from "@civicsmith/found-text-chain";
import type { AsData } from "@civicsmith/intake-file-safety";
import { type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, OutsideBound } from "@civicsmith/kernel-ops";
import { type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { linesOfPage, pageRow, pagesAfter } from "./body.ts";
import { chainOf } from "./documents.ts";
import { pictureAt } from "./pictures.ts";
import { type Block, blockOf, covers, rangeOf, regionOf, shared } from "./regions.ts";
import { firstEnded, type HeldText, textHeld } from "./standing.ts";
import { longJson, putLongJson, type State } from "./state.ts";
import { LONG } from "./tables.ts";
import { type BodyOf, type UnitRow, unitHeld, unitsInRegion, unitsWalked } from "./units.ts";
import { accept, refuse } from "./values.ts";

// ---- the facts a place is judged against ----

/** What the ladder gives of a document's facts: all but the pictures on its pages, which stand with the pages. */
export type OwnFacts = Omit<DocumentFacts, "pageImages">;
type FactsStored = Omit<OwnFacts, "pageBoxes" | "shapes" | "sheets"> & {
  readonly pageBoxes: readonly (readonly [number, Rect])[] | null;
  readonly shapes: readonly (readonly [number, number])[] | null;
  readonly sheets: readonly (readonly [string, SheetFacts])[] | null;
};
const entries = <K, V>(map: ReadonlyMap<K, V> | null) => (map === null ? null : [...map]);
const mapOf = <K, V>(held: readonly (readonly [K, V])[] | null) => (held === null ? null : new Map(held));

/** Keeps the facts of a body. Its maps are kept as their entries, since JSON empties a `Map` without a word. */
export function putFacts(state: State, tx: Transaction, of: BodyOf, facts: OwnFacts): void {
  const stored: FactsStored = {
    ...facts,
    pageBoxes: entries(facts.pageBoxes),
    shapes: entries(facts.shapes),
    sheets: entries(facts.sheets),
  };
  putLongJson(state, tx, LONG, { ...of, owner: `body:${of.body}` }, "facts", stored);
}
/** What of a document is not told until its reading ends: nothing is held of any count, so every bound is undetermined. */
const NOT_TOLD: OwnFacts = {
  container: null,
  pages: null,
  pageBoxes: null,
  paragraphs: null,
  slides: null,
  shapes: null,
  tables: null,
  sheets: null,
  parts: null,
};
/** The facts of the document's container, with the pictures its pages paint: on every page, or on the one named. A page
 *  whose pictures could not be listed has no entry, which says that nothing is held of it, and never that it has none. */
export function factsHeld(state: State, of: BodyOf, page: number | null = null): DocumentFacts {
  const held = longJson<FactsStored>(state, LONG, of.document, `body:${of.body}`, "facts");
  const own: OwnFacts =
    held === null
      ? NOT_TOLD
      : { ...held, pageBoxes: mapOf(held.pageBoxes), shapes: mapOf(held.shapes), sheets: mapOf(held.sheets) };
  if (own.container !== "pdf") return { ...own, pageImages: null };
  const pages = page === null ? pagesAfter(state, of, -1, Number.MAX_SAFE_INTEGER) : [pageRow(state, of, page) ?? []];
  const images = pages.flat().flatMap(({ record }) => {
    return record.pictures === null ? [] : [[record.page, record.pictures] as const];
  });
  return { ...own, pageImages: new Map(images) };
}

/** What a refusal of a place carries: to a caller of a function here its bounds, and, through an op, the document and
 *  what the place lies outside of. */
export type PlaceDetail = OffendingItems & C.PlaceFinding;
/** Takes a place as a caller gave it, and answers it where it reads and lies in the document as its text now stands. A
 *  bound the document doesn't settle is admitted. */
export function placeIn(
  state: State,
  of: BodyOf,
  given: JsonValue | Extent,
): Outcome<Extent, C.PlaceMalformed | C.PlaceOutside, PlaceDetail> {
  const read = readExtent(given);
  if (!read.ok) return refuse("place_malformed", { bounds: read as AsData<ExtentUnreadable> });
  const place = read.extent;
  const facts = factsHeld(state, of, place.kind === "image" ? (place.page ?? -1) : -1);
  const bounds: ExtentBounds = checkExtentBounds(place, facts);
  if (bounds.ok) return accept(place);
  return refuse("place_outside", {
    bounds: bounds as C.PlaceFinding["bounds"],
    items: [of.document],
    outside: bounds as OutsideBound,
  });
}

// ---- the units and the text there ----

export const WHOLE: Extent = { kind: "document", ref: "document" };
const isPictureText = (place: Extent): boolean => place.kind === "image" && citedAs(place) === "text";
/** The document's own units that a place covers, in order; for a place narrower than a unit, the units that hold it. The
 *  words of a picture beside the text are at the picture's own place, cited as text, and at no other. */
export function* unitsAt(state: State, of: BodyOf, place: Extent): Generator<UnitRow> {
  if (citedAs(place) !== "text") return;
  if (isPictureText(place)) {
    const unit = pictureAt(state, of, place)?.unit ?? null;
    const words = unit === null ? null : unitHeld(state, of, unit);
    if (words !== null) yield words;
    return;
  }
  if (place.kind === "document") {
    for (const one of unitsWalked(state, of)) if (one.order[1] === 0) yield one;
    return;
  }
  const region = regionOf(place);
  if (place.kind === "sheet-cell" || place.kind === "sheet-range") {
    const block = blockIn(place);
    for (const one of unitsInRegion(state, of, region, block))
      if (shared(blockIn(one.place), block) !== null) yield one;
    return;
  }
  const holding: UnitRow[] = [];
  let isDivided = false;
  for (const one of unitsInRegion(state, of, region))
    if (covers(place, one.place) || (one.cell !== null && covers(place, one.cell))) {
      isDivided = true;
      yield one;
    } else if (!isDivided && holdsPlace(one.place, place)) holding.push(one);
  if (!isDivided) yield* holding;
}
/** Whether a unit holds a place narrower than itself: as the grammar tells, or by its page, for a rectangle, which no
 *  run of a page can be set against. */
const holdsPlace = (unit: Extent, place: Extent): boolean =>
  extentRelation(unit, place) === "narrower" || (unit.kind === "pdf-page" && place.kind === "pdf-page");
const NO_CELLS: Block = { top: 0, left: 0, bottom: 0, right: 0 };
const blockIn = (place: Extent): Block =>
  place.kind === "sheet-cell" ? blockOf(place.cell) : place.kind === "sheet-range" ? blockOf(place.range) : NO_CELLS;

/** A piece of the text at a place: the unit it is of; where it stands, which is narrower than the unit where it was cut
 *  out of it, and wider than the place asked where the unit isn't divided there; and its text. */
export type Piece = { readonly unit: UnitRow; readonly place: Extent; readonly text: string };
/** The text at a place, a piece at a time: every envelope unit there is among them, each saying so. Rows and cells are cut
 *  out of a sheet's units; a rectangle of a page is given by the lines read inside it, and where the reading places
 *  none, by the page. It is walked at once, with nothing awaited meanwhile. */
export function* textAt(state: State, of: BodyOf, place: Extent): Generator<Piece> {
  if (place.kind === "pdf-page" && place.rect !== undefined) {
    const lines = linesIn(state, of, place);
    const [unit] = unitsAt(state, of, place);
    if (unit !== undefined && lines.length > 0) {
      yield { unit, place, text: lines.join("\n") };
      return;
    }
  }
  const isCells = place.kind === "sheet-cell" || place.kind === "sheet-range";
  for (const unit of unitsAt(state, of, place)) {
    const piece = isCells ? cellsOf(unit, blockIn(place)) : { unit, place: unit.place, text: unit.text };
    if (piece !== null) yield piece;
  }
}
/** The lines an engine read whose rectangles, in the page's own space, lie inside a place. */
const linesIn = (state: State, of: BodyOf, place: Extract<Extent, { readonly kind: "pdf-page" }>): readonly string[] =>
  linesOfPage(state, of, place.page).flatMap(({ text, source }) => {
    if (source.space !== "user") return [];
    const line: Extent = { kind: "pdf-page", ref: place.ref, page: place.page, rect: source.rect };
    return covers(place, line) ? [text] : [];
  });
/** The cells of a unit of rows that a block holds: a row a line, its cells between tabs, as the unit has them. */
function cellsOf(unit: UnitRow, asked: Block): Piece | null {
  if (unit.place.kind !== "sheet-range" || unit.lineRows === null) return { unit, place: unit.place, text: unit.text };
  const own = blockIn(unit.place);
  const block = shared(own, asked);
  if (block === null) return null;
  if (block.top === own.top && block.bottom === own.bottom && block.left === own.left && block.right === own.right)
    return { unit, place: unit.place, text: unit.text };
  // A break inside a cell begins a line of the same row, so a row's lines are joined before its cells are told apart.
  const rows = new Map<number, string>();
  for (const [i, line] of unit.text.split("\n").entries()) {
    const row = unit.lineRows[i];
    if (row === undefined || row < block.top || row > block.bottom) continue;
    const before = rows.get(row);
    rows.set(row, before === undefined ? line : `${before}\n${line}`);
  }
  const text = [...rows.values()]
    .map((row) =>
      row
        .split("\t")
        .slice(block.left - own.left, block.right - own.left + 1)
        .join("\t"),
    )
    .join("\n");
  const range = rangeOf(block);
  const { sheet } = unit.place;
  return text.trim() === ""
    ? null
    : { unit, place: { kind: "sheet-range", ref: `${sheet}!${range}`, sheet, range }, text };
}

/** Whether words stand at a place, letter for letter, and whether a machine read any unit they stand in from a picture;
 *  `null` where they don't. The runs of one element are read as one text, and an element ends with a line break. Words of
 *  the envelope bear nothing, unless the place is itself one of the envelope's. Of the whole document the words of
 *  pictures beside the text are asked too where `pictures` says so. */
export function wordsStand(
  state: State,
  of: BodyOf,
  place: Extent,
  words: string,
  pictures = false,
): { readonly machineRead: boolean } | null {
  if (words === "") return null;
  const own = standIn(textAt(state, of, place), place, words);
  if (own !== null || !pictures) return own;
  for (const one of unitsWalked(state, of))
    if (one.order[1] === 1 && one.text.includes(words)) return { machineRead: true };
  return null;
}

/** The same of several words at one place, whose text is then walked once: whether they all stand. */
export function allStand(state: State, of: BodyOf, place: Extent, words: readonly string[]): boolean {
  const pieces = words.length > 1 ? [...textAt(state, of, place)] : textAt(state, of, place);
  return words.every((one) => one !== "" && standIn(pieces, place, one) !== null);
}
function standIn(pieces: Iterable<Piece>, place: Extent, words: string): { readonly machineRead: boolean } | null {
  let element: number | null = null;
  let held = "";
  let heldByMachine = false;
  for (const { unit, text } of pieces) {
    if (unit.says === "envelope" && place.kind !== "doc-part") continue;
    const [seq] = unit.order;
    // Of what was read before, only as much is kept as the words may still begin in.
    const before = held.slice(Math.max(0, held.length - words.length));
    held = `${before}${element === null || element === seq ? "" : "\n"}${text}`;
    const at = held.indexOf(words);
    if (at >= 0) return { machineRead: unit.machineRead || (at < before.length && heldByMachine) };
    heldByMachine = unit.machineRead || (heldByMachine && text.length < words.length);
    element = seq;
  }
  return null;
}

/** The text at a place, an element at a time, its runs joined, as `wordsStand` reads it: without the envelope's words. */
export function* elementsAt(state: State, of: BodyOf, place: Extent): Generator<string> {
  let element: number | null = null;
  let held = "";
  for (const { unit, text } of textAt(state, of, place)) {
    if (unit.says === "envelope" && place.kind !== "doc-part") continue;
    const [seq] = unit.order;
    if (element !== null && element !== seq) {
      yield held;
      held = "";
    }
    held += text;
    element = seq;
  }
  if (element !== null) yield held;
}

/** Whether words stand now, all of them, at the place they were held to: what `still` says of a statement, which keeps its
 *  place. `null` where nothing is read there: the document has no text, the place lies outside it as it now is, no unit
 *  stands there; or they are not found and its first reading has not ended. A text a machine cleaned is no words of the
 *  document's: it is held by the text at its place, by a digest its section keeps. */
export function stillThere(
  state: State,
  document: string,
  place: Extent,
  words: string | readonly string[],
): boolean | null {
  const held = textHeld(state, document);
  if (!held.ok || !placeIn(state, held.value, place).ok) return null;
  const isRead = unitsAt(state, held.value, place).next().done !== true;
  if (!isRead) return null;
  const all = typeof words === "string" ? [words] : words;
  if (allStand(state, held.value, place, all)) return true;
  return firstEnded(state, document) ? false : null;
}

// ---- how it was made ----

/** The chain of the text at a place: a picture's own, for one cited as text whose words were read, and the document's for
 *  every other; `null` where the document has no text, or the place none of its own. */
export function chainAt(state: State, of: HeldText, place: Extent): Chain | null {
  if (citedAs(place) !== "text") return null;
  if (isPictureText(place)) return pictureAt(state, of, place)?.words?.chain ?? null;
  return chainOf(state, of.document, of.reading);
}
/** The cap that chain computes there, `null` where there is no chain. */
export function capAt(state: State, of: HeldText, place: Extent): Cap | null {
  const chain = chainAt(state, of, place);
  return chain === null ? null : derivationCap(chain, place);
}
