// A formula's tokens spelled as a formula (MS-XLS 2.5.198). The file keeps no text of a formula, only its tokens in the
// order they are computed, so the text is what a spreadsheet program shows for them. One with a token this reader does
// not know is not spelled in part.

import { cellName, columnLetters } from "../address.ts";
import { FORMERLY, FUNCTIONS, USER_DEFINED } from "./functions.ts";
import type { Former } from "./older.ts";
import { f64, u16 } from "./records.ts";
import type { Texts } from "./strings.ts";

/** A cell by its row and column from zero, as the file counts them. */
export type At = { readonly row: number; readonly column: number };

/** The formula of a name a program made for a reference, and whether that is shown with no `$`. */
export type Made = { readonly tokens: Uint8Array; readonly relative: boolean };

/** What a formula may name outside its own cells, each null where the workbook does not hold it. */
export interface Scope {
  readonly texts: Texts;
  /** A name the workbook defines, by its number from one. */
  name(index: number): string | null;
  /** BIFF8: what stands before the `!` of a reference by its link, and a name by its link. */
  sheets(link: number): string | null;
  linkedName(link: number, index: number): string | null;
  /** BIFF5: the same, a link below zero being this workbook's own sheets from `first` to `last`. */
  sheets5(link: number, first: number, last: number): string | null;
  linkedName5(link: number, index: number): string | null;
  /** Before Excel 5: the formula of a name the program made for a cell or a range, null for any other name. */
  made(link: number | null, index: number): Made | null;
}

const ERRORS: Readonly<Record<number, string>> = {
  0: "#NULL!",
  7: "#DIV/0!",
  15: "#VALUE!",
  23: "#REF!",
  29: "#NAME?",
  36: "#NUM!",
  42: "#N/A",
  43: "#GETTING_DATA",
};
/** An error's text by its code, or null for a code that is none. */
export const errorText = (code: number): string | null => ERRORS[code] ?? null;

/** A number as SpreadsheetML writes one: the shortest decimal that is this number. */
export const numeral = (n: number): string => (Object.is(n, -0) ? "0" : String(n).replace("e", "E"));

/** A sheet's name, or several sheets' or a file's, as a formula writes it before the `!`. */
export function quoted(name: string): string {
  const plain =
    /^[\p{L}_][\p{L}\p{N}_.]*$/u.test(name) && !/^(?:[A-Za-z]{1,3}\d+|[Rr]?\d*[Cc]?\d*|TRUE|FALSE)$/i.test(name);
  return plain ? name : `'${name.replace(/'/g, "''")}'`;
}

const OPERATORS: Readonly<Record<number, string>> = {
  3: "+",
  4: "-",
  5: "*",
  6: "/",
  7: "^",
  8: "&",
  9: "<",
  10: "<=",
  11: "=",
  12: ">=",
  13: ">",
  14: "<>",
  15: " ",
  16: ",",
  17: ":",
};

const signed = (n: number, bits: number): number => (n >= 2 ** (bits - 1) ? n - 2 ** bits : n);

// The functions Excel 2007 brought, which SpreadsheetML writes plainly and this format marks as newer than itself.
const NEWER = /^_xlfn\.(IFERROR|(?:COUNT|SUM|AVERAGE)IFS|AVERAGEIF|CUBE[A-Z]+)$/;

/** Thrown for a token that is not known or that the tokens do not hold whole; never leaves this file. */
class Unspelled extends Error {}

// A formula a program writes is of 8,192 characters at most. Names and shared formulas let a few bytes stand for many.
const MAX_CHARS = 65_536;

/** The most bytes of tokens in a name a program made. It is one reference, of some twenty bytes, and names no other such
 * name. A formula names one in a few bytes, so without these two bounds a small sheet would take work without end. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
const MAX_MADE = 64;
const NONE = new Uint8Array(0);

/** Reads the tokens of one formula. */
class Speller {
  private readonly b: Uint8Array;
  private readonly extra: Uint8Array;
  private readonly base: At;
  private readonly scope: Scope;
  private readonly biff8: boolean;
  // Before Excel 5 a token's own numbers took less room, and a reference to another file stood between two tokens that
  // name the file ("OpenOffice.org's Documentation of the Microsoft Excel File Format", 3.4 to 3.10; what the first of
  // the two holds is as LibreOffice 4.0's import reads it, sc/source/filter/oox/formulaparser.cxx).
  private readonly former: Former | null;
  private link: number | null = null;
  private at = 0;
  private extraAt = 0;
  private readonly stack: string[] = [];
  // The spaces a person typed: before the next token, and inside the next parentheses.
  private before = "";
  private opening = "";
  private closing = "";

