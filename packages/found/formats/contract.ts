// The contract of `found/formats`: the one place a format is known, and the readers of office, delimited and text
// formats. It tells what a file is from its bytes and then its declared type, and names what has no reader. It reads
// DOCX, DOC, PPTX, XLSX, XLS, ODT, ODS, ODP, delimited files, web pages, plain text, JSON and XML as units of text, one shape
// for all, each with its kind and the place a citation names it by, a piece at a time; and says what a document holds
// beside its text. PDF and pictures are named here and read by other packages. For analysis it reads the cells of a
// delimited file or of a sheet's range of a workbook to their end, or refuses; reads a workbook's formulas beside
// their cached values, its constants, its hidden parts, its macros and its external links, none of them run or
// followed; and writes tables and named steps as an XLSX spreadsheet. Pure: no storage, no clock, no words. Every
// refusal is a returned code; bytes are untrusted, and every size and count read from them is bounded by a limit of
// `found/runtime-limits`, named in the refusal with its figure.

import type {
  Flavour,
  ImageRef,
  ImagesUnread,
  PartRefusal as MemberRefusal,
  NotAZipCode,
  Sha256Hex,
  Source,
  UndeterminedCode,
  VbaCode,
  VbaModuleCode,
} from "@civicsmith/found-formats-container";
import type {
  ContainerKind,
  DocTableExtent,
  DocumentFacts,
  EnvelopeExtent,
  Extent,
  SheetRangeExtent,
} from "@civicsmith/found-passages";
import type { BoundKey, BoundRef } from "@civicsmith/found-runtime-limits";
import { readCells as readCellsImpl, readSheets as readSheetsImpl } from "./src/cells.ts";
import { detectFormat as detectFormatImpl } from "./src/detect.ts";
import { openDocument as openDocumentImpl } from "./src/open.ts";
import { formatRows as formatRowsImpl, FLAVOURS as officeFlavoursImpl } from "./src/registry.ts";
import { countWords as countWordsImpl, textRuns as textRunsImpl, unitKinds as unitKindsImpl } from "./src/units.ts";
import { readWorkbook as readWorkbookImpl } from "./src/workbook.ts";
import { writeSpreadsheet as writeSpreadsheetImpl } from "./src/write.ts";

// ---- what every reading shares ----

/** A spreadsheet or delimited format this package reads. */
export type SheetFormat = "delimited" | "xlsx" | "ods" | "xls";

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
  /** The bytes are neither a readable ZIP, nor a compound file, nor an office file older than those; `detail` is the
   * container's own code. */
  | "not-a-workbook"
  /** A readable file of one of those kinds that is no spreadsheet the registry knows (a plain ZIP, or another office format);
   * `detail` names what it is. */
  | "not-a-spreadsheet"
  /** A ZIP whose flavour cannot be honestly told; `detail` is the container's reason. */
  | "format-undetermined";

/** An office format a readable container may be that is no spreadsheet: a plain ZIP, a registry row of another office
 * format, or a compound file of another program. */
export type OtherFormat = "zip" | "docx" | "doc" | "pptx" | "odt" | "odp" | "legacy-powerpoint" | "legacy-office";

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
   * formula naming a master it does not hold. In a compound file, a damaged header, table or directory, or records that
   * are not what theirs are. */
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
  /** A formula that the file, an XLS, holds as tokens this package cannot write out: what stands for its text is empty,
   * and its cached value is given as any other's. Listed by `readWorkbook` alone. */
  | "formula-unreadable"
  /** A cell whose type the format does not define; or, of an XLS, a number whose style or number format the file does not
   * hold whole, so that nothing tells whether it is a date. */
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
export type CellsExtent = { readonly whole: "delimited" } | SheetExtent;

/** One sheet of a workbook by its name, and a range of it or `null` for every cell it holds. */
export type SheetExtent = { readonly sheet: string; readonly range: string | null };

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
 * number and the widest row's width; the undetermined and typed cells; for each row, the columns whose cell the file
 * stores as a number, which no country's way of writing changes (`numbers`; none in a delimited file, all of whose cells
 * are text); and, for a delimited file, its dialect. A delimited file's row is its record's number; no row is taken as a
 * header. */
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
  readonly numbers: readonly (readonly number[])[];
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
 * bytes are told XLSX, ODS or XLS from their own parts; a whole delimited extent's bytes are never told from their own
 * signature. A cell that a merge covers gives the text it keeps, at its own place.
 * Formulas give their cached values, never computed here; an XLSX text's `_xHHHH_` escapes are decoded.
 */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
export const readCells: (
  bytes: Uint8Array,
  extent: CellsExtent,
  options?: CellsOptions,
) => Promise<CellsRead | CellsRefusal> = readCellsImpl;

/** Reads several ranges of one workbook, and answers for each, in order, what `readCells` answers for it. The workbook
 * is opened once and each sheet read once, however many ranges name it. The limit on a table's cells is over them all
 * together: a range that is past it is refused, and those read before it stand. */
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export const readSheets: (
  bytes: Uint8Array,
  extents: readonly SheetExtent[],
) => Promise<readonly (CellsRead | CellsRefusal)[]> = readSheetsImpl;

// ---- a workbook's envelope ----

/** A sheet of a workbook, in the workbook's order, and whether it is shown. */
export type SheetState = { readonly name: string; readonly state: "visible" | "hidden" | "very-hidden" };

/** One formula cell as the file holds it: its sheet and A1 address, its formula as written (an XLS holds no text of one,
 * and what a program shows for its tokens is given), the value the file cached (`null` for none) with its kind and, for a
 * typed cell, its stored value, whether the file stores that value as text (so that a text `7` is told from the number;
 * false of a typed cell, and where no value is cached), whether it calls a volatile function, and, for a cell of an
 * array formula (an ODS matrix), the array's range. A shared formula's dependents are given their master's formula moved
 * to their own cell, and an array's other cells its formula. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
export type FormulaCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly formula: string;
  readonly cached: string | null;
  readonly cachedKind: CellKind | null;
  readonly cachedStored: string | null;
  readonly cachedAsText: boolean;
  readonly volatile: boolean;
  readonly array: string | null;
};

/** One constant cell: its sheet and address, its text as `readCells` gives it, and, for a typed cell, its kind and
 * stored value. `numberAsText` says that the file stores the cell as text and its text reads as a number: digits with at
 * most one point, a sign before them and an exponent after them, white space around it all aside. So an identifier of
 * digits alone (`00123`) is one too: whether that is a fault is not told here. What depends on a country's way of writing
 * is left out (`1,234`, `12 %`, `$5`). It is false of a typed cell. */
export type ConstantCell = {
  readonly sheet: string;
  readonly cell: string;
  readonly value: string;
  readonly kind: CellKind | null;
  readonly stored: string | null;
  readonly numberAsText: boolean;
};

