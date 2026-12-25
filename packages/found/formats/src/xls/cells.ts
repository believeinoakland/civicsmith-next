// A sheet's cells, from the records that hold one or several each (MS-XLS 2.1.7.20.5). A program may write them in any
// order, and a spreadsheet program reads them so: where they are not in the order of rows and columns, the sheet is
// walked once for each part of its rows, so that no more than a part is held.

import type { DocumentRefusal } from "../../contract.ts";
import { columnLetters } from "../address.ts";
import { roomOf, Taken } from "../rows/held.ts";
import type { HiddenRun, WalkedCell } from "../sheet.ts";
import { serialToIso } from "../xlsx.ts";
import { type Book, GRID_COLUMNS, gridRows, malformed, ownOf, recordsOf, type XlsSheet } from "./book.ts";
import { type At, errorText, numeral, rangeName, type Scope, spell } from "./formula.ts";
import { Links } from "./links.ts";
import { f64, ID, KEPT, KIND, type Records, u16, u32, walkSubstream } from "./records.ts";
import { type Texts, textOver } from "./strings.ts";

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
  /** How many cells stand off the grid or have a record too short to hold them, and how many records of several numbers
   * do not hold as many as they state. */
  readonly lost: number;
  readonly hidden: Hidden;
};

/** What a sheet says of its hidden rows and columns: which are, the first and the last of each run one after the other,
 * from zero, since a sheet of as many runs as rows takes much memory in any other form; and how many records of them are
 * too short to tell. */
export type Hidden = { readonly columns: Uint16Array; readonly rows: Uint16Array; readonly lost: number };
const NONE_HIDDEN: Hidden = { columns: new Uint16Array(0), rows: new Uint16Array(0), lost: 0 };

/** A sheet's hidden runs, its columns first. */
export function hiddenRuns(hidden: Hidden): readonly HiddenRun[] {
  const runs: HiddenRun[] = [];
  for (const what of ["columns", "rows"] as const)
    for (let at = 0; at < hidden[what].length; at += 2)
      runs.push({ what, first: (hidden[what][at] ?? 0) + 1, last: (hidden[what][at + 1] ?? 0) + 1 });
  return runs;
}

/** Gathers what a sheet's records say of its hidden rows and columns. */
class HiddenRecords {
  private readonly rows: Uint8Array;
  private readonly columns = new Uint8Array(GRID_COLUMNS);
  // Whether a row that no record tells of is hidden.
  private rest = false;
  private lost = 0;
  constructor(rows: number) {
    this.rows = new Uint8Array(rows);
  }
  record({ id, data }: Records): void {
    const least = HIDING.get(id);
    if (least === undefined) return;
    if (data.length < least) this.lost++;
    else if (id === ID.defaultRowHeight) this.rest = (u16(data, 0) & 2) !== 0;
    else if (id === ID.row) {
      const row = u16(data, 0);
      // Of a row told of twice, one that says it is hidden counts.
      if (row < this.rows.length) this.rows[row] = Math.max(this.rows[row] ?? 0, (u16(data, 12) & 0x20) !== 0 ? 2 : 1);
    } else if ((u16(data, 8) & 1) !== 0) this.columns.fill(1, u16(data, 0), u16(data, 2) + 1);
  }
  get all(): Hidden {
    const { rest, lost } = this;
    const rows = runsOf(this.rows, (told) => told === 2 || (rest && told === 0));
    return { columns: runsOf(this.columns, (told) => told === 1), rows, lost };
  }
}

/** The runs of those that `is` holds for, the first and the last of each. */
function runsOf(told: Uint8Array, is: (told: number) => boolean): Uint16Array {
  const ends: number[] = [];
  for (let at = 0; at < told.length; at++) {
    if (!is(told[at] ?? 0)) continue;
    if (at > 0 && is(told[at - 1] ?? 0)) ends[ends.length - 1] = at;
    else ends.push(at, at);
  }
  return Uint16Array.from(ends);
}

// The cells held at once where a sheet's are not in order, one whose record is long counted as several: as many bytes of
// a record take the room of a cell.
const TOGETHER = 200_000;
const CELL_BYTES = 200;

/** The records of one cell, each with the least bytes that hold its place, its style and its value; a text's own length
 * is told apart, since a text cut short leaves its cell known. */
