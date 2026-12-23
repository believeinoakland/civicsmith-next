// The typed cells of a range of a sheet or of a table, read from the captured file each time they are asked for.
import { type CellKind, type CellsExtent, readCells, readWorkbook } from "@civicsmith/found-formats";
import type { DocTableExtent, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CellShown, CellsUnreadable, NotCells } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import type { DocumentRow, ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { UNIT } from "./tables.ts";
import { json } from "./values.ts";

/** A cell's row and column by its name, or `null` for what is none. */
export function cellAt(name: string): { readonly row: number; readonly column: number } | null {
  const [, letters, digits] = /^\$?([A-Za-z]{1,3})\$?(\d{1,7})$/.exec(name) ?? [];
  if (letters === undefined || digits === undefined) return null;
  const column = [...letters.toUpperCase()].reduce((n, letter) => n * 26 + letter.charCodeAt(0) - 64, 0);
  return { row: Number(digits), column };
}

/** The name of a column by its number from 1. */
export function columnName(column: number): string {
  let name = "";
  for (let n = column; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  return name;
}

/** The rows and columns a range names, whichever corners it is written by; `null` for what is none. */
export function cornersOf(
  range: string,
): { readonly top: number; readonly bottom: number; readonly left: number; readonly right: number } | null {
  const [from = "", to = from] = range.split(":");
  const [a, b] = [cellAt(from), cellAt(to)];
  return a === null || b === null
    ? null
    : {
        top: Math.min(a.row, b.row),
        bottom: Math.max(a.row, b.row),
        left: Math.min(a.column, b.column),
        right: Math.max(a.column, b.column),
      };
}

/** Whether a place can hold typed cells: a range of a sheet, or a table of a word-processing document. */
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export const holdsCells = ({ kind }: Extent): boolean =>
  kind === "sheet-range" || kind === "sheet-cell" || kind === "doc-table";

/** The largest file whose cells are read, or whose hidden parts are looked for, since that takes the file whole and
 *  several times its size of memory: a larger one would end the program every member shares. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const BOOK_MOST = readBounds.table.bytes.standard;

type Read = Outcome<
  readonly CellShown[],
  NotCells | CellsUnreadable | "files_unavailable" | "document_not_in_use",
  { readonly why?: string }
>;

/** The cells of a place, row by row, empty ones left out. */
export async function cellsOf(
  state: AcquisitionState,
  ctx: CallContext,
  row: DocumentRow,
  reading: ReadingRow,
  place: Extent,
): Promise<Read> {
  if (place.kind === "doc-table") return accept(tableCells(state, reading, place));
  if (place.kind !== "sheet-range" && place.kind !== "sheet-cell") return refuse("not_cells");
  // Its rows are read as text all the same, whatever its size.
  if (row.bytes > BOOK_MOST) return refuse("cells_unreadable", { why: readBounds.table.bytes.key });
  const whole = await readForUse(state.given.safety, ctx, row.document, null, { offset: 0, length: row.bytes });
  if (!whole.ok) return refuse(whole.code === "file_not_in_use" ? "document_not_in_use" : "files_unavailable") as Read;
  const { bytes } = whole.value;
  const format = reading.profile?.format.format ?? null;
  const range = place.kind === "sheet-cell" ? place.cell : place.range;
  const delimited = format === "delimited";
  const extent: CellsExtent = delimited ? { whole: "delimited" } : { sheet: place.sheet, range };
  const read = await readCells(bytes, extent, { charset: null });
  if (!read.ok) return refuse("cells_unreadable", { why: read.code });
  const formulas = delimited ? new Map<string, string | null>() : await formulasOf(bytes, place.sheet);
  const typed = new Map(read.typed.map((one) => [`${one.row}:${one.column}`, one]));
  const undetermined = new Map(read.undetermined.map((one) => [`${one.row}:${one.column}`, one.code]));
  const within = delimited ? withinRange(range) : () => true;
  const cells: CellShown[] = [];
  for (const [n, values] of read.rows.entries()) {
    const at = read.rowNumbers[n] ?? n + 1;
    for (let c = 0; c < values.length; c++) {
      const column = read.firstColumn + c;
      const key = `${at}:${column}`;
      const text = values[c] ?? null;
      const why = undetermined.get(key) ?? null;
      const formula = formulas.get(key) ?? null;
      if ((text === null || text === "") && why === null && !formulas.has(key)) continue;
      if (!within(at, column)) continue;
      const kind: CellKind | null = typed.get(key)?.kind ?? null;
      // canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
      const stored = typed.get(key)?.stored ?? null;
      cells.push({
        row: at,
        column,
        text,
        undetermined: why ?? (formulas.has(key) && formula === null ? "formula-unreadable" : null),
        kind,
        stored,
        formula,
      });
    }
  }
  return accept(cells);
}

function withinRange(range: string): (row: number, column: number) => boolean {
  const of = cornersOf(range);
  return (row, column) => of === null || (row >= of.top && row <= of.bottom && column >= of.left && column <= of.right);
}

/** The formulas of a sheet by their cells, `null` for one that can't be written out. A workbook too large to be looked
 *  into whole gives none, and its cells still give the values it kept. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
async function formulasOf(bytes: Uint8Array, sheet: string): Promise<ReadonlyMap<string, string | null>> {
  const book = await readWorkbook(bytes);
  const found = new Map<string, string | null>();
  if (!book.ok) return found;
  for (const one of book.formulas) {
    if (one.sheet !== sheet) continue;
    const at = cellAt(one.cell);
    if (at !== null) found.set(`${at.row}:${at.column}`, one.formula === "" ? null : one.formula);
  }
  return found;
}

/** A word-processing table's cells, from the paragraphs the reading placed in them. */
function tableCells(state: AcquisitionState, reading: ReadingRow, place: DocTableExtent): readonly CellShown[] {
  const cells = new Map<string, { row: number; column: number; texts: string[] }>();
  const asked = place.cell === undefined ? null : place.cell.replaceAll("$", "").toUpperCase();
  const rows = state.rows(
    sql`SELECT text, cell FROM ${UNIT} WHERE reading = ${reading.reading} AND kind = 'table-cell' AND cell IS NOT NULL AND json_extract(cell, '$.table') = ${place.table} ORDER BY ord`,
  );
  for (const { text, cell } of rows) {
    const name = json<DocTableExtent>(cell).cell;
    const at = name === undefined ? null : cellAt(name);
    if (name === undefined || at === null || (asked !== null && name.toUpperCase() !== asked)) continue;
    const held = cells.get(name) ?? { ...at, texts: [] };
    held.texts.push(String(text));
    cells.set(name, held);
  }
  return [...cells.values()]
    .sort((a, b) => a.row - b.row || a.column - b.column)
    .map(({ row, column, texts }) => ({
      row,
      column,
      text: texts.join("\n"),
      undetermined: null,
      kind: null,
      stored: null,
      formula: null,
    }));
}