/** A hidden part of a workbook: a sheet and how it is hidden, or a run of rows or columns of a sheet (1-based,
 * inclusive), as long as the rows or columns beside each other are hidden. Where a sheet hides every row it does not
 * list, those are among them, to the end of its grid. */
export type HiddenPart =
  | { readonly sheet: string; readonly what: "sheet"; readonly state: "hidden" | "very-hidden" }
  | { readonly sheet: string; readonly what: "rows" | "columns"; readonly first: number; readonly last: number };

/** A name the workbook defines: its name, the sheet it is scoped to (`null` for the workbook), and what it refers to,
 * as written; empty for one an XLS holds in a form that cannot be written out. A name a program gives a meaning of its
 * own is under the prefix SpreadsheetML gives it (`_xlnm.Print_Area`), in an XLS too. */
export type DefinedName = { readonly name: string; readonly sheet: string | null; readonly refersTo: string };

/** Why a macro project or part was not read. */
export type MacroUnreadCode =
  | VbaCode
  | VbaModuleCode
  | MemberRefusal["code"]
  /** An OpenDocument Basic or script part, or the macros of a Word document before Word 97: this package lists it and does not
   * open it, so its modules, auto-run procedures and suspicious names are not looked for. */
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
 * not inside the document. An XLS link is each other file or program its formulas lead to (`SupBook`, stated by the
 * workbook's own part or, before Excel 97, by a sheet's) and each hyperlink out of it (`HLink`), by the names of the
 * records that hold them; and, of no kind, each sheet an Excel 4 workbook lists and keeps in a file of its own. A
 * reference to another file written inside a formula is in that formula, not here. */
export type ExternalLink = { readonly part: string; readonly type: string | null; readonly target: string };

/** A workbook as captured: its format and variant (`xlsm` and the like; `null` for none), its sheets, formula cells,
 * constant cells, hidden parts, defined names, macros and external links, and the cells whose text is undetermined. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
// canon:vkfdk1 — What the envelope adds
export type WorkbookRead = {
  readonly ok: true;
  readonly format: Exclude<SheetFormat, "delimited">;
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

// ---- the formats ----

/** Every format known: the spreadsheet and delimited formats, the word-processing documents and decks, the texts, PDF,
 * the pictures, and a plain ZIP archive. */
// canon:jmb1aw — Format entry
export type FormatKey =
  | SheetFormat
  | "docx"
  | "doc"
  | "pptx"
  | "odt"
  | "odp"
  | "html"
  | "text"
  | "json"
  | "xml"
  | "pdf"
  | "jpeg"
  | "png"
  | "zip";

/** The formats this package reads as units of text. */
export type DocumentFormat = Exclude<FormatKey, "pdf" | "jpeg" | "png" | "zip">;

/** The package that reads a format's bytes. A row only names it: this package imports neither `found/formats-pdf` nor
 * `found/images`. A ZIP's members are cut by `found/formats-container` and read as documents of their own. */
export type FormatReader = "found/formats" | "found/formats-pdf" | "found/images" | "found/formats-container";

/** One format as it is known, and everything another package may ask of a format without naming one: the media type it
 * is served as; the declared types that claim it, lower-case and without parameters; the kind of document its places
 * are judged in (`null` for an archive); the package that reads it; the published ceiling on its whole file; and how
 * its text is read, in byte windows, element by element, by pages, or not at all. */
// canon:y8r3mz — A format is known in one place, its registry entry
export type FormatRow = {
  readonly format: FormatKey;
  readonly mediaType: string;
  readonly declaredTypes: readonly string[];
  readonly container: ContainerKind;
  readonly reader: FormatReader;
  readonly limit: BoundRef;
  readonly readBy: "windows" | "elements" | "pages" | null;
};

/** The registry: one row for each format, in the order `detectFormat` asks them. Pictures are asked before a web page
 * and a PDF, so a picture carrying another format's words in a comment is a picture. */
// canon:y8r3mz — A format is known in one place, its registry entry
// canon:cbrvsx — Office and OpenDocument containers
export const formatRows: readonly FormatRow[] = formatRowsImpl;

/** The office and OpenDocument flavours the registry knows, as `found/formats-container` tells one from another and
 * `found/images` cleans one. */
// canon:y8r3mz — A format is known in one place, its registry entry
// canon:cbrvsx — Office and OpenDocument containers
export const officeFlavours: readonly Flavour[] = officeFlavoursImpl;

/** A type that is recognized and has no reader. It is named so the record can say so; the file is held whole all the
 * same. */
// canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
export type UnreadFormat =
  /** A file declared as Word's that is too damaged to look into, or, when it is opened, one of Word for DOS saved by its
   * fast save, whose form is described nowhere, or one from before Word 6 whose head has the number of no Word known. */
  | "legacy-word"
  /** A file declared as Excel's that is too damaged to look into, or that begins as none of Excel's do. */
  | "legacy-excel"
  | "legacy-powerpoint"
  /** A compound file that is none of them: an older office file, a mail message, or an encrypted office file. */
  | "legacy-office"
  | "rtf"
  | "email"
  | "gif"
  | "tiff"
  | "webp"
  | "heic"
  | "avif"
  | "bmp"
  | "jp2"
  | "ico"
  | "gzip"
  | "rar"
  | "seven-zip"
  | "tar"
  | "bzip2"
  | "xz"
  | "zstd"
  | "sqlite"
  /** Excel's binary workbook. */
  | "xlsb";

/** What a detection rests on. */
export type DetectedBy =
  /** The leading bytes. */
  | "signature"
  /** A container's own declaration and parts. */
  | "parts"
  /** The declared type, for bytes that carry no signature. */
  // canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
  | "declared-type"
  /** The bytes decode as text throughout their head, carry no signature, and no type is declared that could be theirs
   * (none, or one whose files do carry a signature). Never says more than `text`: a delimited file, JSON and XML without a prolog are claimed from their declared type. */
  // canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
  | "content";

/** How the declared type stands to what was detected: the same format, another one, or nothing that names a format (no
 * type, or one such as `application/octet-stream`). */
export type DeclaredAgrees = "same" | "other" | "none";

/** Why no format is named: a ZIP's flavour that cannot be told, a damaged container, or bytes that say nothing. */
export type FormatUndeterminedDetail = UndeterminedCode | NotAZipCode | "no-evidence";

