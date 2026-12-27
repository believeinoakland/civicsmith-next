// The contract of `found/register-files`: a public register's file, read. It opens one, unpacks and decodes it, parts
// it into rows from any place in it, and takes the street addresses and telephone numbers out of them, keeping of an
// address where it is.
// It knows no register that a team holds, no member and no table, and keeps nothing. It has no clock, no sight and no
// words, asks no source anything, and takes the bytes from whoever holds them. Which columns a register has, which rows
// are wanted and which are known already are `slice/registers`'; what a cell can read as, and how much is taken, is
// declared here. Every refusal is a returned code.

import type { DelimiterName } from "@civicsmith/found-formats";
import type { Sha256Hex } from "@civicsmith/found-formats-container";
import {
  ADDRESS_LEFT_OUT as ADDRESS_LEFT_OUT_IMPL,
  type AreaRead,
  type AreaUntold,
  type JsonValue,
  PHONE_LEFT_OUT as PHONE_LEFT_OUT_IMPL,
  type View,
} from "@civicsmith/found-jurisdictions";
import { addressSaid as addressSaidImpl, rowCutter as rowCutterImpl } from "./src/contacts.ts";
import { headingReads as headingReadsImpl } from "./src/headings.ts";
import {
  FILTER_LIMITS as FILTER_LIMITS_IMPL,
  KEPT_FILE_MAX as KEPT_FILE_MAX_IMPL,
  READ_FROM_MAX as READ_FROM_MAX_IMPL,
  RECORD_CHARS_MAX as RECORD_CHARS_MAX_IMPL,
  REGISTER_LIMITS as REGISTER_LIMITS_IMPL,
} from "./src/limits.ts";
import { writeLine as writeLineImpl } from "./src/line.ts";
import { partText as partTextImpl } from "./src/parting.ts";
import { readStretch as readStretchImpl } from "./src/stretch.ts";

// ---- parting a text into records ----

/** What a value of a text's record holds: words as they stand, and in JSON whatever the text gives, a number as its
 *  digits stand. `field` is its name in JSON, and `null` in delimited text, whose headings are a record like any. */
export type FieldParted = { readonly field: string | null; readonly value: JsonValue };

/** One record of a text: the line it begins on, counted from 1; and its fields in their order; or that it is longer
 *  than `RECORD_CHARS_MAX`, with its size, when what is read next is the record after it. */
export type RecordParted =
  { readonly line: number; readonly fields: readonly FieldParted[] } | { readonly line: number; readonly over: number };

/** The longest record taken, in characters as its text writes it: the longest row `found/row-changes` reads too
 *  (`ROW_CHARS_MAX`). */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const RECORD_CHARS_MAX: 8_000_000 = RECORD_CHARS_MAX_IMPL;

/** How a text is to be parted, which whoever asks says. Delimited: by which mark, and whether a quotation mark that
 *  opens a field encloses it, two of them within it being one. JSON: the records of the first list whose records have
 *  the field `having`, or with `null` of the first list of records there is, a record to a line included. A list is
 *  looked for the field in as many records as are together no longer than `RECORD_CHARS_MAX`, those longer by themselves
 *  not counted. */
export type PartedAs =
  | { readonly as: "delimited"; readonly delimiter: DelimiterName; readonly quoted: boolean }
  | { readonly as: "json"; readonly having: string | null };

/** A text being parted. `take` is given the next piece of it, of any length, and answers the records that end in it;
 *  `end` says that there is no more, and answers the last, and whether the text ended whole or within a record; and
 *  `place` is all that it carries from one piece to the next, to go on from in a later call. */
export type TextParting = {
  readonly take: (text: string) => readonly RecordParted[];
  readonly end: () => { readonly records: readonly RecordParted[]; readonly whole: boolean };
  readonly place: () => string;
};