const SINGLE: ReadonlyMap<number, number> = new Map([
  [ID.labelSst, 10],
  [ID.number, 14],
  [ID.rk, 10],
  [ID.label, 6],
  [ID.rString, 6],
  [ID.boolErr, 8],
  [ID.formula, 22],
]);
/** The records that say what is hidden, each with the least bytes that say it. */
const HIDING: ReadonlyMap<number, number> = new Map([
  [ID.row, 14],
  [ID.colInfo, 10],
  [ID.defaultRowHeight, 2],
]);
/** How many whole numbers a record of several holds, after its row and first column and before its last. */
const numbersIn = (data: Uint8Array): number => Math.max(0, Math.floor((data.length - 6) / 6));

/** Whether the kind of substream found is one that holds cells. */
const holdsCells = (kind: number): boolean => kind === KIND.sheet || kind === KIND.macro;

/** Counts a sheet's cells without reading what they hold, and tells what of it is hidden. */
export async function survey(
  book: Book,
  sheet: XlsSheet,
  breathe?: () => Promise<void>,
): Promise<Survey | DocumentRefusal> {
  const rows = new Uint32Array(gridRows(book.texts));
  const used = { row: 0, column: 0 };
  const hidden = new HiddenRecords(rows.length);
  let ordered = true;
  let last = -1;
  let lost = 0;
  const met = (row: number, first: number, to: number, weight: number): void => {
    if (to < first) return;
    // Of several numbers in one record those off the grid's edge are lost, and the others stand.
    const end = row < rows.length ? Math.min(to, GRID_COLUMNS - 1) : -1;
    lost += to - Math.max(first - 1, end);
    if (end < first) return;
    rows[row] = (rows[row] ?? 0) + weight * (end - first + 1);
    if (row >= used.row) used.row = row + 1;
    if (end >= used.column) used.column = end + 1;
    if (row * GRID_COLUMNS + first <= last) ordered = false;
    last = row * GRID_COLUMNS + end;
  };
  const walked = await walkSubstream(
    recordsOf(book, sheet),
    (r) => {
      const { id, data } = r;
      hidden.record(r);
      const row = u16(data, 0);
      const column = u16(data, 2);
      const least = SINGLE.get(id);
      if (least !== undefined) {
        if (data.length < least) lost++;
        else met(row, column, column, 1 + Math.floor(data.length / CELL_BYTES));
      } else if (id === ID.mulRk) {
        const last = column + numbersIn(data) - 1;
        if (data.length % 6 !== 0 || u16(data, data.length - 2) !== last) lost++;
        met(row, column, last, 1);
      }
      return undefined;
    },
    breathe,
  );
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;
  if (walked.head.kind === KIND.globals) return malformed(sheet.part);
  // A chart's substream keeps a copy of the figures it draws, which are no cells of the workbook's.
  if (!holdsCells(walked.head.kind))
    return { ordered: true, used: { row: 0, column: 0 }, parts: [], cut: walked.cut, lost: 0, hidden: NONE_HIDDEN };
  const parts: [number, number][] = [];
  if (!ordered)
    for (let first = 0, row = 0, count = 0; row < used.row; row++) {
      count += rows[row] ?? 0;
      if (row + 1 < used.row && count + (rows[row + 1] ?? 0) <= TOGETHER) continue;
      parts.push([first, row]);
      first = row + 1;
      count = 0;
    }
  return { ordered, used, parts, cut: walked.cut, lost, hidden: hidden.all };
}

/** What a walk of a sheet's cells is asked: to spell their formulas; to give each cell, a row at a time and in order;
 * and, awaited between slices of work, to let others run. A walk ends where `stop` answers true. */
export type CellsAsked = {
  readonly formulas: boolean;
  cell(cell: XlsCell): void;
  stop?(): boolean;
  breathe?(): Promise<void>;
};

/** What a walk told beyond the cells: how many were stated again, the later one being the cell's. */
export type CellsWalked = { readonly ok: true; readonly again: number };

