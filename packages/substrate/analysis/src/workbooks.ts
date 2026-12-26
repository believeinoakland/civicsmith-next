// Workbooks: a member's captured spreadsheet held as a calculation whose engine is that file; its input cells bound to
// their sources and compared with them; recomputed by the spreadsheet worker's pinned engine only at a member's act, or
// recorded "not recomputed here"; its lint, method notes and second checks. Nothing about a workbook is a gate.
import {
  addDecimals,
  type CellSource,
  compareDecimals,
  type Figure,
  parseDecimal,
  parseFigure,
  sameCell,
} from "@civicsmith/found-calc";
import { readWorkbook as readEnvelope, type WorkbookRead } from "@civicsmith/found-formats";
import { contactCutter, hasLeftOut } from "@civicsmith/found-jurisdictions";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { canonicalJson, type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type TableKey, tableWhole } from "@civicsmith/substrate-datasets";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type {
  BindingComparison,
  CalculationForCase,
  CalculationId,
  ComputedOver,
  ComputedRow,
  EngineCell,
  GradeFacts,
  LintFinding,
  LintKind,
  MethodNote,
  NotRecomputedWhy,
  Recompute,
  SecondCheck,
  Workbook,
  WorkbookBinding,
  WorkbookForCase,
} from "../contract.ts";
import { focusAllowed, hypothesisFence } from "./acts.ts";
import { type CitationCode, heldOutOfUse, judgePassage, readCapture } from "./citations.ts";
import {
  CALCULATION_ID,
  CHECK_OUTCOMES,
  LINT_KINDS,
  oneOf,
  parseAddWorkbook,
  parseBindInput,
  parseCalculation,
  parseMethodNote,
  parseNoteLint,
  parseSecondCheck,
  parseUnbindInput,
} from "./declare.ts";
import { heldAs, heldOf, hold } from "./held.ts";
import { calculationRow, countedSeen, fieldsOf, figureOf, tableInput, weakest } from "./inputs.ts";
import { accept, must, refuse } from "./outcome.ts";
import { about, CODES_OF, over, passedOn, textRefused } from "./refusals.ts";
import {
  dateTimeOf,
  idText,
  isObject,
  json,
  keysAre,
  memberReason,
  memberText,
  passage,
  shaKey,
  text,
} from "./shapes.ts";
import { formulaHeld, heldUnder, namesHeld, renamingOf } from "./sheet-names.ts";
import { type AnalysisState, isMember, runIn } from "./state.ts";
import { CALC_INPUT, CALCULATION, RECOMPUTE, WORKBOOK, WORKBOOK_BINDING, WORKBOOK_NOTE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How many differing cells a comparison lists; the count is always whole. */
const DIFFERING_LISTED = 20;
/** The method version a workbook's calculation is kept and keyed under: no recipe of it names one. */
const WORKBOOK_METHOD: GradeFacts["method"] = "bio-calc/1";
/** The relative difference within which two numbers agree. */
// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
const AGREE_WITHIN = 1e-9;

/** A workbook as captured, as analysis keeps it, a telephone number and a street address left out of each text it holds
 *  and each name (`withoutContacts`). A formula's `stored` is what the file holds behind a cached date, its
 *  number or an ISO date, `null` for any other value; its `kind` is what the file cached, a date being a number. A
 *  constant says whether it is a number, one the file stores as text included (`numberAsText`), and never a text that
 *  only reads as a figure (`2019-2020`, `5%`) nor an identifier of digits. */
type Envelope = {
  readonly sheets: readonly string[];
  readonly formulas: readonly {
    readonly sheet: string;
    readonly cell: string;
    readonly formula: string;
    readonly cached: string | null;
    readonly stored: string | null;
    readonly kind: NonNullable<EngineCell["kind"]>;
    readonly volatile: boolean;
  }[];
  readonly constants: readonly {
    readonly sheet: string;
    readonly cell: string;
    readonly value: string;
    readonly number: boolean;
    readonly numberAsText: boolean;
  }[];
  readonly hidden: readonly (
    | { readonly sheet: string; readonly what: "sheet" }
    | { readonly sheet: string; readonly what: "rows" | "columns"; readonly first: number; readonly last: number }
  )[];
  readonly macros: boolean;
  readonly externalLinks: boolean;
  /** The names the workbook defines, each with what it refers to as written. */
  readonly names: readonly { readonly name: string; readonly sheet: string | null; readonly refersTo: string }[];
  /** The formula cells whose formula the file holds in a form that could not be read, their formulas empty here. */
  readonly unread: readonly { readonly sheet: string; readonly cell: string }[];
};

// ---- A1 addresses ----

type Cell = { readonly row: number; readonly column: number };
type Rect = { readonly top: number; readonly left: number; readonly bottom: number; readonly right: number };

/** A cell's address read, or `null`. */
function cellAt(address: string): Cell | null {
  const m = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/.exec(address.trim().toUpperCase());
  if (m === null) return null;
  let column = 0;
  for (const ch of m[1] as string) column = column * 26 + (ch.charCodeAt(0) - 64);
  return { row: Number(m[2]), column };
}

/** A rectangle read from an A1 range or a single cell, or `null`. */
function rectOf(range: string): Rect | null {
  const [a, b = a, ...more] = range.split(":");
  const first = a === undefined || more.length > 0 ? null : cellAt(a);
  const last = b === undefined ? null : cellAt(b);
  if (first === null || last === null) return null;
  return {
    top: Math.min(first.row, last.row),
    left: Math.min(first.column, last.column),
    bottom: Math.max(first.row, last.row),
    right: Math.max(first.column, last.column),
  };
}

const within = (rect: Rect, cell: Cell) =>
  cell.row >= rect.top && cell.row <= rect.bottom && cell.column >= rect.left && cell.column <= rect.right;
const overlaps = (a: Rect, b: Rect) => a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/** A cell's A1 address. */
function addressOf(cell: Cell): string {
  let n = cell.column;
  let letters = "";
  while (n > 0) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return `${letters}${cell.row}`;
}

/** The rectangle from a sheet's first cell to the last row and column it holds anything in, or `null` for a sheet that
 *  holds nothing. */
function heldOn(envelope: Envelope, sheet: string): Rect | null {
  let [bottom, right] = [0, 0];
  for (const one of [...envelope.formulas, ...envelope.constants]) {
    const at = one.sheet === sheet ? cellAt(one.cell) : null;
    if (at !== null) [bottom, right] = [Math.max(bottom, at.row), Math.max(right, at.column)];
  }
  return bottom === 0 ? null : { top: 1, left: 1, bottom, right };
}

/** The cells of a rectangle, row by row. */
function cellsOf(rect: Rect): readonly Cell[] {
  const out: Cell[] = [];
  for (let row = rect.top; row <= rect.bottom; row++)
    for (let column = rect.left; column <= rect.right; column++) out.push({ row, column });
  return out;
}

/** A rectangle on its sheet. */
type On = { readonly sheet: string; readonly rect: Rect };

/** The last column an address names, `ZZZ`. */
const COLUMNS = 18_278;

/** Of each of a workbook's constants, in their order, whether it lies in any of the rectangles. Each sheet is gone down
 *  once, with how many rectangles lie over each column at the row, so a large sheet read by many formulas costs little
 *  more than their number. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function constantsIn({ constants }: Envelope, rects: readonly On[]): readonly boolean[] {
  const sheets = new Map<string, { readonly cells: (Cell & { readonly index: number })[]; readonly rects: Rect[] }>();
  for (const { sheet, rect } of rects) {
    const on = sheets.get(sheet) ?? { cells: [], rects: [] };
    on.rects.push(rect);
    sheets.set(sheet, on);
  }
  const out = new Array<boolean>(constants.length).fill(false);
  for (const [index, { sheet, cell }] of constants.entries()) {
    const at = sheets.has(sheet) ? cellAt(cell) : null;
    if (at !== null) sheets.get(sheet)?.cells.push({ ...at, index });
  }
  for (const { cells, rects } of sheets.values()) {
    // A tree of counts by column, in which one more rectangle, and how many lie over a column, each take a few steps.
    const counts = new Int32Array(COLUMNS + 2);
    const add = (from: number, by: number) => {
      for (let i = from; i < counts.length; i += i & -i) counts[i] = (counts[i] as number) + by;
    };
    const lay = ({ left, right }: Rect, by: number) => {
      add(left, by);
      add(Math.min(right, COLUMNS) + 1, -by);
    };
    const over = (column: number) => {
      let sum = 0;
      for (let i = column; i > 0; i -= i & -i) sum += counts[i] as number;
      return sum;
    };
    const starting = [...rects].sort((a, b) => a.top - b.top);
    const ending = [...rects].sort((a, b) => (a.bottom < b.bottom ? -1 : a.bottom > b.bottom ? 1 : 0));
    let [begun, ended] = [0, 0];
    for (const { row, column, index } of cells.sort((a, b) => a.row - b.row)) {
      for (let next = starting[begun]; next !== undefined && next.top <= row; next = starting[++begun]) lay(next, 1);
      for (let next = ending[ended]; next !== undefined && next.bottom < row; next = ending[++ended]) lay(next, -1);
      out[index] = over(column) > 0;
    }
  }
  return out;
}

// ---- what formulas read ----

/** An A1 reference or range in a formula, whole columns (`A:C`) and whole rows (`2:3`) included, with the sheet it
 *  names, if any, never inside a longer name or a call. */
const REFERENCE =
  /(?<![A-Za-z0-9_.$])(?:(?:'((?:[^']|'')+)'|([A-Za-z0-9_.]+))!)?(\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|\$?[A-Z]{1,3}:\$?[A-Z]{1,3}|\$?\d+:\$?\d+)(?![A-Za-z0-9_(])/g;

