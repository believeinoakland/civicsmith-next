// A formula read far enough to know what it calls, names and refers to: as the file stores it, or as the engine writes
// it back. Text in quotation marks is passed over. It evaluates nothing.

/** A rectangle of cells, 1-based and inclusive. */
export type Rectangle = {
  readonly row: number;
  readonly column: number;
  readonly lastRow: number;
  readonly lastColumn: number;
};

/** Cells a formula refers to: their sheet's name (`null` for the formula's own), and whether the formula takes one of
 *  them by implicit intersection (`@`). */
export type Reference = Rectangle & { readonly sheet: string | null; readonly intersected: boolean };

/** What a formula holds: the functions it calls, in capitals and without their storage prefixes; the names it uses,
 *  each with the sheet it is qualified by and whether it is intersected; its references; and whether it refers to
 *  another workbook, by its index (`[1]Sheet!A1`), its file's name or its path. */
export type FormulaRead = {
  readonly functions: readonly string[];
  readonly names: readonly { readonly name: string; readonly sheet: string | null; readonly intersected: boolean }[];
  readonly references: readonly Reference[];
  readonly external: boolean;
};

const ROWS = 1_048_576;
const COLUMNS = 16_384;

/** A column's number by its letters, or 0 for none a sheet has. */
export function columnNumber(letters: string): number {
  let n = 0;
  for (const c of letters.toUpperCase()) n = n * 26 + c.charCodeAt(0) - 64;
  return n <= COLUMNS ? n : 0;
}

/** Where a quoted piece that opens at `from` ends, just after its closing mark; a doubled mark is part of it. */
function quotedEnd(text: string, from: number): number {
  const mark = text[from] as string;
  let at = from + 1;
  for (;;) {
    const close = text.indexOf(mark, at);
    if (close < 0) return text.length;
    if (text[close + 1] !== mark) return close + 1;
    at = close + 2;
  }
}

/** Where a table's bracketed part that opens at `from` ends; within it an apostrophe escapes the next character. */
function bracketsEnd(text: string, from: number): number {
  let depth = 0;
  for (let at = from; at < text.length; at++) {
    if (text[at] === "'") at++;
    else if (text[at] === "[") depth++;
    else if (text[at] === "]" && --depth === 0) return at + 1;
  }
  return text.length;
}

const BOOK = /\[([^[\]]*)\]/y;
const SHEET_AFTER_BOOK = /[^\s()+\-*,;&=<>"^{}]*!/y;
const ERROR = /#(?:REF!|N\/A|DIV\/0!|NAME\?|VALUE!|NUM!|NULL!|SPILL!|CALC!)/y;
const NUMBER = /\d+(?:\.\d*)?(?:E[+-]?\d+)?/iy;
const ROW_RANGE = /\$?(\d{1,7}):\$?(\d{1,7})(?![\w.])/y;
const COLUMN_RANGE = /\$?([A-Z]{1,3}):\$?([A-Z]{1,3})(?![\w.(])/iy;
const CELL = /\$?([A-Z]{1,3})\$?([1-9]\d{0,6})(?![\p{L}\p{N}_.(!])/iuy;
const WORD = /[\p{L}_\\][\p{L}\p{N}_.\\?]*/uy;
const PREFIX = /^_XLFN\.(?:_XLWS\.)?|^_XLWS\.|^_XLUDF\./;

export function readFormula(text: string): FormulaRead {
  const functions: string[] = [];
  const names: { name: string; sheet: string | null; intersected: boolean }[] = [];
  const references: Reference[] = [];
  let external = false;
  let sheet: string | null = null;
  let intersected = false;
  let at = 0;
  const match = (pattern: RegExp, from = at): RegExpExecArray | null => {
    pattern.lastIndex = from;
    return pattern.exec(text);
  };
  const refer = (one: number, two: number, three: number, four: number): void => {
    references.push({
      sheet,
      intersected,
      row: Math.min(one, three),
      column: Math.min(two, four),
      lastRow: Math.max(one, three),
      lastColumn: Math.max(two, four),
    });
  };
  /** The cell written at `from`, and where it ends. */
  const cellAt = (from: number): { row: number; column: number; end: number } | null => {
    const found = match(CELL, from);
    if (found === null) return null;
    const [column, row] = [columnNumber(found[1] as string), Number(found[2])];
    return column > 0 && row <= ROWS ? { row, column, end: from + found[0].length } : null;
  };

  while (at < text.length) {
    const c = text[at] as string;
    if (c === '"') {
      at = quotedEnd(text, at);
    } else if (c === "'") {
      const end = quotedEnd(text, at);
      const name = text.slice(at + 1, end - 1).replaceAll("''", "'");
      at = end;
      if (text[at] === "!") {
        // No sheet's name may hold these; `[0]` is this workbook itself.
        if (/[\\/]/.test(name) || /\[(?!0*\])/.test(name)) external = true;
        sheet = name.replace(/^.*\]/, "");
        at++;
        continue;
      }
    } else if (c === "[") {
      const book = match(BOOK);
      const after = book === null ? null : match(SHEET_AFTER_BOOK, at + book[0].length);
      if (book !== null && !/^0*$/.test(book[1] as string) && (after !== null || /^\d+$/.test(book[1] as string)))
        external = true;
      at += book?.[0].length ?? 1;
      continue;
    } else if (c === "@") {
      intersected = true;
      at++;
      continue;
    } else if (c === "#") {
      at += match(ERROR)?.[0].length ?? 1;
    } else {
      const rows = match(ROW_RANGE);
      const columns = rows === null ? match(COLUMN_RANGE) : null;
      const cell = rows === null && columns === null ? cellAt(at) : null;
      const word = match(WORD);
      if (rows !== null) {
        refer(Number(rows[1]), 1, Math.min(Number(rows[2]), ROWS), COLUMNS);
        at += rows[0].length;
      } else if (columns !== null) {
        refer(1, columnNumber(columns[1] as string), ROWS, columnNumber(columns[2] as string));
        at += columns[0].length;
      } else if (cell !== null) {
        const to = text[cell.end] === ":" ? cellAt(cell.end + 1) : null;
        refer(cell.row, cell.column, to?.row ?? cell.row, to?.column ?? cell.column);
        at = to?.end ?? cell.end;
      } else if (word !== null) {
        at += word[0].length;
        if (text[at] === "!") {
          sheet = word[0];
          at++;
          continue;
        }
        if (text[at] === "(") functions.push(word[0].toUpperCase().replace(PREFIX, ""));
        else if (!/^(?:TRUE|FALSE)$/i.test(word[0])) names.push({ name: word[0], sheet, intersected });
        if (text[at] === "[") at = bracketsEnd(text, at);
      } else {
        at += match(NUMBER)?.[0].length ?? 1;
      }
    }
    sheet = null;
    intersected = false;
  }
  return { functions, names, references, external };
}
