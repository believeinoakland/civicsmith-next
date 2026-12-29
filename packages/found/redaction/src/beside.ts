// What a table says of each of its cells: the headings it stands under, and the words of its row. No format that has
// cells marks which of them are headings, so they are told by where words and figures stand.

import type { CellBeside, TableDown } from "../contract.ts";

/** Where a cell stands: in which table, and its row and column there, each from 0. */
export type StandsAt = { readonly table: Table; readonly row: number; readonly column: number };
/** Where the cell stands that something was told of, for as long as that is held: it is no part of what is told. */
const STANDS = new WeakMap<CellBeside, StandsAt>();
export const standsAt = (beside: CellBeside | null): StandsAt | null =>
  (beside === null ? undefined : STANDS.get(beside)) ?? null;

/** The filled cells of a row, from the left, each with its column from 0, and how many columns it is over where that is
 *  known. A blank one is told what stands beside it, and counts as nothing beside another. */
export type RowCells = readonly (readonly [column: number, text: string, over?: number])[];
/** The filled cells of a row given by all its columns, with nothing for one that is empty or not there. */
export const filledOf = (cells: readonly (string | null | undefined)[]): RowCells =>
  cells.flatMap((cell, at) => (isFilled(cell) ? [[at, cell] as const] : []));

/** The most headings kept of a column at each end of the table so far: the first ones, and the last. */
const KEPT = 6;
const HEADING_CHARS = 120;
/** The most columns to its right that a heading is taken to be over, and that a row's words are told across. */
const REACH = 20;

type Column = {
  /** Replaced and never changed, since cells were given it. */
  headings: readonly string[];
  hasFigure: boolean;
  /** Whether a heading stood in the column itself, and not only at its left. */
  hasOwn: boolean;
  /** The heading that the row before gave it, and that row. */
  last: { readonly words: string; readonly row: number } | null;
};

const isFilled = (cell: string | null | undefined): cell is string => typeof cell === "string" && /\S/.test(cell);
const hasWords = (cell: string): boolean => /\p{L}/u.test(cell);
/** The fewest digits that make a row's words the name of what it holds, and no heading. */
const HOLDS = /(?:\d\D*){5}/;

/** A row with cells from above in the place of its blank ones, those before a column; the row itself where there are none. */
function over(row: RowCells, above: RowCells, before: number): RowCells {
  const more = above.filter(([at]) => at < before && !row.some(([one, cell]) => one === at && isFilled(cell)));
  if (more.length === 0) return row;
  return [...row.filter(([at]) => !more.some(([one]) => one === at)), ...more].sort(([a], [b]) => a - b);
}

/** Goes down a table once, row by row, and answers for each filled cell of a row what stands beside it, by its column, so
 *  that nothing of the table is held but its columns' headings, and a cell far to the right costs no more than another. */
export class Table {
  readonly #columns = new Map<number, Column>();
  /** The words that stood before a number in the last row with any, and go on over the blank cells below them, as a cell
   *  over several rows is written where no reading tells its rows. */
  #names: RowCells = [];
  #row = 0;

