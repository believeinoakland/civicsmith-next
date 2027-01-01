// A1 notation: a cell and a range of a sheet or a table, as they are written and where they stand.

/** One cell: up to three column letters and seven row digits, each half optionally fixed with `$`. The bounds are of
 *  shape, not of any one format's grid, which `checkExtentBounds` reads from the record. */
const A1_CELL = /^\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6}$/;
const A1_RANGE = /^\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6}(:\$?[A-Za-z]{1,3}\$?[1-9][0-9]{0,6})?$/;

/** A cell's place, both halves counted from one. */
export interface CellAt {
  readonly row: number;
  readonly col: number;
}

/** The cells a range names, its corners ordered. */
export interface Corners {
  readonly r0: number;
  readonly c0: number;
  readonly r1: number;
  readonly c1: number;
}

export const isCell = (value: unknown): value is string => typeof value === "string" && A1_CELL.test(value.trim());
export const isRange = (value: unknown): value is string => typeof value === "string" && A1_RANGE.test(value.trim());

/** A cell's row and column, or null where it is not A1 notation. The column is bijective base 26 (Z is 26, AA 27):
 *  there is no zero digit. */
export function cellAt(value: unknown): CellAt | null {
  if (!isCell(value)) return null;
  const bare = value.trim().replace(/\$/g, "").toUpperCase();
  const found = /^([A-Z]+)([0-9]+)$/.exec(bare);
  if (found === null) return null;
  let col = 0;
  for (const ch of found[1] ?? "") col = col * 26 + (ch.charCodeAt(0) - 64);
  return { row: Number(found[2]), col };
}

/** A range's corners, ordered, or null where it is not A1 notation; one cell is a one-cell range. */
export function rangeCorners(value: unknown): Corners | null {
  if (!isRange(value)) return null;
  const [a = "", b = a] = value.trim().split(":");
  const p = cellAt(a);
  const q = cellAt(b);
  if (p === null || q === null) return null;
  return {
    r0: Math.min(p.row, q.row),
    c0: Math.min(p.col, q.col),
    r1: Math.max(p.row, q.row),
    c1: Math.max(p.col, q.col),
  };
}

/** The letters of a column by its number, from one. */
export function letters(col: number): string {
  let out = "";
  for (let c = col; c > 0; c = Math.floor((c - 1) / 26)) out = String.fromCharCode(65 + ((c - 1) % 26)) + out;
  return out;
}

export const canonicalCell = (value: unknown): string | null =>
  isCell(value) ? value.trim().replace(/\$/g, "").toUpperCase() : null;

export function canonicalRange(value: unknown): string | null {
  const k = rangeCorners(value);
  return k === null ? null : `${letters(k.c0)}${k.r0}:${letters(k.c1)}${k.r1}`;
}
