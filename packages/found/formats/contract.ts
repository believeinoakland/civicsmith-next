// The contract of `found/formats`: the readers of spreadsheet and delimited formats, and the one place those formats
// are known. It reads the cells of a delimited file or of a sheet's range of an XLSX or ODS workbook to their end, or
// refuses; reads a workbook's formulas beside their cached values, its constants, its hidden parts, its macros and its
// external links, none of them run or followed; and writes tables and named steps as an XLSX spreadsheet. Pure: no
// storage, no clock, no words. Every refusal is a returned code; bytes are untrusted, and every size and count read
// from them is bounded by a limit of `found/runtime-limits`, named in the refusal with its figure.

import type {
  PartRefusal as MemberRefusal,
  NotAZipCode,
  UndeterminedCode,
  VbaCode,
  VbaModuleCode,
} from "@civicsmith/found-formats-container";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import { readCells as readCellsImpl } from "./src/cells.ts";
import { readWorkbook as readWorkbookImpl } from "./src/workbook.ts";
import { writeSpreadsheet as writeSpreadsheetImpl } from "./src/write.ts";

// ---- what every reading shares ----

/** A spreadsheet or delimited format this package reads. */
export type SheetFormat = "delimited" | "xlsx" | "ods";

/** A limit of `found/runtime-limits` the bytes are over: the limit's code, its figure and the size measured, in the
 * same unit (`null` where the container met the limit before it measured a size). The same bytes are refused again,
 * so the refusal is final. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export type OverLimit = {
  readonly ok: false;
  readonly code: "over-limit";
  readonly key: BoundKey;
  readonly limit: number;
  readonly size: number | null;
};

/** Why a workbook's package could not be opened as a spreadsheet. */
export type PackageCode =
  /** The bytes are not a readable ZIP; `detail` is the container's own code. */
  | "not-a-workbook"
  /** A readable ZIP that is no spreadsheet the registry knows (a plain ZIP, or another office format); `detail` names
   * what it is. */
  | "not-a-spreadsheet"
  /** A ZIP whose flavour cannot be honestly told; `detail` is the container's reason. */
  | "format-undetermined";

/** An office format a readable ZIP may be that is no spreadsheet: a plain ZIP, or a registry row of another office
 * format. */
export type OtherFormat = "zip" | "docx" | "pptx" | "odt" | "odp";

/** The detail of a package refused: the container's code for bytes that are not a readable ZIP or whose flavour is
 * undetermined, or the format a readable ZIP is instead. */
export type PackageDetail = NotAZipCode | UndeterminedCode | OtherFormat;

/** A workbook's package refused: its code and the container's detail. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type PackageRefused = { readonly ok: false; readonly code: PackageCode; readonly detail: PackageDetail };

/** Why a part a reading needs could not be read. */
export type PartCode =
  /** The part could not be read from the container; `detail` is the member's refusal. */
  | "part-unreadable"
  /** The part's bytes are not text in the encoding it declares, or not one this package decodes. */
  | "part-undecodable"
  /** The part is not well-formed markup, or not what its format allows: a tag left open, a reference naming no
   * character, an element out of place, a cell or a sheet's name stated twice, arrays that overlap, or a shared
   * formula naming a master it does not hold. */
  | "part-malformed";

/** Why a part could not be read from the container: the member's own refusal, or a relationships part the container
 * could not parse. */
export type PartDetail = MemberRefusal["code"] | "rels-unparseable";

/** A part refused: its code, its name and, for an unreadable part, the container's detail. */
export type PartRefused = {
  readonly ok: false;
  readonly code: PartCode;
  readonly part: string;
  readonly detail: PartDetail | null;
};

/** A cell's address: its 1-based row and column, as its sheet numbers them. */
export type CellAddress = { readonly row: number; readonly column: number };

/** Why one cell's text is undetermined while the rest of the reading stands. */
export type CellUndeterminedCode =
  /** A delimited file's field holds bytes its window's encoding cannot read, or the encoding is undetermined. */
  | "encoding-undetermined"
  /** A field of a window read as `us-ascii` holds a byte of 0x80 or more. */
  | "not-us-ascii"
  /** A field of a UTF-8 window holds a byte sequence UTF-8 does not allow. */
  | "invalid-utf8"
  /** A field of a UTF-16 file holds a code unit UTF-16 does not allow. */
  | "invalid-utf16"
  /** A cell names a shared string the workbook does not hold. */
  | "shared-string-absent"
  /** A formula cell with no cached value: its value is the formula's, and nothing here computes it. */
  | "formula-uncached"
  /** A cell whose type the format does not define. */
  | "cell-type-unknown";

