// The cells of a sheet, cut out of the rows of text a reader gave: a line a row, its cells told apart by a tab. Pure.
import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type { UnitKept } from "./held.ts";
import { cellsOf } from "./places.ts";

/** Whether the text of one block of rows, given in runs, has every run of it: one that showed nothing was left out. */
const isUnbroken = (runs: readonly UnitKept[]): boolean =>
  runs.every(({ place }, i) => ((place as SheetRangeExtent).run ?? 0) === i);

/** The text of a block of rows, each row's under its number: a break inside a cell doesn't end its row. `null` where the
 *  lines can't be told apart by row. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
function rowsOf(runs: readonly UnitKept[]): ReadonlyMap<number, string> | null {
  if (!isUnbroken(runs) || runs.some(({ lineRows }) => lineRows === null)) return null;
  const lines = runs
    .map(({ text }) => text)
    .join("")
    .split("\n");
  // A run begins inside the line that the run before it ended in.
  const numbers = runs.flatMap(({ lineRows }, i) => (i === 0 ? (lineRows ?? []) : (lineRows ?? []).slice(1)));
  if (lines.length !== numbers.length) return null;
  const rows = new Map<number, string>();
  for (const [i, line] of lines.entries()) {
    const row = numbers[i] as number;
    const before = rows.get(row);
    rows.set(row, before === undefined ? line : `${before}\n${line}`);
  }
  return rows;
}
const lettersOf = (column: number): string =>
  column < 1 ? "" : `${lettersOf(Math.floor((column - 1) / 26))}${String.fromCharCode(65 + ((column - 1) % 26))}`;

/** What stands at a place of a sheet in one block of its rows: where, and the text there, empty where the cells are.
 *  `null` where the block can't be cut, or the place holds all of it. */
export function cut(
  runs: readonly UnitKept[],
  place: Extent,
): { readonly place: Extent; readonly text: string } | null {
  const block = runs[0]?.place as SheetRangeExtent;
  const [of, at] = [cellsOf(block), cellsOf(place)];
  if (of === null || at === null) return null;
  const [left, top, right, bottom] = [
    Math.max(of[0], at[0]),
    Math.max(of[1], at[1]),
    Math.min(of[2], at[2]),
    Math.min(of[3], at[3]),
  ];
  if (left === of[0] && top === of[1] && right === of[2] && bottom === of[3]) return null;
  const rows = rowsOf(runs);
  if (rows === null) return null;
  const lines: string[] = [];
  for (const [row, line] of rows) {
    if (row < top || row >= bottom) continue;
    const cells = line.split("\t").slice(left - of[0], right - of[0]);
    while (cells.at(-1) === "") cells.pop();
    if (cells.length > 0) lines.push(cells.join("\t"));
  }
  const { sheet } = block;
  const [first, last] = [`${lettersOf(left)}${top}`, `${lettersOf(right - 1)}${bottom - 1}`];
  const text = lines.join("\n");
  if (place.kind === "sheet-cell")
    return { place: { kind: "sheet-cell", ref: `${sheet}!${first}`, sheet, cell: first }, text };
  const range = first === last ? first : `${first}:${last}`;
  return { place: { kind: "sheet-range", ref: `${sheet}!${range}`, sheet, range }, text };
}
