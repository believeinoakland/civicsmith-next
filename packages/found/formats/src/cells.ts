// The cells of an extent: a whole delimited file, or a sheet's range of an XLSX, ODS or XLS workbook, read to the end.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellsExtent,
  CellsOptions,
  CellsRead,
  CellsRefusal,
  CellsRefused,
  CellUndetermined,
  SheetFormat,
  TypedCell,
} from "../contract.ts";
import { GRID_COLUMNS, GRID_ROWS, type Rect, range } from "./address.ts";
import { readDelimited } from "./delimited.ts";
import { walkOds } from "./ods.ts";
import { openWorkbook, overLimit } from "./package.ts";
import type { WalkedCell } from "./sheet.ts";
import { isCompound, readXlsSheet } from "./xls/workbook.ts";
import { readXlsxBook, readXlsxSupport, walkXlsxSheet } from "./xlsx.ts";

/** Gathers the walked cells inside a rectangle into rows, bounded by the table's cell limit. */
class Gather {
  private readonly byRow = new Map<number, Map<number, string | null>>();
  readonly undetermined: CellUndetermined[] = [];
  readonly typed: TypedCell[] = [];
  private count = 0;
  over = false;
  private readonly rect: Rect;
  constructor(rect: Rect) {
    this.rect = rect;
  }
  add(c: WalkedCell): void {
    const { r1, r2, c1, c2 } = this.rect;
    if (c.row < r1 || c.row > r2 || c.column < c1 || c.column > c2) return;
    if (++this.count > readBounds.table.cells.standard) this.over = true;
    if (this.over) return;
    let row = this.byRow.get(c.row);
    if (row === undefined) {
      row = new Map();
      this.byRow.set(c.row, row);
    }
    row.set(c.column, c.text);
    if (c.undetermined !== null) this.undetermined.push({ row: c.row, column: c.column, code: c.undetermined });
    if (c.kind !== null && c.stored !== null)
      this.typed.push({ row: c.row, column: c.column, kind: c.kind, stored: c.stored });
  }
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  finish(format: Exclude<SheetFormat, "delimited">): CellsRead | CellsRefusal {
    const bound = readBounds.table.cells;
    if (this.over) return overLimit(bound.key, bound.standard, this.count);
    const numbers = [...this.byRow.keys()].sort((a, b) => a - b);
    const rows: (string | null)[][] = [];
    let slots = 0;
    let width = 0;
    for (const n of numbers) {
      const cells = this.byRow.get(n) ?? new Map<number, string | null>();
      const last = Math.max(...cells.keys());
      const length = last - this.rect.c1 + 1;
      slots += length;
      if (slots > bound.standard) return overLimit(bound.key, bound.standard, slots);
      const row: (string | null)[] = new Array<string | null>(length).fill(null);
      for (const [col, text] of cells) row[col - this.rect.c1] = text;
      rows.push(row);
      if (length > width) width = length;
    }
    const order = (a: { row: number; column: number }, b: { row: number; column: number }): number =>
      a.row - b.row || a.column - b.column;
    return {
      ok: true,
      format,
      rows,
      rowNumbers: numbers,
      firstColumn: this.rect.c1,
      width,
      undetermined: this.undetermined.sort(order),
      typed: this.typed.sort(order),
      dialect: null,
    };
  }
}

/** A source refused for a reason of its own, with the extent it names and the figure it is outside. */
export const refused = (
  code: CellsRefused["code"],
  extent: string | null = null,
  sheets: number | null = null,
  at: number | null = null,
): CellsRefused => ({ ok: false, code, at, extent, sheets });

/** Reads the cells of `extent` in `bytes` to their end, or refuses. */
export async function readCells(
  bytes: Uint8Array,
  extent: CellsExtent,
  options?: CellsOptions,
): Promise<CellsRead | CellsRefusal> {
  if (bytes.length === 0) return refused("empty");
  if ("whole" in extent) return readDelimited(bytes, options?.charset);
  const rect = extent.range === null ? { r1: 1, c1: 1, r2: GRID_ROWS, c2: GRID_COLUMNS } : range(extent.range);
  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  if (rect === null) return refused("range-invalid", extent.range);
  if (isCompound(bytes)) {
    const gather = new Gather(rect);
    const read = await readXlsSheet(
      bytes,
      extent.sheet,
      (c) => gather.add(c),
      () => gather.over,
    );
    if (!read.ok) return read;
    return read.sheets === null ? gather.finish("xls") : refused("sheet-absent", extent.sheet, read.sheets);
  }
  const opened = await openWorkbook(bytes);
  if (!("container" in opened)) return opened;
  const gather = new Gather(rect);
  if (opened.format === "xlsx") {
    const book = await readXlsxBook(opened);
    if (!("sheets" in book)) return book;
    const sheet = book.sheets.find((s) => s.name === extent.sheet);
    if (sheet === undefined) return refused("sheet-absent", extent.sheet, book.sheets.length);
    const support = await readXlsxSupport(opened, book, sheet.part === null ? [] : [sheet.part]);
    if (!("dateStyle" in support)) return support;
    const walked = await walkXlsxSheet(opened, sheet, support, (c) => gather.add(c));
    if (!("hidden" in walked)) return walked;
    return gather.finish("xlsx");
  }
  const walked = await walkOds(opened, (name, c) => {
    if (name === extent.sheet) gather.add(c);
  });
  if (!("sheets" in walked)) return walked;
  if (!walked.sheets.some((s) => s.name === extent.sheet))
    return refused("sheet-absent", extent.sheet, walked.sheets.length);
  return gather.finish("ods");
}