/** What a file is: a known format, with its variant (`docm`, `xltx`; `null` for none), which of a plain text says that it
 * is a file of letters, a mailbox (`mbox`) or one letter as Apple's Mail keeps it (`emlx`); a recognized type with no
 * reader; or neither, with why. The bytes are always believed over the declared type. `source-unreadable` is a source
 * that did not give its bytes, which may be asked again. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Detection =
  | {
      readonly ok: true;
      readonly format: FormatKey;
      readonly variant: string | null;
      readonly by: DetectedBy;
      readonly declared: DeclaredAgrees;
    }
  | {
      readonly ok: true;
      readonly format: null;
      readonly unread: UnreadFormat;
      readonly by: DetectedBy;
      readonly declared: DeclaredAgrees;
    }
  | { readonly ok: false; readonly code: "format-undetermined"; readonly detail: FormatUndeterminedDetail }
  | { readonly ok: false; readonly code: "empty" | "source-unreadable" };

/** Tells what a file is from its head, its tail and, for a container, its directory and the few parts that declare it,
 * whatever its size, then from its declared type. A file's name is not asked for: it is no evidence. Never throws. */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:3tzrdt — A file's name is not evidence of a document's kind
export const detectFormat: (source: Source, declaredType: string | null) => Promise<Detection> = detectFormatImpl;

// ---- a document's readable units ----

/** What a unit of text is in its document. */
export type UnitKind =
  /** The document's own running text: a paragraph, a page, or a slide with its title and tables, outside its text
   * boxes; and apart from it, `hidden`, the words of a shape the slide hides. */
  | "body"
  /** A paragraph the file makes a heading, by its style, element or outline level. Never by its looks. */
  | "heading"
  /** A paragraph inside a cell of a word-processing document's table; the unit names the cell. */
  | "table-cell"
  /** A web page's table row, its cells told apart by a tab. */
  | "table-row"
  /** Rows of a sheet or a delimited file, a line a row, its cells told apart by a tab. A tab inside a cell is given as a
   * space, so every tab stands between two cells and the n-th of a row begins column n + 1; `readCells` and `readWorkbook` give the
   * cell's own characters. */
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  | "sheet-rows"
  | "footnote"
  | "endnote"
  | "header"
  | "footer"
  /** The words of a text box, which are in no other unit. */
  | "text-box"
  /** The words of a chart or a diagram, which the document draws and its text does not hold: titles and labels, a line
   * each; and of a chart the names of its series and the categories and figures it keeps of them, a line a category, told
   * apart by a tab; a tab or a line break inside a name, a category or a figure is given as a space. */
  | "graphic-text"
  /** The text of a slide, notes or handout master, a slide layout or an OpenDocument master page. */
  | "master-text"
  /** A reviewer's comment, or an annotation. */
  | "comment"
  /** Text deleted with changes tracked: in the file, and no longer what the document says. */
  | "tracked-deletion"
  | "speaker-note"
  /** A comment on a sheet's cell. */
  | "cell-note"
  /** What the file says of a picture, another drawing or a table for those who cannot see it: its alternative text,
   * written by the author or by a program and not shown. A picture itself is still unread. */
  | "picture-text";

/** What each kind of unit is, so that no rule tests a kind's name: whether its text is what the document says, or the
 * envelope's, which is never presented as the document's own. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
export const unitKinds: { readonly [K in UnitKind]: { readonly says: "document" | "envelope" } } = unitKindsImpl;

/**
 * One unit of a document's text, the one shape every reader answers in.
 *
 * `place` is what a citation of the unit names: `doc-para` for a paragraph (of a word-processing document in body
 * order, tables included; of a plain text; of a web page's visible text), `slide-shape` for a slide or a hidden shape
 * on it, `sheet-range` for rows, `pdf-page` for a page, and `doc-part` for text outside the body, its `element` naming
 * that piece alone within its part (`footnote 3`, `comment 12`, `¶3 (picture)`), and for a slide the deck's order gives no number. No
 * two units share a place.
 *
 * `seq` is the place of the unit's element in the document, from zero, the same however the document was cut into
 * pieces. An element longer than `limit.reading.unit_chars` is several units with one `seq`, their places' `run`
 * counting from zero, or, outside the body, their `element` naming the run from one (`footnote 3, part 2`); joined,
 * their texts are the element's. A run that shows nothing, all white space, is no unit: the runs after it keep their
 * numbers, so the gap tells it. Text is never cut and never left out for its length.
 */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export type Unit = {
  readonly seq: number;
  readonly kind: UnitKind;
  readonly place: Extent;
  /** Its text, with at least one visible character. */
  readonly text: string;
  /** What stands before `text` and is not in it, for a search or a reader who needs it: the number a list gives a paragraph
   * of a word-processing document's body (`3.`, `(a)`), which a program counts and the file does not write, counted here as the text
   * stands with its tracked deletions gone; the last words before the seam
   * of a run after the first; or the sheet's first row before a later block of its rows, its first cells alone where it
   * is longer than an eighth of a unit; empty otherwise. */
  readonly lead: string;
  /** For a unit of several paragraphs (a slide, its notes, a text box, an OpenDocument note or header), the numbers its
   * lists show them with, which are not in `text`; absent where it has none, or none that is given. */
  readonly numbers?: readonly ListNumber[];
  /** Where in `text` the cells of a table stand that the unit holds with other words, in their order: of a slide, its
   * notes or a master, and of a text box, a note, a comment, a header or a footer of any office document; absent where it
   * holds none that shows anything. A sheet's own cells are its lines', and a `table-cell` names its own. */
  readonly cells?: readonly UnitCell[];
  /** The words the unit adds to the document's: a word a seam divides is counted once, and `lead` never. */
  readonly words: number;
  /** In what the file holds and does not show: a hidden slide, a slide its deck's order leaves out, a hidden shape, a
   * hidden sheet or section, or a word-processing document's paragraph, note or box whose every word is formatted as
   * hidden; and with any of these, or with a tracked deletion, the picture, the box or the chart that stands in it. Its
   * text is read all the same. In a document stated as `hidden-words-untold` or
   * `styles-untold`, `false` does not say that it shows. */
  readonly hidden: boolean;
  /** A heading's level from 1, `null` where the file gives none and for every other kind. */
  readonly level: number | null;
  /** The table cell a `table-cell` stands in, else `null`. Its place stays its paragraph's. */
  readonly cell: DocTableExtent | null;
  /** Where in the body a unit outside it hangs: a footnote's mark, a comment's paragraph, a note's slide or cell;
   * `null` for a body unit, and where the file ties it to no one place. */
  readonly anchor: Extent | null;
  /** For `sheet-rows`, the row number of each line of `text`, a line that a break inside a cell begins being its row's;
   * else `null`. */
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  readonly lineRows: readonly number[] | null;
};

/** The number a list gives a paragraph within a unit's text (`3.`, `(a)`): the place in the text where the paragraph
 * begins, in UTF-16 units from zero, and the number. */
export type ListNumber = { readonly at: number; readonly number: string };

