// What a spreadsheet reader gives for each cell it walks, whatever the format: its address, its text and kind as the
// file stores them, its formula, and why its text is undetermined. The readers call `onCell` in the sheet's order.

import type { CellKind, CellUndeterminedCode, HiddenPart, SheetState } from "../contract.ts";

/** One cell that holds a value or a formula. */
export type WalkedCell = {
  readonly row: number;
  readonly column: number;
  /** The text a reading gives: the stored value, a date as ISO, a boolean as `TRUE` or `FALSE`; null when
   * undetermined. For a formula cell, its cached value. */
  readonly text: string | null;
  readonly kind: CellKind | null;
  readonly stored: string | null;
  /** Whether the file stores the value as text. */
  readonly asText: boolean;
  readonly formula: string | null;
  readonly array: string | null;
  readonly undetermined: CellUndeterminedCode | null;
};

/** A run of hidden rows or columns of a sheet, 1-based and inclusive. */
export type HiddenRun = { readonly what: "rows" | "columns"; readonly first: number; readonly last: number };

/** Makes runs of the hidden rows and columns of a sheet, the rows told in order and so the columns, those that adjoin one
 * run. `begins` is given each as it begins, and a run goes on until the next one of its kind does. */
export class HiddenRuns {
  private readonly begins: (run: HiddenRun) => void;
  private readonly going = new Map<HiddenRun["what"], { readonly first: number; last: number }>();
  constructor(begins: (run: HiddenRun) => void) {
    this.begins = begins;
  }
  add(what: HiddenRun["what"], first: number, last: number): void {
    const going = this.going.get(what);
    if (going !== undefined && going.last + 1 === first) {
      going.last = last;
      return;
    }
    const run = { what, first, last };
    this.going.set(what, run);
    this.begins(run);
  }
}

/** What of a sheet is hidden: the sheet itself, then its runs. */
export const hiddenParts = ({ name, state }: SheetState, runs: readonly HiddenRun[]): readonly HiddenPart[] => [
  ...(state === "visible" ? [] : [{ sheet: name, what: "sheet", state } as const]),
  ...runs.map((run) => ({ sheet: name, ...run })),
];

/** What a sheet's walk found besides its cells: its hidden runs, how many hidden rows and columns have no place that can
 * be told, and its part's root element (an XLSX macro sheet's is `macrosheet`). */
export type SheetWalk = { readonly hidden: readonly HiddenRun[]; readonly untold: number; readonly root: string };

/** The functions whose value changes without their inputs changing; a formula that calls one is volatile. */
const VOLATILE = /(?:^|[^A-Za-z0-9_.])(?:NOW|TODAY|RAND|RANDBETWEEN|RANDARRAY|OFFSET|INDIRECT|INFO|CELL)\s*\(/i;

/** Whether a formula calls a volatile function, outside its string literals. */
export function isVolatile(formula: string): boolean {
  return VOLATILE.test(formula.replace(/"(?:[^"]|"")*"/g, '""'));
}

/** An array formula's range on a sheet, with its formula: rows `r1..r2`, columns `c1..c2`, inclusive. */
export type ArrayRange = {
  readonly ref: string;
  readonly formula: string;
  readonly r1: number;
  readonly c1: number;
  readonly r2: number;
  readonly c2: number;
};

/**
 * The array formulas of one sheet walked in row and column order, so each later cell finds the array it lies in by a
 * binary search, at a cost that does not grow with the number of arrays seen. The ranges are kept sorted by their
 * first column and never overlap; an array whose last row is behind the walk is dropped when it is next met, so at
 * most one range a column is held.
 */
export class ArrayIndex {
  private readonly ranges: ArrayRange[] = [];

  // The index of the first range whose first column is past `column`.
  private after(column: number): number {
    let lo = 0;
    let hi = this.ranges.length;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if ((this.ranges[mid]?.c1 ?? 0) <= column) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  /** Adds an array whose first row is the walk's row; false when it overlaps an array still in reach, which a sheet
   * never holds. */
  add(a: ArrayRange): boolean {
    let at = this.after(a.c1);
    const left = this.ranges[at - 1];
    if (left !== undefined && left.c2 >= a.c1) {
      if (left.r2 >= a.r1) return false;
      this.ranges.splice(at - 1, 1);
      at--;
    }
    while (at < this.ranges.length) {
      const right = this.ranges[at];
      if (right === undefined || right.c1 > a.c2) break;
      if (right.r2 >= a.r1) return false;
      this.ranges.splice(at, 1);
    }
    this.ranges.splice(at, 0, a);
    return true;
  }

  /** The array holding the cell, or null. */
  find(row: number, column: number): ArrayRange | null {
    const at = this.after(column) - 1;
    const a = this.ranges[at];
    if (a === undefined || column > a.c2) return null;
    if (row > a.r2) {
      this.ranges.splice(at, 1);
      return null;
    }
    return row >= a.r1 ? a : null;
  }
}