/** A cell whose text is undetermined: its address and why. Its slot in the rows is `null`, never a guessed text. */
// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type CellUndetermined = CellAddress & { readonly code: CellUndeterminedCode };

/** What a cell is, when it is not text or a number as written. */
export type CellKind = "date" | "boolean" | "error";

/** A cell whose text is a reading of what the file stores: a date (its text the ISO date or date-time, `stored` the
 * number or value the file holds), a boolean (`TRUE` or `FALSE`, `stored` as the file writes it), or an error (its
 * text the error as written). */
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
export type TypedCell = CellAddress & { readonly kind: CellKind; readonly stored: string };

// ---- the cells of a source ----

/** Where cells are read from: a whole delimited file, claimed as delimited by the caller (the bytes never decide it),
 * or one sheet of a workbook by its name, in an A1 range (`A1:C10`, a single cell, `$` allowed) or `null` for every
 * cell the sheet holds. */
// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
export type CellsExtent = { readonly whole: "delimited" } | { readonly sheet: string; readonly range: string | null };

/** What a delimited file's reading may be told: the legacy charset its source declared (a header's charset), used for
 * text that is not UTF-8. */
export type CellsOptions = { readonly charset?: string | null };

/** A delimiter a delimited file is read under. */
export type DelimiterName = "comma" | "semicolon" | "tab" | "pipe";

/** Why a delimited file's delimiter is undetermined; the file is then read as one column. */
export type DelimiterCode =
  /** Fewer than two complete records in a window: nothing can be consistent. */
  | "delimiter-too-few-records"
  /** Two or more candidates are equally consistent. */
  | "delimiter-tied"
  /** No candidate occurs on a majority of the records. */
  | "delimiter-none-consistent";

/** How a delimited file was decoded and split, recorded on the reading as facts of their own: the encoding (`null`
 * when undetermined), whether it was assumed (no byte-order mark decided it), the evidence (the undecodable fields and
 * their share of the fields), the byte offsets of windows whose own decision differs from the file's, and the
 * delimiter or why it is undetermined. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export type Dialect = {
  readonly encoding: string | null;
  readonly assumed: boolean;
  readonly undecodable: number;
  readonly undecodableShare: number;
  readonly disagree: readonly number[];
  readonly delimiter: DelimiterName | null;
  readonly delimiterUndetermined: DelimiterCode | null;
};

/** A source read to its end: each row that holds a cell, as a list of cells from the extent's first column (`null` for
 * an empty or undetermined cell, which keeps its column), with the row number its sheet gave it; the first column's
 * number and the widest row's width; the undetermined and typed cells; and, for a delimited file, its dialect. A
 * delimited file's row is its record's number; no row is taken as a header. */
// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
export type CellsRead = {
  readonly ok: true;
  readonly format: SheetFormat;
  readonly rows: readonly (readonly (string | null)[])[];
  readonly rowNumbers: readonly number[];
  readonly firstColumn: number;
  readonly width: number;
  readonly undetermined: readonly CellUndetermined[];
  readonly typed: readonly TypedCell[];
  readonly dialect: Dialect | null;
};

/** Why a source could not be read to its end, beyond its package's and parts' refusals and its limits. */
export type CellsCode =
  /** No bytes at all. */
  | "empty"
  /** A whole delimited extent whose bytes open with another format's signature. */
  | "not-delimited"
  /** A delimited file's byte-order mark names an encoding this package does not decode (UTF-32). */
  | "encoding-unsupported"
  /** A quote opened in a delimited file is never closed; `at` is the row it opened on. */
  | "quote-unclosed"
  /** The workbook has no sheet of the extent's name. */
  | "sheet-absent"
  /** The extent's range is not an A1 range on the sheet's grid. */
  | "range-invalid";

