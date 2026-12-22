// A sheet's cells, from the records that hold one or several each (MS-XLS 2.1.7.20.5). A program may write them in any
// order, and a spreadsheet program reads them so: where they are not in the order of rows and columns, the sheet is
// walked once for each part of its rows, so that no more than a part is held.

import type { DocumentRefusal } from "../../contract.ts";
import { columnLetters } from "../address.ts";
import type { HiddenRun, WalkedCell } from "../sheet.ts";
import { serialToIso } from "../xlsx.ts";
import { type Book, GRID_COLUMNS, gridRows, malformed, type XlsSheet } from "./book.ts";
import { type At, errorText, numeral, rangeName, type Scope, spell } from "./formula.ts";
import { Links } from "./links.ts";
import { f64, ID, KIND, Records, u16, u32, walkSubstream } from "./records.ts";
import { textOver } from "./strings.ts";

/** What a cell holds before its style is asked: a number; a shared string by its number; a text; a boolean or an error
 * by its code; a formula's value that was not kept; or a text or a value that cannot be told. */
type Held =
  | { readonly is: "number" | "shared" | "boolean" | "error"; readonly n: number }
  | { readonly is: "text"; readonly text: string | null }
  | { readonly is: "uncached" | "unknown" };

/** A cell as its record holds it, by its row and column from zero. */
type Cell = At & Written & { readonly style: number; readonly held: Held };

/** A cell's formula, null where it has none; `unspelled` says that it has one this reader cannot spell, and then the
 * text is empty. */
type Written = { readonly formula: string | null; readonly unspelled: boolean; readonly array: string | null };
const NO_FORMULA: Written = { formula: null, unspelled: false, array: null };
const formulaOf = (text: string | null, array: string | null = null): Written => ({
  formula: text ?? "",
  unspelled: text === null,
  array,
});

/** A cell as every spreadsheet reader gives one, and whether it has a formula this reader cannot spell. */
export type XlsCell = WalkedCell & { readonly unspelled: boolean };

/** What a sheet is before its cells are read: how many each row holds, whether they come in order, the last row and
 * column that hold one, from one, and whether the sheet ends as one does. */
export type Survey = {
  readonly ordered: boolean;
  readonly used: { readonly row: number; readonly column: number };
  /** The rows to be read together, each a first and a last, where the cells are not in order. */
  readonly parts: readonly (readonly [number, number])[];
  readonly cut: boolean;
  readonly charts: number;
  /** How many cells stand off the grid. */
  readonly misplaced: number;
};

// The cells held at once where a sheet's are not in order.
const TOGETHER = 200_000;

const SINGLE: ReadonlySet<number> = new Set([
  ID.labelSst,
  ID.number,
  ID.rk,
  ID.label,
  ID.rString,
  ID.boolErr,
  ID.formula,
]);

const recordsOf = (book: Book, sheet: XlsSheet): Records =>
  new Records(book.stream, sheet.from, book.stream.size, book.cipher);

/** Whether the kind of substream found is one that holds cells. */
const holdsCells = (kind: number): boolean => kind === KIND.sheet || kind === KIND.macro;

/** Counts a sheet's cells without reading what they hold. */
export async function survey(
  book: Book,
  sheet: XlsSheet,
  breathe?: () => Promise<void>,
): Promise<Survey | DocumentRefusal> {
  const rows = new Uint32Array(gridRows(book.texts));
  const used = { row: 0, column: 0 };
  let ordered = true;
  let last = -1;
  let misplaced = 0;
  const met = (row: number, first: number, to: number): void => {
    if (to < first) return;
    // Of several numbers in one record those off the grid's edge are lost, and the others stand.
    const end = row < rows.length ? Math.min(to, GRID_COLUMNS - 1) : -1;
    misplaced += to - Math.max(first - 1, end);
    if (end < first) return;
    rows[row] = (rows[row] ?? 0) + end - first + 1;
    if (row >= used.row) used.row = row + 1;
    if (end >= used.column) used.column = end + 1;
    if (row * GRID_COLUMNS + first <= last) ordered = false;
    last = row * GRID_COLUMNS + end;
  };
  const walked = await walkSubstream(
    recordsOf(book, sheet),
    ({ id, data }) => {
      const row = u16(data, 0);
      const column = u16(data, 2);
      if (SINGLE.has(id)) met(row, column, column);
      else if (id === ID.mulRk) met(row, column, column + Math.floor((data.length - 6) / 6) - 1);
      return undefined;
    },
    breathe,
  );
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;
  const none = { ordered: true, used: { row: 0, column: 0 }, parts: [], misplaced: 0 };
  // A chart's substream keeps a copy of the figures it draws, which are no cells of the workbook's.
  if (!holdsCells(walked.head.kind))
    return { ...none, cut: walked.cut, charts: walked.charts + (walked.head.kind === KIND.chart ? 1 : 0) };
  const parts: [number, number][] = [];
  if (!ordered)
    for (let first = 0, row = 0, count = 0; row < used.row; row++) {
      count += rows[row] ?? 0;
      if (row + 1 < used.row && count + (rows[row + 1] ?? 0) <= TOGETHER) continue;
      parts.push([first, row]);
      first = row + 1;
      count = 0;
    }
  return { ordered, used, parts, cut: walked.cut, charts: walked.charts, misplaced };
}

