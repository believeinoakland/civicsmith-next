// The text that a kind's reader is given, made of a document's units, and the places that its offsets stand at. Whoever
// follows a stretch the reader told of makes the same text here.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { Locate, SourceRef } from "@civicsmith/found-recognisers";
import type { UnitIndexed } from "@civicsmith/intake-text";

/** The most characters of a text that a reader is given. */
export const READER_TAKES = 8_388_608;

/** What of a unit is looked at here, which a passage's parts have too. */
export type UnitGiven = Pick<UnitIndexed, "kind" | "says" | "place" | "text" | "machineRead">;
/** Where one unit stands in the text given: what it is, its place, from which offset up to which, and whether a machine
 *  read it. */
export type Piece = {
  readonly kind: UnitGiven["kind"];
  readonly place: Extent;
  readonly from: number;
  readonly to: number;
  readonly machineRead: boolean;
};
/** Where a stretch of an agenda's item begins: a unit's place, and how far into that unit's text. */
export type Point = { readonly place: Extent; readonly at: number };

/** The document's own words: neither the envelope's, nor those an engine read in a picture beside them. */
export const isOwnText = (unit: Pick<UnitGiven, "kind" | "says">): boolean =>
  unit.says === "document" && unit.kind !== "picture-words";

/** What a place is a run of: two runs of one element join into its words, with nothing between them. */
const elementOf = (place: Extent): string =>
  "run" in place && typeof place.run === "number"
    ? canonicalExtent({ ...place, run: undefined } as unknown as Extent)
    : canonicalExtent(place);
const isLaterRun = (place: Extent): boolean => "run" in place && typeof place.run === "number" && place.run > 0;

/** What stands between two units that follow one another, as their words are joined into one text. */
export const wordsBetween = (before: Extent | null, place: Extent): "" | "\n" =>
  before === null || (isLaterRun(place) && elementOf(before) === elementOf(place)) ? "" : "\n";
/** The words of some units of one document, joined as they are for a kind's reader. */
export function wordsOfUnits(units: Iterable<Pick<UnitGiven, "place" | "text">>): string {
  const texts: string[] = [];
  let before: Extent | null = null;
  for (const { place, text } of units) {
    texts.push(wordsBetween(before, place), text);
    before = place;
  }
  return texts.join("");
}

export class TextGiven {
  readonly text: string;
  readonly pieces: readonly Piece[];
  /** The place of the first unit not given whole, `null` where all of them were. */
  readonly cutAt: Extent | null;
  /** The offset each answer of `locate` was of. */
  readonly #offsets = new WeakMap<SourceRef, number>();

  constructor(units: Iterable<UnitGiven>) {
    const texts: string[] = [];
    const pieces: Piece[] = [];
    let length = 0;
    let cutAt: Extent | null = null;
    let before: Extent | null = null;
    for (const unit of units) {
      if (!isOwnText(unit)) continue;
      const seam = wordsBetween(before, unit.place);
      if (length + seam.length + unit.text.length > READER_TAKES) {
        cutAt = unit.place;
        break;
      }
      texts.push(seam, unit.text);
      const from = length + seam.length;
      length = from + unit.text.length;
      pieces.push({ kind: unit.kind, place: unit.place, from, to: length, machineRead: unit.machineRead });
      before = unit.place;
    }
    this.text = texts.join("");
    this.pieces = pieces;
    this.cutAt = cutAt;
  }

  /** The number of the piece an offset stands in; the end of one is its own, since a line may end there. */
  #at(offset: number): number | null {
    let low = 0;
    let high = this.pieces.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if ((this.pieces[middle]?.from ?? 0) <= offset) low = middle;
      else high = middle - 1;
    }
    const found = this.pieces[low];
    return found !== undefined && offset >= found.from && offset <= found.to ? low : null;
  }

  /** What readers ask an offset's place of. They hand back what it answers as it is, so a page's piece goes by its
   *  `ref` and any other by its number among the pieces, whatever its place is; `placeOf` reads either. */
  readonly locate: Locate = (offset) => {
    const at = this.#at(offset);
    const place = at === null ? undefined : this.pieces[at]?.place;
    if (at === null || place === undefined) return null;
    const source: SourceRef =
      place.kind === "pdf-page"
        ? { kind: "pdf-page", ref: String(at), page: place.page, rect: null }
        : { kind: "doc-para", ref: null, para: at, run: null };
    this.#offsets.set(source, offset);
    return source;
  };
  /** The piece that something `locate` answered stands for. */
  pieceOf(source: SourceRef): Piece | undefined {
    return this.pieces[source.kind === "pdf-page" ? Number(source.ref) : source.para];
  }
  /** The line that something `locate` answered stands on, `null` for what is none of its answers. */
  lineOf(source: SourceRef): string | null {
    const offset = this.#offsets.get(source);
    if (offset === undefined) return null;
    const end = this.text.indexOf("\n", offset);
    return this.text.slice(this.text.lastIndexOf("\n", offset - 1) + 1, end === -1 ? undefined : end);
  }
  /** The same text with nothing in it but spaces where a machine read it, each offset standing where it did; `null` where
   *  a machine read all of it, or none. */
  withoutMachines(): TextGiven | null {
    const own = this.pieces.filter(({ machineRead }) => !machineRead).length;
    if (own === 0 || own === this.pieces.length) return null;
    return new TextGiven(
      this.pieces.map(({ kind, place, from, to, machineRead }) => {
        const text = this.text.slice(from, to);
        return {
          kind,
          says: "document",
          place,
          text: machineRead ? text.replace(/\S/g, " ") : text,
          machineRead,
        } as const;
      }),
    );
  }
  point(offset: number): Point | null {
    const at = this.#at(offset);
    const piece = at === null ? undefined : this.pieces[at];
    return piece === undefined ? null : { place: piece.place, at: offset - piece.from };
  }
  /** The text of each page, for a document that has them: its runs joined, and the lines of a part of it each on its
   *  own. */
  pages(): readonly string[] {
    const pages: string[] = [];
    let before: Extent | null = null;
    let page: number | null = null;
    for (const { place, from, to } of this.pieces) {
      if (place.kind !== "pdf-page") return [];
      const words = this.text.slice(from, to);
      if (place.page === page) pages.push(`${pages.pop() ?? ""}${wordsBetween(before, place)}${words}`);
      else pages.push(words);
      before = place;
      page = place.page;
    }
    return pages;
  }
}
