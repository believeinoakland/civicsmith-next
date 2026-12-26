// A document's text as "find in this" goes through it: each unit whole, but a sheet's by its cells; and the columns of
// its tables that hold amounts or dates from end to end, each of which is one match.
import { languageWords, type View } from "@civicsmith/found-jurisdictions";
import type { Extent } from "@civicsmith/found-passages";
import type { Matchers } from "@civicsmith/found-recognisers";
import type { UnitShown } from "@civicsmith/intake-text";
import { EXCERPT_MAX, headOf } from "./values.ts";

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
          cell: { table: `${SHEET}${sheet}`, row, column },
        },
      ];
    }),
  );
}

/** Where a paragraph of a word-processing document stands in one of its tables. */
function tableCell({ cell }: UnitShown): Segment["cell"] {
  if (cell === null || cell.kind !== "doc-table" || cell.cell === undefined) return null;
  const at = cellAt(cell.cell);
  return at === null ? null : { table: `${TABLE}${cell.table}`, ...at };
}

// ---- columns ----

/** What a match says of the part it stands in. */
export type PartOf = Pick<UnitShown, "kind" | "says" | "hidden" | "machineRead">;

export type ColumnHeld = {
  readonly holds: "money" | "dates";
  readonly table: string;
  readonly column: number;
  readonly header: string | null;
  readonly rows: number;
  readonly place: Extent;
  readonly part: PartOf;
};

/** A column as its cells are gone through: its header with the part that stands in, which rows it runs over and how
 *  many of them hold something, and what all of them may still be. */
type Going = {
  readonly header: string;
  readonly part: PartOf;
  first: number;
  last: number;
  filled: number;
  isDates: boolean;
  isAmounts: boolean;
  /** Every cell is an amount or a plain number, which is one under a header that names a currency. */
  isNumbers: boolean;
};

/** One table as a position keeps it: which it is; the position its first batch is read after; the columns that were
 *  given; and whether it is too long for its columns to be told. What stands in it is read again, and never kept, since
 *  a text of it may be kept from the call by then. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export type Table = {
  readonly table: string;
  readonly from: string | null;
  readonly told: readonly number[];
  readonly isLong: boolean;
};

const PLAIN_NUMBER = /^\(?[+-]?\d[\d,]*(?:\.\d+)?\)?$/;
/** How much of a header is kept: a match shows no more of its words. */
const HEADER_CHARS = EXCERPT_MAX;

/** Gathers a table cell after cell, from its first, and tells which of its columns hold nothing but amounts or dates under their first
 *  row. */
// canon:r36beb — "Find in this", and browse
export class Gathered {
  readonly #matchers: Matchers;
  readonly #currency: readonly RegExp[];
  readonly #table: string;
  readonly #from: string | null;
  /** The row of its headers: the first that holds something; or, where a text before that may be kept from the call, its
   *  first of all, since the first told may hold no headers. */
  #top: number | null;
  readonly #columns = new Map<number, Going | null>();
  readonly #told: Set<number>;
  isLong: boolean;

  constructor(matchers: Matchers, view: View, { table, from, told, isLong }: Table, isInPart: boolean) {
    this.#top = isInPart ? 1 : null;
    this.#matchers = matchers;
    const read = languageWords(view);
    this.#currency = read.ok
      ? [...read.words.words.currency_signs, ...read.words.words.currency_words].map(
          ({ pattern }) => new RegExp(pattern.re, (pattern.flags ?? "i").replace("g", "")),
        )
      : [];
    this.#table = table;
    this.#from = from;
    this.#told = new Set(told);
    this.isLong = isLong;
  }

  /** Whether a cell of it was met. */
  get isBegun(): boolean {
    return this.#columns.size > 0;
  }

  /** As a position keeps it. */
  kept(): Table {
    return { table: this.#table, from: this.#from, told: [...this.#told], isLong: this.isLong };
  }

  add({ cell, text, unit }: Segment): void {
    if (cell === null) return;
    this.#top ??= cell.row;
    const isHeader = cell.row === this.#top;
    const held = this.#columns.get(cell.column);
    if (held === null || (isHeader && held !== undefined)) return;
    const { kind, says, hidden, machineRead } = unit;
    // A column whose first row says nothing has no header, and begins with what it holds.
    const going: Going = held ?? {
      header: isHeader ? headOf(text.trim(), HEADER_CHARS) : "",
      part: { kind, says, hidden, machineRead },
      first: cell.row,
      last: cell.row,
      filled: 0,
      isDates: true,
      isAmounts: true,
      isNumbers: true,
    };
    this.#columns.set(cell.column, going);
    if (isHeader) return;
    const said = text.trim();
    going.last = cell.row;
    going.filled += 1;
    const isAmount = isWholly(said, this.#matchers.amounts(said));
    going.isDates &&= isWholly(said, this.#matchers.dates(said));
    going.isAmounts &&= isAmount;
    going.isNumbers &&= isAmount || PLAIN_NUMBER.test(said);
    if (!going.isDates && !going.isNumbers) this.#columns.set(cell.column, null);
  }

  /** What a column holds from end to end, `null` for neither, and for every one of a table that is too long. */
  held(column: number): ColumnHeld | null {
    const going = this.isLong ? null : (this.#columns.get(column) ?? null);
    if (going === null || going.filled === 0) return null;
    const { header } = going;
    const isMoney = going.isAmounts || (going.isNumbers && this.#currency.some((sign) => sign.test(header)));
    if (!going.isDates && !isMoney) return null;
    return {
      holds: going.isDates ? "dates" : "money",
      table: this.#table,
      column,
      header: header === "" ? null : header,
      rows: going.filled,
      place: columnPlace(this.#table, column, going),
      part: going.part,
    };
  }

  /** Whether a column is given now for the first time. */
  isNews(column: number): boolean {
    const isNew = !this.#told.has(column);
    this.#told.add(column);
    return isNew;
  }
}

const isWholly = (text: string, found: readonly { readonly start: number; readonly end: number }[]): boolean => {
  const [only] = found;
  return only !== undefined && found.length === 1 && only.start === 0 && only.end === text.length;
};

const SHEET = "sheet ";
const TABLE = "table ";

/** The place of a column: its range of a sheet, or, in a word-processing document, whose extents name no column, the
 *  table. */
function columnPlace(of: string, column: number, { first, last }: Going): Extent {
  if (of.startsWith(SHEET)) {
    const sheet = of.slice(SHEET.length);
    const name = columnName(column);
    const range = `${name}${first}:${name}${last}`;
    return { kind: "sheet-range", sheet, range, ref: `${sheet}!${range}` };
  }
  const number = Number(of.slice(TABLE.length));
  return { kind: "doc-table", table: number, ref: `table ${number + 1}` };
}
