// A1 addresses on a sheet's grid. The grid is the spreadsheet formats' own: 1,048,576 rows, and the columns
// `found/runtime-limits` states for a sheet.

import { boundOf } from "@civicsmith/found-runtime-limits";

/** The rows of a sheet's grid. */
export const GRID_ROWS = 1_048_576;
/** The columns of a sheet's grid (XFD). */
export const GRID_COLUMNS = boundOf("sheet", "columns");

/** 1 → A, 27 → AA: bijective base 26, with no zero digit. */
export function columnLetters(n: number): string {
  let out = "";
  for (let c = n; c > 0; c = Math.floor((c - 1) / 26)) out = String.fromCharCode(65 + ((c - 1) % 26)) + out;
  return out;
}

/** A → 1, AA → 27, for one to three letters; null for anything else or a column past the grid. */
export function columnNumber(letters: string): number | null {
  if (!/^[A-Za-z]{1,3}$/.test(letters)) return null;
  let n = 0;
  for (const ch of letters.toUpperCase()) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n <= GRID_COLUMNS ? n : null;
}

/** A cell's A1 name. */
export const cellName = (row: number, column: number): string => `${columnLetters(column)}${row}`;

/** One A1 corner (`B14`, `$B$14`, `b14`) on the grid, or null. A row of 0 or with a leading zero is not one. */
export function corner(text: string): { readonly row: number; readonly column: number } | null {
  const m = /^\$?([A-Za-z]{1,3})\$?([1-9][0-9]{0,6})$/.exec(text.trim());
  if (!m || m[1] === undefined || m[2] === undefined) return null;
  const column = columnNumber(m[1]);
  const row = Number(m[2]);
  return column !== null && row <= GRID_ROWS ? { row, column } : null;
}

/** A rectangle: its first and last rows and columns, inclusive. */
export type Rect = { readonly r1: number; readonly c1: number; readonly r2: number; readonly c2: number };

/** An A1 range (`A1:C10`, or one cell) on the grid, its corners in either order, or null. */
export function range(text: string): Rect | null {
  const parts = text.split(":");
  if (parts.length > 2 || parts[0] === undefined) return null;
  const a = corner(parts[0]);
  const b = parts[1] === undefined ? a : corner(parts[1]);
  if (!a || !b) return null;
  return {
    r1: Math.min(a.row, b.row),
    c1: Math.min(a.column, b.column),
    r2: Math.max(a.row, b.row),
    c2: Math.max(a.column, b.column),
  };
}
