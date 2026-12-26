// The cells of a range of a sheet, or of a table of a word-processing document, read from the captured file each time.
import {
  type DocumentFormat,
  openDocument,
  readCells,
  readWorkbook,
  type UnitsCursor,
} from "@civicsmith/found-formats";
import { type Extent, extentCovers } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { readForUse } from "@civicsmith/intake-file-safety";
import { ASSISTANT_READS, keptFrom, type TextHeld } from "@civicsmith/intake-text";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { placeGiven } from "./asking.ts";
import { addressOf, cellOf, cornersOf, isWithin } from "./grid.ts";
import { type GridPlace, isGrid, partsKept } from "./parts.ts";
import { type State, textStands } from "./state.ts";
import { accept, grouped, must, refuse } from "./values.ts";

const FORMATS = must(parsePackageName("@civicsmith/found-formats"), "the package that reads cells");

/** The file can't be read now: it is out of use, or its storage doesn't give it. */
export type FileGone = "document_not_in_use" | "files_unavailable";
type Read = Outcome<readonly C.CellShown[], C.CellsUnreadable | FileGone, { readonly reason?: string }>;
const unreadable = (reason: string): Read => refuse("cells_unreadable", { reason });
/** A range of a document's file; a refusal of it is thrown, and told by `gone`. */
class FileRead {
  gone: FileGone | null = null;
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #document: string;
  constructor(state: State, ctx: CallContext, document: string) {
    this.#state = state;
    this.#ctx = ctx;
    this.#document = document;
  }
  async range(offset: number, length: number) {
    const got = await readForUse(this.#state.given.safety, this.#ctx, this.#document as Id<string>, null, {
      offset,
      length,
    });
    if (got.ok) return got.value;
    this.gone =
      got.code === "file_not_in_use" || got.code === "document_unknown" ? "document_not_in_use" : "files_unavailable";
    throw new Error(`a document's file could not be read (${got.code})`);
  }
}

const shown = (cell: Pick<C.CellShown, "row" | "column"> & Partial<C.CellShown>): C.CellShown => ({
  text: null,
  undetermined: null,
  kind: null,
  stored: null,
  formula: null,
  ...cell,
});
type Cells = Map<string, C.CellShown>;
const keyOf = (row: number, column: number): string => `${row}:${column}`;
const inRows = (cells: Cells): readonly C.CellShown[] =>
  [...cells.values()].sort((a, b) => a.row - b.row || a.column - b.column);

/** The cells of a range of a sheet, or of a delimited file, in which nothing is taken for a header. */
// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
async function sheetCells(
  file: FileRead,
  text: TextHeld,
  place: Extract<GridPlace, { readonly sheet: string }>,
): Promise<Read> {
  const { bytes, size } = await file.range(0, boundOf("table", "bytes"));
  if (size > bytes.length) return unreadable("over-limit");
  const range = place.kind === "sheet-cell" ? place.cell : place.range;
  const corners = cornersOf(range);
  const isDelimited = text.reading.profile.format.format === "delimited";
  const read = isDelimited
    ? await readCells(bytes, { whole: "delimited" }, { charset: text.reading.dialect?.encoding ?? null })
    : await readCells(bytes, { sheet: place.sheet, range });
  if (!read.ok) return unreadable(read.code);
  const cells: Cells = new Map();
  const change = (row: number, column: number, more: Partial<C.CellShown>) => {
    if (!isWithin(corners, row, column)) return;
    const key = keyOf(row, column);
    cells.set(key, { ...(cells.get(key) ?? shown({ row, column })), ...more });
  };
  for (const [n, row] of read.rows.entries())
    for (const [c, value] of row.entries())
      if (value !== null) change(read.rowNumbers[n] ?? n + 1, read.firstColumn + c, { text: value });
  // canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
  for (const { row, column, code } of read.undetermined) change(row, column, { undetermined: code });
  // canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
  for (const { row, column, kind, stored } of read.typed) change(row, column, { kind, stored });
  if (isDelimited) return accept(inRows(cells));
  // canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
  const book = await readWorkbook(bytes);
  if (!book.ok) return unreadable(book.code);
  for (const { sheet, cell, formula } of book.formulas) {
    const { row, column } = cellOf(cell);
    if (sheet === place.sheet) change(row, column, { formula });
  }
  for (const { sheet, row, column, code } of book.undetermined)
    if (sheet === place.sheet)
      change(row, column, { undetermined: code, ...(code === "formula-unreadable" ? { formula: null } : {}) });
  return accept(inRows(cells));
}