  /** `above` are the cells known to reach into this row from one above. */
  next(cells: RowCells, above: RowCells = []): ReadonlyMap<number, CellBeside> {
    const last = Math.max(-1, ...cells.slice(-1).map(([at]) => at));
    const isOwn = cells.some(([, cell]) => isFilled(cell));
    const row = isOwn ? over(cells, above, last) : cells;
    const said = this.#beside(row);
    // Words that a blank cell alone hands down go no further than the row's own.
    const first = row.find(([, cell]) => hasWords(cell))?.[0] ?? Number.POSITIVE_INFINITY;
    const whole = isOwn && this.#names.length > 0 ? over(row, this.#names, Math.min(last, first)) : row;
    if (whole !== row)
      for (const [at, beside] of this.#beside(whole)) {
        // They name what stands after them; the next filled cell is the row's own.
        const own = said.get(at);
        if (at < first && own !== undefined) said.set(at, { ...beside, after: own.after });
      }
    for (const [column, beside] of said) STANDS.set(beside, { table: this, row: this.#row, column });
    this.#name(cells);
    this.#learn(cells.filter(([, cell]) => isFilled(cell)));
    this.#row++;
    return said;
  }

  /** A table that goes on from this one as it stands, and leaves this one as it is. */
  fork(): Table {
    const table = new Table();
    table.#row = this.#row;
    table.#names = this.#names;
    for (const [at, column] of this.#columns) table.#columns.set(at, { ...column });
    return table;
  }

  #name(cells: RowCells): void {
    let holds = Number.NEGATIVE_INFINITY;
    for (const [at, cell] of cells) if (HOLDS.test(cell)) holds = at;
    const words = cells.filter(([, cell]) => hasWords(cell) && !HOLDS.test(cell));
    const more = words.filter(([at]) => at < holds);
    // A row with words of its own before its number, or with no number, ends what went on from above it.
    const isEnded = more.length > 0 || (words.length > 0 && holds < 0);
    if (isEnded) this.#names = more.slice(-REACH);
    else if (this.#names.length > 0)
      this.#names = this.#names.filter(([at]) => !cells.some(([one, cell]) => one === at && isFilled(cell)));
  }

  #column(at: number): Column {
    let column = this.#columns.get(at);
    if (column === undefined) {
      column = { headings: [], hasFigure: false, hasOwn: false, last: null };
      this.#columns.set(at, column);
    }
    return column;
  }

  #beside(cells: RowCells): Map<number, CellBeside> {
    const [first = 0, head = ""] = cells.find(([, cell]) => isFilled(cell)) ?? [];
    // What each is before, from the right.
    const after: string[] = [];
    for (let i = cells.length - 1, next = ""; i >= 0; i--) {
      after[i] = next;
      const cell = cells[i]?.[1] ?? "";
      if (isFilled(cell)) next = cell;
    }
    let words = Number.NEGATIVE_INFINITY;
    // The row from the last cell with words up to the cell before, and that one's column.
    let [line, last] = ["", first];
    return new Map(
      cells.map(([at, cell], i) => {
        const isNear = at - words <= REACH;
        if (!isFilled(cell)) {
          const column = this.#columns.get(at)?.headings ?? [];
          const row = at > first && hasWords(head) ? head : null;
          return [at, { column, row, before: isNear ? line : "", after: after[i] ?? "" }] as const;
        }
        if (isNear) line += "\t".repeat(Math.max(0, at - last - 1));
        const beside: CellBeside = {
          column: this.#columns.get(at)?.headings ?? [],
          row: at > first && hasWords(head) ? head : null,
          before: isNear ? line : "",
          after: after[i] ?? "",
        };
        if (hasWords(cell)) [words, line] = [at, cell];
        else if (isNear) line += `\t${cell}`;
        last = at;
        return [at, beside] as const;
      }),
    );
  }

  #learn(cells: RowCells): void {
    const filled = cells.map(([at, cell, over = 1]) => ({
      at,
      cell,
      over,
      isFigure: /\p{Nd}/u.test(cell) && !hasWords(cell),
    }));
    const isOfWords = !filled.some(({ isFigure }) => isFigure);
    for (const [i, { at, cell, over: columns, isFigure }] of filled.entries()) {
      const column = this.#column(at);
      if (isFigure) column.hasFigure = true;
      else if (hasWords(cell) && (isOfWords || !column.hasFigure)) {
        this.#head(column, cell);
        column.hasOwn = true;
      }
      // One known to be over several columns heads each of them.
      if (hasWords(cell) && (isOfWords || !column.hasFigure))
        for (let over = at + 1; over < at + columns; over++) this.#head(this.#column(over), cell);
      // Else it stands in the first of them; but alone in its row's first cell it is a title.
      if (!isOfWords || !hasWords(cell) || (at === 0 && filled.length === 1)) continue;
      const end = Math.min(filled[i + 1]?.at ?? Number.POSITIVE_INFINITY, at + 1 + REACH);
      for (let over = at + columns; over < end; over++) {
        const beneath = this.#column(over);
        if (!beneath.hasOwn) this.#head(beneath, cell);
      }
    }
  }

  #head(column: Column, cell: string): void {
    const words = cell.trim().replace(/\s+/g, " ");
    if (words.length > HEADING_CHARS) return;
    // One in several rows, such as "Contact" over "number", is told by its rows together too.
    const above = column.last !== null && column.last.row === this.#row - 1 ? column.last.words : null;
    column.last = { words, row: this.#row };
    const more = above === null || above === words ? [words] : [words, `${above} ${words}`];
    const all = [...new Set([...column.headings, ...more])];
    if (all.length > column.headings.length)
      column.headings = all.length > 2 * KEPT ? [...all.slice(0, KEPT), ...all.slice(-KEPT)] : all;
  }
}

export const tableDown = (): TableDown => {
  const table = new Table();
  return { next: (row) => table.next(row) };
};
