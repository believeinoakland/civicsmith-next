// A workbook's cells: ranges in A1 form.

export type Rect = { readonly top: number; readonly left: number; readonly bottom: number; readonly right: number };

/** The rows and the columns a sheet can have. */
const [ROWS, COLUMNS] = [1_048_576, 16_384];

function cellAt(address: string): { readonly row: number; readonly column: number } | null {
  const read = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/.exec(address.trim().toUpperCase());
  if (read === null) return null;
  let column = 0;
  for (const letter of read[1] as string) column = column * 26 + (letter.charCodeAt(0) - 64);
  const row = Number(read[2]);
  return row > ROWS || column > COLUMNS ? null : { row, column };
}

/** The rectangle a cell or a range names, or `null` where it is neither, or is off any sheet. */
export function rectOf(range: string): Rect | null {
  const [from = "", to = from, ...more] = range.split(":");
  const [first, last] = [cellAt(from), cellAt(to)];
  if (first === null || last === null || more.length > 0) return null;
  return {
    top: Math.min(first.row, last.row),
    left: Math.min(first.column, last.column),
    bottom: Math.max(first.row, last.row),
    right: Math.max(first.column, last.column),
  };
}

export function addressOf(row: number, column: number): string {
  let letters = "";
  for (let left = column; left > 0; left = Math.floor((left - 1) / 26))
    letters = String.fromCharCode(65 + ((left - 1) % 26)) + letters;
  return `${letters}${row}`;
}
