// The typed cells of a sheet's range or of a word-processing table, read from the document's own file each time and kept
// nowhere.
// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
import { type CellsRead, openDocument, readCells, readWorkbook, type UnitsCursor } from "@civicsmith/found-formats";
import type { DocTableExtent, Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { aboutOf } from "../body.ts";
import type { Handler } from "../ops.ts";
import type { cellsIn as op } from "../ops-parts.ts";
import { roomOf } from "../pages.ts";
import { placeIn } from "../places.ts";
import { passTry } from "../queue.ts";
import { type Block, blockOf, rangeOf } from "../regions.ts";
import { documentInUse, type HeldText, textInUse } from "../standing.ts";
import type { State } from "../state.ts";
import { ANSWER_CELLS, ASSISTANT_READS, accept, bytesIn, refuse } from "../values.ts";
import { formatOf, type OwnFile, ownFile, PASSES, wholeFile, whyRefused } from "./file.ts";
import { isCells, isInterpreted } from "./held.ts";
import { failed, type Job, land, notDone, settle, tryStep, type Went } from "./job.ts";

type CellsPlace = Extract<Extent, { readonly kind: "sheet-range" | "sheet-cell" | "doc-table" }>;
/** Some cells of a place, by row and column, the empty ones left out; and the last row they were looked for in. */
type Cells = { readonly cells: readonly C.CellShown[]; readonly through: number };
/** `found/formats`' word for a formula that the file holds and that can't be written out, whose value stands. */
const UNWRITTEN = "formula-unreadable";

/** Reads the cells of a place from a row on. */
async function cellsOf(
  state: State,
  ctx: CallContext,
  text: HeldText,
  place: CellsPlace,
  fromRow: number,
): Promise<Outcome<Cells, string>> {
  const format = formatOf(state, text);
  const file = await ownFile(state, ctx, text.document);
  if (!file.ok) return file;
  if (place.kind === "doc-table") {
    if (format !== "docx" && format !== "doc" && format !== "odt") return refuse("format-undetermined");
    return tableCells(file.value, format, place, fromRow);
  }
  const bytes = await wholeFile(file.value, readBounds.table.bytes.standard);
  if (!bytes.ok) return bytes;
  const whole = blockOf(place.kind === "sheet-cell" ? place.cell : place.range);
  const block = { ...whole, top: Math.max(whole.top, fromRow) };
  if (block.top > block.bottom) return accept({ cells: [], through: whole.bottom });
  if (format === "delimited") {
    // What the reading was told, or found, that the text is encoded in.
    const charset = aboutOf(state, text).dialect?.encoding ?? null;
    const read = await readCells(bytes.value, { whole: "delimited" }, { charset });
    return read.ok ? accept({ cells: shown(read, block, new Map()), through: block.bottom }) : refuse(read.code);
  }
  return sheetCells(bytes.value, place.sheet, block);
}
async function sheetCells(bytes: Uint8Array, sheet: string, block: Block): Promise<Outcome<Cells, string>> {
  const most = readBounds.table.cells.standard;
  let asked = block;
  let read = await readCells(bytes, { sheet, range: rangeOf(asked) });
  if (!read.ok && read.code === "over-limit" && read.key === "limit.table.cells") {
    // A range of more cells than are read at once: as many whole rows of it as are, and the rest from the row after.
    const rows = Math.max(1, Math.floor(most / (block.right - block.left + 1)));
    asked = { ...block, bottom: Math.min(block.bottom, block.top + rows - 1) };
    read = await readCells(bytes, { sheet, range: rangeOf(asked) });
  }
  if (!read.ok) return refuse(read.code);
  const workbook = await readWorkbook(bytes);
  if (!workbook.ok) return refuse(workbook.code);
  const formulas = new Map<string, string | null>();
  for (const { sheet: of, cell, formula } of workbook.formulas) {
    if (of !== sheet) continue;
    const { top, left } = blockOf(cell);
    formulas.set(keyOf(top, left), formula);
  }
  for (const { sheet: of, row, column, code } of workbook.undetermined)
    if (of === sheet && code === UNWRITTEN) formulas.set(keyOf(row, column), null);
  return accept({ cells: shown(read, asked, formulas), through: asked.bottom });
}
const keyOf = (row: number, column: number): string => `${row}:${column}`;
/** The cells of a block that hold something: a text, a formula, or something that can't be told. A formula is `null` in
 *  `formulas` where the file holds one that can't be written out. */
function shown(read: CellsRead, block: Block, formulas: ReadonlyMap<string, string | null>): readonly C.CellShown[] {
  const cells = new Map<string, C.CellShown>();
  const at = (row: number, column: number): C.CellShown | null => {
    if (row < block.top || row > block.bottom || column < block.left || column > block.right) return null;
    return (
      cells.get(keyOf(row, column)) ?? {
        row,
        column,
        text: null,
        undetermined: null,
        kind: null,
        stored: null,
        formula: null,
      }
    );
  };
  const put = (row: number, column: number, more: Partial<C.CellShown>): void => {
    const cell = at(row, column);
    if (cell !== null) cells.set(keyOf(row, column), { ...cell, ...more });
  };
  for (const [i, row] of read.rows.entries())
    for (const [j, text] of row.entries())
      if (text !== null && text !== "") put(read.rowNumbers[i] ?? 0, read.firstColumn + j, { text });
  for (const { row, column, kind, stored } of read.typed) put(row, column, { kind, stored });
  for (const { row, column, code } of read.undetermined) put(row, column, { undetermined: code });
  for (const [key, formula] of formulas) {
    const [row = 0, column = 0] = key.split(":").map(Number);
    put(row, column, formula === null ? { undetermined: UNWRITTEN } : { formula });
  }
  return [...cells.values()].sort((a, b) => a.row - b.row || a.column - b.column);
}
/** The cells of a word-processing table. Their paragraphs are told apart by a line's end; what they are is not said, since
 *  such a table has no types. */
async function tableCells(
  file: OwnFile,
  format: "docx" | "doc" | "odt",
  place: DocTableExtent,
  fromRow: number,
): Promise<Outcome<Cells, string>> {
  const opened = await openDocument(file.source, format);
  if (!opened.ok) return refuse(whyRefused(file, opened));
  const asked = place.cell === undefined ? null : blockOf(place.cell);
  const cells = new Map<string, { readonly row: number; readonly column: number; text: string; seq: number }>();
  for (let cursor: UnitsCursor | null = null; ; ) {
    const piece = await opened.units(cursor);
    if (!piece.ok) return refuse(whyRefused(file, piece));
    for (const { cell, kind, seq, text } of piece.units) {
      if (kind !== "table-cell" || cell === null || cell.table !== place.table || cell.cell === undefined) continue;
      const { top: row, left: column } = blockOf(cell.cell);
      if (row < fromRow || (asked !== null && (row !== asked.top || column !== asked.left))) continue;
      const held = cells.get(keyOf(row, column));
      if (held === undefined) cells.set(keyOf(row, column), { row, column, text, seq });
      else {
        held.text += held.seq === seq ? text : `\n${text}`;
        held.seq = seq;
      }
    }
    if (piece.next === null) break;
    cursor = piece.next;
  }
  const none = { undetermined: null, kind: null, stored: null, formula: null };
  const all = [...cells.values()]
    .sort((a, b) => a.row - b.row || a.column - b.column)
    .map(({ row, column, text }) => ({ row, column, text, ...none }));
  return accept({ cells: all, through: Number.POSITIVE_INFINITY });
}

/** Codes that say the place is none of the file's. */
const NOT_THERE: readonly string[] = ["sheet-absent", "range-invalid"];

/** Counts the cells of a part, once, so that it can be said how many there are. */
export async function countCells(job: Job): Promise<Went> {
  const { state, ctx, held, text, part } = job;
  const place = part.place as CellsPlace;
  const step = `cells ${text.reading}`;
  const go = tryStep(job, step);
  if (go === "stop") return "stop";
  const spent = (code: string) => (tx: Parameters<typeof passTry>[0]) => {
    passTry(tx, held, step);
    settle(job, tx, "cells", notDone(NOT_THERE.includes(code) ? "place_gone" : code));
  };
  if (go !== "go") return land(job, null, spent(go.spent));
  let found = 0;
  const { bottom } = place.kind === "doc-table" ? { bottom: 0 } : blockOf(rangeIn(place));
  for (let from = 1; ; ) {
    const read = await cellsOf(state, ctx, text, place, from);
    if (!read.ok)
      return PASSES.includes(read.code)
        ? failed(job, step, read.code, spent(read.code))
        : land(job, step, spent(read.code));
    found += read.value.cells.length;
    if (read.value.through >= bottom) break;
    from = read.value.through + 1;
  }
  return land(job, step, (tx) => {
    passTry(tx, held, step);
    settle(job, tx, "cells", { stands: "done", found, resolved: null });
  });
}
const rangeIn = (place: Exclude<CellsPlace, DocTableExtent>): string =>
  place.kind === "sheet-cell" ? place.cell : place.range;

export const cellsIn: Handler<typeof op> = async (state, ctx, { document, part, fromRow }) => {
  const text = textInUse(state, ctx, document);
  if (!text.ok) return text;
  const place = placeIn(state, text.value, part);
  if (!place.ok) return place;
  if (!isCells(place.value)) return refuse("not_cells");
  if (!isInterpreted(state, text.value.document, place.value)) return refuse("part_not_interpreted");
  const from = fromRow === null ? 1 : Math.max(1, Math.floor(fromRow));
  const read = await cellsOf(state, ctx, text.value, place.value as CellsPlace, from);
  // The file may have gone out of use, or out of the call's sight, while it was read.
  const now = documentInUse(state, ctx, document);
  if (!now.ok) return now.code === "nothing_captured" ? refuse("document_unknown") : now;
  if (read.ok) return accept(answered(ctx, place.value as CellsPlace, read.value));
  if (read.code === "files_unavailable") return refuse("files_unavailable");
  const items = [now.value.document];
  if (NOT_THERE.includes(read.code)) return refuse("place_outside", { items, outside: { code: read.code } });
  return refuse("cells_unreadable", { items });
};
/** As many whole rows as one answer holds, and one at least, however wide. */
function answered(
  ctx: CallContext,
  place: CellsPlace,
  { cells, through }: Cells,
): { readonly cells: readonly C.CellShown[]; readonly nextRow: number | null } {
  const most = ctx.class === "assistant" ? ASSISTANT_READS.cells : ANSWER_CELLS;
  const { characters, bytes } = roomOf(ctx);
  const sizeOf = (cell: C.CellShown): number => {
    const words = `${cell.text ?? ""}${cell.stored ?? ""}${cell.formula ?? ""}`;
    return characters === null ? bytesIn(words) : [...words].length;
  };
  const room = characters ?? bytes ?? Number.POSITIVE_INFINITY;
  let used = 0;
  for (let i = 0; i < cells.length; ) {
    const row = cells[i]?.row ?? 0;
    let end = i;
    let size = 0;
    for (let cell = cells[end]; cell?.row === row; cell = cells[end]) {
      size += sizeOf(cell);
      end += 1;
    }
    if (i > 0 && (end > most || used + size > room)) return { cells: cells.slice(0, i), nextRow: row };
    used += size;
    i = end;
  }
  const isAll = place.kind === "doc-table" || through >= blockOf(rangeIn(place)).bottom;
  return { cells, nextRow: isAll ? null : through + 1 };
}
