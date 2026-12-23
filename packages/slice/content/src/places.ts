// Places in a document: what an extent given from outside is judged by, where it stands in the document's order, and
// the places of what no reader reads: a member's own account, and a register's kept file.
import {
  type CanonicalExtent,
  canonicalExtent,
  checkExtentBounds,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type ExtentUnreadable,
  type ImageExtent,
  readExtent,
} from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { BoundUntold, PlaceFinding, PlaceMalformed, PlaceOutside } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { PLACE_CHARS_MAX, written } from "./values.ts";
import type { Part } from "./words.ts";

/** The whole of a document. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
export const WHOLE: Extent = Object.freeze({ kind: "document", ref: "document" });

/** What is known of a document nothing was read of. */
export const NO_FACTS: DocumentFacts = Object.freeze({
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
});

export type PlaceRead = Outcome<Extent, PlaceMalformed, PlaceFinding>;

/** An extent given from outside, `null` being the whole, or why it is none. */
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export function parsePlace(value: JsonValue | null): PlaceRead {
  if (value === null) return accept(WHOLE);
  const read = readExtent(value);
  if (!read.ok) return refuse("place_malformed", { bounds: read as ExtentUnreadable });
  return written(read.extent).length <= PLACE_CHARS_MAX ? accept(read.extent) : refuse("place_malformed");
}

/** An extent held to its document, with the bound that could not be checked, or why it lies outside it. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export function held(
  place: Extent,
  facts: DocumentFacts,
): Outcome<{ readonly unchecked: BoundUntold | null }, PlaceOutside, PlaceFinding> {
  const bounds: ExtentBounds = checkExtentBounds(place, facts);
  if (!bounds.ok) return refuse("place_outside", { bounds });
  return accept({ unchecked: bounds.within === "inside" ? null : { level: bounds.level, why: bounds.why } });
}

/** A picture's place as the text read off it, or typed from it, is cited. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const asText = (place: ImageExtent): ImageExtent => ({ ...place, citedAs: "text" });

export const keyOf = (place: Extent): CanonicalExtent => canonicalExtent(place);

// ---- the document's order ----

/** A number as text that sorts as the number does. */
const sorted = (value: number): string => {
  const whole = String(Math.min(Math.max(0, Math.trunc(value)), 999_999_999_999));
  return whole.padStart(12, "0");
};
/** The row and the column a cell's name begins with. */
function cellOrder(name: string): string {
  const [, letters = "", digits = "0"] = name.replaceAll("$", "").match(/^([A-Za-z]+)(\d+)/) ?? [];
  const column = [...letters.toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
  return `${sorted(Number(digits))}.${sorted(column)}`;
}

/** A text by which the places of one document sort in its order: the whole first; the pages, slides, sheets and
 *  paragraphs by their numbers, a page from its top, and what is anchored at one after it; then the tables of a
 *  document of paragraphs, which nothing places among them, and what stands outside the body, by name. */
export function orderOf(place: Extent, facts: DocumentFacts): string {
  const fromTop = (rect: readonly number[] | undefined): string =>
    rect === undefined
      ? ""
      : `.${sorted(10_000_000 - Math.max(rect[1] ?? 0, rect[3] ?? 0) * 100)}.${sorted((rect[0] ?? 0) * 100)}`;
  const run = (value: number | undefined): string => (value === undefined ? "" : `.${sorted(value)}`);
  switch (place.kind) {
    case "document":
      return "0";
    case "pdf-page":
      return `1.${sorted(place.page)}${fromTop(place.rect)}${run(place.run)}`;
    case "slide-shape":
      return `1.${sorted(place.slide)}${run(place.shape)}${run(place.run)}`;
    case "doc-para":
      return `1.${sorted(place.para)}${run(place.run)}`;
    case "sheet-cell":
    case "sheet-range": {
      const sheet = facts.sheets === null ? -1 : [...facts.sheets.keys()].indexOf(place.sheet.trim());
      const cell = place.kind === "sheet-cell" ? place.cell : place.range;
      return `1.${sorted(sheet < 0 ? 999_999 : sheet)}.${place.sheet.trim()}.${cellOrder(cell)}`;
    }
    case "image":
      return place.page === undefined ? `3.${place.part}` : `1.${sorted(place.page)}${fromTop(place.rect)}`;
    case "doc-table":
      return `2.${sorted(place.table)}${place.cell === undefined ? "" : `.${cellOrder(place.cell)}`}`;
    case "doc-part":
      return `3.${place.part}.${place.element}`;
    case "envelope":
      return place.at === null
        ? `4.${place.part}.${place.name ?? ""}.${sorted(place.n)}`
        : `${orderOf(place.at, facts)}.~.${place.item}.${sorted(place.n)}`;
  }
}

// ---- a member's own account ----

/** The paragraphs of an account: what stands between its blank lines. */
export const paragraphsOf = (words: string): readonly string[] =>
  words.split(/\r?\n(?:[ \t\f\v\u00a0]*\r?\n)+/).filter((text) => text.trim() !== "");

/** What is known of an account's places: the paragraphs its words are of. */
export const accountFacts = (words: string): DocumentFacts => ({
  ...NO_FACTS,
  container: "plain-text",
  paragraphs: paragraphsOf(words).length,
  tables: 0,
  parts: [],
});

/** An account's words at a place that lies within them. */
export function accountParts(words: string, place: Extent): readonly Part[] {
  const text = place.kind === "doc-para" ? paragraphsOf(words)[place.para] : words;
  if (text === undefined) return [];
  return [{ kind: "body", says: "document", place, text, hidden: false, machineRead: false }];
}