/** The rectangle a reference in a formula names: a range's or a cell's, or whole columns or rows, whose rectangle ends
 *  at no row or no column. */
function referredTo(reference: string): Rect | null {
  const [a, b] = reference.replace(/\$/g, "").split(":");
  if (b === undefined || /[A-Z]\d/.test(reference.replace(/\$/g, ""))) return rectOf(reference);
  const isColumns = /^[A-Z]/.test(b);
  const ends = [a, b].map((end) => (isColumns ? cellAt(`${end}1`)?.column : Number(end)) ?? 0);
  const [first, last] = [Math.min(...ends), Math.max(...ends)];
  return isColumns
    ? { top: 1, left: first, bottom: Number.POSITIVE_INFINITY, right: last }
    : { top: first, left: 1, bottom: last, right: Number.POSITIVE_INFINITY };
}

/** The rectangles a formula's text refers to, each on the sheet it names or on the sheet given. */
function referencesIn(formula: string, sheet: string): readonly On[] {
  const out: On[] = [];
  for (const m of formula.replace(/"[^"]*"/g, "").matchAll(REFERENCE)) {
    const rect = referredTo(m[3] as string);
    const named = m[1] === undefined ? m[2] : m[1].replace(/''/g, "'");
    if (rect !== null) out.push({ sheet: named ?? sheet, rect });
  }
  return out;
}