  /** Whether these are the tokens of a name a program made. */
  private readonly inMade: boolean;

  constructor(tokens: Uint8Array, extra: Uint8Array, base: At, scope: Scope, inMade = false) {
    this.inMade = inMade;
    this.b = tokens;
    this.extra = extra;
    this.base = base;
    this.scope = scope;
    this.biff8 = scope.texts.biff8;
    this.former = scope.texts.former;
  }

  /** Passes `n` bytes and answers where they begin. */
  private take(n: number): number {
    const { at } = this;
    this.at += n;
    if (this.at > this.b.length) throw new Unspelled();
    return at;
  }
  private byte(): number {
    return this.b[this.take(1)] ?? 0;
  }
  private short(): number {
    return u16(this.b, this.take(2));
  }
  /** A size or an offset, which Excel 2 writes in one byte. */
  private size(): number {
    return this.former === 2 ? this.byte() : this.short();
  }
  /** A function's number, which took one byte before Excel 4. */
  private function(): number {
    return this.former !== null && this.former < 4 ? this.byte() : this.short();
  }
  private takeExtra(n: number): number {
    const at = this.extraAt;
    this.extraAt += n;
    if (this.extraAt > this.extra.length) throw new Unspelled();
    return at;
  }
  private push(text: string | null): void {
    if (text === null || text.length > MAX_CHARS) throw new Unspelled();
    this.stack.push(this.before + text);
    this.before = "";
  }
  private pop(): string {
    const top = this.stack.pop();
    if (top === undefined) throw new Unspelled();
    return top;
  }

  spell(): string {
    while (this.at < this.b.length) this.token();
    const [whole] = this.stack;
    if (this.stack.length !== 1 || whole === undefined) throw new Unspelled();
    return whole.trimEnd();
  }

