// The tables of a Word part as its markup passes: each table's place in the order they open, nested ones included, its
// grid, and the cell each paragraph stands in.

import type { TableRead } from "../../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import type { Attributes } from "../office/scan.ts";
import { tablePlace } from "../units.ts";

type Merge = "restart" | "continue" | null;

/** A cell by its table's index from zero and its place on the table's grid, from one. `as` is the cell it is merged
 * into, whose text its own is. */
export type Cell = {
  readonly table: number;
  readonly row: number;
  readonly column: number;
  as: Cell | null;
  span: number;
  vertical: Merge;
  horizontal: Merge;
};

type Open = {
  readonly table: number;
  rows: number;
  /** The columns the table declares, and the widest row's. */
  declared: number;
  widest: number;
  cell: Cell | null;
  /** The column the row's next cell starts at. */
  column: number;
  /** The cell before in the row, and by column the cell a vertical merge goes on from; of a merged one, its first. */
  before: Cell | null;
  readonly above: Map<number, Cell>;
};

const mergeOf = (attrs: Attributes): Merge => (attrs.get("val") === "restart" ? "restart" : "continue");

/** A count of columns a file states, or null for one that no grid has. */
function columnsOf(attrs: Attributes): number | null {
  const stated = attrs.get("val") ?? "";
  const n = /^\d{1,5}$/.test(stated) ? Number(stated) : 0;
  return n > 0 && n <= GRID_COLUMNS ? n : null;
}

/** The place of a cell, a merged one's its first. One past the last column or row a cell can be named by is told by its
 * table alone. */
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export const cellPlace = (cell: Cell) => {
  const { table, row, column } = cell.as ?? cell;
  return row > GRID_ROWS || column > GRID_COLUMNS ? tablePlace(table) : tablePlace(table, cellName(row, column));
};

export class Tables {
  private readonly read: TableRead[] = [];
  private readonly stack: Open[] = [];
  private count = 0;

  /** The innermost cell open. */
  get cell(): Cell | null {
    return this.stack.at(-1)?.cell ?? null;
  }

  /** The index of the innermost table open. */
  get table(): number | null {
    return this.stack.at(-1)?.table ?? null;
  }

  /** Takes an element of a table, and says whether it was one. */
  open(name: string, attrs: Attributes, empty: boolean): boolean {
    if (name === "tbl") {
      const table = this.count++;
      const opened: Open = {
        table,
        rows: 0,
        declared: 0,
        widest: 0,
        cell: null,
        column: 1,
        before: null,
        above: new Map(),
      };
      if (empty) this.finish(opened, true);
      else this.stack.push(opened);
      return true;
    }
    const top = this.stack.at(-1);
    if (top === undefined) return false;
    switch (name) {
      case "gridCol":
        top.declared++;
        return true;
      case "tr":
        this.endRow(top);
        top.rows++;
        if (empty) this.endRow(top);
        return true;
      case "gridBefore":
        if (top.cell === null && top.before === null) top.column = 1 + (columnsOf(attrs) ?? 0);
        return true;
      case "tc":
        this.endCell(top);
        top.cell = {
          table: top.table,
          row: Math.max(1, top.rows),
          column: top.column,
          as: null,
          span: 1,
          vertical: null,
          horizontal: null,
        };
        if (empty) this.endCell(top);
        return true;
      case "gridSpan":
        if (top.cell !== null) top.cell.span = columnsOf(attrs) ?? 1;
        return true;
      case "vMerge":
        if (top.cell !== null) top.cell.vertical = mergeOf(attrs);
        return true;
      case "hMerge":
        if (top.cell !== null) top.cell.horizontal = mergeOf(attrs);
        return true;
      default:
        return false;
    }
  }

  close(name: string): void {
    const top = this.stack.at(-1);
    if (top === undefined) return;
    if (name === "tc") this.endCell(top);
    else if (name === "tr") this.endRow(top);
    else if (name === "tbl") {
      this.stack.pop();
      this.finish(top, true);
    }
  }

  /** Every table, in the order they open; one the part never closes has no count of rows. */
  all(): readonly TableRead[] {
    for (let open = this.stack.pop(); open !== undefined; open = this.stack.pop()) this.finish(open, false);
    return this.read;
  }

  private endCell(t: Open): void {
    const { cell } = t;
    if (cell === null) return;
    t.cell = null;
    t.column = cell.column + cell.span;
    const down = cell.vertical === "continue" ? t.above.get(cell.column) : undefined;
    const across = cell.horizontal === "continue" ? t.before : null;
    // A continuation with nothing to go on from is a cell of its own.
    cell.as = down ?? across;
    const first = cell.as ?? cell;
    t.before = first;
    if (cell.vertical === "restart" || (cell.vertical === "continue" && cell.as !== null))
      t.above.set(cell.column, first);
    else t.above.delete(cell.column);
  }

  private endRow(t: Open): void {
    this.endCell(t);
    t.widest = Math.max(t.widest, t.column - 1);
    t.column = 1;
    t.before = null;
  }

  // The columns are never fewer than a row's own cells take, so a cell a paragraph names is always on its table's grid;
  // a table wider than any grid establishes none.
  // canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
  private finish(t: Open, closed: boolean): void {
    this.endRow(t);
    const columns = Math.max(t.declared, t.widest);
    this.read[t.table] = {
      place: tablePlace(t.table),
      rows: closed && t.rows > 0 ? t.rows : null,
      columns: columns > 0 && columns <= GRID_COLUMNS ? columns : null,
    };
  }
}
