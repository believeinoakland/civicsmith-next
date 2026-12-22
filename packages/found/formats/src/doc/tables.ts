// The tables of a story as its paragraphs pass. A row's cells are told by the mark that ends it, and a cell's column by
// every row of its table: the grid is every edge any row states, as Word itself draws it when it writes a table's grid.

import type { DocTableExtent } from "@civicsmith/found-passages";
import type { TableRead } from "../../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import { tablePlace } from "../units.ts";
import { SPRM, type Sprm } from "./sprm.ts";

/** What a row's end states of its cells: their edges from the left, one more than the cells, and how each is merged. */
export type RowDefinition = {
  edges: readonly number[];
  /** By cell, 0 for one merged with none beside it; the first of a set and those after it have different numbers. */
  across: number[];
  down: ("first" | "goes-on" | null)[];
};

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** Reads the definition a row's end states; null where it is cut short. */
export function rowOf(b: Uint8Array, { at, size }: Sprm, old: boolean): RowDefinition | null {
  const v = viewOf(b);
  const cells = size > 0 ? (b[at] ?? 0) : 0;
  if (cells === 0 || 1 + 2 * (cells + 1) > size) return null;
  const edges = Array.from({ length: cells + 1 }, (_, i) => v.getInt16(at + 1 + 2 * i, true));
  const across: number[] = [];
  const down: RowDefinition["down"] = [];
  const each = old ? 10 : 20;
  for (let i = 0; i < cells; i++) {
    const cell = at + 1 + 2 * (cells + 1) + i * each;
    // Word leaves out the descriptions of a row's last cells where they say nothing.
    const flags = cell + 2 <= at + size ? v.getUint16(cell, true) : 0;
    across.push(flags & 3);
    down.push(old || (flags & 0x20) === 0 ? null : (flags & 0x40) !== 0 ? "first" : "goes-on");
  }
  return { edges, across, down };
}

/** Applies a later change of a row's merged cells to its definition. */
export function mergeIn(row: RowDefinition, b: Uint8Array, { code, at }: Sprm): void {
  const [first, second] = [b[at] ?? 0, b[at + 1] ?? 0];
  if (code === SPRM.mergeAcross)
    for (let i = first; i < Math.min(second, row.across.length); i++) row.across[i] = i === first ? 1 : 2;
  else if (first < row.down.length) row.down[first] = second === 0 ? null : second === 1 ? "goes-on" : "first";
}

/** A cell by its order in its row; `as` is the cell it is merged into, and `column` its place on the grid, from one,
 * once the table is whole. */
export type Cell = {
  readonly table: number;
  readonly row: number;
  readonly order: number;
  column: number;
  as: Cell | null;
};

type Row = { readonly cells: Cell[]; definition: RowDefinition | null };
type Open = { readonly table: number; readonly rows: Row[]; row: Row | null; cell: Cell | null };

/** The place of a cell, a merged one's its first. One past the last column or row a cell can be named by is told by its
 * table alone. */
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export function cellPlace(cell: Cell): DocTableExtent {
  const { table, row, column } = cell.as ?? cell;
  return row > GRID_ROWS || column > GRID_COLUMNS ? tablePlace(table) : tablePlace(table, cellName(row, column));
}

export class Tables {
  private readonly read: TableRead[] = [];
  private readonly open: Open[] = [];

  /** The cell a paragraph at this depth of tables stands in, null for one in none. A table begins with its first
   * paragraph, and ends with the first one less deep. */
  cellAt(depth: number): Cell | null {
    this.closeTo(depth);
    while (this.open.length < depth) {
      const table = this.read.length;
      this.read.push({ place: tablePlace(table), rows: null, columns: null });
      this.open.push({ table, rows: [], row: null, cell: null });
    }
    const top = this.open.at(-1);
    if (top === undefined) return null;
    if (top.row === null) {
      top.row = { cells: [], definition: null };
      top.rows.push(top.row);
    }
    if (top.cell === null) {
      const order = top.row.cells.length;
      top.cell = { table: top.table, row: top.rows.length, order, column: order + 1, as: null };
      top.row.cells.push(top.cell);
    }
    return top.cell;
  }

  endCell(depth: number): void {
    const top = this.open[depth - 1];
    if (top !== undefined) top.cell = null;
  }

  endRow(depth: number, definition: RowDefinition | null): void {
    this.closeTo(depth);
    const top = this.open[depth - 1];
    if (top === undefined || top.row === null) return;
    top.row.definition = definition;
    top.row = null;
    top.cell = null;
  }

  /** Every table, in the order they open. */
  all(): readonly TableRead[] {
    this.closeTo(0);
    return this.read;
  }

  private closeTo(depth: number): void {
    while (this.open.length > depth) {
      const table = this.open.pop();
      if (table !== undefined) this.finish(table);
    }
  }

  // canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
  private finish({ table, rows, row }: Open): void {
    const edges = new Set<number>();
    for (const { definition } of rows) for (const edge of definition?.edges ?? []) edges.add(edge);
    const grid = new Map([...edges].sort((a, b) => a - b).map((edge, i) => [edge, i + 1]));
    let widest = 0;
    let above = new Map<number, Cell>();
    for (const { cells, definition } of rows) {
      const next = new Map<number, Cell>();
      let set: { readonly first: Cell; readonly mark: number } | null = null;
      for (const cell of cells) {
        const { order } = cell;
        const column = grid.get(definition?.edges[order] ?? Number.NaN);
        cell.column = Math.max(column ?? 0, (cells[order - 1]?.column ?? 0) + 1);
        const mark = definition?.across[order] ?? 0;
        if (mark === 0) set = null;
        else if (set === null || mark === set.mark) set = { first: cell, mark };
        else cell.as = set.first;
        const down = definition?.down[order] ?? null;
        // A continuation with nothing above to go on from is a cell of its own.
        if (down === "goes-on") cell.as = above.get(cell.column) ?? cell.as;
        if (down !== null) next.set(cell.column, cell.as ?? cell);
        const right = grid.get(definition?.edges[order + 1] ?? Number.NaN);
        widest = Math.max(widest, right === undefined ? cell.column : right - 1);
      }
      above = next;
    }
    this.read[table] = {
      place: tablePlace(table),
      // A row its file does not end is one the table is cut in.
      rows: row === null ? rows.length : null,
      columns: widest > 0 && widest <= GRID_COLUMNS ? widest : null,
    };
  }
}