/** A source refused for a reason of its own; `at` is the row a quote opened on, else null; `extent` is the sheet's
 * name the workbook does not hold, or the range as given that is not one, else null; `sheets` is the number of
 * sheets the workbook holds when a sheet is absent, else null. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type CellsRefused = {
  readonly ok: false;
  readonly code: CellsCode;
  readonly at: number | null;
  readonly extent: string | null;
  readonly sheets: number | null;
};

/** Every refusal of `readCells`. */
export type CellsRefusal = CellsRefused | OverLimit | PackageRefused | PartRefused;

/**
 * Reads the cells of `extent` in `bytes` to their end, or refuses; a short table is never made. A sheet extent's
 * bytes are told XLSX or ODS from their own parts; a whole delimited extent's bytes are never told from their own
 * signature. Formulas give their cached values, never computed here; an XLSX text's `_xHHHH_` escapes are decoded.
 */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
export const readCells: (
  bytes: Uint8Array,
  extent: CellsExtent,
  options?: CellsOptions,
) => Promise<CellsRead | CellsRefusal> = readCellsImpl;

// ---- a workbook's envelope ----

/** A sheet of a workbook, in the workbook's order, and whether it is shown. */
export type SheetState = { readonly name: string; readonly state: "visible" | "hidden" | "very-hidden" };

/** One formula cell as the file holds it: its sheet and A1 address, its formula as written, the value the file cached
 * (`null` for none) with its kind and, for a typed cell, its
 * stored value, whether it calls a volatile function, and, for a cell of an array formula (an ODS
 * matrix), the array's range. A shared formula's dependents are given their master's formula moved to their own cell,
 * and an array's other cells its formula. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
export type FormulaCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly formula: string;
  readonly cached: string | null;
  readonly cachedKind: CellKind | null;
  readonly cachedStored: string | null;
  readonly volatile: boolean;
  readonly array: string | null;
};

/** One constant cell: its sheet and address, its text as `readCells` gives it, and, for a typed cell, its kind and
 * stored value. */
export type ConstantCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly value: string;
  readonly kind: CellKind | null;
  readonly stored: string | null;
};

/** A hidden part of a workbook: a sheet and how it is hidden, or a run of rows or columns of a sheet (1-based,
 * inclusive). */
export type HiddenPart =
  | { readonly sheet: string; readonly what: "sheet"; readonly state: "hidden" | "very-hidden" }
  | { readonly sheet: string; readonly what: "rows" | "columns"; readonly first: number; readonly last: number };

/** A name the workbook defines: its name, the sheet it is scoped to (`null` for the workbook), and what it refers to,
 * as written. */
export type DefinedName = { readonly name: string; readonly sheet: string | null; readonly refersTo: string };

/** Why a macro project or part was not read. */
export type MacroUnreadCode =
  | VbaCode
  | VbaModuleCode
  | MemberRefusal["code"]
  /** An OpenDocument Basic or script part: this package lists it and does not open it, so its modules, auto-run
   * procedures and suspicious names are not looked for. */
  | "macro-not-read";

/** A macro project or part that was found and not read: its part and why. */
export type MacroUnread = { readonly part: string; readonly code: MacroUnreadCode };

/** What a workbook carries that could act, read as data and never run: every part holding macros (a VBA project,
 * Excel 4.0 macro sheets, ActiveX controls, OpenDocument Basic and scripts), found by its name, its content type, the
 * relationship that names it or its root element; the module names, auto-run procedures and suspicious names read
 * from VBA projects; the script events bound in the document; and the projects and parts not read, so an empty list
 * of names beside an unread part means not looked, never none present. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export type Macros = {
  readonly parts: readonly string[];
  readonly modules: readonly string[];
  readonly autoRun: readonly string[];
  readonly suspicious: readonly string[];
  readonly events: readonly string[];
  readonly unread: readonly MacroUnread[];
};

/** A link out of the workbook, never followed: the part that states it, its kind as the file names it (`null` for
 * none), and its target. An XLSX link is each relationship whose target is external, hyperlinks included, with the
 * relationship's type; an ODS link is a linked sheet's source (`table-source`) or a hyperlink (`a`) whose target is
 * not inside the document. A reference to another file written inside a formula is in that formula, not here. */
export type ExternalLink = { readonly part: string; readonly type: string | null; readonly target: string };