/** What a walk of a sheet's cells is asked: to spell their formulas; to give each cell, a row at a time and in order;
 * and, awaited between slices of work, to let others run. A walk ends where `stop` answers true. */
export type CellsAsked = {
  readonly formulas: boolean;
  cell(cell: XlsCell): void;
  stop?(): boolean;
  breathe?(): Promise<void>;
};

/** What a walk told beyond the cells: how many were stated again, the later one being the cell's; and the rows and
 * columns that are hidden. */
export type CellsWalked = { readonly ok: true; readonly again: number; readonly hidden: readonly HiddenRun[] };

/** Gives a sheet's cells in the order of its rows and columns. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
export async function walkCells(
  book: Book,
  sheet: XlsSheet,
  surveyed: Survey,
  asked: CellsAsked,
): Promise<CellsWalked | DocumentRefusal> {
  const give = (cell: Cell): void => asked.cell(cellOf(cell, book));
  if (surveyed.used.row === 0) return onePass(book, sheet, asked, null, () => {});
  if (surveyed.ordered) return onePass(book, sheet, asked, null, give);
  let again = 0;
  let hidden: readonly HiddenRun[] = [];
  for (const part of surveyed.parts) {
    const cells: Cell[] = [];
    const walked = await onePass(book, sheet, asked, part, (cell) => cells.push(cell));
    if (!walked.ok) return walked;
    hidden = walked.hidden;
    // The sort keeps the file's order between two of one place.
    cells.sort((a, b) => a.row - b.row || a.column - b.column);
    for (const [i, cell] of cells.entries()) {
      const after = cells[i + 1];
      if (after !== undefined && after.row === cell.row && after.column === cell.column) again++;
      else give(cell);
    }
    if (asked.stop?.() === true) break;
  }
  return { ok: true, again, hidden };
}

/** A formula that several cells share, spelled for each of them. */
type Shared = { readonly tokens: Uint8Array; readonly extra: Uint8Array };