/** Takes how a text is parted and where to go on from (`null` for its start), and parts it into records as its pieces
 *  are given, however long it is. Where the pieces are cut changes nothing. A blank line is no record, and a record
 *  whose one field is an empty pair of quotation marks is one. A quotation mark that no other closes encloses nothing;
 *  nor does one whose quotation grows longer than `RECORD_CHARS_MAX` where most of the lines after its own are as many
 *  fields wide as the record before. This is the one place that says where a record and a
 *  field of a text end, for `found/row-changes` too, which asks it from the pull request that brings this package, once
 *  it has told by itself how its text is written. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export const partText: (as: PartedAs, from: string | null) => TextParting = partTextImpl;

// ---- a file, and its rows ----

/** How a register's file is written: rows of delimited text, in an encoding (`null` to tell it from the bytes), the
 *  headings in its first row, at another address or, for a file that states none, as given; one sheet of a spreadsheet,
 *  by its name, with the row its headings stand on, counted from 1, and no larger than a spreadsheet may be; or a list
 *  of rows in JSON, whose fields are its headings. An address that answers in pages is read for the page it serves and
 *  no other, which the screen says. */
export type RegisterForm =
  | {
      readonly as: "delimited";
      readonly encoding: "utf-8" | "utf-16" | "windows-1252" | null;
      readonly delimiter: "comma" | "tab" | "pipe" | "semicolon";
      readonly headings:
        | { readonly stand: "first_row" }
        | { readonly stand: "at_address"; readonly address: string }
        | { readonly stand: "given"; readonly headings: readonly string[] };
    }
  | { readonly as: "spreadsheet"; readonly sheet: string; readonly headingsRow: number }
  | { readonly as: "json_rows" };

/** A file's bytes as whoever holds them gives them: how many, `null` where that is not known; and the bytes from a
 *  place on, in pieces of any length. To read on, it is asked for a place no later than the one at which its last piece
 *  ended: that of the row, or of the piece of an archive, which that one cut, so that a body still open goes on with its
 *  last pieces given once more. Where a `ReadFrom` can't hold what the file tells, its headings or its name being too
 *  long, it is asked for the first byte again before that. A throw of it goes on to the caller. */
export type RegisterBytes = {
  readonly size: number | null;
  readonly from: (offset: number) => AsyncIterable<Uint8Array>;
};

declare const readFromBrand: unique symbol;

/** A place in a file to read on from: the byte, and all that reading had come to there: what its archive, its encoding,
 *  its rows and its fingerprint carry over. A text of at most `READ_FROM_MAX` characters, which a caller stores and
 *  hands back with the same bytes and says nothing of; one it did not make is a defect and throws. Of an archive it holds
 *  up to 32 KB of the file's own text, uncut, since nothing unpacks from there without them: a caller keeps it where
 *  nobody reads it, and no longer than until the next is made or the reading ends. */
export type ReadFrom = string & { readonly [readFromBrand]: true };

/** The longest such text, in characters. */
export const READ_FROM_MAX: 131_072 = READ_FROM_MAX_IMPL;

/** A register's file as it is asked for: its bytes; the file within an archive, `null` for none; how it is written,
 *  `null` to be told; and its headings where they stand elsewhere than in it, else `null`. */
export type RegisterFileAsked = {
  readonly bytes: RegisterBytes;
  readonly inside: string | null;
  readonly form: RegisterForm | null;
  readonly headings: readonly string[] | null;
};

/** What a file tells of itself once, from its headings and its first stretch, and which holds for all of it: the file
 *  within an archive that is read, `null` for none; how it is written, whole, its encoding among it; its headings, each
 *  without a byte-order mark, outer blanks or quotation marks; the size of what is read, unpacked, `null` where nothing
 *  says it; and `closed`, whether each line ends in one delimiter more than it has cells to part, `null` where the
 *  stretch does not tell. */
export type FileTold = {
  readonly inside: string | null;
  readonly form: RegisterForm;
  readonly headings: readonly string[];
  readonly size: number | null;
  readonly closed: boolean | null;
};

/** Why a row of a file was not read: its cells are not as many as the headings, one of a sheet's that can't be told
 *  counting as none; or it is longer than `RECORD_CHARS_MAX`. */
