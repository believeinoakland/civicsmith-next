// The rows of a sheet as blocks of whole rows, each a unit's text: a line a row, its cells told apart by a tab from
// column A, so an empty cell keeps its column, and a cell's own tab is given as a space. The blocks of a sheet depend on
// its rows alone, never on where a piece of the document begins or ends.

import type { SheetCellExtent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { CellUndeterminedCode, Unread } from "../../contract.ts";
import { cellName, columnLetters } from "../address.ts";
import type { Gathered } from "../office/parts.ts";
import { type Element, rowsPlace, unread } from "../units.ts";

const BLOCK_CHARS = readBounds.reading.unit_chars.standard;
// The most a later block states of its sheet's first row. The row is given with each block, so a long one is not
// given whole again each time.
const LEAD_CHARS = BLOCK_CHARS / 8;
// What a line costs beyond its characters: its place in the lists that hold it.
const LINE_COST = 8;

/** One cell of a sheet, by its reference. */
export const cellPlace = (sheet: string, row: number, column: number): SheetCellExtent => {
  const cell = cellName(row, column);
  return { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell };
};

/** A cell that holds something: its column and its text, or why it has none. */
export type RowCell = {
  readonly column: number;
  readonly text: string | null;
  readonly undetermined: CellUndeterminedCode | null;
};

/** The range from A1 to a sheet's last row and column holding something, or null for a sheet that holds nothing. */
export const usedRange = (used: { readonly row: number; readonly column: number }): string | null =>
  used.row > 0 && used.column > 0 ? `A1:${cellName(used.row, used.column)}` : null;

/** A block that is whole: its element, and what of its rows was not read. */
export type Block = { readonly element: Element; readonly unread: readonly Unread[] };

/** A row's line as a later block states it: whole, or its first cells where it is long. */
function leadOf(line: string): string {
  if (line.length <= LEAD_CHARS) return line;
  const tab = line.lastIndexOf("\t", LEAD_CHARS);
  if (tab > 0) return line.slice(0, tab);
  const high = line.charCodeAt(LEAD_CHARS - 1);
  return line.slice(0, high >= 0xd800 && high <= 0xdbff ? LEAD_CHARS - 1 : LEAD_CHARS);
}

/** Gathers the rows of one sheet, given in order, into blocks. */
export class RowBlocks {
  /** The sheet's last row and column that hold something, so far. */
  readonly used = { row: 0, column: 0 };
  /** The sheet's first row that has text, as a later block states it; null before one is met. */
  lead: string | null;
  private readonly sheet: string;
  private readonly hidden: boolean;
  private readonly gathered: Gathered | null;
  private first: number;
  private last = 0;
  private width = 0;
  private size = 0;
  private lines: string[] = [];
  private lineRows: number[] = [];
  private notes: Unread[] = [];
  private undetermined = 0;
  private firstUndetermined: { readonly at: SheetCellExtent; readonly code: CellUndeterminedCode } | null = null;

  /** `gathered` counts what the sheet's text takes. `lead` is given where the rows begin at a later block, and is then
   * the sheet's first row as it was found. */
  constructor(sheet: string, hidden: boolean, gathered: Gathered | null, lead: string | null = null) {
    this.sheet = sheet;
    this.hidden = hidden;
    this.gathered = gathered;
    this.lead = lead;
    // The first block's place begins at A1, so a sheet of one block is addressed by its whole used range.
    // canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
    this.first = lead === null ? 1 : 0;
  }

  /** Adds a row's cells, in column order, and gives the block the row closed: the row then begins the next one. Once
   * what is gathered is over its limit the row is let go, and the reading with it. */
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  add(row: number, cells: readonly RowCell[], notes: readonly Unread[] = []): Block | null {
    const end = cells.at(-1)?.column;
    if (end === undefined) return null;
    const line = this.line(cells);
    if (line === null) return null;
    let closed: Block | null = null;
    if (line !== "" && this.lines.length > 0 && this.size + 1 + line.length > BLOCK_CHARS) closed = this.close();
    if (line !== "") {
      if (this.first === 0) this.first = row;
      this.lead ??= leadOf(line);
      this.size += line.length + (this.lines.length > 0 ? 1 : 0);
      this.lines.push(line);
      // A line break inside a cell ends a line of the text and not the row.
      this.lineRows.push(row);
      for (let at = line.indexOf("\n"); at >= 0; at = line.indexOf("\n", at + 1)) {
        this.gathered?.text(LINE_COST);
        this.lineRows.push(row);
      }
    }
    this.last = row;
    if (end > this.width) this.width = end;
    if (row > this.used.row) this.used.row = row;
    if (end > this.used.column) this.used.column = end;
    for (const c of cells)
      if (c.undetermined !== null) {
        this.undetermined++;
        this.firstUndetermined ??= { at: cellPlace(this.sheet, row, c.column), code: c.undetermined };
      }
    this.notes.push(...notes);
    return closed;
  }

  /** The last block, or null when no row was added since the last one. */
  end(): Block | null {
    return this.last === 0 ? null : this.close();
  }

  // The row's line, or null once it is over the limit. Each cell and the tabs before it are counted before they are
  // written, since a few bytes of markup may name a far column or a long shared string.
  private line(cells: readonly RowCell[]): string | null {
    let line = "";
    let column = 1;
    this.gathered?.text(LINE_COST);
    for (const c of cells) {
      if (c.text === null || c.text === "") {
        // A cell that gives no text is still a step of work, and one may be repeated over a whole sheet.
        this.gathered?.text(1);
        continue;
      }
      this.gathered?.text(c.column - column + c.text.length);
      if (this.gathered !== null && this.gathered.refusal !== null) return null;
      line += "\t".repeat(c.column - column) + c.text.replaceAll("\t", " ");
      column = c.column;
    }
    return line;
  }

  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  private close(): Block {
    const { sheet, first, last, width } = this;
    const lead = first === 1 ? "" : (this.lead ?? "");
    const element: Element = {
      kind: "sheet-rows",
      place: rowsPlace(sheet, `A${first === 0 ? last : first}:${columnLetters(width)}${last}`),
      text: this.lines.join("\n"),
      lead,
      hidden: this.hidden,
      lineRows: this.lineRows,
    };
    const notes = this.notes;
    if (this.firstUndetermined !== null)
      notes.push(
        unread("cells-undetermined", true, {
          at: this.firstUndetermined.at,
          detail: this.firstUndetermined.code,
          count: this.undetermined,
        }),
      );
    this.first = this.last = this.width = this.size = this.undetermined = 0;
    this.lines = [];
    this.lineRows = [];
    this.notes = [];
    this.firstUndetermined = null;
    return { element, unread: notes };
  }
}
