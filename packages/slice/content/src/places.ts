// Places in a document: what an extent given from outside is judged by, where it stands in the document's order, and
// the places of what no reader reads: a member's own account, and a register's kept file.
import {
  type CanonicalExtent,
  canonicalExtent,
  checkExtentBounds,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type ExtentOutside,
  extentRelation,
  type ImageExtent,
  readExtent,
} from "@civicsmith/found-passages";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { BoundUntold, PlaceFinding, PlaceMalformed, PlaceOutside } from "../contract.ts";
import { named } from "./names.ts";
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

type PlaceRead = Outcome<Extent, PlaceMalformed, PlaceFinding>;
type Unread = Exclude<ReturnType<typeof readExtent>, { readonly ok: true }>;

/** The form a person reads of a place, as the readers of its container write them. Nothing of it is what whoever named
 *  the place wrote: a sheet and a part of the file are named only where the document is known to hold them, and what
 *  the record holds no list of, as an element of a part or the name of an envelope's item, is not. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function refOf(place: Extent, facts: DocumentFacts): string {
  const sheeted = (sheet: string, cells: string): string =>
    facts.sheets?.has(sheet.trim()) === true ? `${sheet.trim()}!${cells}` : cells;
  const inPart = (what: string, part: string): string =>
    facts.parts?.includes(part) === true ? `${what} ${part}` : what;
  const run = "run" in place && place.run !== undefined ? `, part ${place.run + 1}` : "";
  switch (place.kind) {
    case "document":
      return WHOLE.ref;
    case "pdf-page":
      return `page ${place.page + 1}${place.rect === undefined ? "" : ", region"}${run}`;
    case "doc-para":
      return `¶${place.para + 1}${run}`;
    case "slide-shape":
      return `slide ${place.slide}${place.shape === undefined ? "" : `, shape ${place.shape}`}${run}`;
    case "sheet-cell":
      return sheeted(place.sheet, place.cell);
    case "sheet-range":
      return `${sheeted(place.sheet, place.range)}${run}`;
    case "doc-table":
      return `table ${place.table + 1}${place.cell === undefined ? "" : `, ${place.cell}`}`;
    case "image":
      return place.page === undefined ? inPart("image", place.part) : `page ${place.page + 1}, image`;
    case "doc-part":
      return inPart("part", place.part);
    case "envelope":
      return `envelope: ${place.item}${place.at === null ? "" : ` at ${refOf(place.at, facts)}`}`;
  }
}

const PASSAGES = named("@civicsmith/found-passages");
const fault = (field: string, reason: string): PlaceFinding => ({
  facts: [
    { name: "field", value: field },
    { name: "reason", code: reason, owner: PASSAGES },
  ],
});

/** The field of a place that cannot be read, and why; of a value that is no place at all there is none to name. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function unread(refused: Unread): PlaceFinding {
  switch (refused.code) {
    case "extent_unreadable":
      return {};
    case "extent_field_invalid":
      return fault(refused.field, refused.fault);
    case "extent_unproduced":
      return fault("kind", refused.code);
    case "extent_not_user_space":
      return fault("space", refused.code);
    case "extent_ref_missing":
      return fault("ref", refused.code);
  }
}

/** An extent given from outside, `null` being the whole, as a place of a document of which so much is known; or why it is
 *  none. */
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export function parsePlace(value: JsonValue | null, facts: DocumentFacts): PlaceRead {
  if (value === null) return accept(WHOLE);
  const read = readExtent(value);
  if (!read.ok) return refuse("place_malformed", unread(read));
  const size = written(read.extent).length;
  if (size > PLACE_CHARS_MAX)
    return refuse("place_malformed", {
      facts: [
        { name: "size", value: size },
        { name: "bound", value: PLACE_CHARS_MAX },
      ],
    });
  return accept({ ...read.extent, ref: refOf(read.extent, facts) });
}

/** An extent held to its document, with the bound that could not be checked, or why it lies outside it; `name` is what
 *  `nameOutside` of `intake/text` said of the names in it, where a place comes in, and `null` elsewhere. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export function held(
  place: Extent,
  facts: DocumentFacts,
  name: ExtentOutside | null,
): Outcome<{ readonly unchecked: BoundUntold | null }, PlaceOutside, PlaceFinding> {
  const bounds: ExtentBounds = checkExtentBounds(place, facts);
  if (!bounds.ok) return refuse("place_outside", { outside: bounds });
  if (name !== null) return refuse("place_outside", { outside: name });
  return accept({ unchecked: bounds.within === "inside" ? null : { level: bounds.level, why: bounds.why } });
}

/** A picture's place as the text read off it, or typed from it, is cited. */
// canon:a6w5vr — Text read off an image cited as itself is separate content with its own chain
export const asText = (place: ImageExtent): ImageExtent => ({ ...place, citedAs: "text" });

export const keyOf = (place: Extent): CanonicalExtent => canonicalExtent(place);

/** Whether a piece of text given for a place is of a part wider than it: no reading tells the words of a rectangle, or
 *  of a run it did not cut, from those around them. The cells of a range are cut to it, whatever part they are of. */
// canon:t8dwf6 — A portion means only that portion
export function isWider(place: Extent, part: Extent): boolean {
  if (place.kind === "sheet-cell" || place.kind === "sheet-range") return false;
  if (place.kind === "pdf-page" && part.kind === "pdf-page" && place.rect !== undefined && part.rect === undefined)
    return true;
  return extentRelation(place, part) === "wider";
}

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

/** Where a sheet stands that the document is not known to have. */
const NO_SHEET = 999_999;
/** The stretch of a document's order in which cells stand whose sheet was not known when their piece was made. */
export const UNPLACED = { from: `1.${sorted(NO_SHEET)}.`, to: `1.${sorted(NO_SHEET)}/` } as const;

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
      return `1.${sorted(sheet < 0 ? NO_SHEET : sheet)}.${place.sheet.trim()}.${cellOrder(cell)}`;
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
const paragraphsOf = (words: string): readonly string[] =>
  words.split(/\r?\n(?:[ \t\f\v\u00a0]*\r?\n)+/).filter((text) => text.trim() !== "");

/** What is known of an account's places: the paragraphs its words are of. */
export const accountFacts = (words: string): DocumentFacts => ({
  ...NO_FACTS,
  container: "plain-text",
  paragraphs: paragraphsOf(words).length,
  tables: 0,
  parts: [],
});

/** An account's words at a place that lies within them; `isDrafted` where they began as a machine's. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export function accountParts(words: string, place: Extent, isDrafted: boolean): readonly Part[] {
  const text = place.kind === "doc-para" ? paragraphsOf(words)[place.para] : words;
  if (text === undefined) return [];
  return [{ kind: "body", says: "document", place, text, hidden: false, machineRead: isDrafted }];
}