/** A cell of a table within a unit's text: the stretch its words take, in UTF-16 units from zero, its paragraphs a line
 * each; a number that tells its table from the unit's others; and its row and its column there from one, by the table's
 * grid, so that a cell over several columns stands in the first. An empty cell is not told. */
export type UnitCell = {
  readonly from: number;
  readonly to: number;
  readonly table: number;
  readonly row: number;
  readonly column: number;
};

/** A run of an element's text: its text, what stands before its seam, and the words it adds. */
export type TextRun = { readonly text: string; readonly lead: string; readonly words: number };

/** Cuts a text into runs of at most `limit.reading.unit_chars` characters, each ended at the last white space in the
 * final eighth of its room, or at the limit where there is none, never inside a character. A text within the limit is
 * one run. Every reader, of a page of a PDF too, divides a long element by this. */
export const textRuns: (text: string) => readonly TextRun[] = textRunsImpl;

/** A text's words: its runs of characters that are not white space. */
export const countWords: (text: string) => number = countWordsImpl;

// ---- what a reader could not read ----

/** Why something in a document that was read is not in its units, or is there in part, or what of them cannot be
 * told. */
export type UnreadCode =
  | PartCode
  /** A part's text was decoded with more than 1 character in 200 replaced; `count` is how many. */
  | "part-partly-decoded"
  /** A part that may hold text and that this package does not open: an embedded file or another program's object, or one
   * said to be a chart or a diagram and that is none; the figures of a chart of Excel before 5; a sheet that
   * a workbook of Excel 4 lists and keeps in a file of its own; and the comments of a document of Word 4 or 5 for the
   * Macintosh. */
  | "part-not-opened"
  /** Numbers that paragraphs in lists are shown with and that are not given: where the list is not defined, counts in a
   * form that is not read, or goes on from one the file does not hold; a Word document's in a note, a header, a comment
   * or a box, and where the paragraph's end is deleted with changes tracked; and a heading's outside an OpenDocument
   * text's body. A bullet is no number. `count` is how many paragraphs. */
  | "list-numbers-unread"
  /** Characters of an office document named by a symbol font's own code, which stand for no text: a check box, an arrow.
   * One written among the words stays there as the file has it. `count` is how many. */
  | "symbols-unread"
  /** A word-processing document's paragraph, note or box, at `at`, with words formatted as hidden among others that show:
   * all of them are in its text, and no reader of the document sees the hidden ones. */
  | "hidden-words-kept"
  /** Whether any words are formatted as hidden cannot be told: a document of the first Word for the Macintosh, or of Word
   * for DOS, whose styles are in another file; or one of Word for Windows 1 or 2 whose fast save gave formatting back to
   * the styles, in a form that no description gives. All the words read are in its text, and any not said to be hidden may be.
   * Stated once, of the whole document. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "hidden-words-untold"
  /** Which style some of the text has cannot be told: in a document of Word for Windows 1 or 2, or for the Macintosh from 3
   * to 5, saved by its fast save, which can change the styles of a stretch of text in a form that no description gives.
   * All the words are in its text; whether a paragraph is a heading and of what level, whether it is numbered and
   * whether a style hides it may each be told wrongly. Stated once, of the whole document. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "styles-untold"
  /** A paragraph, note or box, at `at`, with words struck out that may be deleted with changes tracked, or only shown so,
   * which cannot be told: in a document of Word for Windows 1, for DOS, or for the Macintosh from 3 to 5. They are in its
   * text. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  | "deleted-words-untold"
  /** A tag longer than `limit.xml.tag`, read as no markup; or, in a web page, one longer than `limit.reading.page_tag`,
   * read by its first characters to that limit, so that a role, class or id after them did not tell whether it is
   * furniture, and a link whose address does not end within them is not listed. `count` is how many. */
  | "tag-over-limit"
  /** Markup that never closes, or a part cut short; what stands before it was read, less the one cell, string, note or
   * shape it is cut in, which is not whole. In a delimited file, a quote that never closes: it was read as text that opens
   * nothing, `at` the row it is in. */
  | "markup-unterminated"
  /** A web page of more tags and texts than are judged: it was read whole, its menus, banners and other furniture among
   * its units. */
  | "furniture-kept"
  /** A place that shows a picture, whether or not words stand beside it and whether or not the file hides it: the
   * picture's own words, if it has any, are unread. A picture that fills a shape, or stands behind text, a table, a slide
   * or a page, is one. In a workbook the place is the cell the picture's corner stands in, and for one behind the cells,
   * inside a cell or in a printed header or footer the part alone, with `count` how many. Of a web page, whose served
   * pictures are documents of their own, only those whose bytes stand in the page are stated: at their paragraph, with
   * `count` where it holds several, and those in none by `count` alone; one of a single pixel shows nothing. Not stated
   * either: a picture that is a list's mark; a picture repeated as a hatching; and the likeness of another program's
   * object the file holds, which is itself stated as `part-not-opened` or read, but in an `xls` of Excel 5 or 95, which
   * does not tell it from a picture. Of a plain text, a JSON, an XML and a delimited file each picture is stated whose
   * bytes stand in it, at its paragraph or row, and large ones are listed as files too (`ActivePart`). */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  // canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
  | "picture-unread"
  /** The deck's order could not be read, so its slides carry no numbers and each one's text is placed by its part. */
  | "slide-order-unread"
  /** Links may be missing: a relationships part or a manifest could not be read, or one part of a deck makes more than
   * are held at once. */
  | "links-unread"
  /** The file's own properties could not be read, or, with `detail` `encoding-undetermined`, those among them written in
   * a code page this package does not read. */
  | "properties-unread"
  /** Cells whose text is undetermined; `count` is how many, and `detail` why the first is. */
  | "cells-undetermined";

/** A kind of thing a document may hold beside its text, by the name of its list in `DocumentStructure`. */
export type ListKind = Exclude<keyof StructureLists, "unread">;