/** Gives a sheet's cells in the order of its rows and columns. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
export async function walkCells(
  book: Book,
  sheet: XlsSheet,
  surveyed: Survey,
  asked: CellsAsked,
): Promise<CellsWalked | DocumentRefusal> {
  const give = (cell: Cell): void => asked.cell(cellOf(cell, ownOf(book, sheet)));
  if (surveyed.used.row === 0) return onePass(book, sheet, asked, null, () => {});
  if (surveyed.ordered) return onePass(book, sheet, asked, null, give);
  let again = 0;
  for (const part of surveyed.parts) {
    // By their places, so of a cell stated again and again only the last is held.
    const cells = new Map<number, Cell>();
    // A formula of a few bytes may be spelled as much text.
    const held = new Taken();
    const stop = (): boolean => held.refusal !== null || asked.stop?.() === true;
    const walked = await onePass(book, sheet, { ...asked, stop }, part, (cell) => {
      const at = cell.row * GRID_COLUMNS + cell.column;
      if (cells.has(at)) again++;
      cells.set(at, cell);
      if (cell.formula !== null) held.hold(roomOf(cell.formula));
    });
    if (held.refusal !== null) return held.refusal;
    if (!walked.ok) return walked;
    for (const at of [...cells.keys()].sort((a, b) => a - b)) {
      const cell = cells.get(at);
      if (cell !== undefined) give(cell);
    }
    if (asked.stop?.() === true) break;
  }
  return { ok: true, again };
}

/** What several cells share: the kind of its record, a formula moved to each, an array's or a table's; the record's
 * bytes; and, once a cell asks for an array's or a table's, how it is written, which is the same for all. */
type Master = { readonly id: number; readonly data: Uint8Array; written: Written | null };

const placeOf = (row: number, column: number): number => row * 0x10000 + column;

/** Whether a master's range holds a cell. */
const covers = ({ data }: Master, { row, column }: At): boolean =>
  row >= u16(data, 0) && row <= u16(data, 2) && column >= (data[4] ?? 0) && column <= (data[5] ?? 0);

/** One walk of a sheet, giving the cells of the rows asked as they come. */
async function onePass(
  workbook: Book,
  sheet: XlsSheet,
  asked: CellsAsked,
  rows: readonly [number, number] | null,
  give: (cell: Cell) => void,
): Promise<CellsWalked | DocumentRefusal> {
  const book = ownOf(workbook, sheet);
  const { texts } = book;
  const lastRow = gridRows(texts);
  // What the walk keeps to its end: the masters, and what the sheet's own links lead to.
  const held = new Taken();
  const own = new Links(
    texts,
    () => book.sheets.map((s) => s.name),
    () => book.names,
    held,
  );
  const scope = (): Scope => (own.empty ? book.links : own);
  // The masters by the cell each was met at, which is the one its cells name; and by the corner of its range, which some
  // programs name instead, null where two ranges have one corner.
  const masters = new Map<number, Master>();
  const corners = new Map<number, Master | null>();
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
    if (tokens[0] !== 0x01 && tokens[0] !== 0x02)
      return say(formulaOf(spell(tokens, extra, at, scope(), book.textsOf(style))));
    const named = placeOf(u16(tokens, 1), u16(tokens, 3));
    const corner = corners.get(named);
    const master = masters.get(named) ?? (corner != null && covers(corner, at) ? corner : undefined);
    say(master === undefined ? formulaOf(null) : writtenOf(master, at, book.textsOf(style)));
  };
  const writtenOf = (master: Master, at: At, texts: Texts): Written => {
    const { id, data } = master;
    if (id === ID.shrFmla) return formulaOf(spelled(data, 10, u16(data, 8), at, texts));
    master.written ??=
      id === ID.table
        ? formulaOf(data.length < 16 ? null : tableText(data), rangeOf(data))
        : formulaOf(
            spelled(data, 14, u16(data, 12), { row: u16(data, 0), column: data[4] ?? 0 }, texts),
            rangeOf(data),
          );
    return master.written;
  };
  /** The formula of `size` bytes of tokens at `from`, null where the record ends before they do. */
  const spelled = (data: Uint8Array, from: number, size: number, at: At, texts: Texts): string | null => {
    const end = from + size;
    return end > data.length ? null : spell(data.subarray(from, end), data.subarray(end), at, scope(), texts);
  };
  const keep = (id: number, data: Uint8Array): undefined | false => {
    const master: Master = { id, data: data.slice(), written: null };
    const corner = placeOf(u16(data, 0), data[4] ?? 0);
    corners.set(corner, corners.has(corner) ? null : master);
    if (met !== null) masters.set(placeOf(met.row, met.column), master);
    held.hold(KEPT + data.length);
    return held.refusal === null ? undefined : false;
  };

  const walked = await walkSubstream(
    recordsOf(book, sheet),
    (r) => {
      const { id, data } = r;
      // What goes on after a record not read is not read either, and a formula's own text may still follow it.
      if (id === ID.continue) return undefined;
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
        return id === ID.array ? r.entire().then((b) => keep(id, b)) : keep(id, data);
      }
      settle();
      if (held.refusal !== null || asked.stop?.() === true) return false;
      if (data.length < (SINGLE.get(id) ?? 0)) {
        met = null;
        return undefined;
      }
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
          tokens: !asked.formulas ? NONE : end > data.length ? CUT : data.slice(22, end),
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
          for (let i = 0; i < numbersIn(data); i++)
            add(row, column + i, u16(data, 4 + 6 * i), { is: "number", n: packed(u32(data, 6 + 6 * i)) });
          return undefined;
        case ID.label:
        case ID.rString:
          if (inside(row, column)) add(row, column, style, textOf(book, data, style, id === ID.rString));
          return undefined;
        case ID.boolErr:
          add(row, column, style, { is: data[7] === 0 ? "boolean" : "error", n: data[6] ?? 0 });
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
  if (held.refusal !== null) return held.refusal;
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;
  return { ok: true, again: 0 };

  async function stringOf(r: Records): Promise<string | null> {
    const { data } = r;
    if (!texts.biff8) return (open === null ? texts : book.textsOf(open.style)).long(data, 0)?.text ?? null;
    return textOver(data.subarray(2), u16(data, 0), () => r.continued());
  }
}