  private token(): void {
    const code = this.byte();
    const token = code >= 0x40 ? (code & 0x1f) | 0x20 : code;
    if (code >= 0x80) throw new Unspelled();
    const operator = OPERATORS[token];
    if (operator !== undefined) {
      const right = this.pop();
      const left = this.pop();
      const { before } = this;
      this.before = "";
      this.push(`${left}${before}${operator}${right}`);
      return;
    }
    switch (token) {
      case 0x12:
      case 0x13: {
        const of = this.pop();
        return this.push(`${token === 0x12 ? "+" : "-"}${of}`);
      }
      case 0x14: {
        const of = this.pop();
        const { before } = this;
        this.before = "";
        return this.push(`${of}${before}%`);
      }
      case 0x15: {
        const text = `${this.opening}(${this.pop()}${this.closing})`;
        this.opening = this.closing = "";
        return this.push(text);
      }
      case 0x16:
        return this.push("");
      case 0x17: {
        const told = this.scope.texts.short(this.b, this.at);
        if (told === null || told.text === null) throw new Unspelled();
        this.take(told.end - this.at);
        return this.push(`"${told.text.replace(/"/g, '""')}"`);
      }
      case 0x19:
        return this.attribute();
      case 0x1a: {
        const { former } = this;
        if (former === null) throw new Unspelled();
        this.take(former === 2 ? 4 : 6);
        this.link = signed(this.short(), 16);
        this.take(former === 2 ? 1 : 2);
        return;
      }
      case 0x1b:
        if (this.former === null) throw new Unspelled();
        this.take(this.former === 2 ? 3 : 4);
        this.link = null;
        return;
      case 0x1c:
        return this.push(errorText(this.byte()));
      case 0x1d:
        return this.push(this.byte() !== 0 ? "TRUE" : "FALSE");
      case 0x1e:
        return this.push(String(this.short()));
      case 0x1f:
        return this.push(numeral(f64(this.b, this.take(8))));
      case 0x20:
        this.take(this.former === 2 ? 6 : 7);
        return this.push(this.array());
      case 0x21: {
        const number = this.function();
        const func = FUNCTIONS.get(number);
        const takes = (this.former === null ? undefined : FORMERLY.get(number)) ?? func?.takes ?? null;
        if (func === undefined || takes === null) throw new Unspelled();
        return this.call(func.name, takes);
      }
      case 0x22: {
        const count = this.byte() & 0x7f;
        const number = this.function();
        // The first of a user's function's arguments, the deepest, is its name.
        if (number === USER_DEFINED) return this.call(null, count);
        const func = FUNCTIONS.get(number);
        if (func === undefined) throw new Unspelled();
        return this.call(func.name, count);
      }
      case 0x23: {
        const index = this.short();
        this.take(this.biff8 ? 2 : this.former === null ? 12 : this.former === 2 ? 5 : 8);
        const made = this.former === null ? null : this.scope.made(this.link, index);
        if (made !== null) {
          if (this.inMade || made.tokens.length > MAX_MADE) throw new Unspelled();
          // A cell in it is told from the one the formula stands in.
          const { base, scope, link } = this;
          const named = new Speller(made.tokens, NONE, base, scope, true).spell();
          return this.push(`${link === null ? "" : this.linked()}${made.relative ? named.replaceAll("$", "") : named}`);
        }
        return this.push(this.link === null ? this.scope.name(index) : this.scope.linkedName5(this.link, index));
      }
      case 0x24:
      case 0x2c:
        return this.push(`${this.linked()}${this.reference(token === 0x2c)}`);
      case 0x25:
      case 0x2d:
        return this.push(`${this.linked()}${this.area(token === 0x2d)}`);
      case 0x26:
        // What follows says how the area was reached, and is spelled as itself; the area found is not needed.
        this.take(this.former === 2 ? 4 : 6);
        this.takeExtra((this.biff8 ? 8 : 6) * u16(this.extra, this.takeExtra(2)));
        return;
      case 0x27:
      case 0x28:
        this.take(this.former === 2 ? 4 : 6);
        return;
      case 0x29:
      case 0x2e:
      case 0x2f:
        this.size();
        return;
      case 0x2a:
        this.take(this.biff8 ? 4 : 3);
        return this.push(`${this.linked()}#REF!`);
      case 0x2b:
        this.take(this.biff8 ? 8 : 6);
        return this.push(`${this.linked()}#REF!`);
      case 0x39: {
        if (this.biff8) {
          const link = this.short();
          const index = u16(this.b, this.take(4));
          return this.push(this.scope.linkedName(link, index));
        }
        const link = signed(this.short(), 16);
        const index = u16(this.b, this.take(22) + 8);
        return this.push(this.scope.linkedName5(link, index));
      }
      case 0x3a:
      case 0x3b:
      case 0x3c:
      case 0x3d: {
        const sheets = this.sheets();
        if (sheets === null) throw new Unspelled();
        if (token === 0x3c || token === 0x3d) {
          this.take(this.biff8 ? (token === 0x3c ? 4 : 8) : token === 0x3c ? 3 : 6);
          return this.push(`${sheets}#REF!`);
        }
        return this.push(`${sheets}${token === 0x3a ? this.reference(false) : this.area(false)}`);
      }
      default:
        throw new Unspelled();
    }
  }

  /** What stands before the `!` of a reference between the tokens that name another file; empty for one of the sheet. */
  private linked(): string {
    const sheets = this.link === null ? "" : this.scope.sheets5(this.link, 0, 0);
    if (sheets === null) throw new Unspelled();
    return sheets;
  }

  private attribute(): void {
    const kind = this.byte();
    const at = this.at;
    const size = this.size();
    if ((kind & 0x04) !== 0) this.take((this.former === 2 ? 1 : 2) * (size + 1));
    else if ((kind & 0x10) !== 0) this.call("SUM", 1);
    // Those of Excel 3 all stand before the formula.
    else if ((kind & 0x40) !== 0 && this.former !== 3) {
      const [type = 0, count = 0] = this.b.subarray(at, at + 2);
      const space = (type % 2 === 0 ? " " : "\n").repeat(count);
      if (type < 2 || type === 6) this.before += space;
      else if (type < 4) this.opening += space;
      else if (type < 6) this.closing += space;
    }
  }

  private call(name: string | null, count: number): void {
    const args: string[] = [];
    for (let i = 0; i < count; i++) args.unshift(this.pop());
    const named = name ?? args.shift()?.trim().replace(NEWER, "$1");
    if (named === undefined) throw new Unspelled();
    const { closing } = this;
    this.closing = "";
    this.push(`${named}(${args.join(",")}${closing})`);
  }

