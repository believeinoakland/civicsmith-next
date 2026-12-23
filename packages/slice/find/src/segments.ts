// A document's text as "find in this" goes through it: each unit whole, but a sheet's by its cells; and the columns of
// its tables that hold amounts or dates from end to end, each of which is one match.
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { Matchers } from "@civicsmith/found-recognisers";
import type { UnitShown } from "@civicsmith/intake-acquisition";

/** One text to match in, with the place a match in it is cited by; and the table and cell it is, `null` for none. */
export type Segment = {
  readonly text: string;
  readonly place: Extent;
  readonly unit: UnitShown;
  readonly cell: { readonly table: string; readonly row: number; readonly column: number } | null;
};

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

/** The rows of a sheet's unit: a line that a break inside a cell begins is its row's. */
function rowsOf({ text, lineRows }: UnitShown): readonly { readonly row: number; readonly cells: readonly string[] }[] {
  const rows: { readonly row: number; readonly cells: string[] }[] = [];
  text.split("\n").forEach((line, n) => {
    const row = lineRows?.[n] ?? null;
    if (row === null) return;
    const last = rows.at(-1);
    const [first = "", ...rest] = line.split("\t");
    if (last !== undefined && last.row === row) {
      const end = last.cells.length - 1;
      last.cells[end] = `${last.cells[end] ?? ""}\n${first}`;
      last.cells.push(...rest);
    } else rows.push({ row, cells: [first, ...rest] });
  });
  return rows;
}

/** A unit as the texts matches are looked for in. */
// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
export function segmentsOf(unit: UnitShown): readonly Segment[] {
  const place = unit.place as Extent;
  const whole: Segment = { text: unit.text, place, unit, cell: tableCell(unit) };
  if (unit.kind !== "sheet-rows" || place.kind !== "sheet-range" || unit.lineRows === null || (place.run ?? 0) > 0)
    return [whole];
  const { sheet } = place;
  const left = cellAt(place.range.split(":")[0] ?? "")?.column ?? 1;
  return rowsOf(unit).flatMap(({ row, cells }) =>
    cells.flatMap((text, n): Segment[] => {
      if (text.trim() === "") return [];
      const column = left + n;
      const cell = `${columnName(column)}${row}`;
      return [
        {
          text,
          place: { kind: "sheet-cell", sheet, cell, ref: `${sheet}!${cell}` },
          unit,
          cell: { table: `sheet ${sheet}`, row, column },
        },
      ];
    }),
  );
}

/** Where a paragraph of a word-processing document stands in one of its tables. */
function tableCell({ cell }: UnitShown): Segment["cell"] {
  if (cell === null || cell.kind !== "doc-table" || cell.cell === undefined) return null;
  const at = cellAt(cell.cell);
  return at === null ? null : { table: `table ${cell.table}`, ...at };
}

// ---- columns ----

export type ColumnHeld = {
  readonly holds: "money" | "dates";
  readonly table: string;
  readonly column: number;
  readonly header: string | null;
  readonly rows: number;
  readonly place: Extent;
  readonly unit: UnitShown;
};

type Going = {
  readonly header: Segment;
  first: number;
  last: number;
  filled: number;
  isDates: boolean;
  isAmounts: boolean;
  /** Every cell is an amount or a plain number, which is one under a header that names a currency. */
  isNumbers: boolean;
};

const PLAIN_NUMBER = /^\(?[+-]?\d[\d,]*(?:\.\d+)?\)?$/;

/** Gathers a document's tables cell after cell, and tells which of their columns hold nothing but amounts or dates
 *  under their first row. */
// canon:r36beb — "Find in this", and browse
export class Columns {
  readonly #matchers: Matchers;
  readonly #currency: readonly RegExp[];
  /** Each table's first row, and its columns. */
  readonly #tables = new Map<string, { readonly top: number; readonly columns: Map<number, Going> }>();

  constructor(matchers: Matchers, view: View) {
    this.#matchers = matchers;
    const read = languageWords(view);
    this.#currency = read.ok
      ? [...read.words.words.currency_signs, ...read.words.words.currency_words].map(
          ({ pattern }) => new RegExp(pattern.re, (pattern.flags ?? "i").replace("g", "")),
        )
      : [];
  }

  add(segment: Segment): void {
    const { cell, text } = segment;
    if (cell === null) return;
    const table = this.#tables.get(cell.table) ?? { top: cell.row, columns: new Map<number, Going>() };
    this.#tables.set(cell.table, table);
    const held = table.columns.get(cell.column);
    const said = text.trim();
    if (cell.row === table.top) {
      if (held === undefined)
        table.columns.set(cell.column, {
          header: segment,
          first: cell.row,
          last: cell.row,
          filled: 0,
          isDates: true,
          isAmounts: true,
          isNumbers: true,
        });
      return;
    }
    // A column whose first row says nothing has no header, and begins with what it holds.
    const going: Going = held ?? {
      header: { ...segment, text: "" },
      first: cell.row,
      last: cell.row,
      filled: 0,
      isDates: true,
      isAmounts: true,
      isNumbers: true,
    };
    table.columns.set(cell.column, going);
    going.last = cell.row;
    going.filled += 1;
    if (!going.isDates && !going.isNumbers) return;
    const isAmount = isWholly(said, this.#matchers.amounts(said));
    going.isDates &&= isWholly(said, this.#matchers.dates(said));
    going.isAmounts &&= isAmount;
    going.isNumbers &&= isAmount || PLAIN_NUMBER.test(said);
  }

  /** The columns found, by table and column. */
  held(): ReadonlyMap<string, ColumnHeld> {
    const found = new Map<string, ColumnHeld>();
    for (const [table, { columns }] of this.#tables)
      for (const [column, going] of columns) {
        const { header, filled } = going;
        if (filled === 0) continue;
        const said = header.text.trim();
        const isMoney = going.isAmounts || (going.isNumbers && this.#currency.some((sign) => sign.test(said)));
        if (!going.isDates && !isMoney) continue;
        found.set(columnKey(table, column), {
          holds: going.isDates ? "dates" : "money",
          table,
          column,
          header: said === "" ? null : said,
          rows: filled,
          place: columnPlace(header.place, table, column, going),
          unit: header.unit,
        });
      }
    return found;
  }
}

export const columnKey = (table: string, column: number): string => `${table} ${column}`;

const isWholly = (text: string, found: readonly { readonly start: number; readonly end: number }[]): boolean => {
  const [only] = found;
  return only !== undefined && found.length === 1 && only.start === 0 && only.end === text.length;
};

/** The place of a column: its range of a sheet, or, in a word-processing document, whose extents name no column, the
 *  table. */
function columnPlace(of: Extent, table: string, column: number, { first, last }: Going): Extent {
  if (of.kind === "sheet-cell") {
    const name = columnName(column);
    const range = `${name}${first}:${name}${last}`;
    return { kind: "sheet-range", sheet: of.sheet, range, ref: `${of.sheet}!${range}` };
  }
  const number = Number(table.slice("table ".length));
  return { kind: "doc-table", table: number, ref: `table ${number + 1}` };
}