/** The rectangles every formula reads: its own references, and those of each defined name it uses. */
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
function readByFormulas(envelope: Envelope): readonly On[] {
  const names = new Map(envelope.names.map((one) => [one.name.toUpperCase(), one]));
  return envelope.formulas.flatMap((one) => {
    const direct = referencesIn(one.formula, one.sheet);
    const bare = one.formula
      .replace(/"[^"]*"/g, "")
      .match(/(?<![A-Za-z0-9_.$!'])[A-Za-z_][A-Za-z0-9_.]*(?![A-Za-z0-9_.(!])/g);
    const viaNames = (bare ?? []).flatMap((word) => {
      const name = names.get(word.toUpperCase());
      return name === undefined ? [] : referencesIn(name.refersTo, name.sheet ?? one.sheet);
    });
    return [...direct, ...viaNames];
  });
}

// ---- lint ----

/** Whether a formula holds a constant: a number written in it, once its references, names and strings are taken out. */
function holdsConstant(formula: string): boolean {
  const bare = formula
    .replace(/"[^"]*"/g, "")
    .replace(/('[^']*'|[A-Za-z0-9_]+)!/g, "")
    .replace(/\$?[A-Z]{1,3}\$?\d+/g, "")
    .replace(/\$?\d+:\$?\d+/g, "")
    .replace(/[A-Za-z_][A-Za-z0-9_.]*/g, "");
  return /\d/.test(bare);
}

/** The rectangle a formula sums, where it is one `SUM` of one range on its own sheet; else `null`. */
function summed(formula: string): Rect | null {
  const m = /^=?SUM\((\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+)\)$/i.exec(formula.trim());
  return m === null ? null : rectOf((m[1] as string).toUpperCase());
}

/** The totals that do not cross-foot: a grand total that sums a run of row totals (or column totals) whose cached
 *  value is not, exactly, the sum of the cached totals running the other way along its own row (or column) across the
 *  same block. Only totals whose every cached value reads as one figure are compared. */
function notCrossFooted(envelope: Envelope): readonly { readonly sheet: string; readonly cell: string }[] {
  const formulas = new Map(envelope.formulas.map((one) => [`${one.sheet}!${one.cell.replace(/\$/g, "")}`, one]));
  const at = (sheet: string, cell: Cell) => formulas.get(`${sheet}!${addressOf(cell)}`);
  const out: { sheet: string; cell: string }[] = [];
  for (const total of envelope.formulas) {
    const place = cellAt(total.cell);
    const run = summed(total.formula);
    if (place === null || run === null || total.cached === null) continue;
    // Down a column of row totals, the block runs along the first row total's range; across a row, the transpose.
    const down = run.left === run.right && run.left === place.column && run.bottom < place.row;
    const across = run.top === run.bottom && run.top === place.row && run.right < place.column;
    if (!down && !across) continue;
    const first = at(total.sheet, { row: run.top, column: run.left });
    const block = first === undefined ? null : summed(first.formula);
    if (block === null) continue;
    const others = down
      ? block.top === block.bottom && block.right < place.column
        ? cellsOf({ top: place.row, bottom: place.row, left: block.left, right: block.right })
        : null
      : block.left === block.right && block.bottom < place.row
        ? cellsOf({ top: block.top, bottom: block.bottom, left: place.column, right: place.column })
        : null;
    if (others === null) continue;
    const grand = decimalOf(total.cached);
    const parts = others.map((cell) => {
      const one = at(total.sheet, cell);
      return one === undefined || one.cached === null ? null : decimalOf(one.cached);
    });
    if (grand === null || parts.some((one) => one === null)) continue;
    const sum = (parts as NonNullable<(typeof parts)[number]>[]).reduce((a, b) => addDecimals(a, b));
    if (compareDecimals(grand, sum) !== 0) out.push({ sheet: total.sheet, cell: total.cell });
  }
  return out;
}

/** Answers whether a range a formula reads stops short of its data: a constant number stands in the cell next after its
 *  end, to the right of a range of one row, and else directly below any column of it. A single cell, a whole column and
 *  a whole row are no range that stops. */
function stopsShort(envelope: Envelope): (range: On) => boolean {
  // The columns of each row that hold a constant number, in order.
  const numbers = new Map<string, number[]>();
  for (const one of envelope.constants) {
    const at = cellAt(one.cell);
    if (at === null || !one.number) continue;
    const row = `${one.sheet}!${at.row}`;
    const columns = numbers.get(row);
    if (columns === undefined) numbers.set(row, [at.column]);
    else columns.push(at.column);
  }
  for (const columns of numbers.values()) columns.sort((a, b) => a - b);
  /** Whether the row holds a number from one column to another. */
  const holds = (sheet: string, row: number, left: number, right: number): boolean => {
    const columns = numbers.get(`${sheet}!${row}`) ?? [];
    let [low, high] = [0, columns.length];
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((columns[middle] as number) < left) low = middle + 1;
      else high = middle;
    }
    return (columns[low] ?? Number.POSITIVE_INFINITY) <= right;
  };
  return ({ sheet, rect: { top, left, bottom, right } }) => {
    if (!Number.isFinite(bottom) || !Number.isFinite(right) || (top === bottom && left === right)) return false;
    return top === bottom ? holds(sheet, top, right + 1, right + 1) : holds(sheet, bottom + 1, left, right);
  };
}

/** The most digits a spreadsheet's number holds. */
const DIGITS_MAX = 15;

/** Whether a text of digits alone is an identifier that a number would not keep: one with a zero before its other
 *  digits, or of more digits than a number holds. */
function isIdentifier(written: string): boolean {
  const digits = written.trim();
  return /^\d+$/.test(digits) && (/^0\d/.test(digits) || digits.length > DIGITS_MAX);
}

/** The rectangle of a hidden part: a whole sheet, or its rows or columns from one end to the other. */
function hiddenPart(part: Envelope["hidden"][number]): On {
  const all = { top: 1, left: 1, bottom: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY };
  if (part.what === "sheet") return { sheet: part.sheet, rect: all };
  const { sheet, first, last } = part;
  return {
    sheet,
    rect: part.what === "rows" ? { ...all, top: first, bottom: last } : { ...all, left: first, right: last },
  };
}

/** The lint of a workbook as captured: an error value, cached or constant, in the cells `errors` names; a constant
 *  inside a formula; an input in a hidden row, column or sheet, an input being a constant a formula reads; a formula
 *  reading a range that stops short of its data (`stopsShort`); a number stored as text; totals that do not cross-foot;
 *  and a formula that could not be read, of which only an error value can be said. It changes nothing and blocks
 *  nothing. */
// canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
function lintOf(
  envelope: Envelope,
  errors: readonly { readonly sheet: string; readonly cell: string }[],
): readonly { readonly kind: LintKind; readonly sheet: string; readonly cell: string }[] {
  const out: { kind: LintKind; sheet: string; cell: string }[] = [];
  const short = stopsShort(envelope);
  for (const { sheet, cell } of errors) out.push({ kind: "error_value", sheet, cell });
  for (const one of envelope.formulas) {
    if (holdsConstant(one.formula)) out.push({ kind: "constant_in_formula", sheet: one.sheet, cell: one.cell });
    if (referencesIn(one.formula, one.sheet).some(short))
      out.push({ kind: "range_short", sheet: one.sheet, cell: one.cell });
  }
  // canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
  const read = constantsIn(envelope, envelope.hidden.length === 0 ? [] : readByFormulas(envelope));
  const hidden = constantsIn(envelope, envelope.hidden.map(hiddenPart));
  for (const [i, one] of envelope.constants.entries()) {
    if (one.numberAsText) out.push({ kind: "number_as_text", sheet: one.sheet, cell: one.cell });
    if (hidden[i] && read[i]) out.push({ kind: "hidden_input", sheet: one.sheet, cell: one.cell });
  }
  for (const one of notCrossFooted(envelope)) out.push({ kind: "totals_not_cross_footed", ...one });
  for (const one of envelope.unread) out.push({ kind: "formula_unread", ...one });
  return out;
}

// ---- reading what is held ----

/** A workbook held, when the call may see it whole. */
function workbookRow(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
): { readonly calc: Row; readonly book: Row } | null {
  const calc = calculationRow(state, ctx, calculation);
  if (calc === null || calc.workbook === null) return null;
  const [book] = state.rows(sql`SELECT * FROM ${WORKBOOK} WHERE calculation = ${text(calc.id)}`);
  return book === undefined ? null : { calc, book };
}

const bindingOf = (row: Row): WorkbookBinding => ({
  id: text(row.id),
  sheet: text(row.sheet),
  range: text(row.range),
  source: json<WorkbookBinding["source"]>(row.source),
  passagesUndetermined: json<WorkbookBinding["passagesUndetermined"]>(row.passages_undetermined),
  by: text(row.author) as WorkbookBinding["by"],
  at: text(row.made_at) as Instant,
  withdrawn: row.withdrawn === null ? null : json<WorkbookBinding["withdrawn"]>(row.withdrawn),
});

const envelopeOf = (state: AnalysisState, calculation: string): Envelope =>
  heldOf<Envelope>(state, heldAs.envelope(calculation));

/** A finding of a workbook's lint as held, without the notes recorded against it. */
type Finding = { readonly kind: LintKind; readonly sheet: string; readonly cell: string };

const lintHeld = (state: AnalysisState, calculation: string): readonly Finding[] =>
  heldOf<readonly Finding[]>(state, heldAs.lint(calculation));

const bindingsOf = (state: AnalysisState, calculation: string) =>
  state.rows(sql`SELECT * FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation} ORDER BY seq`).map(bindingOf);

/** A table the call sees, as the evaluator takes it, with its rows as its cells in order. */
function tableOf(state: AnalysisState, ctx: CallContext, key: TableKey) {
  const read = tableWhole(state.datasets, ctx, key);
  if (!read.ok) throw new TypeError("analysis: a binding's table was not seen");
  const { table, rows } = read.value;
  return { header: table.header, fields: fieldsOf(table.columns), rows: rows() };
}

/** What a binding's source gives its cells, row by row, at most as many as it has: a table's range, its header as row
 *  1; or a figure. */
function sourcesOf(
  source: WorkbookBinding["source"],
  size: number,
  tableAt: (key: TableKey) => ReturnType<typeof tableOf>,
): readonly CellSource[] {
  if ("figure" in source) return [{ value: source.figure as unknown as Figure, field: null }];
  const rect = rectOf(source.range);
  if (rect === null) return [];
  const { header, fields, rows } = tableAt(source.table);
  return cellsOf(rect)
    .slice(0, size)
    .map(({ row, column }) =>
      row === 1
        ? { value: header[column - 1] ?? "", field: null }
        : { value: rows[row - 2]?.cells[column - 1] ?? "", field: fields[column - 1] ?? null },
    );
}

/** A source as a differing cell shows it: a table's cell as written; a figure with its currency, its ends and unit. */
function sourceText({ value }: CellSource): string {
  if (typeof value !== "object" || value === null || !("precision" in value)) return String(value ?? "");
  const figure = value as Figure;
  const number =
    figure.precision === "range"
      ? `${figure.low} to ${figure.high}`
      : `${figure.sign === "-" ? "-" : ""}${figure.value}`;
  return [figure.currency, number, figure.unit].filter((part) => part !== undefined).join(" ");
}

/** A cell's exact decimal value, where it reads as one single figure. */
function decimalOf(cell: string) {
  const figure = parseFigure(cell.trim());
  if (!figure.ok || figure.precision === "range") return null;
  return parseDecimal(`${figure.sign === "-" ? "-" : ""}${figure.value}`);
}

/** Each standing binding's cells compared with its source; one that differs is shown as differing, never corrected. */
// canon:mq0fdw — Each bound cell is compared with its source, and a binding that differs is shown as differing, never corrected or refused
function comparisonsOf(
  state: AnalysisState,
  ctx: CallContext,
  envelope: Envelope,
  bindings: readonly WorkbookBinding[],
): readonly BindingComparison[] {
  // Many bindings may be to one table, whose rows are read once.
  const tables = new Map<TableKey, ReturnType<typeof tableOf>>();
  const tableAt = (key: TableKey) => {
    const read = tables.get(key) ?? tableOf(state, ctx, key);
    tables.set(key, read);
    return read;
  };
  const standing = bindings.filter((binding) => binding.withdrawn === null);
  // The constants of each bound sheet are placed once, whatever the number of bindings to it.
  const constants = new Map<string, (Cell & { readonly value: string })[]>(standing.map(({ sheet }) => [sheet, []]));
  for (const { sheet, cell, value } of envelope.constants) {
    const at = constants.has(sheet) ? cellAt(cell) : null;
    if (at !== null) constants.get(sheet)?.push({ ...at, value });
  }
  return standing.map((binding) => {
    const rect = rectOf(binding.range);
    if (rect === null) return { binding: binding.id, agree: 0, differ: 0, differing: [] };
    const wide = rect.right - rect.left + 1;
    const size = wide * (rect.bottom - rect.top + 1);
    const sources = sourcesOf(binding.source, size, tableAt);
    // A sheet's few cells may stand far apart, so only a cell that is held or has a source is looked at, by its place
    // row by row; any other is empty on both sides, and agrees.
    const held = new Map<number, string>();
    for (const one of constants.get(binding.sheet) ?? [])
      if (within(rect, one)) held.set((one.row - rect.top) * wide + one.column - rect.left, one.value);
    const places = [...sources.keys(), ...[...held.keys()].filter((one) => one >= sources.length)];
    const differing: { place: number; held: string; source: string }[] = [];
    for (const place of places) {
      const value = held.get(place) ?? "";
      const source = sources[place] ?? { value: "", field: null };
      if (!sameCell(value, source)) differing.push({ place, held: value, source: sourceText(source) });
    }
    const listed = differing
      .sort((a, b) => a.place - b.place)
      .slice(0, DIFFERING_LISTED)
      .map(({ place, ...one }) => ({
        cell: addressOf({ row: rect.top + Math.floor(place / wide), column: rect.left + (place % wide) }),
        ...one,
      }));
    return { binding: binding.id, agree: size - differing.length, differ: differing.length, differing: listed };
  });
}

/** A workbook's grade facts as the call reads them: each standing binding its source's grade (a table's, by the
 *  declaration of it the call sees), capped as every reading is; any input (a constant a formula reads) no binding
 *  covers as testimony, the author's; what a formula that could not be read may read, undetermined; and the formula
 *  results undetermined, a third-party engine's value, whatever a recompute found. */
// canon:4zqt8h — A workbook's grade facts: bound inputs by capture, unbound inputs as testimony, formula results undetermined
// canon:8t6pj7 — An input bound to no source is testimony, at grade D
// canon:3cv6rf — A value a third-party engine computed is a derivation step, its grade undetermined until the engine's agreement is measured
function gradeOf(
  state: AnalysisState,
  ctx: CallContext,
  envelope: Envelope,
  bindings: readonly WorkbookBinding[],
  author: string,
): GradeFacts {
  const standing = bindings.filter((binding) => binding.withdrawn === null);
  // No input of a workbook is a money fact, so none names a party of its own.
  const inputs: GradeFacts["inputs"][number][] = [];
  for (const binding of standing) {
    if ("table" in binding.source) {
      const table = countedSeen(state, ctx, { table: binding.source.table });
      if (table === null) throw new TypeError("analysis: a binding's table was not seen");
      inputs.push({ name: binding.id, grade: table.grade, why: table.why, parties: null });
    } else
      inputs.push({ name: binding.id, grade: { scale: "capture", letter: "C" }, why: "derivation_cap", parties: null });
  }
  const rects = standing.flatMap((binding) => {
    const rect = rectOf(binding.range);
    return rect === null ? [] : [{ sheet: binding.sheet, rect }];
  });
  // An input cell is a constant a formula reads; a label no formula reads is no input.
  const read = constantsIn(envelope, readByFormulas(envelope));
  const bound = constantsIn(envelope, rects);
  const free = read.filter((_, i) => !bound[i]);
  if (free.includes(true))
    inputs.push({
      name: "unbound",
      grade: { scale: "testimony", letter: "D", author: author as never },
      why: "testimony",
      parties: null,
    });
  // Which cells an unread formula reads is not known: any constant bound to nothing may be an input of it.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (envelope.unread.length > 0 && free.includes(false))
    inputs.push({
      name: "unread",
      grade: { scale: "capture", letter: null },
      why: "formula_unread",
      parties: null,
    });
  if (envelope.formulas.length > 0)
    inputs.push({
      name: "formulas",
      grade: { scale: "capture", letter: null },
      why: "engine_unmeasured",
      parties: null,
    });
  return { grade: weakest(inputs.map((one) => one.grade)), parties: null, inputs, method: WORKBOOK_METHOD };
}

/** Writes a workbook's grade facts afresh beside its calculation, after its bindings changed. */
function regrade(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
  envelope: Envelope,
  author: string,
): void {
  const grade = gradeOf(state, ctx, envelope, bindingsOf(state, calculation), author);
  state.write(ctx, (tx) => hold(tx, heldAs.grade(calculation), grade));
}

// ---- the ops ----

/** A file's formulas as analysis keeps them. */
const formulasOf = (read: WorkbookRead): Envelope["formulas"] =>
  read.formulas.map(({ sheet, cell, formula, cached, cachedKind, cachedStored, cachedAsText, volatile }) => ({
    sheet,
    cell,
    formula,
    cached,
    stored: cachedKind === "date" ? cachedStored : null,
    kind: cachedAsText ? "text" : cachedKind === "boolean" || cachedKind === "error" ? cachedKind : "number",
    volatile,
  }));

/** A workbook with the telephone numbers and street addresses left out of every text its file holds in a cell, constant
 *  or cached, a number kept as text among them, of each text written in a formula or in what a name refers to, and of the
 *  names of its sheets and those it defines, each held alike wherever it stands. A number, a day, a yes-or-no and an
 *  error stay as they are, and so do the cells a formula reads. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
function withoutContacts(
  state: AnalysisState,
  file: WorkbookRead,
  envelope: Envelope,
  texts: readonly boolean[],
): { readonly kept: Envelope; readonly sheetOf: (sheet: string) => string } {
  const { cut } = contactCutter(state.jurisdiction().view);
  const sheets = namesHeld(envelope.sheets, cut);
  const sheetOf = heldUnder(file, sheets);
  const renaming = renamingOf(file, sheets, cut);
  const on = <T extends { readonly sheet: string }>(one: T): T => ({ ...one, sheet: sheetOf(one.sheet) });
  const kept = {
    ...envelope,
    sheets,
    formulas: envelope.formulas.map((one) => ({
      ...on(one),
      formula: formulaHeld(one.formula, cut, renaming),
      cached: one.kind === "text" && one.cached !== null ? cut(one.cached) : one.cached,
    })),
    constants: envelope.constants.map((one, i) => ({ ...on(one), value: texts[i] ? cut(one.value) : one.value })),
    hidden: envelope.hidden.map(on),
    names: envelope.names.map(({ name, sheet, refersTo }) => ({
      name: renaming.defined(name),
      sheet: sheet === null ? null : sheetOf(sheet),
      refersTo: formulaHeld(refersTo, cut, renaming),
    })),
    unread: envelope.unread.map(on),
  };
  return { kept, sheetOf };
}

/** The cells the file types as errors, constant or cached: a text that reads as one, such as `#N/A`, is none. */
const errorsOf = (read: WorkbookRead): readonly { readonly sheet: string; readonly cell: string }[] => [
  ...read.constants.filter((one) => one.kind === "error"),
  ...read.formulas.filter((one) => one.cachedKind === "error"),
];

/** Holds a captured spreadsheet as a calculation whose engine is that file, as the member's act. */
// canon:cc06b1 — A workbook is a calculation whose engine is a held capture of a member's spreadsheet, keyed by that file
// canon:88xr2y — A live cloud spreadsheet is never an engine
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function addWorkbookRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly calculation: CalculationId },
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "capture_unknown"
  | "document_not_in_use"
  | "date_malformed"
  | "workbook_over"
  | "port_refused"
  | "focus_refused"
> {
  const args = parseAddWorkbook(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const capture = shaKey(args.value.capture);
  if (capture === null) return refuse("arguments_malformed");
  const question = memberText(args.value.question);
  if (question === null) return textRefused("question", args.value.question);
  const period = dateTimeOf(args.value.period);
  if (period === null) return about("date_malformed", "field", "period");
  const focus = args.value.focus;
  if (focus !== null && (idText(focus) === null || !focusAllowed(state, ctx, focus))) return refuse("focus_refused");
  const captured = await readCapture(state, ctx, capture, boundOf("workbook", "bytes"), "workbook_over");
  if (!captured.ok) return captured;
  const read = await readEnvelope(captured.value.bytes);
  if (!read.ok) {
    if (read.code === "over-limit") return over("workbook_over", read.size, read.limit);
    return passedOn("port_refused", read.code, CODES_OF.formats);
  }
  const cells = read.formulas.length + read.constants.length;
  const bound = boundOf("workbook", "cells");
  if (cells > bound) return over("workbook_over", cells, bound);
  const envelope: Envelope = {
    sheets: read.sheets.map((sheet) => sheet.name),
    formulas: formulasOf(read),
    constants: read.constants.map(({ sheet, cell, value, kind, numberAsText }) => {
      const isKept = !numberAsText || !isIdentifier(value);
      return {
        sheet,
        cell,
        value,
        number: kind === null && WRITTEN_NUMBER.test(value.trim()) && isKept,
        numberAsText: numberAsText && isKept,
      };
    }),
    hidden: read.hidden.map((part) =>
      part.what === "sheet"
        ? { sheet: part.sheet, what: "sheet" as const }
        : { sheet: part.sheet, what: part.what, first: part.first, last: part.last },
    ),
    macros: read.macros.parts.length > 0,
    externalLinks: read.externalLinks.length > 0,
    names: read.names.map(({ name, sheet, refersTo }) => ({ name, sheet, refersTo })),
    unread: read.undetermined
      .filter((one) => one.code === "formula-unreadable")
      .map(({ sheet, row, column }) => ({ sheet, cell: addressOf({ row, column }) })),
  };
  // While the file was read, the caller may have left the project, or lost the file.
  if (!focusAllowed(state, ctx, focus)) return refuse("focus_refused");
  const { document } = captured.value;
  if (!state.sees(ctx, document)) return refuse("capture_unknown");
  const waiting = heldOutOfUse(state, ctx, [document]);
  if (waiting !== null) return waiting;
  // The findings go by the file's own cells, so that nothing left out of one changes them.
  const found = lintOf(envelope, errorsOf(read));
  const texts = read.constants.map(
    ({ kind, value, numberAsText }) => kind === null && (numberAsText || !WRITTEN_NUMBER.test(value.trim())),
  );
  const { kept, sheetOf } = withoutContacts(state, read, envelope, texts);
  const lint = found.map((one) => ({ ...one, sheet: sheetOf(one.sheet) }));
  const grade = gradeOf(state, ctx, kept, [], ctx.caller);
  const now = state.now();
  const results = {
    value: { undetermined: { undetermined: true, why: "input_undetermined" } },
    denominator: null,
    apart: { undetermined: 0, outOfView: 0, withdrawn: 0 },
    transfersBetweenFunds: false,
    trace: [],
  };
  const id = state.write(ctx, (tx) => {
    const made = must(allocateId(tx, CALCULATION_ID, state.year(), null), "a calculation's id");
    runIn(
      tx,
      sql`INSERT INTO ${CALCULATION} (id, engine, question, terms, period, workbook, method, result_key, computed_at, status, focus, author, made_at) VALUES (${made}, ${"workbook"}, ${question}, ${JSON.stringify({ counts: question, population: null, definition: null, measuresOn: null })}, ${JSON.stringify(period)}, ${capture}, ${WORKBOOK_METHOD}, ${sha256(canonicalJson({ workbook: capture, method: WORKBOOK_METHOD }))}, ${now}, ${"unchecked"}, ${focus}, ${ctx.caller}, ${now})`,
    );
    must(
      append(tx, WORKBOOK, {
        calculation: made,
        capture,
        document,
        grade: JSON.stringify(captured.value.grade),
      }),
      "a workbook",
    );
    hold(tx, heldAs.inputs(made), []);
    hold(tx, heldAs.results(made), results);
    hold(tx, heldAs.grade(made), grade);
    hold(tx, heldAs.passages(made), []);
    hold(tx, heldAs.envelope(made), kept);
    hold(tx, heldAs.lint(made), lint);
    return made;
  });
  return accept({ calculation: id as CalculationId });
}

/** A binding's source from outside: a declared table's range, or a figure with its passage; `undefined` otherwise. */
function sourceOf(value: unknown): WorkbookBinding["source"] | undefined {
  if (!isObject(value)) return undefined;
  if (keysAre(value, ["table", "range"]) && shaKey(value.table) !== null && typeof value.range === "string")
    return { table: value.table as never, range: value.range };
  if (keysAre(value, ["figure", "cites"])) {
    const figure = figureOf(value.figure);
    const cites = passage(value.cites);
    if (figure !== null && cites !== null) return { figure: figure as never, cites };
  }
  return undefined;
}

/** The name a workbook's sheet is held under, given that name or the one its file gives it, which is read for it where
 *  something is left out of that; `null` where it is no sheet's, or the file can't be read. */
async function sheetNamed(
  state: AnalysisState,
  ctx: CallContext,
  { sheets }: Envelope,
  capture: Sha256Hex,
  named: string,
): Promise<string | null> {
  if (sheets.includes(named)) return named;
  if (contactCutter(state.jurisdiction().view).cut(named) === named) return null;
  const captured = await state.captures(ctx, capture, boundOf("workbook", "bytes"));
  const file = captured.ok ? await readEnvelope(captured.value.bytes) : null;
  return file?.ok ? (sheets[file.sheets.findIndex(({ name }) => name === named)] ?? null) : null;
}

/** The name under which a sheet that a finding is said to be on is held, as `sheetNamed` tells it; `null` also where the
 *  call sees no such workbook. */
export async function sheetOfWorkbook(
  state: AnalysisState,
  ctx: CallContext,
  { calculation, sheet }: { readonly calculation: string; readonly sheet: string },
): Promise<string | null> {
  const held = workbookRow(state, ctx, calculation);
  if (held === null) return null;
  return sheetNamed(state, ctx, envelopeOf(state, calculation), text(held.book.capture) as Sha256Hex, sheet);
}

/** Binds a rectangle of a workbook's input cells to a source, as the member's act. */
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
// canon:gk4de2 — The workbook path: capture and declare, work in any spreadsheet program, upload, bind, recompute, note
export async function bindRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  WorkbookBinding,
  | "arguments_malformed"
  | "not_a_member"
  | "workbook_unknown"
  | "range_refused"
  | "table_unknown"
  | CitationCode
  | "hypothesis_cited"
  | "hypotheses_unreadable"
> {
  const args = parseBindInput(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const fence = hypothesisFence(state, [args.value.source]);
  if (fence !== null) return fence;
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  const source = sourceOf(args.value.source);
  if (source === undefined) return refuse("arguments_malformed");
  const envelope = envelopeOf(state, text(held.calc.id));
  const rect = rectOf(args.value.range);
  const sheet = await sheetNamed(state, ctx, envelope, text(held.book.capture) as Sha256Hex, args.value.sheet);
  const filled = sheet === null ? null : heldOn(envelope, sheet);
  if (rect === null || sheet === null || filled === null || rect.bottom > filled.bottom || rect.right > filled.right)
    return refuse("range_refused");
  const formulas = envelope.formulas.some((one) => {
    const at = cellAt(one.cell);
    return one.sheet === sheet && at !== null && within(rect, at);
  });
  const calculation = text(held.calc.id);
  if (formulas) return refuse("range_refused");
  // What is left of a cell agrees with nothing and differs from nothing, so neither end of a binding takes one in.
  const cut = envelope.constants.some((one) => {
    const at = one.sheet === sheet && hasLeftOut(one.value) ? cellAt(one.cell) : null;
    return at !== null && within(rect, at);
  });
  if (cut) return refuse("range_refused");
  if ("table" in source) {
    const read = tableWhole(state.datasets, ctx, source.table);
    if (!read.ok) return refuse("table_unknown");
    const { columns, rows, leftOut } = read.value.table;
    const range = rectOf(source.range);
    if (range === null || range.right > columns.length || range.bottom > rows + 1) return refuse("range_refused");
    // A table's first row is its header, and its rows stand from the second on.
    const taken =
      leftOut?.cells.length === 0 ? [] : read.value.rows().slice(Math.max(range.top - 2, 0), range.bottom - 1);
    if (taken.some(({ cells }) => cells.slice(range.left - 1, range.right).some((cell) => hasLeftOut(cell ?? ""))))
      return refuse("range_refused");
  }
  const cited = "table" in source ? null : await judgePassage(state, ctx, source.cites as CitedPassage);
  if (cited !== null && !cited.ok) return cited;
  // While the file or the passage was asked for, the caller may have lost sight of what the workbook rests on.
  if (workbookRow(state, ctx, calculation) === null) return refuse("workbook_unknown");
  const at = state.now();
  // The source is indexed as the calculation's input, so the workbook is found by it and marked stale when it changes.
  const ref = "table" in source ? source.table : (source.cites as CitedPassage).document;
  // The bindings that stand are read in the act's own transaction, since another may have been made while the passage
  // was asked for.
  const bound = state.transact(ctx, (tx) => {
    const held = runIn(tx, sql`SELECT * FROM ${WORKBOOK_BINDING} WHERE calculation = ${calculation}`).map(bindingOf);
    const taken = held.some((one) => {
      const other = one.withdrawn === null && one.sheet === sheet ? rectOf(one.range) : null;
      return other !== null && overlaps(other, rect);
    });
    if (taken) return refuse("range_refused");
    const id = `${calculation}-B${held.length + 1}`;
    const indexed = runIn(
      tx,
      sql`SELECT 1 AS held FROM ${CALC_INPUT} WHERE calculation = ${calculation} AND ref = ${ref}`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${WORKBOOK_BINDING} (id, calculation, sheet, range, source, passages_undetermined, author, made_at, withdrawn) VALUES (${id}, ${calculation}, ${sheet}, ${args.value.range}, ${JSON.stringify(source)}, ${JSON.stringify(cited?.value ?? [])}, ${ctx.caller}, ${at}, ${null})`,
    );
    if (indexed.length === 0) must(append(tx, CALC_INPUT, { calculation, ref }), "an input's index");
    return accept(id);
  });
  if (!bound.ok) return bound;
  regrade(state, ctx, calculation, envelope, text(held.calc.author));
  const made = bindingsOf(state, calculation).find((one) => one.id === bound.value);
  if (made === undefined) throw new TypeError("analysis: a binding was not held");
  return accept(made);
}

/** Withdraws a binding, as the member's act; it is kept, shown withdrawn. */
export async function unbindRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  WorkbookBinding,
  "arguments_malformed" | "text_malformed" | "not_a_member" | "workbook_unknown" | "binding_withdrawn"
> {
  const args = parseUnbindInput(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return textRefused("reason", args.value.reason);
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  const calculation = text(held.calc.id);
  const binding = bindingsOf(state, calculation).find((one) => one.id === args.value.binding);
  if (binding === undefined || binding.withdrawn !== null) return refuse("binding_withdrawn");
  const withdrawn = { by: ctx.caller, at: state.now(), reason };
  state.write(ctx, (tx) =>
    runIn(tx, sql`UPDATE ${WORKBOOK_BINDING} SET withdrawn = ${JSON.stringify(withdrawn)} WHERE id = ${binding.id}`),
  );
  regrade(state, ctx, calculation, envelopeOf(state, calculation), text(held.calc.author));
  return accept({ ...binding, withdrawn });
}

/** A number as a file may write one, in any form XML gives a double: `.5`, `+7`, `007`, an exponent. */
const WRITTEN_NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)([Ee][+-]?\d+)?$/;
/** A date, a time or both, as an XLSX cell of dates may write it. */
const WRITTEN_DATE = /^(?:(\d{4}-\d\d-\d\d)(?:T|$))?(?:(\d\d):(\d\d)(?::(\d\d(?:\.\d+)?))?Z?)?$/;
const DAY_MS = 86_400_000;

/** The number a cached number or date stands for, or `null` where it is written as neither. A date is counted as
 *  spreadsheet programs count one, from 1900 with a 29 February that year never had: the engine recomputes no workbook
 *  that counts from 1904. */
function numberOf(written: string): number | null {
  const plain = written.trim();
  if (WRITTEN_NUMBER.test(plain)) {
    const number = Number(plain);
    return Number.isFinite(number) ? number : null;
  }
  const [, date, hours, minutes, seconds] = WRITTEN_DATE.exec(plain) ?? [];
  if (date === undefined && hours === undefined) return null;
  let days = 0;
  if (date !== undefined) {
    const at = Date.parse(`${date}T00:00:00Z`);
    if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== date) return null;
    days = (at - Date.UTC(1899, 11, 30)) / DAY_MS;
    if (days <= 60) days -= 1;
  }
  return days + (Number(hours ?? 0) * 3600 + Number(minutes ?? 0) * 60 + Number(seconds ?? 0)) / 86_400;
}

/** Whether what the file cached agrees with what the engine computed: a number with a number within a relative
 *  difference, text with text and a true-or-false value with another exactly. A text `7` is not the number 7, nor a
 *  text `#N/A` the error. */
// canon:56smyt — Numbers agree within a relative difference of 1e-9, and a recompute is recorded as agrees, differs, partial or not recomputed here
function agrees(cached: string, kind: EngineCell["kind"], computed: string, computedKind: EngineCell["kind"]): boolean {
  if (kind !== computedKind) return false;
  if (cached === computed) return true;
  if (kind !== "number") return false;
  const [a, b] = [numberOf(cached), numberOf(computed)];
  if (a === null || b === null) return false;
  return Math.abs(a - b) <= AGREE_WITHIN * Math.max(Math.abs(a), Math.abs(b));
}

/** Why a workbook's file could not be read, and whose code that is. */
type Unread = { readonly code: ForeignCode; readonly of: (typeof CODES_OF)["captures" | "formats"] };

/** Works a workbook out again with the spreadsheet worker's pinned engine, at the caller's ask, and answers what was
 *  found, writing nothing: each formula compared with the value the file cached, a volatile cell listed and never
 *  compared, a cell the engine cannot compute listed with its cause, an error cached where the engine gives a value a
 *  stale cache, and a cell with no cached value, or with a date written in no form that can be read, counted apart. It
 *  agrees only where a cell agreed and every other could be compared or need not be. Without a worker, or one that
 *  cannot recompute it, and where the file can't be read (`unread`, the reader's code and whose it is), it is not
 *  recomputed here, with why. The values compared are the file's own, read from it anew, since what is held of them may
 *  have something left out; it is left out of the texts listed as differing. */
// canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
// canon:xydm9p — A cell the engine cannot compute is listed with its cause, and a volatile cell is listed and never compared
// canon:pm595q — A cell whose cached value is an error while the engine gives a value is a stale cache, not a disagreement
// canon:40mtmb — A workbook the engine cannot recompute is recorded and disclosed as "not recomputed here", with the reason
// canon:9gak8a — Without the spreadsheet worker, the instance answers that the workbook is not recomputed here, and why
// canon:7maxag — Agreement is agreement between two engines, never called accuracy
export async function workedOut(
  state: AnalysisState,
  ctx: CallContext,
  calculation: string,
): Promise<{ readonly recompute: Recompute; readonly unread: Unread | null }> {
  const [book] = state.rows(sql`SELECT capture FROM ${WORKBOOK} WHERE calculation = ${calculation}`);
  if (book === undefined) throw new TypeError("analysis: a workbook seen was not held");
  const capture = text(book.capture) as Sha256Hex;
  const { formulas, sheets } = envelopeOf(state, calculation);
  const asked = { by: ctx.caller, at: state.now() };
  const notHere = (
    why: NotRecomputedWhy,
    code: ForeignCode | null = null,
    engine: Recompute["engine"] = null,
  ): Recompute => {
    const volatile = formulas.filter((one) => one.volatile).map(({ sheet, cell }) => ({ sheet, cell }));
    return {
      outcome: "not_recomputed_here",
      counts: { agree: 0, differ: 0, cannotCompute: 0, volatile: volatile.length, staleCache: 0, uncached: 0 },
      differing: [],
      cannotCompute: [],
      volatile,
      why: { why, code },
      engine,
      ...asked,
    };
  };
  if (state.sheets === null) return { recompute: notHere("no_worker"), unread: null };
  const captured = await state.captures(ctx, capture, boundOf("workbook", "bytes"));
  if (!captured.ok) {
    const code = captured.code as ForeignCode;
    return { recompute: notHere("file_unread", code), unread: { code, of: CODES_OF.captures } };
  }
  // The capture is read for the caller's sight of it and its size; the worker reads its bytes for itself.
  if (captured.value.bytes.byteLength > boundOf("sheet_worker", "bytes"))
    return { recompute: notHere("over_bound"), unread: null };
  const { engine, cells } = await state.sheets.recompute(capture);
  if (!cells.ok) return { recompute: notHere("worker_refused", cells.code, engine), unread: null };
  const file = await readEnvelope(captured.value.bytes);
  if (!file.ok) {
    const code = file.code as ForeignCode;
    return { recompute: notHere("file_unread", code), unread: { code, of: CODES_OF.formats } };
  }
  const { cut } = contactCutter(state.jurisdiction().view);
  const found = compared(formulasOf(file), cells.value, cut, heldUnder(file, sheets));
  const recompute = { ...found, why: null, engine, ...asked };
  return { recompute, unread: null };
}

/** What comparing each formula's cached value with the engine's finds, the texts of those listed as differing cut, and
 *  each cell listed on its sheet as that is held. */
function compared(
  formulas: Envelope["formulas"],
  cells: readonly EngineCell[],
  cut: (text: string) => string,
  sheetOf: (sheet: string) => string,
): Pick<Recompute, "outcome" | "counts" | "differing" | "cannotCompute" | "volatile"> {
  const counts = { agree: 0, differ: 0, cannotCompute: 0, volatile: 0, staleCache: 0, uncached: 0 };
  const computed = new Map(cells.map((one) => [`${one.sheet}!${one.cell}`, one]));
  const differing: { sheet: string; cell: string; cached: string; computed: string }[] = [];
  const cannotCompute: { sheet: string; cell: string; cause: ForeignCode | "not_computed" }[] = [];
  const volatile: { sheet: string; cell: string }[] = [];
  for (const formula of formulas) {
    const { cell, cached } = formula;
    const sheet = sheetOf(formula.sheet);
    const cannot = (cause: ForeignCode | "not_computed") => {
      counts.cannotCompute++;
      cannotCompute.push({ sheet, cell, cause });
    };
    const one = computed.get(`${formula.sheet}!${cell}`);
    if (formula.volatile || one?.volatile === true) {
      counts.volatile++;
      volatile.push({ sheet, cell });
      continue;
    }
    if (one === undefined || one.cannotCompute !== null || one.value === null) {
      cannot(one?.cannotCompute ?? "not_computed");
      continue;
    }
    // The engine gives a date as its number, so what the file stores behind the cached text is compared.
    const written = formula.stored ?? cached;
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (cached === null || written === null || (formula.stored !== null && numberOf(written) === null)) {
      counts.uncached++;
      continue;
    }
    if (agrees(written, formula.kind, one.value, one.kind)) counts.agree++;
    else if (one.doubt !== null) cannot(one.doubt);
    else if (formula.kind === "error" && one.kind !== "error") counts.staleCache++;
    else {
      counts.differ++;
      if (differing.length < DIFFERING_LISTED)
        differing.push({
          sheet,
          cell,
          // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
          cached: formula.kind === "text" ? cut(cached) : cached,
          computed: one.kind === "text" ? cut(one.value) : one.value,
        });
    }
  }
  const isPartial = counts.cannotCompute > 0 || counts.uncached > 0 || counts.agree === 0;
  return {
    outcome: counts.differ > 0 ? "differs" : isPartial ? "partial" : "agrees",
    counts,
    differing,
    cannotCompute,
    volatile,
  };
}

/** Keeps a recompute beside its workbook, in the transaction, and returns its number. One that agrees or differs sets
 *  where the workbook stands; a stale workbook still reads as stale. */
export function keepRecompute(tx: Transaction, calculation: string, recompute: Recompute): number {
  const { outcome } = recompute;
  const [count] = runIn(tx, sql`SELECT COUNT(*) AS n FROM ${RECOMPUTE} WHERE calculation = ${calculation}`);
  const seq = Number(count?.n ?? 0);
  must(append(tx, RECOMPUTE, { calculation, seq, outcome }), "a recompute");
  hold(tx, heldAs.recompute(calculation, seq), recompute);
  if (outcome === "agrees" || outcome === "differs")
    runIn(tx, sql`UPDATE ${CALCULATION} SET status = ${outcome} WHERE id = ${calculation}`);
  return seq;
}

/** Recomputes a workbook with the spreadsheet worker's pinned engine, as the member's act, never on a read, and keeps
 *  what was found. */
// canon:3xh66w — A workbook is recomputed only by a member's act, never on a read
export async function recomputeRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Recompute, "arguments_malformed" | "not_a_member" | "workbook_unknown" | "port_refused"> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const seen = () => workbookRow(state, ctx, args.value.calculation);
  const row = seen();
  if (row === null) return refuse("workbook_unknown");
  const calculation = text(row.calc.id);
  const { recompute, unread } = await workedOut(state, ctx, calculation);
  // While the engine worked, the caller may have lost sight of what the workbook rests on.
  if (seen() === null) return refuse("workbook_unknown");
  if (unread !== null) return passedOn("port_refused", unread.code, unread.of);
  state.write(ctx, (tx) => keepRecompute(tx, calculation, recompute));
  return accept(recompute);
}

/** A recompute of a workbook, by its row. */
const recomputeAt = (state: AnalysisState, calculation: string, { seq }: Row): Recompute =>
  heldOf<Recompute>(state, heldAs.recompute(calculation, Number(seq)));

/** The notes of one kind recorded against a workbook, in the order recorded. */
const notesOf = (state: AnalysisState, calculation: string, what: string) =>
  state.rows(sql`SELECT * FROM ${WORKBOOK_NOTE} WHERE calculation = ${calculation} AND what = ${what} ORDER BY seq`);

/** Answers a workbook as read: its bindings and their comparisons, its recomputes latest last and which was kept with its
 *  acceptance, its lint with the notes members recorded, its method notes, its second checks and its grade facts. */
// canon:wsb20m — Workbook
// canon:2r71bh — Nothing about a workbook is a gate
// canon:daq5hh — Every statement of a recompute discloses the engine and version, its measured agreement, and "open it in any spreadsheet program"
export async function readWorkbookRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Workbook, "arguments_malformed" | "workbook_unknown"> {
  const args = parseCalculation(given);
  if (!args.ok) return args;
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  const calculation = text(held.calc.id);
  const envelope = envelopeOf(state, calculation);
  const bindings = bindingsOf(state, calculation);
  const recomputes = state.rows(sql`SELECT seq FROM ${RECOMPUTE} WHERE calculation = ${calculation} ORDER BY seq`);
  const atAcceptance = recomputes.findIndex(({ seq }) => seq === held.calc.accepted_recompute);
  const notes = notesOf(state, calculation, "lint").map((row) => ({
    ...json<{ readonly kind: string; readonly sheet: string; readonly cell: string; readonly note: string }>(
      row.content,
    ),
    by: text(row.author) as LintFinding["notes"][number]["by"],
    at: text(row.made_at) as Instant,
  }));
  const lint: LintFinding[] = lintHeld(state, calculation).map((finding) => ({
    ...finding,
    notes: notes
      .filter((one) => one.kind === finding.kind && one.sheet === finding.sheet && one.cell === finding.cell)
      .map(({ note, by, at }) => ({ note, by, at })),
  }));
  return accept({
    calculation: calculation as CalculationId,
    capture: text(held.book.capture) as Workbook["capture"],
    bindings,
    comparisons: comparisonsOf(state, ctx, envelope, bindings),
    recomputes: recomputes.map((row) => recomputeAt(state, calculation, row)),
    atAcceptance: atAcceptance === -1 ? null : atAcceptance,
    lint,
    methodNotes: notesOf(state, calculation, "method").map((row) => ({
      ...json<Omit<MethodNote, "by" | "at">>(row.content),
      by: text(row.author) as MethodNote["by"],
      at: text(row.made_at) as Instant,
    })),
    checks: notesOf(state, calculation, "check").map((row) => ({
      ...json<Omit<SecondCheck, "by" | "at">>(row.content),
      by: text(row.author) as SecondCheck["by"],
      at: text(row.made_at) as Instant,
    })),
    grade: gradeOf(state, ctx, envelope, bindings, text(held.calc.author)),
  });
}

/** What a case carries of a workbook the call may see: its capture; each standing binding with what it is tied to and
 *  how many of its cells agree and differ; the latest recompute; and, as its inputs, each table bound, by its key, and
 *  each figure, by its binding's id. */
// canon:fp4kz9 — What the case file holds
// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
export function workbookForCase(
  state: AnalysisState,
  ctx: CallContext,
  calculation: CalculationId,
): Pick<CalculationForCase, "inputs" | "workbook"> {
  const held = workbookRow(state, ctx, calculation);
  if (held === null) throw new TypeError("analysis: a workbook seen was not read");
  const standing = bindingsOf(state, calculation).filter((one) => one.withdrawn === null);
  const compared = new Map(
    comparisonsOf(state, ctx, envelopeOf(state, calculation), standing).map((one) => [one.binding, one]),
  );
  const inputs = new Map<string, ComputedOver>();
  const bindings = standing.map(({ id, sheet, range, source }) => {
    const { agree, differ } = compared.get(id) as BindingComparison;
    if ("figure" in source) {
      inputs.set(id, { name: id, figure: source.figure });
      return { binding: id, sheet, range, source: { input: id, range: null, cites: source.cites }, agree, differ };
    }
    if (!inputs.has(source.table)) {
      const read = tableWhole(state.datasets, ctx, source.table);
      if (!read.ok) throw new TypeError("analysis: a binding's table was not seen");
      const { fields, rows } = tableInput(read.value);
      inputs.set(source.table, { name: source.table, table: { fields, rows: rows as readonly ComputedRow[] } });
    }
    const tied = { input: source.table as string, range: source.range, cites: null };
    return { binding: id, sheet, range, source: tied, agree, differ };
  });
  const [latest] = state.rows(
    sql`SELECT seq FROM ${RECOMPUTE} WHERE calculation = ${calculation} ORDER BY seq DESC LIMIT 1`,
  );
  return {
    inputs: [...inputs.values()],
    workbook: {
      capture: text(held.book.capture) as Sha256Hex,
      document: text(held.book.document) as WorkbookForCase["document"],
      bindings,
      recompute: latest === undefined ? null : recomputeAt(state, calculation, latest),
    },
  };
}

/** Records a note of what kind against a workbook, kept with who and when. */
function note(state: AnalysisState, ctx: CallContext, calculation: string, what: string, content: object): Instant {
  return state.write(ctx, (tx) => noteIn(state, tx, ctx, calculation, what, content));
}

/** Keeps a note on a workbook, in the transaction, numbered in the order made; returns when. */
function noteIn(
  state: AnalysisState,
  tx: Transaction,
  ctx: CallContext,
  calculation: string,
  what: string,
  content: object,
): Instant {
  const at = state.now();
  const [count] = runIn(tx, sql`SELECT COUNT(*) AS n FROM ${WORKBOOK_NOTE} WHERE calculation = ${calculation}`);
  must(
    append(tx, WORKBOOK_NOTE, {
      calculation,
      seq: Number(count?.n ?? 0),
      what,
      content: JSON.stringify(content),
      author: ctx.caller,
      made_at: at,
    }),
    "a workbook's note",
  );
  return at;
}

type LintNoteCode =
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "workbook_unknown"
  | "vocabulary_unknown"
  | "finding_unknown";

/** Judges a member's note against a lint finding, and returns the finding and what writes the note in a transaction:
 *  the act `noteLint` and an adopted explanation perform. */
export function judgeLintNote(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Outcome<
  {
    readonly calculation: string;
    readonly kind: string;
    readonly sheet: string;
    readonly cell: string;
    readonly write: (tx: Transaction) => void;
  },
  LintNoteCode,
  OffendingItems
> {
  const args = parseNoteLint(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  // The note is the reason of the act.
  const words = memberReason(args.value.note);
  if (words === null) return textRefused("note", args.value.note);
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  if (!oneOf(LINT_KINDS, args.value.kind)) return about("vocabulary_unknown", "field", "lint_kinds");
  const { kind, sheet, cell } = args.value;
  const found = lintHeld(state, text(held.calc.id)).some(
    (one) => one.kind === kind && one.sheet === sheet && one.cell === cell,
  );
  if (!found) return refuse("finding_unknown");
  const calculation = text(held.calc.id);
  const write = (tx: Transaction): void => {
    noteIn(state, tx, ctx, calculation, "lint", { kind, sheet, cell, note: words });
  };
  return accept({ calculation, kind, sheet, cell, write });
}

/** Records the member's note against a lint finding; lint itself changes nothing. */
// canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
export async function noteLintRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<LintFinding, LintNoteCode> {
  const judged = judgeLintNote(state, ctx, given);
  if (!judged.ok) return judged;
  const { calculation, kind, sheet, cell, write } = judged.value;
  state.write(ctx, write);
  const read = await readWorkbookRun(state, ctx, { calculation });
  const finding = read.ok
    ? read.value.lint.find((one) => one.kind === kind && one.sheet === sheet && one.cell === cell)
    : undefined;
  if (finding === undefined) throw new TypeError("analysis: a noted finding was not read");
  return accept(finding);
}

/** Records the member's method note; every earlier note is kept. */
// canon:zwwx4j — A method note states purpose, sources, steps and limitations, each required, and every note is kept
export async function methodNoteRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<MethodNote, "arguments_malformed" | "text_malformed" | "not_a_member" | "workbook_unknown"> {
  const args = parseMethodNote(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const parts = {
    purpose: memberText(args.value.purpose),
    sources: memberText(args.value.sources),
    steps: memberText(args.value.steps),
    limitations: memberText(args.value.limitations),
  };
  for (const [name, value] of Object.entries(parts) as [keyof typeof parts, string | null][])
    if (value === null) return textRefused(name, args.value[name]);
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  const content = parts as { purpose: string; sources: string; steps: string; limitations: string };
  const at = note(state, ctx, text(held.calc.id), "method", content);
  return accept({ ...content, by: ctx.caller, at });
}

/** Records a second member's check; the author cannot check their own workbook. */
// canon:9aeeeh — A second member's check is optional and disclosed, and the author cannot check their own workbook
export async function secondCheckRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<
  SecondCheck,
  | "arguments_malformed"
  | "text_malformed"
  | "not_a_member"
  | "workbook_unknown"
  | "vocabulary_unknown"
  | "own_check_refused"
> {
  const args = parseSecondCheck(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  // The note is the reason of the act.
  const said = args.value.note === null ? null : memberReason(args.value.note);
  if (args.value.note !== null && said === null) return textRefused("note", args.value.note);
  const held = workbookRow(state, ctx, args.value.calculation);
  if (held === null) return refuse("workbook_unknown");
  if (!oneOf(CHECK_OUTCOMES, args.value.outcome)) return about("vocabulary_unknown", "field", "check_outcomes");
  if (text(held.calc.author) === ctx.caller) return refuse("own_check_refused");
  const content = { outcome: args.value.outcome, note: said };
  const at = note(state, ctx, text(held.calc.id), "check", content);
  return accept({ ...content, by: ctx.caller, at });
}
