// The contract of `found/row-changes`: the rows of a text, and how two versions of them differ. It tells how a text
// writes its rows, reads them one at a time however long the text is, and sets two versions against each other row by
// row and field by field. It takes what it reads and gives what it found: no storage, no clock, no sight and no words;
// every refusal is a returned code.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { compareRows as compareRowsImpl } from "./src/compare.ts";
import { ROW_CHARS_MAX as ROW_CHARS_MAX_IMPL } from "./src/limits.ts";
import { openRows as openRowsImpl } from "./src/open.ts";

// ---- reading rows ----

/** The longest row read, in characters. A text of rows itself may be of any size. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const ROW_CHARS_MAX: 8_000_000 = ROW_CHARS_MAX_IMPL;

/** A text as it is read: `read` opens it from its start, in pieces of any length, each time it is called, since it may
 *  be read more than once. Where it throws, so does the function it was given to. */
export type RowsText = { readonly read: () => AsyncIterable<Uint8Array> };

/** How a text writes its rows, told by the text itself: JSON, a value to a line included; XML; a web page's longest
 *  table; fields parted by commas, tabs, semicolons or bars; fields in columns of a fixed width; records of a name and
 *  a value to a line; or, of any other text, a row to each line. */
export type RowForm = "json" | "xml" | "table" | "parted" | "columns" | "records" | "lines";

/** One row: the key it is told by, as the text writes it, `null` where it lacks one; and its fields in their order. A
 *  number is kept as its digits stand and never rounded, a field's name exactly. */
// canon:v4vvtc — What is followed, and how each is read
export type SourceRow = {
  readonly key: string | null;
  readonly fields: readonly { readonly field: string; readonly value: JsonValue }[];
};

/** Rows in the order they stand, given afresh at each call: a text's (`openRows`), or those that another reader found,
 *  as of a court's register. A row too long is given as that (`RowOver`), and ends them. */
export type RowsGiven = { readonly rows: () => AsyncIterable<SourceRow | RowOver> };

/** The text holds no rows of any form read here. */
export type NoRows = { readonly ok: false; readonly code: "no_rows" };

/** One row is longer than `ROW_CHARS_MAX`: its size, in characters, and the bound. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export type RowOver = {
  readonly ok: false;
  readonly code: "over_limit";
  readonly size: number;
  readonly bound: typeof ROW_CHARS_MAX;
};

/** A text opened: how it writes its rows, and the rows. */
export type RowsOpened = RowsGiven & { readonly ok: true; readonly form: RowForm };

/** Takes a text and the name of the field that tells one row from another (`null` for none), and answers how the text
 *  is written and its rows, read one at a time however long it is, from the list whose records have that field; or that
 *  it holds none. In a text of lines nothing but its words tells a row, and each has its words as its key.
 *
 *  A text that lists nothing has rows, and none of them: a feed with no entry, a table with a header alone, or a list
 *  that is empty and is named as rows are (`rows`, `records`, `results`, `result`, `entries`, `features`, `data`,
 *  `value`), or by whatever name where no record has the key. Any other record with an empty list in it is a row. */
// canon:f3zmz5 — Vintage, of a table
export const openRows: (text: RowsText, key: string | null) => Promise<RowsOpened | NoRows> = openRowsImpl;

// ---- comparing two versions ----

/** How many rows of a register, a dataset or a portal's listing are new, gone or read otherwise since the reading
 *  before, and how many could not be matched. A row that no key tells from another is counted in none of them where both
 *  versions hold the same words as often. */
export type RowCounts = {
  readonly added: number;
  readonly removed: number;
  readonly changed: number;
  readonly undetermined: number;
};

/** One row that differs between two versions: the key the source gives it, or the address a listing links to, `null`
 *  for a row with none, and for what a register says of its proceeding; what became of it; and each field that reads
 *  otherwise, with what it read and reads. An added row has every field with `was` as `null`, a removed one with `now`
 *  as `null`, and an undetermined one has every field, `null` on the side of the version it isn't in. A field that
 *  holds nothing reads as one that isn't there, and a number as the text of its digits. `undetermined` says why the row
 *  was matched to no other: the key is missing, on the row itself or because the two versions can't be shown to have a key
 *  in common (`compareRows`); or it stands on several rows of one version. A row is never matched by its place. */
// canon:v4vvtc — What is followed, and how each is read
export type RowChanged = {
  readonly key: string | null;
  readonly became: "added" | "removed" | "changed" | "undetermined";
  readonly why: "key_missing" | "key_repeated" | null;
  readonly fields: readonly { readonly field: string; readonly was: JsonValue; readonly now: JsonValue }[];
};

/** Where the numbers that stand for the rows are put away while a long comparison lasts, by its caller, who clears it
 *  afterwards: a part is written once, by its number from 0, and read back as it was. A short comparison writes
 *  none. */
export type RowShelf = {
  readonly put: (part: number, numbers: Uint8Array) => Promise<void>;
  readonly take: (part: number) => Promise<Uint8Array>;
};

/** The place given is none that a comparison of these two answered. */
export type RowPlaceMalformed = { readonly ok: false; readonly code: "row_place_malformed" };

/** What a comparison answers: how many rows differ and how, over all of them; the page asked for, empty where none was;
 *  and the place to read on from, `null` at the end. A page ends before its limit, and has a place to read on from,
 *  where its rows would be longer together than `ROW_CHARS_MAX`. */
export type RowsCompared = {
  readonly ok: true;
  readonly counts: RowCounts;
  readonly rows: readonly RowChanged[];
  readonly next: string | null;
};

/** Takes the rows of two versions, the earlier first, a shelf, and which of the differences to give, a page of them or
 *  none (`null`), and answers how they differ (`RowsCompared`), the page in the order of the later version, those gone
 *  last.
 *
 *  A row is matched by its key alone, never by its place; one with no key, or whose key stands on several rows of one
 *  version, is `undetermined`, but where both versions hold the same words as often it is counted in nothing. Where one
 *  version lists nothing and the other did, or no key stands in both, no row is told as gone or added: all of them are
 *  `undetermined`, since an outage looks the same. Two versions that list nothing differ in nothing. Nor does a key
 *  stand in both where the rows of one stand within the only row of the other, or in a list or element that the other
 *  has too, while its rows were read from another place: the list was emptied, or another has more now. Nor, of two web
 *  pages, where the table read of one can't be shown to be the one read of the other. It is shown by its words, all the
 *  same; by headings that no other table of either page has; by the words right before it or in its caption, where no
 *  other table has them; or, where both have the same such words or none, by its place: among as many tables with its
 *  headings and such words, the others of them unchanged; or, where its headings changed, among as many tables, the
 *  others with the headings and such words they had, and any with its own, old or new, unchanged. It is not shown where
 *  its headings and those words both differ, nor where either stand on one page with another table, which the other
 *  page didn't have beside it. So what `openRows` answered is given here as it is, with its own `rows`.
 *
 *  Each is read in one pass, whatever its length, and once more, as far as its last row, for a page. It is compared by
 *  three numbers that stand for each row, so what it costs grows with the rows and never with their square. Two rows
 *  that differ could share those numbers once in some billions. It is worked out anew each time, says nothing of what a
 *  difference means, and keeps nothing. */
// canon:v4vvtc — What is followed, and how each is read
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:k96jgc — Following watches and captures, and never says what a change means
export const compareRows: (
  before: RowsGiven,
  after: RowsGiven,
  shelf: RowShelf,
  page: { readonly after: string | null; readonly limit: number } | null,
) => Promise<RowsCompared | RowOver | RowPlaceMalformed> = compareRowsImpl;
