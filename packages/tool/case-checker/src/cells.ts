// A workbook's cells against their source: ranges in A1 form, and two cells compared.

import { compareDecimals, type Figure, parseDecimal, parseFigure, type TableField } from "@civicsmith/found-calc";
import type { JsonValue } from "@civicsmith/kernel-grammar";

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

/** What a cell is tied to: a table's cell, with its field, or a figure. */
export type Source = { readonly value: JsonValue | Figure; readonly field: TableField | null };

const isFigure = (value: unknown): value is Figure =>
  typeof value === "object" && value !== null && "precision" in value && ("value" in value || "low" in value);

/** The most characters a figure is read from. */
const FIGURE_LENGTH = 1000;
function figureIn(text: string): Figure | null {
  const read = text.length > FIGURE_LENGTH ? null : parseFigure(text.trim());
  return read?.ok ? read : null;
}

const isRange = (figure: Figure): figure is Extract<Figure, { precision: "range" }> => figure.precision === "range";
const isApproximate = (figure: Figure): boolean =>
  isRange(figure) ? figure.approximate === true : figure.precision === "approximate";
const isRounded = (figure: Figure): boolean =>
  isRange(figure)
    ? figure.lowPrecision === "rounded" || figure.highPrecision === "rounded"
    : figure.precision === "rounded";

/** Whether two figures stand for the same number, or for a range with the same ends. */
function sameNumbers(a: Figure, b: Figure): boolean {
  const ends = (figure: Figure): readonly string[] =>
    isRange(figure) ? [figure.low, figure.high] : [`${figure.sign === "-" ? "-" : ""}${figure.value}`];
  const [these, those] = [ends(a), ends(b)];
  return (
    these.length === those.length &&
    these.every((end, place) => {
      const [one, other] = [parseDecimal(end), parseDecimal(those[place] as string)];
      return one !== null && other !== null && compareDecimals(one, other) === 0;
    })
  );
}

/** Whether all a figure says beside its number, another says too: its unit and currency, and that it is not exact. */
const saysToo = (said: Figure, by: Figure): boolean =>
  (said.unit === undefined || said.unit === by.unit) &&
  (said.currency === undefined || said.currency === by.currency) &&
  (!isApproximate(said) || isApproximate(by)) &&
  (!isRounded(said) || isRounded(by) || isApproximate(by));

/** A table's cell as text, an empty one as none. */
function textOf(value: JsonValue | Figure): string | null {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  return isFigure(value) ? null : String(value);
}

/** Whether a workbook's cell holds what its source does: numbers by exact decimal value, text exactly. A workbook
 *  keeps a number without its unit, so a bare one is its source's by its value; what a cell does state beside its
 *  number, another currency or that it is a percentage or approximate, must be its source's. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
export function sameCell(held: string, { value, field }: Source): boolean {
  const text = textOf(value);
  if (held === text) return true;
  const cell = figureIn(held);
  const read = isFigure(value) ? value : text === null ? null : figureIn(text);
  // A text that could be a range, as `10-20` could, is compared as the text it is.
  if (cell === null || read === null || (!isFigure(value) && isRange(read)) || !sameNumbers(cell, read)) return false;
  const { unit, currency } = read.unit === undefined && read.currency === undefined ? (field ?? {}) : read;
  return saysToo(cell, {
    ...read,
    ...(unit === undefined ? {} : { unit }),
    ...(currency === undefined ? {} : { currency }),
  });
}

/** Whether a cell holds what is stated of it, which was read from it: neither may say more than the other. */
export function sameStated(held: string, stated: string): boolean {
  if (held === stated) return true;
  const [a, b] = [figureIn(held), figureIn(stated)];
  return a !== null && b !== null && !isRange(a) && sameNumbers(a, b) && saysToo(a, b) && saysToo(b, a);
}
