// What stands beside the words kept of a document and names them, without being in them: the heading of a table's column,
// the name of a field as the document writes it, and the words that a name was quoted from. `contacts.ts` asks of each
// whether it says that a number is a telephone's.
import { headingLabel } from "@civicsmith/found-jurisdictions";
import type { RegisterProceeding } from "@civicsmith/found-readers-civic";
import type { Reading } from "@civicsmith/found-recognisers";
import { type CellBeside, tableDown } from "@civicsmith/found-redaction";
import type * as C from "../contract.ts";
import type { Piece, TextGiven } from "./given.ts";

/** Some words, and what is put right before them as the words beside them are read; empty where the words themselves say
 *  what a number in them is. */
export type Beside = readonly [lead: string, words: string];
type Cell = readonly [column: number, text: string];

/** The fewest digits that a word beside them says are a telephone's; and those that are one where which heading is
 *  theirs isn't told. */
const DIGITS = /(?:\d\D*){5}/u;
const LONG = /(?:\d\D*){7}/u;
/** A figure as a program stores one that is kept as text. */
const NUMERAL = /^\s*[+-]?\d*\.?\d+\s*$/;
/** The longest cell that heads others, in characters. */
const HEADING_MAX = 120;

/** The table a piece of the text is of, `null` for none. A row's line has its cells parted by tabs; a cell of a
 *  word-processing document's table is a piece by itself, which doesn't say its column. */
function tableOf({ kind, place }: Piece, text: string): string | null {
  if (kind === "sheet-rows") return place.kind === "sheet-range" ? `sheet ${place.sheet}` : "sheet";
  if (kind === "table-row" || kind === "table-cell") return kind;
  return text.includes("\t") ? "rows" : null;
}

/** Every cell of the tables of a text that holds a number, with each heading that may be its own. Where a page's rows
 *  differ in how many cells they have, some being over several columns, and among the cells of a word-processing document,
 *  each heading of the table before the cell may be. */
export function* headed({ text, pieces }: TextGiven): Iterable<Beside> {
  for (let n = 0; n < pieces.length; ) {
    const first = pieces[n] as Piece;
    const wordsOf = ({ from, to }: Piece) => text.slice(from, to);
    const table = tableOf(first, wordsOf(first));
    let last = first;
    for (n += 1; n < pieces.length && table !== null; n += 1) {
      const next = pieces[n] as Piece;
      if (tableOf(next, wordsOf(next)) === table) last = next;
      // One line without a tab among rows that are lines alone may head those after it.
      else if (table !== "rows" || pieces[n - 1] !== last) break;
    }
    if (table === null) continue;
    const rows = text
      .slice(first.from, last.to)
      .split("\n")
      .map((line) => line.split("\t"));
    const isUneven = table === "table-row" && rows.some((row) => row.length !== rows[0]?.length);
    if (table !== "table-cell") yield* underHeadings(rows);
    if (table === "table-cell" || isUneven) yield* afterHeadings(rows);
  }
}
function* underHeadings(rows: readonly (readonly string[])[]): Iterable<Beside> {
  const table = tableDown();
  for (const row of rows) {
    const cells = row.flatMap((text, column): Cell[] => (/\S/.test(text) ? [[column, text]] : []));
    const beside = table.next(cells);
    for (const [column, text] of cells)
      if (DIGITS.test(text))
        for (const one of beside.get(column)?.column ?? []) {
          const lead = headingLabel(one);
          if (lead !== "") yield [lead, text];
        }
  }
}
function* afterHeadings(rows: readonly (readonly string[])[]): Iterable<Beside> {
  const headings = new Set<string>();
  for (const text of rows.flat()) {
    if (LONG.test(text)) for (const one of headings) yield [one, text];
    else if (!/\d/.test(text) && text.length <= HEADING_MAX) headings.add(headingLabel(text));
  }
}

/** The fields of a reading that stand under the names the document writes beside them. A register's alone do, as its
 *  reader's type says; every other name in a reading is its reader's own code, which says nothing of a telephone. */
export function namedIn(reading: Reading | undefined): readonly Beside[] {
  const proceeding = reading?.proceeding as Partial<RegisterProceeding> | undefined;
  return Object.entries(proceeding?.fieldsAsWritten ?? {}).flatMap(([name, value]): Beside[] =>
    value === null ? [] : [[headingLabel(name), value]],
  );
}

/** Each cell of a table proposed, with what stands beside it there: its headings, and the words of its row but for a
 *  figure kept as text, which is as a rule the row's sum. */
export function besideCells(cells: readonly C.TableCellStated[]): ReadonlyMap<C.TableCellStated, readonly Beside[]> {
  const rows = new Map<number, C.TableCellStated[]>();
  for (const cell of cells) rows.set(cell.row, [...(rows.get(cell.row) ?? []), cell]);
  const table = tableDown();
  const beside = new Map<C.TableCellStated, readonly Beside[]>();
  for (const [, row] of [...rows].sort(([a], [b]) => a - b)) {
    row.sort((a, b) => a.column - b.column);
    const told = table.next(row.map(({ column, text }) => [column - 1, text]));
    for (const cell of row) beside.set(cell, leadsOf(told.get(cell.column - 1), cell.text));
  }
  return beside;
}
function leadsOf(beside: CellBeside | undefined, text: string): readonly Beside[] {
  if (beside === undefined || !DIGITS.test(text)) return [];
  const ofRow = NUMERAL.test(text) ? [] : [beside.row, beside.before].flatMap((words) => (words ? [`${words}\t`] : []));
  return [...beside.column.map(headingLabel), ...ofRow].map((lead) => [lead, text]);
}