/** A workbook as captured: its format and variant (`xlsm` and the like; `null` for none), its sheets, formula cells,
 * constant cells, hidden parts, defined names, macros and external links, and the cells whose text is undetermined. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
// canon:vkfdk1 — What the envelope adds
export type WorkbookRead = {
  readonly ok: true;
  readonly format: "xlsx" | "ods";
  readonly variant: string | null;
  readonly sheets: readonly SheetState[];
  readonly formulas: readonly FormulaCell[];
  readonly constants: readonly ConstantCell[];
  readonly hidden: readonly HiddenPart[];
  readonly names: readonly DefinedName[];
  readonly macros: Macros;
  readonly externalLinks: readonly ExternalLink[];
  readonly undetermined: readonly (CellUndetermined & { readonly sheet: string })[];
};

/** Every refusal of `readWorkbook`. */
export type WorkbookRefusal =
  { readonly ok: false; readonly code: "empty"; readonly at: null } | OverLimit | PackageRefused | PartRefused;

/** Reads a workbook's formulas, constants, hidden parts, names, macros and external links, whole, or refuses. Nothing
 * is computed, run or followed. */
export const readWorkbook: (bytes: Uint8Array) => Promise<WorkbookRead | WorkbookRefusal> = readWorkbookImpl;

// ---- writing a spreadsheet ----

/** A value written to a cell: text, a number as a decimal numeral (`-12.5`, `1E-3`), or a boolean. */
export type WriteValue = { readonly text: string } | { readonly number: string } | { readonly boolean: boolean };

/** A cell written: empty (`null`), a value, or a formula (written without its leading `=`) with the value to cache
 * beside it (`null` for none, so a program computes it on opening). */
export type WriteCell = null | WriteValue | { readonly formula: string; readonly cached: WriteValue | null };

/** A table written as one sheet: its sheet's name and its rows, row 1 first. */
export type WriteTable = { readonly name: string; readonly rows: readonly (readonly WriteCell[])[] };

/** A named step: its name (written in column A) and its formula or value (written in column B of its row). */
export type WriteStep = { readonly name: string; readonly result: WriteCell };

/** The sheet the steps are written on, last: its name and the steps, one a row. */
export type WriteSteps = { readonly sheet: string; readonly steps: readonly WriteStep[] };

/** Why a spreadsheet could not be written as given. */
export type WriteCode =
  /** No table and no steps: a workbook holds at least one sheet. */
  | "sheets-none"
  /** A sheet's name is empty, over 31 characters, holds one of `[]:*?/\`, or begins or ends with `'`. */
  | "sheet-name-invalid"
  /** Two sheets' names are the same, read without regard to case. */
  | "sheet-name-taken"
  /** A number that is not a decimal numeral. */
  | "number-invalid"
  /** An empty formula, or one written with its leading `=`. */
  | "formula-invalid"
  /** A text or formula holding a character XML 1.0 cannot carry; it is never dropped silently. */
  | "text-unwritable"
  /** More rows than a sheet's grid holds (1,048,576). */
  | "rows-over-grid";

/** A spreadsheet refused: its code, and the sheet (`null` when the refusal is the workbook's) and cell (`null` when
 * the refusal is the sheet's or the workbook's) it concerns. */
export type WriteRefused = {
  readonly ok: false;
  readonly code: WriteCode;
  readonly sheet: string | null;
  readonly cell: string | null;
};

/** A written spreadsheet: its bytes and their media type. */
export type Written = { readonly ok: true; readonly bytes: Uint8Array; readonly mediaType: string };

/**
 * Writes `tables` as one sheet each, in order, and `steps`, when given, as the last sheet, into the smallest XLSX
 * package every spreadsheet program opens, its parts stored uncompressed, or refuses. Nothing is computed: a formula
 * cell carries the formula and the cached value it is given. Text is written so that every program reads it back as
 * given: a carriage return as a character reference, and an underscore that would begin SpreadsheetML's `_xHHHH_`
 * escape as that escape. The workbook's byte limit is the package's whole size, checked as each row is written.
 */
export const writeSpreadsheet: (
  tables: readonly WriteTable[],
  steps: WriteSteps | null,
) => Written | WriteRefused | OverLimit = writeSpreadsheetImpl;
