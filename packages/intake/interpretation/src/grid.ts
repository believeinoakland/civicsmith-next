// A1 notation, as the places of a sheet and of a table write it.

/** A range's corners, counted from 1. */
export type Corners = {
  readonly top: number;
  readonly left: number;
  readonly bottom: number;
  readonly right: number;
};
/** A cell by its address. */
export const cellOf = (cell: string): { readonly row: number; readonly column: number } => {
  const [, letters = "", digits = ""] = /^\$?([A-Za-z]{1,7})\$?([0-9]{1,10})$/.exec(cell.trim()) ?? [];
  let column = 0;
  for (const letter of letters.toUpperCase()) column = column * 26 + (letter.charCodeAt(0) - 64);
  return { row: Number(digits), column };
};
/** A cell's address, by its row and column from 1. */
export function addressOf(row: number, column: number): string {
  let letters = "";
  for (let left = column; left > 0; left = Math.floor((left - 1) / 26))
    letters = String.fromCharCode(65 + ((left - 1) % 26)) + letters;
  return `${letters}${row}`;
}
/** The corners of a range that `found/passages` read, or of one cell. */
export function cornersOf(range: string): Corners {
  const [first = "", second = first] = range.split(":");
  const [a, b] = [cellOf(first), cellOf(second)];
  return {
    top: Math.min(a.row, b.row),
    left: Math.min(a.column, b.column),
    bottom: Math.max(a.row, b.row),
    right: Math.max(a.column, b.column),
  };
}
export const isWithin = ({ top, left, bottom, right }: Corners, row: number, column: number): boolean =>
  row >= top && row <= bottom && column >= left && column <= right;