/**
 * One thing not read, or not told, stated and never left out silently: why, the container part it is in and the place
 * it is at, each where known, the underlying code where there is one, and a count where one is meant.
 *
 * `textLost` is whether words of the document may be missing for it: words the file shows or keeps that are in no unit,
 * or stand in one other than as they were written. Its reader says it, who knows what it was reading, and one code may
 * be said either way, so nobody judges it by the code. `false` is said only where every word is given all the same. So
 * it is of a list's numbers, a symbol font's signs, words hidden or struck out, menus kept, a deck's order, the file's
 * properties, a web page's long tag (but not where it holds the content the page marks, and may be of its navigation,
 * while words that show stand outside both), a tag or a quote that never ends and is read as text with all after it, and
 * whatever was not read of a part that holds no words: its styles, its lists, its tables' names, those a workbook
 * defines, what its links lead to, who wrote a comment. Of a workbook's styles it is `true`, since a date is then given
 * as its number, and of the names of its sheets, which are shown.
 *
 * `true` does not say that a word is missing, only that one may be. A reader can't know it of a picture, whose words
 * nobody has read; of a part it doesn't open, or can't, or that isn't there; of a tag of an office file that is over its
 * limit, which may have opened words; of what the relationships of a part named, where they could not be read
 * (`links-unread`), for notes and charts are named there as links are; and of the damaged tables a `doc` tells its
 * characters by. `at`, else `part`, says where, and with neither it may be anywhere in the document.
 *
 * `apart` says of words that may be missing that all the text given stands without them: what was not read is a part, an
 * object, a note or a slide of its own, and no unit is of it or was read by it. It is `false` where a unit may lack words
 * or have them otherwise than as written, as for the strings and the styles of a workbook's cells, the tables a `doc`
 * tells its characters by, or what the drop-down of an older form shows; where it can't be told that none may, as of
 * what the relationships of a part named; and wherever `textLost` is.
 * `misses` names what else may be missing for it, of the lists of `DocumentStructure`: none, where only words or the
 * properties are, or a part that only tells of what is given all the same, as how it looks, its number or its author;
 * those alone that its reader knows of, as `links` where the rest was read as text; all, of any other part nobody opened, or that was lost, whether or not it holds text. Its reader says both, and nobody judges either by the code.
 */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:66ax1y — What an OpenDocument reader does not open, stated
export type Unread = {
  readonly code: UnreadCode;
  readonly textLost: boolean;
  readonly apart: boolean;
  // canon:2j973e — A container's extents have three states, and are never zero
  readonly misses: readonly ListKind[];
  readonly part: string | null;
  readonly at: Extent | null;
  readonly detail: PartDetail | CellUndeterminedCode | null;
  readonly count: number | null;
};

/** Why a document could not be read, beyond a limit it is over and a part it cannot be read without. */
export type DocumentCode =
  /** No bytes at all. */
  | "empty"
  /** The source did not give its bytes. The one refusal that may pass on a later try. */
  | "source-unreadable"
  /** The bytes are not the format asked for; `detail` is what they are, or why that cannot be told. */
  | "format-differs"
  /** The text declares an encoding this package does not decode; `detail` is its name. It is never read as another. */
  | "encoding-unsupported"
  /** The cursor was not made from this file as this reader reads it. */
  | "cursor-differs"
  /** The reader itself failed, by a defect of its own and no fault of the file's: nothing is said of the file, and the
   * same reader would fail on it again. */
  | "reader-failed";

/** A document refused for a reason of its own. */
export type DocumentRefused = { readonly ok: false; readonly code: DocumentCode; readonly detail: string | null };

/** Every refusal of a document's reading. A refusal is the whole document's: units already answered are of a file that
 * then proved unreadable, and are not a reading of it. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export type DocumentRefusal = DocumentRefused | OverLimit | PartRefused;

// ---- reading a document in pieces ----

/** What an opening is told: the charset its source declared, for a text that carries no mark of its own; and
 * `yieldNow`, awaited between slices of long work so a host's other requests run. No answer depends on `yieldNow`, and
 * one that throws is ignored. */
export type DocumentOptions = { readonly charset?: string | null; readonly yieldNow?: () => unknown };

declare const unitsCursorBrand: unique symbol;
/** Where the next piece of a document begins: a text of at most 2,000 characters a caller stores and hands back, and
 * reads nothing in. It holds the place in the file and what a reader must know there (an open quote, the grain of the
 * lines, the numbers reached), so a later piece reads its own bytes, and of a text the part of the file they begin in,
 * and not the file from its start. What of a web page
 * is its content is told by the whole of it, so a page opened again is gone over once more before its first piece. */
export type UnitsCursor = string & { readonly [unitsCursorBrand]: true };

declare const structureCursorBrand: unique symbol;
/** Where the next piece of a document's structure begins, held as a `UnitsCursor` is. One is never the other. */
export type StructureCursor = string & { readonly [structureCursorBrand]: true };

/** The most one piece answers: units, and bytes of their text in UTF-8. Each absent is its ceiling in
 * `limit.reading`; a figure above the ceiling is read as the ceiling. A piece holds at least one unit whatever the
 * budget, unless no text is left. */
export type PieceBudget = { readonly units?: number; readonly bytes?: number };

/** What only the end of a document tells: its paragraphs, where the format counts them; the rows of a delimited file,
 * empty ones included; its words; the words of a web page's furniture, which are in no unit; a delimited file's
 * dialect over all its windows and fields, for no other format; and, for a plain text, JSON, XML and a web page, how the
 * whole of it was decoded. The head tells that of the first window alone: a text that is ASCII so far, with nothing
 * stating its encoding, is judged where it first is not. */
export type DocumentTotals = {
  readonly paragraphs: number | null;
  readonly rows: number | null;
  readonly words: number;
  readonly setAside: number;
  // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
  readonly dialect?: Dialect;
  readonly encoding?: TextEncodingRead;
};

/** A piece of a document: its next units, in document order, the parts outside the body after the body and a slide's
 * text boxes after the slide; where the next piece begins, `null` when this is the last; how far the reading has come
 * of what there is to read, in the file's bytes; what this piece could not read; and, on the last piece, the totals.
 * The units of all pieces are the units of one reading with no budget, each once. */
export type UnitsPiece = {
  readonly ok: true;
  readonly units: readonly Unit[];
  readonly next: UnitsCursor | null;
  readonly through: number;
  readonly total: number;
  readonly unread: readonly Unread[];
  readonly totals: DocumentTotals | null;
};

/** How a text was decoded: its encoding; whether that was assumed (nothing in the file or its declared charset stated
 * it); the characters replaced so far; and the parts whose own bytes, read alone, say another encoding, each by the
 * byte it begins at. A part is 65,536 bytes of the file, counted from its start, as `decodeText` of
 * `found/formats-container` takes them. In a text read as UTF-8 it is told where any byte of it is no UTF-8, and in one
 * read as another encoding where it is UTF-8 throughout; one of ASCII alone says nothing. A file of one part is told
 * by the same rule, where `decodeText` leaves it to the count of characters replaced. `null` where no part is so judged: UTF-16, which is told by its mark or its layout; a `doc`
 * or an `xls`; and a delimited file, whose dialect tells it. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export type TextEncodingRead = {
  readonly encoding: string;
  readonly assumed: boolean;
  readonly replaced: number;
  readonly disagree: readonly number[] | null;
};

/**
 * What is known of a document as it opens, before any unit is read: its format and variant; its title (a file's own
 * property, a web page's `<title>` or else its first heading, within its first window, at most 200 characters; `null`
 * for none); a delimited file's dialect as its first window gives it, no field read yet (the whole file's is in its
 * totals); how a text was decoded (`null` for a container, whose parts each state their own; but for a `doc` from
 * before Word 97, whose text has one code page, assumed where the file gives only its language, its country or its
 * machine, and which a run's own font may set aside; and an `xls` from before Excel 97, assumed where the file states no
 * code page, which a sheet of Excel 4 may state anew for itself, and which a cell's own font may set aside); and `head`, the
 * decoded text of a text format's first window with its markup, which a recognizer of web pages is given (`null` for a
 * container and a delimited file).
 */
