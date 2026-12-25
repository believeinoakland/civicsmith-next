// The cells of an extent: a whole delimited file, or a sheet's range of an XLSX, ODS or XLS workbook, read to the end.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellsExtent,
  CellsOptions,
  CellsRead,
  CellsRefusal,
  CellsRefused,
  CellUndetermined,
  SheetExtent,
  SheetFormat,
  TypedCell,
} from "../contract.ts";
import { GRID_COLUMNS, GRID_ROWS, type Rect, range } from "./address.ts";
import { readDelimited } from "./delimited.ts";
import { walkOds } from "./ods.ts";
import { openWorkbook, overLimit } from "./package.ts";
import type { WalkedCell } from "./sheet.ts";
import { isLegacy, readXlsSheets } from "./xls/workbook.ts";
import { readXlsxBook, readXlsxSupport, walkXlsxSheet } from "./xlsx.ts";

type WorkbookFormat = Exclude<SheetFormat, "delimited">;

/** How many cells the ranges read together have come to. */
type Counted = { cells: number };

/** Gathers the walked cells inside a rectangle into rows, bounded by the table's cell limit. */
class Gather {
  private readonly byRow = new Map<number, Map<number, string | null>>();
  /** The columns of each row that hold a number the file stores as one. */
  private readonly numbers = new Map<number, number[]>();
  readonly undetermined: CellUndetermined[] = [];
  readonly typed: TypedCell[] = [];
  private readonly counted: Counted;
  over = false;
  private readonly rect: Rect;
  constructor(rect: Rect, counted: Counted) {
    this.rect = rect;
    this.counted = counted;
  }
  add(c: WalkedCell): void {
    const { r1, r2, c1, c2 } = this.rect;
    if (c.row < r1 || c.row > r2 || c.column < c1 || c.column > c2) return;
    if (++this.counted.cells > readBounds.table.cells.standard) this.over = true;
    if (this.over) return;
    let row = this.byRow.get(c.row);
    if (row === undefined) {
      row = new Map();
      this.byRow.set(c.row, row);
    }
    row.set(c.column, c.text);
    if (c.undetermined !== null) this.undetermined.push({ row: c.row, column: c.column, code: c.undetermined });
    if (!c.asText && c.kind === null && c.text !== null) {
      const columns = this.numbers.get(c.row);
      if (columns === undefined) this.numbers.set(c.row, [c.column]);
      else columns.push(c.column);
    }
    if (c.kind !== null && c.stored !== null)
      this.typed.push({ row: c.row, column: c.column, kind: c.kind, stored: c.stored });
  }
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  finish(format: WorkbookFormat): CellsRead | CellsRefusal {
    const bound = readBounds.table.cells;
    if (this.over) return overLimit(bound.key, bound.standard, this.counted.cells);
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
      numbers: numbers.map((n) => (this.numbers.get(n) ?? []).sort((a, b) => a - b)),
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

/** One range asked for: where its cells are gathered, or why it is refused unread. */
type Asked = { readonly sheet: string; readonly to: Gather | CellsRefused };

/** Reads the cells of `extent` in `bytes` to their end, or refuses. */
export async function readCells(
  bytes: Uint8Array,
  extent: CellsExtent,
  options?: CellsOptions,
): Promise<CellsRead | CellsRefusal> {
  if (bytes.length === 0) return refused("empty");
  if ("whole" in extent) return readDelimited(bytes, options?.charset);
  const [read] = await readSheets(bytes, [extent]);
  return read as CellsRead | CellsRefusal;
}

/** Reads several ranges of one workbook, opening it once and reading each sheet once. */
export async function readSheets(
  bytes: Uint8Array,
  extents: readonly SheetExtent[],
): Promise<readonly (CellsRead | CellsRefusal)[]> {
  const counted: Counted = { cells: 0 };
  const read = extents.map((extent): Asked => {
    const rect = extent.range === null ? { r1: 1, c1: 1, r2: GRID_ROWS, c2: GRID_COLUMNS } : range(extent.range);
    // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
    return {
      sheet: extent.sheet,
      to: rect === null ? refused("range-invalid", extent.range) : new Gather(rect, counted),
    };
  });
  const all = (why: CellsRefusal): readonly CellsRefusal[] => read.map(({ to }) => (to instanceof Gather ? why : to));
  if (bytes.length === 0) return all(refused("empty"));
  if (!read.some(({ to }) => to instanceof Gather)) return all(refused("empty"));
  const gathering = new Map<string, Gather[]>();
  for (const { sheet, to } of read)
    if (to instanceof Gather) gathering.set(sheet, [...(gathering.get(sheet) ?? []), to]);
  const finish = (
    sheets: readonly { readonly name: string }[],
    why: ReadonlyMap<string, CellsRefusal>,
    format: WorkbookFormat,
  ) => {
    const named = new Set(sheets.map(({ name }) => name));
    return read.map(({ sheet, to }) => {
      if (!(to instanceof Gather)) return to;
      if (!named.has(sheet)) return refused("sheet-absent", sheet, sheets.length);
      return why.get(sheet) ?? to.finish(format);
    });
  };

  if (isLegacy(bytes)) {
    const walked = await readXlsSheets(
      bytes,
      [...gathering.keys()],
      (name, c) => {
        for (const to of gathering.get(name) ?? []) to.add(c);
      },
      (name) => gathering.get(name)?.every((to) => to.over) ?? true,
    );
    return walked.ok ? finish(walked.sheets, walked.why, "xls") : all(walked);
  }
  const opened = await openWorkbook(bytes);
  if (!("container" in opened)) return all(opened);
  if (opened.format === "ods") {
    const walked = await walkOds(opened, (name, c) => {
      for (const to of gathering.get(name) ?? []) to.add(c);
    });
    return "sheets" in walked ? finish(walked.sheets, new Map(), "ods") : all(walked);
  }
  const book = await readXlsxBook(opened);
  if (!("sheets" in book)) return all(book);
  // Of two sheets of one name the first is the one meant.
  const asked = [...gathering.keys()].flatMap((name) => book.sheets.find((sheet) => sheet.name === name) ?? []);
  const why = new Map<string, CellsRefusal>();
  if (asked.length > 0) {
    const parts = asked.flatMap(({ part }) => (part === null ? [] : [part]));
    const support = await readXlsxSupport(opened, book, parts);
    if (!("dateStyle" in support)) return all(support);
    for (const sheet of asked) {
      const walked = await walkXlsxSheet(opened, sheet, support, (c) => {
        for (const to of gathering.get(sheet.name) ?? []) to.add(c);
      });
      if (!("hidden" in walked)) why.set(sheet.name, walked);
    }
  }
  return finish(book.sheets, why, "xlsx");
}
