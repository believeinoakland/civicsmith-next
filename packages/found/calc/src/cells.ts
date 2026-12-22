// A spreadsheet's cell against what it is tied to, or what is stated of it.
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { CellSource, Figure } from "../contract.ts";
import { compareDecimals, parseDecimal } from "./decimal.ts";
import { parseFigure } from "./parse.ts";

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
export function sameCell(held: string, { value, field }: CellSource): boolean {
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
