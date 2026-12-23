// A spreadsheet's cell against what it is tied to, or what is stated of it.
import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { CellSource, Figure, TableField } from "../contract.ts";
import { compareDecimals, parseDecimal } from "./decimal.ts";
import { type Marks, marksOf, numberText } from "./locale.ts";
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

// A field's marks, kept for as long as its table is, since one field is asked of for each of its cells.
const marksByField = new WeakMap<TableField, Marks | null>();
function marksFor(field: TableField | null): Marks | null {
  if (field?.locale === undefined) return null;
  let marks = marksByField.get(field);
  if (marks === undefined) {
    marks = marksOf(field.locale);
    marksByField.set(field, marks);
  }
  return marks;
}

/** A figure as its text is read with a locale's marks, or with none stated; `null` where it doesn't read, or two
 *  locales would read it differently. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
function figureWritten(text: string, marks: Marks | null): Figure | null {
  if (text.length > FIGURE_LENGTH) return null;
  const read = numberText(text, marks);
  return read === null || read === "locale_ambiguous" ? null : figureIn(read);
}

/** A number as a spreadsheet's file holds one, whatever locale its reader sees it in. */
const HELD_NUMBER = /^-?\d+(?:\.\d+)?$/;

/** Whether a workbook's cell holds what its source does. A workbook keeps a number without its unit, so a bare one is
 *  its source's by its value; what a cell does state beside its number, another currency or that it is a percentage or
 *  approximate, must be its source's. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
// canon:xt1he5 — A percentage is never an amount, and a currency mark in a cell wins over its column's
export function sameCell(held: string, { value, field }: CellSource): boolean {
  const text = textOf(value);
  const holdsNumbers = field?.type === "number" || field?.type === "integer";
  if (!isFigure(value) && !holdsNumbers) return held === text;
  const marks = marksFor(field);
  // Where a point groups, a cell that holds the source's own characters may still hold another number.
  if (held === text && marks?.group !== ".") return true;
  const read = isFigure(value)
    ? value
    : typeof value === "number"
      ? figureIn(String(value))
      : text === null
        ? null
        : figureWritten(text, marks);
  // A text that could be a range, as `10-20` could, is compared as the text it is.
  if (read === null || (!isFigure(value) && isRange(read))) return held === text;
  const cell = HELD_NUMBER.test(held.trim()) ? figureIn(held) : figureWritten(held, marks);
  if (cell === null || !sameNumbers(cell, read)) return false;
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
