// The kept files of public registers, which no reader reads: what is known of their places, their one chain, and the
// text of their rows, asked of the package that keeps them.
import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import { type CanonicalChain, canonicalChain, layerChain } from "@civicsmith/found-text-chain";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Contents, RowPlaces, RowPlacesRegistered } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { NO_FACTS } from "./places.ts";
import { fill } from "./state.ts";
import type { Part } from "./words.ts";

/** The one sheet of a kept file, as `found/formats` names a delimited file's. */
const SHEET = "csv";
/** How many rows are asked for at a time. */
const ROWS_AT_ONCE = 1_000;

/** A register's text is the source's own bytes: a layer nobody measured, as a delimited file's is. */
// canon:hcymyz — A step whose fidelity was never measured makes the cap undetermined
export const ROWS_CHAIN: CanonicalChain = (() => {
  const made = layerChain({ tier: 1, container: "delimited" });
  if (!made.ok) throw new TypeError(`content: a register's chain was refused (${made.code})`);
  return canonicalChain(made.chain);
})();

export const registerRowPlaces = (contents: Contents, places: RowPlaces): Outcome<true, RowPlacesRegistered> =>
  fill(contents, "rows", places, "row_places_registered");

/** What is known of a kept file once its size is: it is one sheet, and holds no picture and no part beside it. */
export const registerFacts = (size: NonNullable<ReturnType<RowPlaces["size"]>>): DocumentFacts => ({
  ...NO_FACTS,
  container: "spreadsheet",
  sheets: new Map([[SHEET, { formatRows: size.rows, formatColumns: size.columns, usedRange: null }]]),
  parts: [],
});

type Corners = { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number };

function cellOf(name: string): { readonly row: number; readonly column: number } | null {
  const [, letters, digits] = name.replaceAll("$", "").match(/^([A-Za-z]+)(\d+)$/) ?? [];
  if (letters === undefined || digits === undefined) return null;
  const column = [...letters.toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
  return { row: Number(digits), column };
}

/** The rows and columns a place of a kept file takes in, or `null` for one that names none of its cells. */
function cornersOf(place: Extent, size: { readonly rows: number; readonly columns: number }): Corners | null {
  if (place.kind === "document") return { top: 1, bottom: size.rows, left: 1, right: size.columns };
  if (place.kind !== "sheet-cell" && place.kind !== "sheet-range") return null;
  const [from = "", to = from] = (place.kind === "sheet-cell" ? place.cell : place.range).split(":");
  const [a, b] = [cellOf(from), cellOf(to)];
  if (a === null || b === null) return null;
  return {
    top: Math.min(a.row, b.row),
    bottom: Math.max(a.row, b.row),
    left: Math.min(a.column, b.column),
    right: Math.max(a.column, b.column),
  };
}

/** A column's letters, by its number from 1. */
const lettersOf = (column: number): string =>
  column < 1 ? "" : lettersOf(Math.floor((column - 1) / 26)) + String.fromCharCode(65 + ((column - 1) % 26));

/** One row of a kept file within some columns, as a place of its own. */
const rowPlace = (row: number, { left, right }: Corners): Extent => ({
  kind: "sheet-range",
  ref: `row ${row}`,
  sheet: SHEET,
  range: `${lettersOf(left)}${row}:${lettersOf(right)}${row}`,
});

/** The rows at a place of a kept file, a line a row, its cells told apart by a tab; or why they are not to be had. Rows
 *  that the file is said to have and that are then not given are a defect of whoever keeps it, and throw: a passage is
 *  never made of some of its rows. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function rowsAt(
  places: RowPlaces,
  ctx: CallContext,
  document: Id<string>,
  place: Extent,
  take: (part: Part) => void,
): Promise<Outcome<true, "document_unknown" | "document_not_in_use" | "text_waiting">> {
  const size = places.size(document);
  if (size === null) return refuse("text_waiting");
  const corners = cornersOf(place, size);
  if (corners === null) return accept(true);
  for (let row = corners.top; row <= corners.bottom; ) {
    const read = await places.cells(ctx, document, row, Math.min(corners.bottom, row + ROWS_AT_ONCE - 1));
    if (!read.ok && read.code !== "not_a_row")
      return refuse(read.code === "row_held" ? "document_not_in_use" : "document_unknown");
    if (!read.ok || read.value.length === 0) throw new TypeError("content: a register's rows end before its size does");
    for (const [n, cells] of read.value.entries()) {
      const text = cells.slice(corners.left - 1, corners.right).join("\t");
      const at = rowPlace(row + n, corners);
      take({ kind: "sheet-rows", says: "document", place: at, text, hidden: false, machineRead: false });
    }
    row += read.value.length;
  }
  return accept(true);
}