/** One walk of a sheet, giving the cells of the rows asked as they come. */
async function onePass(
  book: Book,
  sheet: XlsSheet,
  asked: CellsAsked,
  rows: readonly [number, number] | null,
  give: (cell: Cell) => void,
): Promise<CellsWalked | DocumentRefusal> {
  const { texts } = book;
  const lastRow = gridRows(texts);
  const hiddenRows = new Set<number>();
  const shownRows = new Set<number>();
  const hidden: HiddenRun[] = [];
  let restHidden = false;
  const own = new Links(
    texts,
    () => book.sheets.map((s) => s.name),
    () => book.names,
  );
  const scope = (): Scope => (own.empty ? book.links : own);
  const shared = new Map<string, Shared>();
  const arrays = new Map<string, Written>();
  // The last formula's cell, and the formula while its value or its shared tokens may be in the records that follow.
  let met: At | null = null;
  let open:
    | (At & { readonly style: number; readonly held: Held; readonly tokens: Uint8Array; readonly extra: Uint8Array })
    | null = null;

  const inside = (row: number, column: number): boolean =>
    row < lastRow && column < GRID_COLUMNS && (rows === null || (row >= rows[0] && row <= rows[1]));
  const add = (row: number, column: number, style: number, held: Held): void => {
    if (inside(row, column)) give({ row, column, style, held, ...NO_FORMULA });
  };
  const settle = (): void => {
    if (open === null) return;
    const { row, column, style, held, tokens, extra } = open;
    const at = { row, column };
    open = null;
    const say = (formula: Written): void => give({ row, column, style, held, ...formula });
    if (!asked.formulas) return say(formulaOf(""));
    // A cell of a shared formula or an array holds only the place of the one it is.
    if (tokens[0] !== 0x01 && tokens[0] !== 0x02) return say(formulaOf(spell(tokens, extra, at, scope())));
    const key = `${u16(tokens, 1)} ${u16(tokens, 3)}`;
    const master = shared.get(key);
    say(arrays.get(key) ?? formulaOf(master === undefined ? null : spell(master.tokens, master.extra, at, scope())));
  };
  /** Keeps what several cells share under the cell its range begins at and the one it was first met at: programs name
   * either. */
  const keep = <T>(into: Map<string, T>, data: Uint8Array, one: T): void => {
    into.set(`${u16(data, 0)} ${data[4] ?? 0}`, one);
    if (met !== null) into.set(`${met.row} ${met.column}`, one);
  };

  const walked = await walkSubstream(
    recordsOf(book, sheet),
    (r) => {
      const { id, data } = r;
      const row = u16(data, 0);
      const column = u16(data, 2);
      const style = u16(data, 4);
      if (id === ID.string)
        return stringOf(r).then((text) => {
          if (open !== null) open = { ...open, held: { is: "text", text } };
          return undefined;
        });
      if (id === ID.shrFmla || id === ID.array || id === ID.table) {
        if (!asked.formulas) return undefined;
        if (id === ID.shrFmla) {
          const end = 10 + u16(data, 8);
          keep(shared, data, { tokens: data.slice(10, end), extra: data.slice(end) });
          return undefined;
        }
        if (id === ID.table) {
          keep(arrays, data, formulaOf(tableText(data), rangeOf(data)));
          return undefined;
        }
        return r.entire().then((b) => {
          const end = 14 + u16(b, 12);
          const at = { row: u16(b, 0), column: b[4] ?? 0 };
          keep(arrays, b, formulaOf(spell(b.subarray(14, end), b.subarray(end), at, scope()), rangeOf(b)));
          return undefined;
        });
      }
      settle();
      if (asked.stop?.() === true) return false;
      if (id === ID.formula) {
        met = { row, column };
        if (!inside(row, column)) return undefined;
        // What a long formula's record holds is read from it alone: one never goes on in another.
        const end = 22 + u16(data, 20);
        open = {
          row,
          column,
          style,
          held: valueOf(data),
          tokens: asked.formulas ? data.slice(22, end) : NONE,
          extra: asked.formulas ? data.slice(end) : NONE,
        };
        return undefined;
      }
      switch (id) {
        case ID.labelSst:
          add(row, column, style, { is: "shared", n: u32(data, 6) });
          return undefined;
        case ID.number:
          add(row, column, style, { is: "number", n: f64(data, 6) });
          return undefined;
        case ID.rk:
          add(row, column, style, { is: "number", n: packed(u32(data, 6)) });
          return undefined;
        case ID.mulRk:
          for (let i = 0; 4 + 6 * i + 6 <= data.length - 2; i++)
            add(row, column + i, u16(data, 4 + 6 * i), { is: "number", n: packed(u32(data, 6 + 6 * i)) });
          return undefined;
        case ID.label:
        case ID.rString: {
          if (!inside(row, column)) return undefined;
          const told = texts.long(data, 6);
          add(row, column, style, told === null ? { is: "unknown" } : { is: "text", text: told.text });
          return undefined;
        }
        case ID.boolErr:
          add(row, column, style, { is: data[7] === 0 ? "boolean" : "error", n: data[6] ?? 0 });
          return undefined;
        case ID.row:
          ((u16(data, 12) & 0x20) !== 0 ? hiddenRows : shownRows).add(row);
          return undefined;
        case ID.defaultRowHeight:
          restHidden = (row & 2) !== 0;
          return undefined;
        case ID.colInfo:
          if ((u16(data, 8) & 1) !== 0 && row <= column && row < GRID_COLUMNS)
            hidden.push({ what: "columns", first: row + 1, last: Math.min(column + 1, GRID_COLUMNS) });
          return undefined;
        case ID.externSheet:
          own.externSheet(data);
          return undefined;
        case ID.externName:
          own.externName(data);
          return undefined;
        default:
          return undefined;
      }
    },
    asked.breathe,
  );
  settle();
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;
  // Where every row is hidden that says nothing of itself, one that says nothing is.
  if (restHidden) for (let row = 0; row < lastRow; row++) if (!shownRows.has(row)) hiddenRows.add(row);
  hidden.push(...runsOf(hiddenRows));
  return { ok: true, again: 0, hidden };

  async function stringOf(r: Records): Promise<string | null> {
    const { data } = r;
    if (!texts.biff8) return texts.long(data, 0)?.text ?? null;
    return textOver(data.subarray(2), u16(data, 0), () => r.continued());
  }
}

