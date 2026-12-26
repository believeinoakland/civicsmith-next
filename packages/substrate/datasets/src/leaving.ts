// What is left out of a declared table's cells before it is held: a telephone number and a street address, a mark in the
// place of each. Which cells are kept, replaced whole or searched is judged here and nowhere else; what finds a contact
// is `found/jurisdictions`', and what a heading names `found/register-files`'.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { ADDRESS_LEFT_OUT, contactCutter, hasLeftOut, PHONE_LEFT_OUT } from "@civicsmith/found-jurisdictions";
import { headingReads } from "@civicsmith/found-register-files";
import type { Column, TableLeftOut, TableRow } from "../contract.ts";

/** What a cell's file says of it, beside its text, a number that a workbook stores being written in plain digits. */
type CellRead = {
  /** Whether it reads as its column's type. */
  readonly isOfType: boolean;
  /** Whether a workbook stores it as a number, a day or a yes-or-no. */
  readonly isStoredTyped: boolean;
};

type Leaving = {
  /** Whether a street could be told at all under the profiles. */
  readonly streetsSought: boolean;
  /** For each column, what a cell of it is held as where something is left out of it; `null` where nothing is. */
  readonly columns: readonly ((cell: string, read: CellRead) => string | null)[];
};

/** What is left out of the cells of each column, under the active profiles. A column whose contacts a member says are
 *  nobody's is kept. Under a heading that names an address, and in a text column under one that names a telephone
 *  number, the whole cell goes. A cell that reads as its column's type is kept in any other column of numbers, days or
 *  yes-and-no, but under a heading that names a telephone number; and in one of text a cell that a workbook stores as
 *  one of these. Any other cell is searched. An empty cell stays empty. One that something was left out of before it came
 *  here, as in a file made from a table held, is as one that something is left out of now. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function leavingOf({ view }: Jurisdiction, columns: readonly Column[]): Leaving {
  const cutter = contactCutter(view);
  const searched = (cell: string) => {
    const cut = cutter.cut(cell);
    return cut === cell ? null : cut;
  };
  const orAsLeft = (cell: string) => (hasLeftOut(cell) ? cell : null);
  return {
    streetsSought: cutter.readsStreets,
    columns: columns.map(({ name, type, contacts }) => {
      if (contacts !== undefined) return orAsLeft;
      const heading = headingReads(view, name);
      const whole = heading === "address" ? ADDRESS_LEFT_OUT : PHONE_LEFT_OUT;
      if (heading === "address" || (heading === "phone" && type === "string"))
        return (cell) => (cell.trim() === "" ? null : whole);
      if (type === "string")
        return (cell, { isStoredTyped }) => (isStoredTyped ? null : (searched(cell) ?? orAsLeft(cell)));
      return (cell, { isOfType }) => (isOfType && heading === null ? null : (searched(cell) ?? orAsLeft(cell)));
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
