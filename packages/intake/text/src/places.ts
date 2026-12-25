// Places in a document, one against another. Pure.
import type { HiddenPart } from "@civicsmith/found-formats";
import { type Extent, extentRelation, type Rect, type SheetFacts } from "@civicsmith/found-passages";

/** The page a place is on, `null` for one of a document without pages. */
export const pageOf = (place: Extent): number | null =>
  place.kind === "pdf-page" || place.kind === "image" ? (place.page ?? null) : null;
const rectOf = (place: Extent): Rect | null =>
  place.kind === "pdf-page" || place.kind === "image" ? (place.rect ?? null) : null;
/** How far into its document a place is, where a number of its own says so. */
export const ordinal = (place: Extent): number | null =>
  place.kind === "doc-para" ? place.para : place.kind === "slide-shape" ? place.slide : null;
export const sheetOf = (place: Extent): string | null =>
  place.kind === "sheet-cell" || place.kind === "sheet-range" ? place.sheet : null;

/** Whether two rectangles share more than an edge. */
export function overlap(a: Rect, b: Rect): boolean {
  const meet = (from: 0 | 1, to: 2 | 3) =>
    Math.max(Math.min(a[from], a[to]), Math.min(b[from], b[to])) <
    Math.min(Math.max(a[from], a[to]), Math.max(b[from], b[to]));
  return meet(0, 2) && meet(1, 3);
}
/** The cells of a sheet a place covers, as a rectangle whose far edges are past the last. */
export const cellsOf = (place: Extent): Rect | null =>
  place.kind === "sheet-cell" ? gridOf(place.cell) : place.kind === "sheet-range" ? gridOf(place.range) : null;
function gridOf(written: string): Rect {
  const corners = written.replaceAll("$", "").toUpperCase().split(":");
  const at = [corners[0], corners.at(-1)].map((cell = "") => {
    const [, letters = "", row = ""] = /^([A-Z]+)(\d+)$/.exec(cell) ?? [];
    return { column: [...letters].reduce((sum, letter) => sum * 26 + letter.charCodeAt(0) - 64, 0), row: Number(row) };
  });
  const [columns, rows] = [at.map(({ column }) => column), at.map(({ row }) => row)];
  return [Math.min(...columns), Math.min(...rows), Math.max(...columns) + 1, Math.max(...rows) + 1];
}
/** The letters of a column by its number, from 1. */
const columnName = (column: number): string =>
  column <= 26
    ? String.fromCharCode(64 + column)
    : columnName(Math.floor((column - 1) / 26)) + columnName(((column - 1) % 26) + 1);
/** Where a part that a workbook hides lies: its sheet as far as it is used, or, of one that holds nothing, as far as its
 *  format goes, where that is fixed, and else its first cells. No place names a whole sheet, row or column, so what it is
 *  read as does. */
export function placeOfHidden(part: HiddenPart, facts: SheetFacts | null): Extent {
  const { sheet } = part;
  const used = facts?.usedRange == null ? null : gridOf(facts.usedRange);
  const columns = used === null ? (facts?.formatColumns ?? 1) : used[2] - 1;
  const rows = used === null ? (facts?.formatRows ?? 1) : used[3] - 1;
  const at = (range: string, ref: string): Extent => ({ kind: "sheet-range", ref, sheet, range });
  if (part.what === "sheet") return at(`A1:${columnName(columns)}${rows}`, sheet);
  const { first, last } = part;
  if (part.what === "rows") return at(`A${first}:${columnName(columns)}${last}`, `${sheet}!${first}:${last}`);
  const [from, to] = [columnName(first), columnName(last)];
  return at(`${from}1:${to}${rows}`, `${sheet}!${from}:${to}`);
}

/** Whether two places of one document share any of it. `extentRelation` tells of one inside another alone, and says of
 *  two that overlap, and of a picture and the page it is on, what it says of two apart. */
export function meets(one: Extent, other: Extent): boolean {
  if (extentRelation(one, other) !== "disjoint") return true;
  const page = pageOf(one);
  if (page !== null && page === pageOf(other)) {
    const [a, b] = [rectOf(one), rectOf(other)];
    return a === null || b === null || overlap(a, b);
  }
  const [a, b] = [cellsOf(one), cellsOf(other)];
  return sheetOf(one) === sheetOf(other) && a !== null && b !== null && overlap(a, b);
}
/** Whether all of one place comes before another in its document, by their numbers or their rows; `null` for two that
 *  neither tells apart. */
export function comesBefore(one: Extent, other: Extent): boolean | null {
  const [a, b] = [ordinal(one), ordinal(other)];
  if (one.kind === other.kind && a !== null && b !== null) return a < b;
  const [here, there] = [cellsOf(one), cellsOf(other)];
  if (here !== null && there !== null) return sheetOf(one) === sheetOf(other) ? here[3] <= there[1] : null;
  if (one.kind !== "doc-table" || other.kind !== "doc-table") return null;
  if (one.table !== other.table) return one.table < other.table;
  if (one.cell === undefined || other.cell === undefined) return false;
  const [from, to] = [gridOf(one.cell), gridOf(other.cell)];
  return from[1] < to[1] || (from[1] === to[1] && from[0] < to[0]);
}
/** Whether an element of a part is a run of another, by the name its reader gives a run. */
export const isRunOf = (whole: string, element: string): boolean => element.startsWith(`${whole}, part `);
