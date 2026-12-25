// The XLSX reader: the workbook part (sheets, their state, defined names, the date system), the shared strings, the
// number formats that make a number a date, and each sheet's cells walked in order. Values are taken as the file
// stores them, never re-rendered through a binary float, and nothing is recalculated.

import {
  normalizePartName,
  type PartName,
  parseRels,
  type Relationship,
  relsPartFor,
} from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, OverLimit, PartRefused } from "../contract.ts";
import { columnLetters, corner, GRID_COLUMNS, GRID_ROWS } from "./address.ts";
import { hasPart, malformed, type Opened, partText, structuralText, textWithin } from "./package.ts";
import { ArrayIndex, type HiddenRun, HiddenRuns, type SheetWalk, type WalkedCell } from "./sheet.ts";
import { type Attr, attr, scanXml, type XmlReader } from "./xml.ts";

const WORKBOOK_PART = "xl/workbook.xml";
const SHARED_STRINGS_PART = "xl/sharedStrings.xml";
const STYLES_PART = "xl/styles.xml";

/** A sheet as the workbook part lists it. */
export type XlsxSheet = {
  readonly name: string;
  readonly state: "visible" | "hidden" | "very-hidden";
  readonly part: string | null;
};

/** The workbook part read: its sheets in order, its defined names and whether it counts dates from 1904. */
export type XlsxBook = {
  readonly sheets: readonly XlsxSheet[];
  readonly names: readonly DefinedName[];
  readonly date1904: boolean;
};

type Refusal = PartRefused | OverLimit;

/** A relationship target resolved against the part that states it, in normal form. */
export function resolveTarget(fromPart: string, target: string): string {
  if (target.startsWith("/")) return normalizePartName(target);
  const out = fromPart.split("/").slice(0, -1);
  for (const seg of target.split("/")) {
    if (seg === "..") out.pop();
    else if (seg !== "." && seg !== "") out.push(seg);
  }
  return out.join("/");
}

/** SpreadsheetML's escape of a character in text, `_xHHHH_` (ECMA-376 22.9.2.19): each one decoded, left to right, so
 * `_x005F_` gives the underscore that keeps a following `xHHHH_` literal. */