export type DocumentHead = {
  readonly format: DocumentFormat;
  readonly variant: string | null;
  readonly title: string | null;
  readonly dialect: Dialect | null;
  readonly encoding: TextEncodingRead | null;
  readonly head: string | null;
};

/** A document opened for reading. It keeps what its opening read (a container's directory, a body already inflated) for
 * the pieces after it, so a caller keeps it between pieces where it can, and opens it again where it cannot: the pieces
 * are the same. Of pieces asked for at once, each is read when the one asked before it is done. No method throws or
 * rejects. */
export interface OpenedDocument {
  readonly ok: true;
  readonly head: DocumentHead;
  /** The piece at `cursor`, `null` for the first. */
  units(cursor: UnitsCursor | null, budget?: PieceBudget): Promise<UnitsPiece | DocumentRefusal>;
  /** What the document holds beside its text, a piece at a time: the piece at `cursor`, `null` for the first. Asked apart
   * from the units, since neither needs the other. However much a document holds, no more than a stretch of it is held at
   * once; a stretch is found by reading the parts again, so a document of very many is read slowly and not refused. */
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  structurePiece(cursor: StructureCursor | null, budget?: PieceBudget): Promise<StructurePiece | DocumentRefusal>;
  /** The same in one answer, for a caller that holds all of it: refused by `limit.office.retained_objects` or
   * `limit.office.decoded_chars` where it is more than is held at once, which `structurePiece` still gives. */
  structure(): Promise<DocumentStructure | DocumentRefusal>;
}

/**
 * Opens a file as the format it was detected to be. A file over its format's published ceiling is refused with its size
 * and the limit before anything of it is read. The file is read through `source`: a plain text, JSON, XML, a web page
 * and a delimited file in windows of `limit.reading.window_bytes`, never held whole; a container by its directory and
 * the members a piece needs, each held to the office limits before it is inflated, a large body in pieces; a workbook's
 * sheets to the archive limits then, to `limit.office.decoded_chars` in the text they give beyond the characters their
 * own markup and its shared strings hold, and to `limit.office.piece_chars` in one row. The body of a word-processing
 * document, the slides of an `odp` and a workbook's strings are of any length, and so is the number of what stands
 * beside them (notes, comments, boxes, changes, links, tables, named ranges): what is more than is held at once is read
 * again for each part of it. What `limit.office.retained_objects` and `limit.office.decoded_chars` refuse is what one
 * thing alone would hold: one paragraph with all that stands in it, one note, one slide, one part of a deck beside its
 * slides, the charts, headers and tables of one sheet of an `xls`, or a text's headers and footers together. The parts'
 * markup is held to `limit.office.streamed_text_bytes`.
 *
 * Per format:
 * - `docx`, `doc`, `odt`: every paragraph of the body, table cells' included, then each part outside it: footnotes,
 *   endnotes, headers, footers, comments, tracked deletions, text boxes, what is said of its pictures, and, but for a
 *   `doc`, the words of its charts and diagrams. Inserted text is body text. Where a file writes one content twice for
 *   older programs, one branch is read, the producer's first. A paragraph of the body in a numbered list has its number
 *   for its `lead`, as Word counts it, or for an `odt` LibreOffice, whose numbered headings have theirs too; the numbers
 *   inside a note, a header or a box are an `odt`'s unit's `numbers`, and a Word document's are not given, and are stated. A `doc` is
 *   Word's from the first to 2003, and any later one saved in that form; its parts are the streams of its compound file,
 *   and one that is encrypted is refused as a part that is. One from before Word 6 (Word for Windows 1 and 2, for the
 *   Macintosh 1 and 3 to 5, and for DOS) is no compound file and is named as if it were one of the single stream
 *   `WordDocument`. Of those, a DOS or a first Macintosh file gives its headers and footers as `header 1` and `footer 1`,
 *   and keeps the names of its styles in another file, so that only its numbered headings are told as headings; what
 *   Word for DOS or for the Macintosh prints for a page's number, a date or a time is in no file; a code of a DOS file
 *   that is not known to be a mark or a sign is given as U+FFFD; whether the first Macintosh Word or a style of Word for
 *   DOS hid a word, whether words struck out in Word for DOS, for Windows 1 or for the Macintosh from 3 are deleted, and
 *   what style a fast save of Word for Windows 1 or 2 or for the Macintosh gave a stretch of text, is not told, and that is
 *   stated; how Word for DOS, or for the Macintosh before 4, marks a file saved with a password is not known, so such a
 *   file is not refused, and its text is read as if it were not encrypted; and a Macintosh's pictures are stated and not listed.
 * - `pptx`, `odp`: slides in the deck's declared order, hidden ones included and marked, each slide one unit, then
 *   its text boxes, the words of its hidden shapes and what is said of its pictures, before the next slide; then the
 *   speaker notes, the comments made on them, the master text and the words of its charts and diagrams, each a unit of
 *   its own. A shape that groups others gives their text once. A unit's `numbers` are those its lists count, for
 *   an `odp` as LibreOffice shows them. A `pptx`'s are those the paragraph, its shape, its layout, its master or the
 *   deck asks for, counted as PowerPoint is understood to count them, which was not checked against the program: on from
 *   one paragraph to the next at a level in one form, and again after one that has no number.
 * - `xlsx`, `xls`, `ods`, `delimited`: each sheet's used range as `sheet-rows` in blocks of whole rows, dates as dates, a
 *   formula as its cached value; then the notes on cells, the words of text boxes, what is said of pictures, the pages'
 *   headers and footers, less what a program puts in as it prints, and the words of charts and diagrams. A delimited
 *   file is one sheet named `csv`. An `xls` is Excel's from 2 to 2003. One of Excel 2, 3 or 4 is no compound file,
 *   and is named as if it were one of the single stream `Workbook`; where it is one sheet alone, the file gives the sheet no
 *   name and it is `Sheet1`. A sheet that a workbook of Excel 4 keeps in a file of its own is stated, and where all are, the
 *   workbook is refused as a part that is absent. An `xls` that is encrypted under the password every spreadsheet
 *   program tries by itself is read, as they open it; under any other it is refused.
 * - `html`: the visible text of the page's `main`, else its `article`, else the page, with its furniture set aside.
 *   A script, a style, a template and a comment are no text; an unresolved template token is no passage.
 *   A page of more tags and texts than `limit.reading.page_tokens` is read whole, its furniture with it, and says so. Text that the
 *   page hides by an attribute or a style is read as the rest and not told apart: whether it shows is its styles' and
 *   its program's to say, and neither is run. A character reference by a name that is none of HTML 4's, `apos` or a
 *   fraction's is left as written.
 * - `text`, `json`, `xml`: paragraphs between blank lines; or, where the text has none, its non-empty lines. A mailbox
 *   is read so too, as it is written: what of its letters is encoded is no words, and is among the files within
 *   (`ActivePart`).
 */