const NONE = new Uint8Array(0);

const rangeOf = (data: Uint8Array): string => rangeName(u16(data, 0), data[4] ?? 0, u16(data, 2), data[5] ?? 0);

function runsOf(rows: ReadonlySet<number>): HiddenRun[] {
  const runs: { what: "rows"; first: number; last: number }[] = [];
  for (const row of [...rows].sort((a, b) => a - b)) {
    const last = runs.at(-1);
    if (last !== undefined && last.last === row) last.last = row + 1;
    else runs.push({ what: "rows", first: row + 1, last: row + 1 });
  }
  return runs;
}

/** A number packed into four bytes (MS-XLS 2.5.217): the high half of one, or a whole number, either of them a hundred
 * times the number meant. */
function packed(rk: number): number {
  let n: number;
  if ((rk & 2) !== 0) n = (rk | 0) >> 2;
  else {
    const view = new DataView(new ArrayBuffer(8));
    view.setUint32(4, (rk & 0xfffffffc) >>> 0, true);
    n = view.getFloat64(0, true);
  }
  return (rk & 1) !== 0 ? n / 100 : n;
}

/** A formula's value as its record keeps it (MS-XLS 2.5.133). */
function valueOf(data: Uint8Array): Held {
  if (u16(data, 12) !== 0xffff) {
    const n = f64(data, 6);
    // A program that computes nothing writes 0 and asks that the formula be computed as the file opens.
    return n === 0 && (u16(data, 14) & 2) !== 0 ? { is: "uncached" } : { is: "number", n };
  }
  const n = data[8] ?? 0;
  switch (data[6]) {
    // The text follows in a record of its own.
    case 0:
      return { is: "uncached" };
    case 1:
      return { is: "boolean", n };
    case 2:
      return { is: "error", n };
    case 3:
      return { is: "text", text: "" };
    default:
      return { is: "unknown" };
  }
}

/** A table of what a formula gives for a row of values, a column of them or both, as a spreadsheet program shows it. */
function tableText(data: Uint8Array): string {
  const flags = u16(data, 6);
  const cell = (at: number): string => `${columnLetters(u16(data, at + 2) + 1)}${u16(data, at) + 1}`;
  if ((flags & 8) !== 0) return `TABLE(${cell(8)},${cell(12)})`;
  return (flags & 4) !== 0 ? `TABLE(${cell(8)},)` : `TABLE(,${cell(8)})`;
}

/** A cell as every spreadsheet reader gives one. */
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
function cellOf({ row, column, style, held, formula, unspelled, array }: Cell, book: Book): XlsCell {
  const base = {
    row: row + 1,
    column: column + 1,
    formula,
    array,
    unspelled,
    kind: null,
    stored: null,
    undetermined: null,
  };
  switch (held.is) {
    case "number": {
      if (!Number.isFinite(held.n)) return { ...base, text: null, undetermined: "cell-type-unknown" };
      const stored = numeral(held.n);
      const date = book.dateStyle(style) ? serialToIso(stored, book.date1904) : null;
      return date === null ? { ...base, text: stored } : { ...base, text: date, kind: "date", stored };
    }
    case "shared": {
      const text = book.shared?.at(held.n);
      return text === undefined ? { ...base, text: null, undetermined: "shared-string-absent" } : { ...base, text };
    }
    case "text":
      return held.text === null
        ? { ...base, text: null, undetermined: "encoding-undetermined" }
        : { ...base, text: held.text };
    case "boolean":
      return { ...base, text: held.n !== 0 ? "TRUE" : "FALSE", kind: "boolean", stored: String(held.n) };
    case "error": {
      const text = errorText(held.n);
      return text === null
        ? { ...base, text: null, undetermined: "cell-type-unknown" }
        : { ...base, text, kind: "error", stored: text };
    }
    case "uncached":
      return { ...base, text: null, undetermined: "formula-uncached" };
    case "unknown":
      return { ...base, text: null, undetermined: "cell-type-unknown" };
  }
}
