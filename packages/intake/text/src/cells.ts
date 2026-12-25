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

/** What stands at a place of a sheet in one block of its rows: a piece for each stretch of rows with words there, one
 *  row after the other, so that each piece's place says which rows they are; none where the cells are empty. `null`
 *  where the block can't be cut, or all of it stands there and in one stretch: it is then given as its units have it. */
export function cut(
  runs: readonly UnitKept[],
  place: Extent,
): readonly { readonly place: Extent; readonly text: string }[] | null {
  const block = runs[0]?.place as SheetRangeExtent;
  const [of, at] = [cellsOf(block), cellsOf(place)];
  if (of === null || at === null) return null;
  const [left, top, right, bottom] = [
    Math.max(of[0], at[0]),
    Math.max(of[1], at[1]),
    Math.min(of[2], at[2]),
    Math.min(of[3], at[3]),
  ];
  const rows = rowsOf(runs);
  if (rows === null) return null;
  const stretches: { readonly from: number; to: number; readonly lines: string[] }[] = [];
  for (const [row, line] of rows) {
    if (row < top || row >= bottom) continue;
    const all = line.split("\t");
    // A tab inside a cell reads as the seam between two: which cells stand at the place can't be told.
    if (all.length > of[2] - of[0]) return null;
    const cells = all.slice(left - of[0], right - of[0]);
    while (cells.at(-1) === "") cells.pop();
    const text = cells.join("\t");
    if (text.trim() === "") continue;
    const last = stretches.at(-1);
    if (last?.to === row - 1) {
      last.to = row;
      last.lines.push(text);
    } else stretches.push({ from: row, to: row, lines: [text] });
  }
  const isAll = left === of[0] && top === of[1] && right === of[2] && bottom === of[3];
  if (isAll && stretches.length <= 1) return null;
  const { sheet } = block;
  return stretches.map(({ from, to, lines }) => {
    const [first, last] = [`${lettersOf(left)}${from}`, `${lettersOf(right - 1)}${to}`];
    const text = lines.join("\n");
    if (place.kind === "sheet-cell")
      return { place: { kind: "sheet-cell", ref: `${sheet}!${first}`, sheet, cell: first }, text };
    const range = first === last ? first : `${first}:${last}`;
    return { place: { kind: "sheet-range", ref: `${sheet}!${range}`, sheet, range }, text };
  });
}