export type RowUnread = "cells_differ" | "row_too_long";

/** One row of a file: the line it stands on, counted from 1 with the headings, and of a sheet its row there; and its
 *  cells, one for each heading in their order, `null` where a list of rows in JSON gives none; or why it was not
 *  read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type RowStated =
  | { readonly line: number; readonly cells: readonly (string | null)[] }
  | { readonly line: number; readonly unread: RowUnread };

/** Why a file can't be read, or not to its end. */
export type FileUnread =
  /** It is no archive that can be read, or its bytes end or are damaged before their end. */
  | "file_damaged"
  /** It is an archive that holds no file of the name given, or several files and no name was given; or a file was named
   *  within one that is no archive. */
  | "not_in_archive"
  /** The file within the archive is locked with a password. */
  | "file_locked"
  /** The workbook has no sheet of that name. */
  | "sheet_unknown"
  /** It is a spreadsheet larger than one may be. */
  // canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
  | "file_too_large"
  /** No record ends in its first 16,777,216 bytes, unpacked, which are as many as are held to tell how it is written. */
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  | "beginning_too_long"
  /** What came holds no headings, or nothing that reads as rows. */
  | "no_rows";

/** A stretch of a file: what the file tells of itself, the same in each; its rows, in their order; how many bytes of it
 *  were read so far; and where the next stretch begins; or, of the last, how many bytes there were, and their SHA-256,
 *  taken over every byte as it passed: of the file, or of the one within an archive that was read. */
export type FileStretch = {
  readonly told: FileTold;
  readonly rows: readonly RowStated[];
  readonly bytesRead: number;
} & ({ readonly next: ReadFrom } | { readonly next: null; readonly bytes: number; readonly sha256: Sha256Hex });

/** Takes a file as asked for, where to read on from (`null` for its start) and about how many bytes, unpacked, to read
 *  now, and answers the next stretch of its rows; or why it can't be read, with the figures where it is over a limit. A
 *  file read in stretches of any size, stopped and gone on with anywhere, gives the same rows and the same fingerprint
 *  as one read at once. Rows of a stretch before stand though the file proves damaged after them, so whoever reads one
 *  takes nothing of it before its end.
 *
 *  - **Archives:** ZIP and gzip, unpacked as they pass. One that two tools could read two ways is damaged.
 *  - **Encoding:** as `form` states it, else by the byte-order mark, else UTF-8. A byte that is not valid there is read
 *    as Windows-1252's, that byte alone, so that where stretches end changes no word of any other row.
 *  - **Delimited rows:** a record that has not as many cells as headings is read once more as one line in which no
 *    quotation mark encloses anything; if it fits so, it is that row; if not, that one line is unread and reading goes
 *    on with the next. So a stray mark takes no line after it along. Of a quotation that grows longer than
 *    `RECORD_CHARS_MAX`, the mark is a stray one where most of the lines after its own have as many cells as headings;
 *    else it is one row too long.
 *  - **A comma at the end of each line** is a fact of the file (`FileTold.closed`), told once: where it holds, the
 *    last, empty cell is no cell. A line that differs from it is unread, and where the file does not tell, so is every
 *    line with a cell too many. No row is ever read a column off.
 *  - **A sheet** is read as `found/formats` reads one, within a spreadsheet's limit. **A list in JSON** has as headings
 *    the fields of its first rows, or those given; a row with a field that is none of them is unread, and one that
 *    lacks a field has `null` there. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
export const readStretch: (
  asked: RegisterFileAsked,
  from: ReadFrom | null,
  bytes: number,
) => Promise<
  | { readonly ok: true; readonly value: FileStretch }
  | { readonly ok: false; readonly code: FileUnread; readonly size?: number; readonly bound?: number }
> = readStretchImpl;

// ---- what a register's columns and cells hold, and its bounds ----

/** That a column holds one part of a name written over several: a word that is the same on every column of that name,
 *  such as `contributor`, and which part this is. A column that holds an organization's name whole or a person's family
 *  name, as some registers have it, is `family`. */
