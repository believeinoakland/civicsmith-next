// A workbook's bound cells against their source: ranges in A1 form, and two cells compared.

import { compareDecimals, type Figure, parseDecimal, parseFigure } from "@civicsmith/found-calc";
import type { JsonValue } from "@civicsmith/kernel-grammar";

export type Rect = { readonly top: number; readonly left: number; readonly bottom: number; readonly right: number };

function cellAt(address: string): { readonly row: number; readonly column: number } | null {
  const read = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/.exec(address.trim().toUpperCase());
  if (read === null) return null;
  let column = 0;
  for (const letter of read[1] as string) column = column * 26 + (letter.charCodeAt(0) - 64);
  return { row: Number(read[2]), column };
}

/** The rectangle a cell or a range names, or `null` where it is neither. */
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

/** A figure as the cell tied to it holds it. */
export const figureText = (figure: Figure): string =>
  "value" in figure ? `${figure.sign === "-" ? "-" : ""}${figure.value}` : `${figure.low}`;

const isFigure = (value: unknown): value is Figure =>
  typeof value === "object" && value !== null && "precision" in value && ("value" in value || "low" in value);

/** A table's cell as text, an empty one as none. */
export function cellText(value: JsonValue): string {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return isFigure(value) ? figureText(value) : String(value);
}

/** A cell's exact decimal value, where it reads as one single figure. */
function decimalOf(cell: string): ReturnType<typeof parseDecimal> {
  const figure = parseFigure(cell.trim());
  return !figure.ok || figure.precision === "range" ? null : parseDecimal(figureText(figure));
}

/** Whether two cells hold one value: numbers by exact decimal value, text exactly. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
export function sameCell(held: string, source: string): boolean {
  if (held === source) return true;
  const [a, b] = [decimalOf(held), decimalOf(source)];
  return a !== null && b !== null && compareDecimals(a, b) === 0;
}