export function decodeEscapes(s: string): string {
  return s.indexOf("_x") < 0
    ? s
    : s.replace(/_x([0-9A-Fa-f]{4})_/g, (_m, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
}

/** Reads the workbook part and its relationships. A sheet's name stated twice, read without regard to case as every
 * spreadsheet program reads it, is malformed. */
export async function readXlsxBook(opened: Opened): Promise<XlsxBook | Refusal> {
  const xml = await structuralText(opened, WORKBOOK_PART);
  if (typeof xml !== "string") return xml;
  const { reader, bookOf } = bookReader(WORKBOOK_PART);
  if (!scanXml(xml, reader)) return malformed(WORKBOOK_PART);
  const relsPart = relsPartFor(WORKBOOK_PART);
  const targets = new Map<string, string>();
  if (hasPart(opened, relsPart)) {
    const rels = await readRels(opened, relsPart);
    if (!("relationships" in rels)) return rels;
    for (const r of rels.relationships)
      if (r.id !== null && !r.external) targets.set(r.id, resolveTarget(WORKBOOK_PART, r.target));
  }
  return bookOf(targets);
}

/** Reads the markup of the workbook part `part`: `bookOf` gives the workbook once the part is scanned, its sheets' parts
 * found among `targets`, by relationship. */
export function bookReader(part: string): {
  readonly reader: XmlReader;
  bookOf(targets: ReadonlyMap<string, string>): XlsxBook | Refusal;
} {
  const raw: { name: string | null; state: string | null; id: string | null }[] = [];
  const names: { name: string; local: string | null; text: string }[] = [];
  let date1904 = false;
  let inName: { name: string; local: string | null; text: string } | null = null;
  const reader: XmlReader = {
    open(name, attrs) {
      if (name === "sheet")
        raw.push({ name: attr(attrs, "name"), state: attr(attrs, "state"), id: attrOfPrefix(attrs, "id") });
      else if (name === "workbookPr") {
        const d = attr(attrs, "date1904");
        date1904 = d === "1" || d === "true";
      } else if (name === "definedName") {
        const n = attr(attrs, "name");
        inName = n === null ? null : { name: n, local: attr(attrs, "localSheetId"), text: "" };
      }
    },
    close(name) {
      if (name === "definedName" && inName !== null) {
        names.push(inName);
        inName = null;
      }
    },
    text(t) {
      if (inName !== null) inName.text += t;
    },
  };
  const bookOf = (targets: ReadonlyMap<string, string>): XlsxBook | Refusal => {
    const sheets: XlsxSheet[] = [];
    const taken = new Set<string>();
    for (const [i, s] of raw.entries()) {
      if (s.name === null || taken.has(s.name.toLowerCase())) return malformed(part);
      taken.add(s.name.toLowerCase());
      const state = s.state === "hidden" ? "hidden" : s.state === "veryHidden" ? "very-hidden" : "visible";
      sheets.push({ name: s.name, state, part: s.id === null ? null : (targets.get(s.id) ?? null) });
      if (i + 1 > readBounds.sheet.sheets.standard)
        return {
          ok: false,
          code: "over-limit",
          key: readBounds.sheet.sheets.key,
          limit: readBounds.sheet.sheets.standard,
          size: raw.length,
        };
    }
    // A workbook holds at least one sheet, so a part that lists none is not a workbook's.
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    if (sheets.length === 0) return malformed(part);
    return {
      sheets,
      date1904,
      names: names.map((n) => {
        const local = n.local !== null && /^\d+$/.test(n.local) ? sheets[Number(n.local)] : undefined;
        return { name: n.name, sheet: local?.name ?? null, refersTo: n.text.trim() };
      }),
    };
  };
  return { reader, bookOf };
}

/** A relationships part's relationships, its text held to the structural limit and its markup well-formed, or its
 * refusal: a part the container's reading would take in part is malformed here. */
export async function readRels(
  opened: Opened,
  part: string,
): Promise<{ readonly relationships: readonly Relationship[] } | Refusal> {
  const xml = await structuralText(opened, part);
  if (typeof xml !== "string") return xml;
  const unparseable: PartRefused = { ...malformed(normalizePartName(part)), detail: "rels-unparseable" };
  if (!scanXml(xml, { open() {}, close() {}, text() {} })) return unparseable;
  const rels = parseRels(xml);
  return rels.ok ? { relationships: rels.relationships } : unparseable;
}

// The relationship id of a `<sheet>`, whatever prefix the file binds the relationships namespace to.
function attrOfPrefix(attrs: readonly Attr[], local: string): string | null {
  for (const a of attrs) if (a.name.endsWith(`:${local}`)) return a.value;
  return null;
}

// ---- dates from the number formats ----

/* The built-in number formats that are dates or date-times (ECMA-376 18.8.30, the East Asian locales' too); 18-21,
   32-35 and 45-47 carry only a time and stay numbers. */
export const BUILTIN_DATE_FORMATS = new Set([
  14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 36, 50, 51, 52, 53, 54, 55, 56, 57, 58,
]);

/** The most characters of a format code that is looked into: a program writes no more than 255. */
const FORMAT_CHARS = 1024;

/** A custom format code's kind: `date` when it carries a year, a day or a month, `time` when only time tokens, else
 * null. Quoted text, escapes, fills, colours and conditions are not tokens; `m` is a minute after an hour or before a
 * second, else a month. */
export function formatKind(code: string): "date" | "time" | null {
  if (code.length > FORMAT_CHARS) return null;
  let f = code
    .replace(/"[^"]*"/g, "")
    .replace(/\\./g, "")
    .replace(/[_*]./g, "");
  let elapsed = false;
  f = f.replace(/\[(h+|m+|s+)\]/gi, (_m, t: string) => {
    elapsed = true;
    return t.charAt(0).toLowerCase() === "m" ? "h" : t.charAt(0).toLowerCase();
  });
  f = (f.replace(/\[[^\]]*\]/g, "").split(";")[0] ?? "").toLowerCase().replace(/am\/pm|a\/p/g, "");
  if (/[yd]/.test(f)) return "date";
  let time = elapsed || /[hs]/.test(f);
  for (const m of f.matchAll(/m+/g)) {
    let before = m.index - 1;
    while (before >= 0 && (f[before] === ":" || f[before] === " ")) before--;
    let after = m.index + m[0].length;
    while (after < f.length && (f[after] === ":" || f[after] === " " || f[after] === ".")) after++;
    if (f[before] === "h" || f[after] === "s") time = true;
    else return "date";
  }
  return time ? "time" : null;
}

const DAY_MS = 86_400_000;
const pad = (n: number, w = 2): string => String(n).padStart(w, "0");

/** A stored serial as an ISO date (with `THH:MM:SS` when it has a time part) under the workbook's date system, or null
 * when the system cannot express it: before day 1, the 1900 system's nonexistent 29 February 1900, past year 9999. */
export function serialToIso(lexical: string, date1904: boolean): string | null {
  if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(lexical.trim())) return null;
  const x = Number(lexical);
  if (!Number.isFinite(x) || x < 0) return null;
  let days = Math.floor(x);
  const frac = x - days;
  let secs = Math.round(frac * 86400);
  if (secs >= 86400) {
    days += 1;
    secs -= 86400;
  }
  let epochDays: number;
  if (date1904) epochDays = Date.UTC(1904, 0, 1) / DAY_MS + days;
  else {
    if (days < 1 || days === 60) return null;
    epochDays = Date.UTC(1899, 11, days < 60 ? 31 : 30) / DAY_MS + days;
  }
  const d = new Date(epochDays * DAY_MS);
  const y = d.getUTCFullYear();
  if (!(y >= 1 && y <= 9999)) return null;
  const date = `${pad(y, 4)}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  if (frac === 0) return date;
  return `${date}T${pad(Math.floor(secs / 3600))}:${pad(Math.floor((secs % 3600) / 60))}:${pad(secs % 60)}`;
}

/** What the workbook's shared parts give every sheet: the shared strings (null when the package has none) and which
 * cell styles are date formats. */
export type XlsxSupport = {
  readonly shared: { at(index: number): string | undefined } | null;
  readonly dateStyle: (style: string | null) => boolean;
  readonly date1904: boolean;
};

/** Reads the shared strings and the styles, once the text the reading needs is within its limit. */
export async function readXlsxSupport(
  opened: Opened,
  book: XlsxBook,
  sheetParts: readonly string[],
): Promise<XlsxSupport | Refusal> {
  const wanted = new Set<string>([...sheetParts, SHARED_STRINGS_PART]);
  const over = textWithin(opened, (n: PartName) => wanted.has(n), readBounds.xlsx.declared_text);
  if (over !== null) return over;
  let shared: string[] | null = null;
  if (hasPart(opened, SHARED_STRINGS_PART)) {
    const xml = await partText(opened, SHARED_STRINGS_PART);
    if (typeof xml !== "string") return xml;
    const strings: string[] = [];
    if (
      !scanXml(
        xml,
        richTextReader("si", (text) => strings.push(text)),
      )
    )
      return malformed(SHARED_STRINGS_PART);
    shared = strings;
  }
  const formats = stylesReader();
  if (hasPart(opened, STYLES_PART)) {
    const xml = await structuralText(opened, STYLES_PART);
    if (typeof xml !== "string") return xml;
    if (!scanXml(xml, formats.reader)) return malformed(STYLES_PART);
  }
  return { shared, dateStyle: formats.dateStyle, date1904: book.date1904 };
}

/** Reads each element `name` of rich text (a shared string, a comment) as the text of its runs, its phonetic runs left
 * out, and gives it to `take` as it closes, with its attributes. `hold` is told the length of each run of text before
 * it is added to what is in hand. */
export function richTextReader(
  name: string,
  take: (text: string, attrs: readonly Attr[]) => void,
  hold: (chars: number) => void = () => {},
): XmlReader {
  let cur: { text: string; readonly attrs: readonly Attr[] } | null = null;
  let inT = false;
  let phonetic = 0;
  return {
    open(local, attrs, self) {
      if (local === name) cur = { text: "", attrs };
      else if (local === "rPh" && !self) phonetic++;
      else if (local === "t" && phonetic === 0) inT = !self;
    },
    close(local) {
      if (local === name && cur !== null) {
        take(decodeEscapes(cur.text), cur.attrs);
        cur = null;
      } else if (local === "rPh") {
        if (phonetic > 0) phonetic--;
      } else if (local === "t") inT = false;
    },
    text(t) {
      if (!inT || cur === null) return;
      hold(t.length);
      cur.text += t;
    },
  };
}

/** Reads the number formats of a styles part: `dateStyle` says whether a cell's style is a date's. */
export function stylesReader(): { readonly reader: XmlReader; readonly dateStyle: XlsxSupport["dateStyle"] } {
  const numFmts = new Map<number, string>();
  const xfs: number[] = [];
  let inCellXfs = false;
  const reader: XmlReader = {
    open(name, attrs, self) {
      if (name === "numFmt") {
        const id = attr(attrs, "numFmtId");
        if (id !== null) numFmts.set(Number.parseInt(id, 10), attr(attrs, "formatCode") ?? "");
      } else if (name === "cellXfs" && !self) inCellXfs = true;
      else if (name === "xf" && inCellXfs) xfs.push(Number.parseInt(attr(attrs, "numFmtId") ?? "0", 10));
    },
    close(name) {
      if (name === "cellXfs") inCellXfs = false;
    },
    text() {},
  };
  const kinds = new Map<number, boolean>();
  const dateStyle = (style: string | null): boolean => {
    const i = style !== null && /^\d+$/.test(style) ? Number(style) : 0;
    let known = kinds.get(i);
    if (known === undefined) {
      const id = xfs[i];
      known =
        id !== undefined &&
        (BUILTIN_DATE_FORMATS.has(id) || (id >= 164 && formatKind(numFmts.get(id) ?? "") === "date"));
      kinds.set(i, known);
    }
    return known;
  };
  return { reader, dateStyle };
}

// ---- shared formulas ----

/** A formula moved `dr` rows and `dc` columns as a spreadsheet moves a shared formula's dependents: every relative
 * reference moves, an absolute one (`$`) stays, text in quotes is left alone, and one moved off the grid is `#REF!`. */
export function shiftFormula(f: string, dr: number, dc: number): string {
  if (dr === 0 && dc === 0) return f;
  const CELL = /^(\$?)([A-Za-z]{1,3})(\$?)(\d{1,7})$/;
  const COL = /^\$?[A-Za-z]{1,3}$/;
  const ROW = /^\$?\d{1,7}$/;
  const colOf = (letters: string): number => {
    let n = 0;
    for (const ch of letters.toUpperCase()) n = n * 26 + ch.charCodeAt(0) - 64;
    return n;
  };
  const move = (abs: boolean, v: number, d: number, max: number): number | null => {
    if (abs) return v;
    const n = v + d;
    return n >= 1 && n <= max ? n : null;
  };
  let out = "";
  let i = 0;
  while (i < f.length) {
    const ch = f.charAt(i);
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      for (;;) {
        const k = f.indexOf(ch, j);
        if (k < 0) {
          j = f.length;
          break;
        }
        if (f.charAt(k + 1) === ch) {
          j = k + 2;
          continue;
        }
        j = k + 1;
        break;
      }
      out += f.slice(i, j);
      i = j;
      continue;
    }
    if (/[$A-Za-z0-9_.]/.test(ch)) {
      let j = i;
      while (j < f.length && /[$A-Za-z0-9_.]/.test(f.charAt(j))) j++;
      const run = f.slice(i, j);
      const m = CELL.exec(run);
      if (m && f.charAt(j) !== "(" && m[2] !== undefined && m[4] !== undefined) {
        const c = move(m[1] === "$", colOf(m[2]), dc, GRID_COLUMNS);
        const r = move(m[3] === "$", Number.parseInt(m[4], 10), dr, GRID_ROWS);
        out += c === null || r === null ? "#REF!" : `${m[1]}${columnLetters(c)}${m[3]}${r}`;
        i = j;
        continue;
      }
      const rest = f.charAt(j) === ":" ? /^\$?[A-Za-z0-9]{1,7}/.exec(f.slice(j + 1)) : null;
      const other = rest?.[0];
      if (other !== undefined && COL.test(run) && COL.test(other)) {
        const a = move(run.startsWith("$"), colOf(run.replace("$", "")), dc, GRID_COLUMNS);
        const b = move(other.startsWith("$"), colOf(other.replace("$", "")), dc, GRID_COLUMNS);
        out +=
          a === null || b === null
            ? "#REF!"
            : `${run.startsWith("$") ? "$" : ""}${columnLetters(a)}:${other.startsWith("$") ? "$" : ""}${columnLetters(b)}`;
        i = j + 1 + other.length;
        continue;
      }
      if (other !== undefined && ROW.test(run) && ROW.test(other)) {
        const a = move(run.startsWith("$"), Number.parseInt(run.replace("$", ""), 10), dr, GRID_ROWS);
        const b = move(other.startsWith("$"), Number.parseInt(other.replace("$", ""), 10), dr, GRID_ROWS);
        out +=
          a === null || b === null
            ? "#REF!"
            : `${run.startsWith("$") ? "$" : ""}${a}:${other.startsWith("$") ? "$" : ""}${b}`;
        i = j + 1 + other.length;
        continue;
      }
      out += run;
      i = j;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

// ---- one sheet's walk ----

/** One cell as its markup states it: its reference, type and style, its formula with its type, range and shared index,
 * its value and its inline text, each null when it states none. */
export type RawCell = {
  readonly ref: string | null;
  readonly t: string | null;
  readonly s: string | null;
  f: string | null;
  fType: string | null;
  fRef: string | null;
  si: string | null;
  v: string | null;
  is: string | null;
};

/** What a sheet's markup tells: a row as it opens, each of its cells as it closes, the row's end, and an element outside
 * the rows' cells. `hold`, when given, is told the length of each run of a cell's text before it is added to what is in
 * hand; and a reader that sets `formulas` to false is given the empty text for a formula. */
export interface SheetMarkup {
  readonly formulas?: false;
  hold?(chars: number): void;
  row(attrs: readonly Attr[]): void;
  cell(cell: RawCell): void;
  endRow(): void;
  other(name: string, attrs: readonly Attr[]): void;
}

/** Reads a sheet part's markup as rows and cells. */
export function sheetReader(to: SheetMarkup): XmlReader {
  let inRow = false;
  let cell: RawCell | null = null;
  let target: "f" | "v" | "t" | null = null;
  let inIs = false;
  let phonetic = 0;
  let buf = "";
  const endCell = (): void => {
    const c = cell;
    cell = null;
    target = null;
    if (c !== null) to.cell(c);
  };
  return {
    open(name, attrs, self) {
      if (name === "row") {
        endCell();
        if (inRow) to.endRow();
        inRow = true;
        to.row(attrs);
        return;
      }
      if (name === "c" && inRow) {
        endCell();
        cell = {
          ref: attr(attrs, "r"),
          t: attr(attrs, "t"),
          s: attr(attrs, "s"),
          f: null,
          fType: null,
          fRef: null,
          si: null,
          v: null,
          is: null,
        };
        return;
      }
      if (cell === null) {
        to.other(name, attrs);
        return;
      }
      if (name === "f") {
        cell.fType = attr(attrs, "t");
        cell.fRef = attr(attrs, "ref");
        cell.si = attr(attrs, "si");
        cell.f = "";
        target = self || to.formulas === false ? null : "f";
        buf = "";
      } else if (name === "v") {
        cell.v = "";
        target = self ? null : "v";
        buf = "";
      } else if (name === "is") {
        inIs = !self;
        cell.is = "";
      } else if (inIs && name === "rPh" && !self) phonetic++;
      else if (inIs && name === "t" && phonetic === 0 && !self) {
        target = "t";
        buf = "";
      }
    },
    close(name) {
      if (name === "row") {
        endCell();
        if (inRow) to.endRow();
        inRow = false;
      } else if (name === "c") endCell();
      else if (cell === null) return;
      else if ((name === "f" || name === "v") && target === name) {
        cell[name] = buf;
        target = null;
      } else if (name === "t" && target === "t") {
        cell.is = (cell.is ?? "") + buf;
        target = null;
      } else if (name === "rPh" && phonetic > 0) phonetic--;
      else if (name === "is") inIs = false;
    },
    text(t) {
      if (target === null) return;
      to.hold?.(t.length);
      buf += t;
    },
  };
}

const isYes = (written: string | null): boolean => written === "1" || written === "true";

/** Whether a part's root element is a sheet's: of cells, of a chart, of a dialog or of macros. */
export const isSheetRoot = (root: string | null): boolean =>
  root !== null && /^(?:work|chart|dialog|macro)sheet$/.test(root);

/** Tells a sheet's hidden rows and columns from its markup as it passes, its columns first, a row the sheet does not list
 * being hidden where it says that such rows are. */
export class XlsxHidden {
  /** Hidden rows and columns whose place cannot be told. */
  lost = 0;
  private readonly runs: HiddenRuns;
  private row = 0;
  private unlisted = false;
  // How many more elements hide a column than hide the one before it, since they may stand in any order and overlap;
  // null for none.
  private columns: Int32Array | null = null;
  // Whether the rows have begun, before which a sheet's columns stand.
  private begun = false;
  // Whether the rows have ended: a drawing after them has a `row` of its own.
  private ended = false;
  constructor(begins: (run: HiddenRun) => void) {
    this.runs = new HiddenRuns(begins);
  }

  open(name: string, attrs: readonly Attr[]): void {
    if (name === "sheetFormatPr") this.unlisted = isYes(attr(attrs, "zeroHeight"));
    else if (name === "col" && isYes(attr(attrs, "hidden"))) {
      const min = Number.parseInt(attr(attrs, "min") ?? "", 10);
      const max = Number.parseInt(attr(attrs, "max") ?? "", 10);
      if (!(min >= 1 && max >= min) || this.begun) this.lost++;
      else if (min <= GRID_COLUMNS) {
        this.columns ??= new Int32Array(GRID_COLUMNS + 2);
        this.columns[min] = (this.columns[min] ?? 0) + 1;
        const after = Math.min(max, GRID_COLUMNS) + 1;
        this.columns[after] = (this.columns[after] ?? 0) - 1;
      }
    } else if (name === "sheetData") this.passColumns();
    else if (name === "row" && !this.ended) {
      this.passColumns();
      const r = attr(attrs, "r");
      const row = r === null ? this.row + 1 : /^[1-9]\d*$/.test(r) ? Number(r) : 0;
      const hidden = isYes(attr(attrs, "hidden"));
      if (row <= this.row || row > GRID_ROWS) {
        if (hidden || this.unlisted) this.lost++;
        return;
      }
      this.passes(row);
      if (hidden) this.runs.add("rows", row, row);
      this.row = row;
    }
  }

  close(name: string): void {
    if (name !== "sheetData" || this.ended) return;
    this.passes(GRID_ROWS + 1);
    this.ended = true;
  }

  /** The sheet's markup ended, before its rows began where it is cut there. */
  end(): void {
    this.passColumns();
  }

  private passColumns(): void {
    this.begun = true;
    const { columns } = this;
    this.columns = null;
    if (columns === null) return;
    for (let at = 1, over = 0; at <= GRID_COLUMNS; at++) {
      over += columns[at] ?? 0;
      if (over > 0) this.runs.add("columns", at, at);
    }
  }

  /** Passes the rows not listed before `row`. */
  private passes(row: number): void {
    if (this.unlisted && row > this.row + 1) this.runs.add("rows", this.row + 1, row - 1);
  }
}

const ROWS_RANGE = /^\$?([A-Za-z]{1,3})\$?(\d+)(?::\$?([A-Za-z]{1,3})\$?(\d+))?$/;

/** Walks one sheet's part, calling `onCell` for each cell holding a value or a formula, in the file's order; answers
 * the hidden rows and columns and the part's root element, or the part's refusal. The root must be a sheet's, rows and the
 * cells of a row must come in increasing order, an array's range must begin at its own cell and overlap no other, and a
 * shared formula's dependent must follow its master: otherwise the part is malformed, never read with a cell lost or
 * guessed. */
export async function walkXlsxSheet(
  opened: Opened,
  sheet: XlsxSheet,
  support: XlsxSupport,
  onCell: (cell: WalkedCell) => void,
): Promise<SheetWalk | Refusal> {
  if (sheet.part === null) return { ok: false, code: "part-unreadable", part: sheet.name, detail: "part-absent" };
  const part = sheet.part;
  const xml = await partText(opened, part);
  if (typeof xml !== "string") return xml;
  const hidden: HiddenRun[] = [];
  const hides = new XlsxHidden((run) => hidden.push(run));
  const masters = new Map<string, { formula: string; row: number; column: number }>();
  const arrays = new ArrayIndex();
  let root: string | null = null;
  let rowNo = 0;
  let colNo = 0;
  let bad = false;
  const markup = sheetReader({
    row(attrs) {
      const r = attr(attrs, "r");
      const given = r !== null && /^[1-9]\d*$/.test(r) ? Number(r) : null;
      if (r !== null && (given === null || given <= rowNo)) bad = true;
      rowNo = given ?? rowNo + 1;
      if (rowNo > GRID_ROWS) bad = true;
      colNo = 0;
    },
    cell(c) {
      const at = c.ref === null ? null : corner(c.ref);
      if (c.ref !== null && (at === null || at.column <= colNo)) bad = true;
      colNo = at !== null ? at.column : colNo + 1;
      if (colNo > GRID_COLUMNS || (at !== null && at.row !== rowNo)) bad = true;
      const row = rowNo;
      const column = colNo;
      if (c.si !== null && c.fType === "shared") {
        if (c.f !== null && c.f !== "") masters.set(c.si, { formula: c.f, row, column });
        else {
          const m = masters.get(c.si);
          if (m === undefined) {
            bad = true;
            return;
          }
          c.f = shiftFormula(m.formula, row - m.row, column - m.column);
        }
      }
      let array: string | null = null;
      if (c.fType === "array" && c.f !== null) {
        const m = c.fRef === null ? null : ROWS_RANGE.exec(c.fRef);
        const a = m?.[1] !== undefined && m[2] !== undefined ? corner(`${m[1]}${m[2]}`) : null;
        const b = m?.[3] !== undefined && m[4] !== undefined ? corner(`${m[3]}${m[4]}`) : a;
        if (c.fRef === null || a === null || b === null || a.row !== row || a.column !== column) {
          bad = true;
          return;
        }
        const range = { ref: c.fRef, formula: c.f, r1: a.row, c1: a.column, r2: b.row, c2: b.column };
        if (b.row < a.row || b.column < a.column || !arrays.add(range)) {
          bad = true;
          return;
        }
        array = c.fRef;
      } else if (c.f === null) {
        const a = arrays.find(row, column);
        if (a !== null) {
          c.f = a.formula;
          array = a.ref;
        }
      }
      if (c.v === null && c.f === null && c.is === null) return;
      onCell(resolveCell(c, row, column, array, support));
    },
    endRow() {},
    other() {},
  });
  const ok = scanXml(xml, {
    ...markup,
    open(name, attrs, self, ns) {
      if (root === null) root = name;
      hides.open(name, attrs);
      markup.open(name, attrs, self, ns);
    },
    close(name, ns) {
      hides.close(name);
      markup.close(name, ns);
    },
  });
  hides.end();
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!ok || bad || !isSheetRoot(root)) return malformed(part);
  return { hidden, untold: hides.lost, root: root ?? "" };
}

const BOOLEAN: Readonly<Record<string, string>> = { "1": "TRUE", "0": "FALSE", true: "TRUE", false: "FALSE" };

/** One raw cell as a walked cell: its text, kind and stored value as the file states them. */
export function resolveCell(
  c: RawCell,
  row: number,
  column: number,
  array: string | null,
  support: XlsxSupport,
): WalkedCell {
  const asText = c.t === "s" || c.t === "inlineStr" || c.t === "str";
  const base = { row, column, formula: c.f, array, asText };
  const plain = (text: string | null, undetermined: WalkedCell["undetermined"] = null): WalkedCell => ({
    ...base,
    text,
    kind: null,
    stored: null,
    undetermined,
  });
  if (c.f !== null && c.v === null && c.is === null) return plain(null, "formula-uncached");
  switch (c.t) {
    case "s": {
      const i = c.v !== null && /^\d+$/.test(c.v) ? Number(c.v) : -1;
      const s = i < 0 ? undefined : support.shared?.at(i);
      return s === undefined ? plain(null, "shared-string-absent") : plain(s);
    }
    case "inlineStr": {
      const t = c.is ?? c.v;
      return plain(t === null ? null : decodeEscapes(t));
    }
    case "str":
      return plain(c.v === null ? null : decodeEscapes(c.v));
    case "b": {
      const b = c.v === null ? undefined : BOOLEAN[c.v];
      return b === undefined ? plain(c.v) : { ...base, text: b, kind: "boolean", stored: c.v, undetermined: null };
    }
    case "e":
      return { ...base, text: c.v, kind: "error", stored: c.v, undetermined: null };
    case "d":
      return { ...base, text: c.v, kind: "date", stored: c.v, undetermined: null };
    case null:
    case "n": {
      if (c.v !== null && support.dateStyle(c.s)) {
        const iso = serialToIso(c.v, support.date1904);
        if (iso !== null) return { ...base, text: iso, kind: "date", stored: c.v, undetermined: null };
      }
      return plain(c.v);
    }
    default:
      return plain(null, "cell-type-unknown");
  }
}
