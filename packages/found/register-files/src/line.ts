// A line of a kept file.

/** Writes a cell so that a reader of delimited text gives back the same: in quotation marks where it holds what parts
 *  cells or lines, or a byte-order mark, which at a file's beginning would be taken for the file's own. */
const written = (cell: string): string => (/[",\r\n\ufeff]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);

export function writeLine(cells: readonly string[]): string {
  const [only = ""] = cells;
  // A line of nothing but blanks would be no row.
  if (cells.length < 2 && only.trim() === "") return `"${only.replaceAll('"', '""')}"\n`;
  return `${cells.map(written).join(",")}\n`;
}
