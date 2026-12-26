// A workbook's cells as analysis keeps them: the addresses of cells and rectangles, and which cells rectangles lie over.
import type { EngineCell } from "../contract.ts";

/** A workbook as captured, as analysis keeps it, a telephone number and a street address left out of each text it holds
 *  and each name (`withoutContacts`). A formula's `stored` is what the file holds behind a cached date, its
 *  number or an ISO date, `null` for any other value; its `kind` is what the file cached, a date being a number. A
 *  constant says whether it is a number, one the file stores as text included (`numberAsText`), and never a text that
 *  only reads as a figure (`2019-2020`, `5%`) nor an identifier of digits. */
export type Envelope = {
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

export type Cell = { readonly row: number; readonly column: number };
export type Rect = { readonly top: number; readonly left: number; readonly bottom: number; readonly right: number };

/** A cell's address read, or `null`. */
export function cellAt(address: string): Cell | null {
  const m = /^\$?([A-Z]{1,3})\$?([1-9]\d{0,6})$/.exec(address.trim().toUpperCase());
  if (m === null) return null;
  let column = 0;
  for (const ch of m[1] as string) column = column * 26 + (ch.charCodeAt(0) - 64);
  return { row: Number(m[2]), column };
}

/** A rectangle read from an A1 range or a single cell, or `null`. */
export function rectOf(range: string): Rect | null {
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

export const within = (rect: Rect, cell: Cell) =>
  cell.row >= rect.top && cell.row <= rect.bottom && cell.column >= rect.left && cell.column <= rect.right;
export const overlaps = (a: Rect, b: Rect) =>
  a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/** A cell's A1 address. */
export function addressOf(cell: Cell): string {
  let n = cell.column;
  let letters = "";
  while (n > 0) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters;
    n = Math.floor((n - 1) / 26);
  }
  return `${letters}${cell.row}`;
}

/** A rectangle on its sheet. */
export type On = { readonly sheet: string; readonly rect: Rect };

/** The last column an address names, `ZZZ`. */
const COLUMNS = 18_278;

/** Of each of the cells, in their order, how many of the rectangles lie over it. Each sheet is gone down once, with how
 *  many rectangles lie over each column at the row, so a large sheet read by many formulas costs little more than their
 *  number. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function timesCovered(
  asked: readonly { readonly sheet: string; readonly cell: string }[],
  rects: readonly On[],
): readonly number[] {
  const sheets = new Map<string, { readonly cells: (Cell & { readonly index: number })[]; readonly rects: Rect[] }>();
  for (const { sheet, rect } of rects) {
    const on = sheets.get(sheet) ?? { cells: [], rects: [] };
    on.rects.push(rect);
    sheets.set(sheet, on);
  }
  const out = new Array<number>(asked.length).fill(0);
  for (const [index, { sheet, cell }] of asked.entries()) {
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
      out[index] = over(column);
    }
  }
  return out;
}

/** The rectangle a reference in a formula names: a range's or a cell's, or whole columns or rows, whose rectangle ends
 *  at no row or no column. */
export function referredTo(reference: string): Rect | null {
  const [a, b] = reference.replace(/\$/g, "").split(":");
  if (b === undefined || /[A-Z]\d/.test(reference.replace(/\$/g, ""))) return rectOf(reference);
  const isColumns = /^[A-Z]/.test(b);
  const ends = [a, b].map((end) => (isColumns ? cellAt(`${end}1`)?.column : Number(end)) ?? 0);
  const [first, last] = [Math.min(...ends), Math.max(...ends)];
  return isColumns
    ? { top: 1, left: first, bottom: Number.POSITIVE_INFINITY, right: last }
    : { top: first, left: 1, bottom: last, right: Number.POSITIVE_INFINITY };
}

/** Of each of a workbook's constants, in their order, whether any of the rectangles lies over it. */
export const constantsIn = ({ constants }: Envelope, rects: readonly On[]): readonly boolean[] =>
  timesCovered(constants, rects).map((times) => times > 0);

/** The rectangle of a hidden part: a whole sheet, or its rows or columns from one end to the other. */
export function hiddenPart(part: Envelope["hidden"][number]): On {
  const all = { top: 1, left: 1, bottom: Number.POSITIVE_INFINITY, right: Number.POSITIVE_INFINITY };
  if (part.what === "sheet") return { sheet: part.sheet, rect: all };
  const { sheet, first, last } = part;
  return {
    sheet,
    rect: part.what === "rows" ? { ...all, top: first, bottom: last } : { ...all, left: first, right: last },
  };
}
