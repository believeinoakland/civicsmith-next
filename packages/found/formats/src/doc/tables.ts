// The tables of a story as its paragraphs pass. A row's cells are told by the mark that ends it, and a cell's column by
// every row of its table: the grid is every edge any row states, as Word itself draws it when it writes a table's grid.

import type { TableRead } from "../../contract.ts";
import { GRID_COLUMNS } from "../address.ts";
import type { Gathered } from "../office/parts.ts";
import { type CellAt, tablePlace } from "../units.ts";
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

/** A cell of a row still open, by its order in it. `at` is where a paragraph of it is said to be, one for all of them:
 * its place on the grid, a merged one's its first cell's, once the table is whole. `kept` is whether a paragraph that
 * names it is kept. */
export type Cell = {
  readonly order: number;
  readonly at: { readonly table: number; row: number; column: number };
  kept: boolean;
};

/** A row: how many cells it has, the places of those that are kept, by their order, null for none, and what its end
 * states. */
type Row = {
  count: number;
  cells: Map<number, Cell["at"]> | null;
  definition: RowDefinition | null;
};
type Place = { readonly row: number; readonly column: number };
type Open = { readonly table: number; readonly rows: Row[]; row: Row | null; cell: Cell | null };

/** Where a paragraph's cell is, a merged one's its first, once its table has ended. */
export const cellOf = (cell: Cell): CellAt => cell.at;

/** What one row's end states, where the row before it states the same: a table's rows are mostly alike. */
function shared(definition: RowDefinition | null, before: RowDefinition | null | undefined): RowDefinition | null {
  if (definition === null || before === null || before === undefined) return definition;
  const same = (a: readonly unknown[], b: readonly unknown[]): boolean =>
    a.length === b.length && a.every((one, i) => one === b[i]);
  const alike = same(definition.edges, before.edges) && same(definition.across, before.across);
  return alike && same(definition.down, before.down) ? before : definition;
}

export class Tables {
  private readonly read = new Map<number, TableRead>();
  private readonly open: Open[] = [];
  private readonly gathered: Gathered;
  private readonly keeps: () => boolean;
  /** How many tables there are. */
  count = 0;

  /** `gathered` counts the rows of the tables open, which are kept until every row has said where its columns are;
   * `keeps` says of a table as it opens whether it is one to be given. */
  constructor(gathered: Gathered, keeps: () => boolean) {
    this.keeps = keeps;
    this.gathered = gathered;
  }

  /** The cell a paragraph at this depth of tables stands in, null for one in none. A table begins with its first
   * paragraph, and ends with the first one less deep. */
  cellAt(depth: number): Cell | null {
    this.closeTo(depth);
    while (this.open.length < depth) {
      const table = this.count++;
      if (this.keeps()) this.read.set(table, { place: tablePlace(table), rows: null, columns: null });
      this.open.push({ table, rows: [], row: null, cell: null });
    }
    const top = this.open.at(-1);
    if (top === undefined) return null;
    if (top.row === null) {
      top.row = { count: 0, cells: null, definition: null };
      top.rows.push(top.row);
      this.gathered.object();
    }
    if (top.cell === null) {
      const order = top.row.count++;
      top.cell = { order, at: { table: top.table, row: top.rows.length, column: order + 1 }, kept: false };
    }
    return top.cell;
  }

  endCell(depth: number): void {
    const top = this.open[depth - 1];
    if (top !== undefined) this.leave(top);
  }

  private leave(top: Open): void {
    const { row, cell } = top;
    top.cell = null;
    if (row === null || cell?.kept !== true) return;
    row.cells ??= new Map();
    row.cells.set(cell.order, cell.at);
  }

  endRow(depth: number, definition: RowDefinition | null): void {
    this.closeTo(depth);
    const top = this.open[depth - 1];
    if (top === undefined || top.row === null) return;
    this.leave(top);
    top.row.definition = shared(definition, top.rows.at(-2)?.definition);
    top.row = null;
  }

  /** Every table to be given, in the order they open. */
  all(): readonly TableRead[] {
    this.closeTo(0);
    return [...this.read.values()];
  }

  private closeTo(depth: number): void {
    while (this.open.length > depth) {
      const table = this.open.pop();
      if (table !== undefined) this.finish(table);
    }
  }

  // canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
  private finish(open: Open): void {
    this.leave(open);
    const { table, rows, row } = open;
    this.gathered.release(2 * rows.length, 0);
    const edges = new Set<number>();
    let before: RowDefinition | null = null;
    for (const { definition } of rows) {
      if (definition !== before) for (const edge of definition?.edges ?? []) edges.add(edge);
      before = definition;
    }
    const grid = new Map([...edges].sort((a, b) => a - b).map((edge, i) => [edge, i + 1]));
    let widest = 0;
    let above = new Map<number, Place>();
    for (const [n, { count, cells, definition }] of rows.entries()) {
      const next = new Map<number, Place>();
      let set: { readonly first: Place; readonly mark: number } | null = null;
      let left = 0;
      for (let order = 0; order < count; order++) {
        const column = Math.max(grid.get(definition?.edges[order] ?? Number.NaN) ?? 0, left + 1);
        left = column;
        const own = { row: n + 1, column };
        let as: Place | null = null;
        const mark = definition?.across[order] ?? 0;
        if (mark === 0) set = null;
        else if (set === null || mark === set.mark) set = { first: own, mark };
        else as = set.first;
        const down = definition?.down[order] ?? null;
        // A continuation with nothing above to go on from is a cell of its own.
        if (down === "goes-on") as = above.get(column) ?? as;
        if (down !== null) next.set(column, as ?? own);
        const at = cells?.get(order);
        if (at !== undefined) Object.assign(at, as ?? own);
        const right = grid.get(definition?.edges[order + 1] ?? Number.NaN);
        widest = Math.max(widest, right === undefined ? column : right - 1);
      }
      above = next;
    }
    if (!this.read.has(table)) return;
    this.read.set(table, {
      place: tablePlace(table),
      // A row its file does not end is one the table is cut in.
      rows: row === null ? rows.length : null,
      columns: widest > 0 && widest <= GRID_COLUMNS ? widest : null,
    });
  }
}
