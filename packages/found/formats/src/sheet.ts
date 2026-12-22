// What a spreadsheet reader gives for each cell it walks, whatever the format: its address, its text and kind as the
// file stores them, its formula, and why its text is undetermined. The readers call `onCell` in the sheet's order.

import type { CellKind, CellUndeterminedCode } from "../contract.ts";

/** One cell that holds a value or a formula. */
export type WalkedCell = {
  readonly row: number;
  readonly column: number;
  /** The text a reading gives: the stored value, a date as ISO, a boolean as `TRUE` or `FALSE`; null when
   * undetermined. For a formula cell, its cached value. */
  readonly text: string | null;
  readonly kind: CellKind | null;
  readonly stored: string | null;
  readonly formula: string | null;
  readonly array: string | null;
  readonly undetermined: CellUndeterminedCode | null;
};

/** A run of hidden rows or columns of a sheet, 1-based and inclusive. */
export type HiddenRun = { readonly what: "rows" | "columns"; readonly first: number; readonly last: number };

/** What a sheet's walk found besides its cells. */
export type SheetWalk = { readonly hidden: readonly HiddenRun[] };

/** The functions whose value changes without their inputs changing; a formula that calls one is volatile. */
const VOLATILE = /(?:^|[^A-Za-z0-9_.])(?:NOW|TODAY|RAND|RANDBETWEEN|RANDARRAY|OFFSET|INDIRECT|INFO|CELL)\s*\(/i;

/** Whether a formula calls a volatile function, outside its string literals. */
export function isVolatile(formula: string): boolean {
  return VOLATILE.test(formula.replace(/"(?:[^"]|"")*"/g, '""'));
}