export type NamePart = {
  readonly of: string;
  readonly is: "title" | "given" | "middle" | "family" | "suffix";
};

/** In which order a source writes a day in figures, with or without marks between them, such as `MMDDYYYY`. */
export type DayOrder = "year_month_day" | "month_day_year" | "day_month_year";

/** Why a column is never kept: it holds a telephone number, whoever's it is; or nobody has said what it holds. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ColumnLeftOut = "phone" | "not_said";

/** What a cell reads as, by its column's role: an amount as decimal text with its currency, a day, or what was kept of
 *  an address, in whatever column one stood, and `since`, when a later reading told it so (`Cell` of
 *  `slice/registers`), `null` where the row's own did; `null` for a column of words; or `undetermined` where it cannot
 *  be read so. Nothing is guessed. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type CellRead =
  | { readonly amount: string; readonly currency: string }
  | { readonly day: string }
  | { readonly address: AddressKept; readonly since: string | null }
  | { readonly undetermined: true }
  | null;

/** The most characters of a name or a heading, the most columns and the most files of a register, and the most bytes of
 *  one row's kept cells: a longer row is not taken, and is counted `undetermined`, as is a record longer in its source
 *  than `RECORD_CHARS_MAX`, whatever its columns. */
export const REGISTER_LIMITS: {
  readonly nameChars: 200;
  readonly headingChars: 200;
  readonly columns: 500;
  readonly files: 200;
  readonly rowBytes: 1_048_576;
} = REGISTER_LIMITS_IMPL;

/** The largest file kept, in bytes: the published limit of a spreadsheet, so that each is read whole. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export const KEPT_FILE_MAX: number = KEPT_FILE_MAX_IMPL;

/** The most entries of one list in a filter, and the most characters of an entry. */
export const FILTER_LIMITS: { readonly entries: 200; readonly entryChars: 200 } = FILTER_LIMITS_IMPL;

/** Why a row that arrived is not taken: as the file had it (`RowUnread`), or it lacks its key, or its kept cells are
 *  more than `REGISTER_LIMITS` takes. A reading counts it as `undetermined`. */
export type RowNotTaken = RowUnread | "key_missing" | "cells_too_long";

// ---- what is left out of a row ----

/** Takes the view of the active profiles and a heading, and answers whether it names a column of street addresses or of
 *  telephone numbers, or `null` for neither, and so for a heading that counts or measures them, as "Number of addresses"
 *  does. It goes by the words of the view's language and by the headings of an address in its `roster_headers`; by these
 *  alone where the view has no words of a language. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const headingReads: (view: View, heading: string) => "address" | "phone" | null = headingReadsImpl;

/** What becomes of a column's cells as they arrive: `left_out` whole; `address`, of which only `AddressKept` stays;
 *  `town`, `region` or `postal_code`, cleaned as any words are, a postal code besides being kept only as far as
 *  `localityReader` keeps one, and used to place the row's addresses; `words`, cleaned; or `exact`, a number, an amount
 *  or a day, kept as written and searched for no contact. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type ColumnCut = "left_out" | "address" | "town" | "region" | "postal_code" | "words" | "exact";

/** What stands in a kept file in place of each telephone number, wherever in a cell it stood. It is judged of each cell
 *  as it arrives, before anything is stored, in every column but those of numbers, amounts and days, by
 *  `found/jurisdictions`' `contactFinder`, by itself and with its column's heading before it (`headingLabel`), so that
 *  "612 345 678" is found under "Home"; and so is "5550142" after a cell that names its kind, "Home phone" under "Kind"
 *  and the number under "Value" (`inRows` of its `telephoneHeadings`, which says where such a cell speaks), but by no
 *  other cell of its row; whoever reads the file counts the cells by column. Whose a number is, the source seldom says, so an office's is left out as a
 *  person's is. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const PHONE_LEFT_OUT: "[telephone number left out]" = PHONE_LEFT_OUT_IMPL;

/** What stands in a kept file in place of each street address, found and counted as a telephone number is, and of every
 *  cell of a column that holds an `address`. In place of a cell that was an address and nothing else there follows,
 *  with a space before it and "; " between them, what is kept of it (`AddressKept`): the town, the postal code, the
 *  neighborhood and the council district, each `undetermined` where it can't be told, a neighborhood and a district
 *  with the code that says why in parentheses after it. They are worked out as the cell arrives, by `localityReader`
 *  over the active profiles, with the town, the state and the postal code of the row's own columns where the cell gives
 *  none; the address is sent nowhere and stored nowhere (`AddressSaid` reads the words back). An address that only a
 *  person would know for one, such as "100 Broadway" in a column of other words, is not found, which the screen
 *  says. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const ADDRESS_LEFT_OUT: "[street address left out]" = ADDRESS_LEFT_OUT_IMPL;

/** What is kept of an address: never the house number, the unit or the street. A town or a postal code is `null` where
 *  it can't be told; a neighborhood and a council district are as `localityReader` answers them, each with the bases it
 *  was worked out by, or with why it can't be told. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
// canon:8ghvb1 — Undetermined is a first-class answer
export type AddressKept = {
  readonly town: string | null;
  readonly postalCode: string | null;
  readonly neighborhood: AreaRead;
  readonly district: AreaRead;
};

/** A cell after the contacts are taken out of it: `written`, what stands of it from then on, `PHONE_LEFT_OUT` alone
 *  where nothing but a telephone number stood, and nothing where the row gives no such cell; `stated`, the same without
 *  what was worked out here of where its addresses are, by which two readings of a cell are compared whose views
 *  differ; what was kept of the address, `null` where none stood; and whether anything was left out of it. */
