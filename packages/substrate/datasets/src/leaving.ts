// What is left out of a declared table's cells and headings, and of the name of its sheet, before it is held: a telephone
// number and a street address, a mark in the place of each. Which cells are kept, replaced whole or searched is judged
// here and nowhere else; what finds a contact is `found/jurisdictions`', and what a heading names `found/register-files`'.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import {
  ADDRESS_LEFT_OUT,
  contactCutter,
  hasLeftOut,
  headingLabel,
  PHONE_LEFT_OUT,
  telephoneHeadings,
} from "@civicsmith/found-jurisdictions";
import { headingReads } from "@civicsmith/found-register-files";
import type { Column, TableLeftOut, TableRow } from "../contract.ts";

/** What a cell's file says of it, beside its text, a number that a workbook stores being written in plain digits. */
type CellRead = {
  /** Whether it reads as its column's type. */
  readonly isOfType: boolean;
  /** Whether a workbook stores it as a number, a day or a yes-or-no. */
  readonly isStoredTyped: boolean;
  /** What a cell of its row that names its kind says of it (`besideOf`). */
  readonly beside: string;
};

type Leaving = {
  /** Whether a street could be told at all under the profiles. */
  readonly streetsSought: boolean;
  /** For a row, what a cell of it that names a value's kind says of the cell in a column: the words to read before that
   *  one, which say that it is a telephone number, or none. */
  readonly besideOf: (row: readonly (string | null)[]) => (column: number) => string;
  /** For each column, what a cell of it is held as where something is left out of it; `null` where nothing is. */
  readonly columns: readonly ((cell: string, read: CellRead) => string | null)[];
};

/** What the name of a sheet is held and shown as: the name, searched as a cell of text is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const sheetCut = ({ view }: Jurisdiction, sheet: string): string => contactCutter(view).cut(sheet);

/** The place, from 0, of the sheet that a name is of: the one that has it in the file; else the only one held under it,
 *  something being left out of its own; `-1` where there is none, or more than one. */
export function sheetPlace(jurisdiction: Jurisdiction, sheets: readonly string[], named: string): number {
  const own = sheets.indexOf(named);
  if (own !== -1 || !hasLeftOut(named)) return own;
  const { cut } = contactCutter(jurisdiction.view);
  const alike = sheets.flatMap((sheet, place) => (cut(sheet) === named ? [place] : []));
  return alike.length === 1 ? (alike[0] as number) : -1;
}

/** What the headings of a table are held as: each searched as a cell of text is, but one of a column whose contacts a
 *  member says are nobody's; and where that leaves two alike, with the heading's place after it. The file's own first row
 *  is known by the same. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function headingsHeld(
  { view }: Jurisdiction,
  names: readonly string[],
  columns: readonly Pick<Column, "contacts">[],
): readonly string[] {
  const { cut } = contactCutter(view);
  const cuts = names.map((name, k) => (columns[k]?.contacts === undefined ? cut(name) : name));
  return names.map((name, k) => {
    const left = cuts[k] as string;
    return left === name || cuts.indexOf(left) === cuts.lastIndexOf(left) ? left : `${left} (${k + 1})`;
  });
}

/** What of a heading may say something of its column: its words but for the marks in it. */
const unmarked = (heading: string): string => heading.replaceAll(PHONE_LEFT_OUT, " ").replaceAll(ADDRESS_LEFT_OUT, " ");

/** What is left out of the cells of each column, under the active profiles. A column whose contacts a member says are
 *  nobody's is kept. Under a heading that names an address, and in a text column under one that names a telephone
 *  number, the whole cell goes. A cell that reads as its column's type is kept in any other column of numbers, days or
 *  yes-and-no, but under a heading that names a telephone number; and in one of text a cell that a workbook stores as
 *  one of these. Any other cell is searched, by itself and, but for one of numbers or days under a heading that names a
 *  telephone number, with its heading before it and then with what a cell of its row that names its kind says of it, "Home
 *  phone" under "Kind" beside "5550142" under "Value". An empty cell stays empty. One that something was left out of
 *  before it came here, as in a file made from a table held, is as one that something is left out of now. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function leavingOf({ view }: Jurisdiction, columns: readonly Column[]): Leaving {
  const cutter = contactCutter(view);
  const searched = (cell: string, ...labels: readonly string[]) => {
    const cut = labels.reduce((own, label) => {
      const under = label === "" ? own : cutter.cut(label + own);
      return under.startsWith(label) ? under.slice(label.length) : own;
    }, cutter.cut(cell));
    return cut === cell ? null : cut;
  };
  const inRows = telephoneHeadings(view).inRows(new Map(columns.map(({ name }, k) => [k, unmarked(name)])));
  const orAsLeft = (cell: string) => (hasLeftOut(cell) ? cell : null);
  return {
    streetsSought: cutter.readsStreets,
    besideOf: (row) => {
      if (inRows === null) return () => "";
      const cells = new Map(row.map((cell, k) => [k, cell ?? ""]));
      return (column) => inRows(cells, column);
    },
    columns: columns.map(({ name, type, contacts }) => {
      if (contacts !== undefined) return orAsLeft;
      const heading = headingReads(view, unmarked(name));
      const label = headingLabel(unmarked(name));
      const whole = heading === "address" ? ADDRESS_LEFT_OUT : PHONE_LEFT_OUT;
      if (heading === "address" || (heading === "phone" && type === "string"))
        return (cell) => (cell.trim() === "" ? null : whole);
      if (type === "string")
        return (cell, { isStoredTyped, beside }) =>
          isStoredTyped ? null : (searched(cell, label, beside) ?? orAsLeft(cell));
      return (cell, { isOfType, beside }) => {
        if (isOfType && heading === null) return null;
        return (isOfType ? searched(cell) : searched(cell, label, beside)) ?? orAsLeft(cell);
      };
    }),
  };
}

/** How many cells of each column something was left out of, in the columns' order, by the marks the rows hold: so every
 *  declaration of the same rows tells the same. */
export function leftOutOf(columns: readonly Column[], rows: readonly TableRow[], streetsSought: boolean): TableLeftOut {
  const cells = columns.map(({ name }, k) => ({
    column: name,
    count: rows.filter((row) => hasLeftOut(row.cells[k] ?? "")).length,
  }));
  return { cells: cells.filter(({ count }) => count > 0), streetsSought };
}

/** What a held cell gives whatever reads it as a value: its text; or `null` for an empty one, and for one that something
 *  was left out of, whose rest is no value and is never matched, resolved or written. */
// canon:w57fr8 — A table is held as canonical bytes with its schema and declared header, identified by their fingerprint
export const valueIn = (cell: string | null | undefined): string | null =>
  cell === null || cell === undefined || hasLeftOut(cell) ? null : cell;