/** The cells of a table of a word-processing document, each with the text of its paragraphs, a line each. */
async function tableCells(
  file: FileRead,
  text: TextHeld,
  place: Extract<GridPlace, { readonly kind: "doc-table" }>,
): Promise<Read> {
  const { size } = await file.range(0, 1);
  const source = { size, read: async (offset: number, length: number) => (await file.range(offset, length)).bytes };
  const document = await openDocument(source, text.reading.profile.format.format as DocumentFormat);
  if (!document.ok) return unreadable(document.code);
  const only = place.cell === undefined ? null : cornersOf(place.cell);
  const cells: Cells = new Map();
  let begun = false;
  for (let cursor: UnitsCursor | null = null; ; ) {
    const piece = await document.units(cursor);
    if (!piece.ok) return unreadable(piece.code);
    for (const unit of piece.units) {
      if (unit.cell?.table !== place.table || unit.cell.cell === undefined) continue;
      begun = true;
      const { row, column } = cellOf(unit.cell.cell);
      if (only !== null && !isWithin(only, row, column)) continue;
      const before = cells.get(keyOf(row, column))?.text ?? null;
      const run = "run" in unit.place && typeof unit.place.run === "number" ? unit.place.run : 0;
      const joined = before === null ? unit.text : `${before}${run > 0 ? "" : "\n"}${unit.text}`;
      cells.set(keyOf(row, column), shown({ row, column, text: joined }));
    }
    // A table stands in one stretch, though another may stand in a cell of it: a paragraph in none is after it.
    if (piece.next === null || (begun && piece.units.at(-1)?.cell === null)) break;
    cursor = piece.next;
  }
  return accept(inRows(cells));
}

/** The cells at a place, row by row, empty ones left out. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
export async function cellsAt(
  state: State,
  ctx: CallContext,
  document: string,
  text: TextHeld,
  place: GridPlace,
): Promise<Read> {
  const file = new FileRead(state, ctx, document);
  try {
    const read = place.kind === "doc-table" ? await tableCells(file, text, place) : await sheetCells(file, text, place);
    // A reader that asks its source for more than it is given answers in its own way, and never for the file.
    return file.gone === null ? read : refuse(file.gone);
  } catch (failure) {
    if (file.gone !== null) return refuse(file.gone);
    throw failure;
  }
}

/** The place of one cell of a range or a table. */
const placeIn = (place: GridPlace, { row, column }: C.CellShown): Extent => {
  const cell = addressOf(row, column);
  return place.kind === "doc-table"
    ? { kind: "doc-table", ref: cell, table: place.table, cell }
    : { kind: "sheet-cell", ref: cell, sheet: place.sheet, cell };
};

type Asked = { readonly document: string; readonly part: JsonValue; readonly fromRow: number | null };
const sizeOf = (cell: C.CellShown): number =>
  (cell.text?.length ?? 0) + (cell.formula?.length ?? 0) + (cell.stored?.length ?? 0);
export async function cellsRun(state: State, ctx: CallContext, { document, part, fromRow }: Asked) {
  const text = textStands(state, ctx, document);
  if (!text.ok) return text;
  const place = placeGiven(state, ctx, document, part);
  if (!place.ok) return place;
  if (!isGrid(place.value)) return refuse("not_cells");
  // A row, or a narrower range, of an interpreted part is of that part.
  const isInterpreted = partsKept(state, document).some(
    (kept) => isGrid(kept.place) && extentCovers(kept.place, place.value),
  );
  if (!isInterpreted) return refuse("part_not_interpreted");
  const read = await cellsAt(state, ctx, document, text.value, place.value);
  // It may have gone out of use, or out of the call's sight, while the file was read.
  const still = textStands(state, ctx, document);
  if (!still.ok) return still;
  const items = [document as Id<string>];
  if (!read.ok) {
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const { code, reason } = read;
    const detail: OffendingItems =
      reason === undefined ? { items } : { items, facts: [{ name: "reason", code: reason, owner: FORMATS }] };
    return refuse(code, detail);
  }
  const isAssistant = ctx.class === "assistant";
  const most = isAssistant ? ASSISTANT_READS.cells : boundOf("reading", "answer_cells");
  let left = isAssistant ? ASSISTANT_READS.characters : Number.POSITIVE_INFINITY;
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const isKept = keptFrom(state.given.text, ctx)(document);
  const asked = read.value.filter(({ row }) => fromRow === null || row >= fromRow);
  const given = isKept === null ? asked : asked.filter((cell) => !isKept(placeIn(place.value as GridPlace, cell)));
  // It is said of the place asked for, whatever stands in it: said only where a cell was left out, it would tell which of
  // those kept hold anything.
  const isTouched = isKept?.(place.value) === true || given.length < asked.length;
  const membersOnly = isTouched ? { membersOnly: true as const } : {};
  if (given.length === 0 && isTouched) return refuse("not_a_session");
  const rows = grouped(given, ({ row }) => row);
  const cells: C.CellShown[] = [];
  for (const [row, here] of rows) {
    left -= here.reduce((sum, cell) => sum + sizeOf(cell), 0);
    if (cells.length > 0 && (cells.length + here.length > most || left < 0))
      return accept({ cells, nextRow: row, ...membersOnly });
    for (const cell of here) cells.push(cell);
  }
  return accept({ cells, nextRow: null, ...membersOnly });
}