export type CellCut = {
  readonly written: string;
  readonly stated: string;
  readonly address: AddressKept | null;
  readonly emptied: boolean;
};

/** What takes contacts out of a register's rows: whether it looks for street addresses, which it can't where the view
 *  names no language; and `cut`, which takes a row's cells and answers those of the columns kept, in their order. No
 *  street or telephone number that is looked for and found stands in an answer of it. None is looked for in an `exact`
 *  column, nor a street where `readsStreets` is `false`, and a street that only a person would know for one is not
 *  found (`ADDRESS_LEFT_OUT`). */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export type RowCutter = {
  readonly readsStreets: boolean;
  readonly cut: (cells: readonly (string | null)[]) => readonly CellCut[];
};

/** Takes the view of the active profiles, what becomes of each column, and each column's heading in the same order, and
 *  returns the cutter. It is made once and asked of many rows. It works from these alone, so the same cells under the
 *  same view and headings are always cut alike; whoever compares two readings of a row holds the headings to be the same.
 *  A heading only adds numbers to what is found without it, and so does a cell that names a number's kind, which speaks
 *  for it from a `left_out` column too. As many headings as columns, or it is a defect and throws. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const rowCutter: (view: View, columns: readonly ColumnCut[], headings: readonly string[]) => RowCutter =
  rowCutterImpl;

/** Where an address was, as a kept cell's own words say it: its town and postal code, and the name of its neighborhood
 *  and of its council district, or the code that says why each can't be told. */
export type AddressSaid = Pick<AddressKept, "town" | "postalCode"> & {
  readonly neighborhood: { readonly name: string } | { readonly undetermined: AreaUntold };
  readonly district: { readonly name: string } | { readonly undetermined: AreaUntold };
};

/** Takes a kept cell as it is written, and reads back what `rowCutter` wrote there of an address; `null` where the cell
 *  was no address and nothing else. */
export const addressSaid: (written: string) => AddressSaid | null = addressSaidImpl;

/** Takes a row's cells, and writes them as one line of a kept file: delimited text in UTF-8, by commas. `readStretch`
 *  and any reader of delimited text read it back as the same cells, one blank cell alone included. A cell that a row
 *  does not have is a blank one here (`CellCut.written`). */
export const writeLine: (cells: readonly string[]) => string = writeLineImpl;