// canon:ggpyge — Every format entry answers the same questions
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// canon:ctbwte — A paragraph of a captured web page is an indexed unit and can be cited
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
export const openDocument: (
  source: Source,
  format: DocumentFormat,
  options?: DocumentOptions,
) => Promise<OpenedDocument | DocumentRefusal> = openDocumentImpl;

// ---- what a document holds beside its text ----

/** A table of a word-processing document: its place, and its grid (`null` where the file does not establish it). */
// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
export type TableRead = {
  readonly place: DocTableExtent;
  readonly rows: number | null;
  readonly columns: number | null;
};

/** Why a link could not be resolved. */
export type LinkUnresolved =
  /** It names a relationship or a manifest entry the file does not hold. */
  | "target-absent"
  /** It names a bookmark, a slide or a defined name the document does not hold. */
  | "place-absent"
  /** The embedded file it names could not be read. */
  | "embedded-unreadable";

/** A link a document makes, never followed: its partition, its target, and the place it is made from (`null` for a fact
 * of the whole document). An `anchor` names a place inside the document, as the file writes it and as an extent where
 * the reader can give one; `intra` an embedded file by its hash; `deferred` a web address, resolved against the store
 * when read; `refused` an address that is not carried; and one that cannot be resolved says why.
 *
 * Of a web page, each `a` and `area` with an address (`href`) is one link, two of the same address too, so that each is
 * tied to its place, in the page's order. `from` is the paragraph its first words that show stand in, a table's row
 * being one paragraph; or, where it has no such words, as around a picture, the paragraph its tag stands in. A link
 * that is never closed ends with the table's cell, the button or the object it stands in. `from` is `null` where that
 * paragraph shows nothing, and for a link in what is set aside as furniture, whose text is in no unit: a paragraph of
 * nothing but links is, outside a list and a table, as an agenda may have for an item's files. `after` is then the last
 * paragraph before it that shows something, which says where it stands and not that it belongs to that one; it is
 * absent where there is none, for a link that has its `from`, and in every other format. The address is as the page
 * gives it, with the white space around it gone and its character references decoded: those by number, HTML 4's names,
 * and HTML 5's for the characters of ASCII, any other name being left as written. A relative one is not resolved,
 * against the page's own address or its `<base>`, which a caller does. An `anchor` is told by its writing alone, being
 * empty or beginning with `#`; `name` is what follows that, and `to` is always `null`, which does not say that the page
 * lacks the place. */
// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export type DocumentLink = { readonly from: Extent | null; readonly after?: Extent } & (
  | { readonly partition: "anchor"; readonly name: string; readonly to: Extent | null }
  | { readonly partition: "intra"; readonly sha256: Sha256Hex; readonly part: string; readonly name: string }
  | { readonly partition: "deferred" | "refused"; readonly url: string }
  | { readonly partition: "undetermined"; readonly why: LinkUnresolved; readonly target: string | null }
);

/** The file's own statement about itself, each field as the file writes it and `null` where it states none. It is what
 * the file says, never a fact about who wrote it or when. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
export type DocumentProperties = {
  readonly creator: string | null;
  readonly lastModifiedBy: string | null;
  readonly created: string | null;
  readonly modified: string | null;
  readonly title: string | null;
  readonly revision: string | null;
};

/** One item of the envelope: a tracked change with its text, a comment, a hidden slide or shape, a slide's notes, or a
 * hidden part of a workbook: a sheet, one without rows too, or a run of its rows or columns, as `readWorkbook` lists
 * them. `place` is the item as a citation names it (`null` for a hidden slide, shape or part, which is cited as itself),
 * `at` where in the body it is, and the author, date and initials as the file states them. A hidden part says in `hidden`
 * where it is, by its sheet and its rows' or columns' numbers, and all the rest of it is `null`: no extent names a whole
 * sheet, row or column. Where hidden parts could not be looked for or read, `unread` says so by an item whose `misses`
 * has `envelope`. Formulas are `readWorkbook`'s. */
// canon:vkfdk1 — What the envelope adds
export type EnvelopeRead = {
  readonly place: EnvelopeExtent | null;
  readonly at: Extent | null;
  readonly author: string | null;
  readonly date: string | null;
  readonly initials: string | null;
  readonly text: string | null;
} & (
  | { readonly item: "tracked-change"; readonly change: "insertion" | "deletion" }
  | { readonly item: "comment" | "speaker-note" | "hidden-slide" | "hidden-shape" }
  | { readonly item: "hidden-part"; readonly hidden: HiddenPart }
);