  private array(): string {
    const at = this.takeExtra(3);
    // BIFF8 writes one less than there are; BIFF5 the number, with none for 256 columns.
    const more = this.biff8 ? 1 : 0;
    const columns = (this.extra[at] ?? 0) + more || 256;
    const rows = u16(this.extra, at + 1) + more;
    const lines: string[] = [];
    let chars = 0;
    for (let r = 0; r < rows; r++) {
      const line: string[] = [];
      for (let c = 0; c < columns; c++) {
        const one = this.element();
        chars += one.length + 1;
        if (chars > MAX_CHARS) throw new Unspelled();
        line.push(one);
      }
      lines.push(line.join(","));
    }
    return `{${lines.join(";")}}`;
  }
  private element(): string {
    const type = this.extra[this.takeExtra(1)] ?? 0;
    if (type === 2) {
      const { texts } = this.scope;
      const told = texts.biff8 ? texts.long(this.extra, this.extraAt) : texts.short(this.extra, this.extraAt);
      if (told === null || told.text === null) throw new Unspelled();
      this.takeExtra(told.end - this.extraAt);
      return `"${told.text.replace(/"/g, '""')}"`;
    }
    const at = this.takeExtra(8);
    const code = this.extra[at] ?? 0;
    if (type === 0) return "";
    if (type === 1) return numeral(f64(this.extra, at));
    if (type === 4) return code !== 0 ? "TRUE" : "FALSE";
    const error = type === 0x10 ? errorText(code) : null;
    if (error === null) throw new Unspelled();
    return error;
  }

  // ---- references ----

  private sheets(): string | null {
    if (this.biff8) return this.scope.sheets(this.short());
    const link = signed(this.short(), 16);
    const at = this.take(12) + 8;
    return this.scope.sheets5(link, u16(this.b, at), u16(this.b, at + 2));
  }

  /** One corner, its row and column as written with what of each is relative. A shared formula's and a name's are
   * offsets from the cell that uses it, and one off the grid's edge comes round to its other side. */
  private corner(row: number, column: number, offset: boolean) {
    const flags = this.biff8 ? column : row;
    const rowRelative = (flags & 0x8000) !== 0;
    const columnRelative = (flags & 0x4000) !== 0;
    const rowBits = this.biff8 ? 16 : 14;
    const r = row & (2 ** rowBits - 1);
    const c = column & 0xff;
    return {
      row: offset && rowRelative ? (this.base.row + signed(r, rowBits) + 2 ** rowBits) % 2 ** rowBits : r,
      column: offset && columnRelative ? (this.base.column + signed(c, 8) + 256) % 256 : c,
      rowSign: rowRelative ? "" : "$",
      columnSign: columnRelative ? "" : "$",
    };
  }
  private columnField(): number {
    return this.biff8 ? this.short() : this.byte();
  }
  private reference(offset: boolean): string {
    const row = this.short();
    return written(this.corner(row, this.columnField(), offset));
  }
  private area(offset: boolean): string {
    const [r1, r2] = [this.short(), this.short()];
    const a = this.corner(r1, this.columnField(), offset);
    const b = this.corner(r2, this.columnField(), offset);
    const lastRow = this.biff8 ? 0xffff : 0x3fff;
    if (a.column === 0 && b.column === 0xff) return `${a.rowSign}${a.row + 1}:${b.rowSign}${b.row + 1}`;
    if (a.row === 0 && b.row === lastRow)
      return `${a.columnSign}${columnLetters(a.column + 1)}:${b.columnSign}${columnLetters(b.column + 1)}`;
    return `${written(a)}:${written(b)}`;
  }
}

const written = (c: At & { readonly rowSign: string; readonly columnSign: string }): string =>
  `${c.columnSign}${columnLetters(c.column + 1)}${c.rowSign}${c.row + 1}`;

/** The formula `tokens` spell, without its `=`, or null where they cannot be spelled. `extra` is what stands after them
 * in their record; `base` the cell a relative reference of a shared formula is counted from. */
export function spell(tokens: Uint8Array, extra: Uint8Array, base: At, scope: Scope): string | null {
  try {
    return new Speller(tokens, extra, base, scope).spell();
  } catch (e) {
    if (e instanceof Unspelled) return null;
    throw e;
  }
}

/** The cell or the range a record names by its rows and its columns, as a formula writes it. */
export const rangeName = (r1: number, c1: number, r2: number, c2: number): string =>
  r1 === r2 && c1 === c2 ? cellName(r1 + 1, c1 + 1) : `${cellName(r1 + 1, c1 + 1)}:${cellName(r2 + 1, c2 + 1)}`;