const NONE = new Uint8Array(0);
// Tokens that are cut short: a token no formula has.
const CUT = Uint8Array.of(0);

/** The text a cell's own record holds. In BIFF5 its bytes are in the code page of the font they are shown in: the cell's,
 * or, where `runs` says that places in the text and their fonts stand after it, from each place on that one's. */
function textOf(book: Book, data: Uint8Array, style: number, runs: boolean): Held {
  let texts = book.textsOf(style);
  const told = texts.long(data, 6);
  if (told === null) return { is: "unknown" };
  const { raw, end } = told;
  if (texts.biff8 || !runs) return { is: "text", text: told.text };
  const parts: (string | null)[] = [];
  let from = 0;
  const after = Math.min(end + 1 + 2 * (data[end] ?? 0), data.length - 1);
  for (let at = end + 1; at < after; at += 2) {
    const next = book.textsIn(data[at + 1] ?? 0);
    if (next === texts) continue;
    const to = Math.max(from, data[at] ?? 0);
    parts.push(texts.bytes(raw.subarray(from, to)));
    from = to;
    texts = next;
  }
  parts.push(texts.bytes(raw.subarray(from)));
  return { is: "text", text: parts.includes(null) ? null : parts.join("") };
}

const rangeOf = (data: Uint8Array): string => rangeName(u16(data, 0), data[4] ?? 0, u16(data, 2), data[5] ?? 0);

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
  // The record says which of the cells its values are put in was deleted.
  const cell = (at: number, deleted: number): string => {
    const [row, column] = [u16(data, at), u16(data, at + 2)];
    return (flags & deleted) !== 0 || column >= GRID_COLUMNS ? "#REF!" : `${columnLetters(column + 1)}${row + 1}`;
  };
  const first = cell(8, 0x10);
  if ((flags & 8) !== 0) return `TABLE(${first},${cell(12, 0x20)})`;
  return (flags & 4) !== 0 ? `TABLE(${first},)` : `TABLE(,${first})`;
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
    asText: held.is === "text" || held.is === "shared",
    undetermined: null,
  };
  switch (held.is) {
    case "number": {
      if (!Number.isFinite(held.n)) return { ...base, text: null, undetermined: "cell-type-unknown" };
      const stored = numeral(held.n);
      const dated = book.dateStyle(style);
      const date = dated === false ? null : serialToIso(stored, book.date1904);
      if (date === null) return { ...base, text: stored };
      // Of a number that may be a date's and whose format is lost, neither reading is known.
      return dated === null
        ? { ...base, text: null, undetermined: "cell-type-unknown" }
        : { ...base, text: date, kind: "date", stored };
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