/**
 * A place an office file can act from when opened, or a file that stands in the document, found and never run. What it
 * says is that the file can act, not that it is harmful. `unread` is a part not looked into, so the list may lack items.
 *
 * A web page, an XML file, a plain text, a JSON file and a delimited one have no parts, and may hold whole files in their
 * characters. Each is an `embedded-file`, and nothing of it is opened: its first bytes are decoded, by which it is told.
 * One pass over the characters, whatever the format makes of them, looks for an address of its own (`data:`), in a tag, a
 * style, a script or a comment; a page within a page (`srcdoc`); base64 and hexadecimal digits, as office programs,
 * databases and others write a file, whichever digits and line ends a program wrote by number (`\u002B`, `&#x2B;`,
 * `%2B`); bytes written by number (`%25`, `\x25`, `&#37;`) or as a list of numbers; what older mail writes (uuencode,
 * yEnc, BinHex); an encrypted message; a binary file in a patch of Git's; and the digits after a
 * `Content-Transfer-Encoding`.
 * In a mailbox or the body of a letter each part is told that is no words, is named as a file, or is encoded. `part` is
 * the paragraph it stands in or beside, or a delimited file's row, and in brackets the element or the JSON name it is in
 * (`¶12 (embed)`, `csv!4:4`). In XML a document within the document is an `object`, and its macros are `macros`, not
 * read. What stands within a file that is told is told with it.
 *
 * That a page or an XML file has a script is told once, as a `script-event`: an element `script`, whatever its schema is
 * called for short; an attribute named for an event of HTML's or SVG's; an address that is a script (`javascript:`); or
 * what OpenDocument binds to an event. What it fetches from elsewhere is not told.
 *
 * What is met is judged by its first bytes, and then by its declared type, and told from so many bytes on:
 * - 256: a file known by its first bytes (a PDF, a ZIP, an office file, a TIFF, an archive), an encrypted message, and what
 *   older mail wrote; and a page within a page, by the letters of its words. Fewer are an example of how one begins.
 * - 768, words that nothing declares, in UTF-8, UTF-16 or windows-1252; in a web page 6,144.
 * - 1,024: what an address declares to be anything else; a gzip, but one that nothing declares in a web page from 6,144.
 * - 6,144, as an `unread`: what nothing tells, or a font, a sound or a picture whose first bytes are none's. A small PDF or
 *   the picture of a page takes as many. A program's settings (JSON) from as many too, but in a web page only where they
 *   hold a sentence. Lines of hexadecimal digits as long as a sum of them is are a list, and each is judged by itself.
 * - 16,384: a drawing by lines (SVG), a sound, a film or its captions; as an `unread`, a key or a certificate.
 * - 96, the digits after a `Content-Transfer-Encoding`, but a signature's; any, an element of an office file that holds
 *   bytes, and a part of a mailbox.
 * - Any, as an `unread`: the first piece, under 256 bytes, of a file in pieces, where it begins as one told from 256
 *   does, or as a photo, and 40 digits more stand within 512 characters after it; but none that is cut off with dots, as
 *   an example is.
 * - 1,024, as an `unread`: a file printed by lines of 16 bytes, each with its place in the file at the line's beginning
 *   (`xxd`, `hexdump`, `od`), and ascii85 between its marks (`<~`). From 256, a binary file that a patch of Git's holds
 *   whole, also one it deletes; and as an `unread`, what it changes in one.
 * - A list of numbers is one of bytes only where its first 4,096 are the head of a file that is known, take more than 200 of
 *   the 256 values, or are letters in a sentence; then the bounds above hold. Any other is of amounts, and not told.
 * - A picture of points from 1,024, or 4,096 where its first bytes don't give its sides, and none with a side under 500
 *   points. A small one may have words too, as a strip cut from a page has: each is stated among what was not read
 *   (`picture-unread`), but one of a single point, and in a web page one in a style, a script or a comment.
 *
 * What a page is made of is not listed: a font, WebAssembly, and the state that ASP.NET keeps in a page, each by its
 * header; and a style, a script, a manifest and a program's map of its lines. Whatever is itself encoded, is text and is
 * not told is gone over for a file in it, and is an `unread` where it is too long for that. Of a chart or a formula in an
 * XML file the words are among its text, and it is not listed.
 *
 * Of one text 200,000 are told, and an `unread` after them where there are more. No sign shows a file that a program puts
 * together or decrypts as it runs, or that stands in lines of fewer than 40 digits with no address, or in pieces shorter
 * than these of which the first isn't known; nor one within a picture, or in the place of a page's own state behind that
 * state's header. Not looked for, and so not told: ascii85 without its marks and other codes of 85 or more characters;
 * bytes by number to the base eight (`\045`), or in base sixteen between commas (a Windows registry's `hex:`) or in lines
 * of pairs with no place before them; a file printed with its places where the first line stands right after a tag
 * (`<pre>00000000: `), or the lines are indented, quoted or in a string, or have other than 16 bytes (`xxd -c 32`), places
 * to the base ten (`od -A d`) or characters for bytes (`od -c`); quoted-printable outside a letter; and raw bytes put as
 * characters.
 */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export type ActivePart =
  | { readonly kind: "macros"; readonly part: string; readonly macros: Macros }
  | { readonly kind: "control" | "object" | "embedded-file" | "macro-sheet" | "script-event"; readonly part: string }
  | { readonly kind: "external"; readonly link: ExternalLink }
  | {
      readonly kind: "unread";
      readonly part: string;
      readonly code: PartDetail | Exclude<PartCode, "part-unreadable">;
    };

/**
 * What a document holds beside its text. `facts` is what a citation's place is judged against, each fact the reader did
 * not establish `null` and never zero; `images` every image the container holds, by its hash, or `null` with why;
 * `named` a workbook's defined names, tables and database ranges that are one rectangle of one sheet. A web page's
 * `links` are listed in the page's order, each with the paragraph it stands in; what became of each address in a
 * capture, its images and the scripts it loads are `found/html-capture`'s, so its lists of images and tables are `null`
 * here, and its `active` holds the files within it and that it has a script (`ActivePart`); a text's lists are empty but
 * for `active`, which is looked for in every one, and `unread`.
 * `unread` is what of the document was not read, its charts and diagrams included; a list's numbers, hidden words
 * among others that show, and that hidden words or styles cannot be told, are of the text alone and are stated with the units.
 */
// canon:2j973e — A container's extents have three states, and are never zero
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
export type DocumentStructure = {
  readonly ok: true;
  readonly facts: DocumentFacts;
  readonly tables: readonly TableRead[] | null;
  readonly named: readonly { readonly name: string; readonly place: SheetRangeExtent }[];
  readonly images: readonly ImageRef[] | null;
  readonly imagesWhy: ImagesUnread | null;
  readonly links: readonly DocumentLink[] | null;
  readonly properties: DocumentProperties | null;
  readonly envelope: readonly EnvelopeRead[];
  readonly active: readonly ActivePart[] | null;
  readonly unread: readonly Unread[];
};

/** The lists of a document's structure, each of any length. */
export type StructureLists = Pick<
  DocumentStructure,
  "tables" | "named" | "images" | "links" | "envelope" | "active" | "unread"
>;

/** What of a document's structure only its end tells: the facts, the properties, why the images are not listed, and
 * which lists are `null` in `DocumentStructure`: those the reader did not establish, whose items no piece holds. */
// canon:2j973e — A container's extents have three states, and are never zero
export type StructureEnd = Pick<DocumentStructure, "facts" | "imagesWhy" | "properties"> & {
  readonly unestablished: readonly ("tables" | "images" | "links" | "active")[];
};

/** A piece of a document's structure: the next items of its lists; where the next piece begins, `null` when this is the
 * last; and, on the last, its end. The items of all pieces, list by list, are those of one reading with no budget, each
 * once. A `PieceBudget` counts items as units, and the bytes of the texts, names and addresses in them. In a document of
 * more than is held at once, a list's order is that of the parts and stretches it was read by. */
export type StructurePiece = {
  readonly ok: true;
  readonly lists: { readonly [L in keyof StructureLists]: NonNullable<StructureLists[L]> };
  readonly next: StructureCursor | null;
  readonly end: StructureEnd | null;
};
