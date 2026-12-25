// Excel 2, 3 and 4 (BIFF2 to BIFF4). Their files are no compound files: a sheet is a stream of records from the first
// byte, holding for itself what a later workbook keeps for all its sheets, and an Excel 4 workbook is such sheets one
// after another among records of its own. Their records are given in the form of Excel 5's as they pass, so the readers
// there are read them; a formula's tokens stay as they were written, and `formula.ts` is told who wrote them.
//
// Not read as one: a file whose first record has Excel 5's number and an older version, which other programs wrote.

import { type Cipher, cipherOf } from "./cipher.ts";
import { ID, joined, KIND, Records, type Stream, u16 } from "./records.ts";

export type OlderVersion = 2 | 3 | 4;

/** The kind of substream that is an Excel 4 workbook's own. In Excel 3 it is a list of other files, which holds nothing. */
export const WORKBOOK = 0x0100;

/** The ids these versions write and Excel 5 does not, or not in this form. */
const OLD = {
  blank: 0x0001,
  integer: 0x0002,
  number: 0x0003,
  label: 0x0004,
  boolErr: 0x0005,
  formula: 0x0006,
  string: 0x0007,
  row: 0x0008,
  name: 0x0018,
  format: 0x001e,
  array: 0x0021,
  externName: 0x0023,
  columnWidth: 0x0024,
  rowHeight: 0x0025,
  table: 0x0036,
  table2: 0x0037,
  xf: 0x0043,
  xfOfNext: 0x0044,
  formula3: 0x0206,
  name3: 0x0218,
  externName3: 0x0223,
  xf3: 0x0243,
  formula4: 0x0406,
  xf4: 0x0443,
} as const;

/** The records of an Excel 4 workbook that stand for its sheets: the name of each it lists; and, before each it holds,
 * the length of what follows and the name again. What says where the first of these stands is not asked: the records
 * are walked, and a place that lies leads nowhere. */
export const SHEET_LISTED = 0x0085;
export const SHEET_FOLLOWS = 0x008f;
export const WINDOW = 0x003d;

const BOFS: ReadonlyMap<number, { readonly version: OlderVersion; readonly length: number }> = new Map([
  [0x0009, { version: 2, length: 4 }],
  [0x0209, { version: 3, length: 6 }],
  [0x0409, { version: 4, length: 6 }],
]);

// ---- which file is one ----

const span = (first: number, last: number): number[] => Array.from({ length: last - first + 1 }, (_, i) => first + i);
const ANY = [0x0a, ...span(0x0c, 0x17), ...span(0x19, 0x1d), 0x22, ...span(0x26, 0x2b), 0x2f, 0x3d, 0x40, 0x41, 0x42];
const IN_3_AND_4 = [
  ...[0x56, 0x59, 0x5a, 0x5b, 0x5c, 0x5d, 0x5e, 0x5f, 0x63, 0x7d, 0x80, 0x81, 0x82, 0x83, 0x84, 0x86, 0x8c, 0x8d],
  ...[0x92, 0x200, 0x201, 0x203, 0x204, 0x205, 0x208, 0x20b, 0x218, 0x221, 0x223, 0x225, 0x231, 0x23e, 0x27e, 0x293],
];
/** What each version writes after its first record. */
const WRITTEN: Readonly<Record<OlderVersion, ReadonlySet<number>>> = {
  2: new Set([...ANY, ...span(0x00, 0x08), 0x0b, 0x18, ...span(0x1e, 0x25), 0x31, 0x32, 0x3e, 0x43, 0x44, 0x45, 0x55]),
  3: new Set([...ANY, ...IN_3_AND_4, 0x1e, 0x55, 0x206, 0x243]),
  4: new Set([...ANY, ...IN_3_AND_4, 0x55, 0x85, 0x8e, 0x8f, 0x99, 0xa0, 0xa1, 0xab, 0x406, 0x41e, 0x443]),
};
/** The most bytes of a record of these versions. */
const RECORD_BYTES = 2080;

const kindHeld = (kind: number, version: OlderVersion): boolean =>
  kind === KIND.sheet || kind === KIND.chart || kind === KIND.macro || (kind === WORKBOOK && version === 4);

/** The version of Excel that wrote a stream that begins so, or null for none of 2 to 4. Two numbers of few bits are
 * little to go by, so the first record's number, length, version and kind must agree, and the second must be one that
 * version writes. The version's own field is not used by any reader, and programs write its number, their own or none. */
export function olderVersion(head: Uint8Array): OlderVersion | null {
  const bof = BOFS.get(u16(head, 0));
  if (bof === undefined || u16(head, 2) !== bof.length || head.length < bof.length + 8) return null;
  const { version } = bof;
  const major = head[5] ?? 0;
  if ((major !== 0 && major !== version) || !kindHeld(u16(head, 6), version)) return null;
  const next = 4 + bof.length;
  const id = u16(head, next);
  const drawn = u16(head, 6) === KIND.chart && id > 0x1000 && id < 0x1100;
  return (WRITTEN[version].has(id) || drawn) && u16(head, next + 2) <= RECORD_BYTES ? version : null;
}

/** Whether a file that begins so is Excel 2's, 3's or 4's. */
export function beginsAsOlderExcel(head: Uint8Array): boolean {
  return olderVersion(head) !== null;
}

// ---- its records in Excel 5's form ----

const NOTHING = new Uint8Array(0);
const zeros = (n: number): Uint8Array => new Uint8Array(n);
const words = (...all: readonly number[]): Uint8Array =>
  Uint8Array.from(all.flatMap((n) => [n & 0xff, (n >> 8) & 0xff]));

/** The record of a cell or a row whose bytes end before its value does: too short to be read as one, so that it is counted lost. */
const short = (data: Uint8Array): Uint8Array => data.subarray(0, 4);
/** The number that says that a cell's style is in the record before it, and one that no style has. */
const STYLE_BEFORE = 0x3f;
const NO_STYLE = 0xffff;

/** The records of a file of Excel 2, 3 or 4, each in the form Excel 5 gives it; one that says nothing the readers ask
 * has no number. The records of an Excel 4 workbook's list of sheets pass as they are. */
export class OlderRecords extends Records {
  private version: OlderVersion = 2;
  // Whether a cell of Excel 2 holds its format itself, as it does where the file lists no styles.
  private readonly plain: boolean;
  // How many formats were met, whose places in the list are their numbers; and how deep in charts the walk is.
  private formats = 0;
  private depth = 0;
  private style = NO_STYLE;

  constructor(stream: Stream, start: number, end: number, cipher: Cipher | null, plain = false) {
    super(stream, start, end, cipher);
    this.plain = plain;
  }

  override next(): boolean {
    if (!super.next()) return false;
    this.turn();
    return true;
  }

  private give(id: number, ...parts: readonly Uint8Array[]): void {
    this.id = id;
    this.data = parts.length === 1 ? (parts[0] ?? NOTHING) : joined(parts);
  }

  private turn(): void {
    const { id, data, version } = this;
    const bof = BOFS.get(id);
    if (bof !== undefined) {
      this.version = bof.version;
      this.depth++;
      return this.give(ID.bof, words(bof.version << 8, u16(data, 2)));
    }
    // A chart's own records have the numbers they have in Excel 5. Two are not given: the link of a series, whose form is
    // not described, and the series, since without it nothing tells its name from another word of the chart.
    if (id >= 0x1000) return id === CHART_LINK || id === ID.series ? this.give(NONE, NOTHING) : undefined;
    switch (id) {
      case ID.eof:
        this.depth--;
        return;
      case ID.filePass:
        this.cipher = olderCipher(data);
        this.locked ||= this.cipher === null;
        return this.give(NONE, NOTHING);
      case ID.header:
      case ID.footer:
      case ID.note:
      case ID.date1904:
      case ID.continue:
      case ID.codePage:
      case ID.crn:
      case ID.colInfo:
      case ID.imData:
      case ID.number:
      case ID.label:
      case ID.boolErr:
      case ID.string:
      case ID.row:
      case ID.array:
      case ID.defaultRowHeight:
      case ID.table:
      case ID.rk:
      case SHEET_LISTED:
      case SHEET_FOLLOWS:
      case WINDOW:
        if (id === ID.array) this.give(id, data.subarray(0, 8), zeros(4), data.subarray(8));
        return;
      // The cells of Excel 2, which Excel 3 and 4 are read with too, as other programs read them.
      case OLD.integer:
        if (data.length < 9) return this.give(ID.rk, short(data));
        // As a number packed into four bytes: a whole one, four times what it is and a mark.
        return this.give(ID.rk, this.place(data), Uint8Array.from(packedWhole(u16(data, 7))));
      case OLD.number:
        return this.give(ID.number, data.length < 15 ? short(data) : joined([this.place(data), data.subarray(7, 15)]));
      case OLD.label:
        if (data.length < 8) return this.give(ID.label, short(data));
        return this.give(ID.label, this.place(data), words(data[7] ?? 0), data.subarray(8));
      case OLD.boolErr:
        return this.give(ID.boolErr, data.length < 9 ? short(data) : joined([this.place(data), data.subarray(7, 9)]));
      case OLD.string:
        return this.give(ID.string, words(data[0] ?? 0), data.subarray(1));
      case OLD.formula3:
      case OLD.formula4:
        if (id !== (version === 3 ? OLD.formula3 : OLD.formula4)) return this.give(NONE, NOTHING);
        return this.give(
          ID.formula,
          ...(data.length < 18 ? [short(data)] : [data.subarray(0, 16), zeros(4), data.subarray(16)]),
        );
      case OLD.name3: {
        // Its flags, its key and its two lengths, then the name; Excel 5 has eight bytes between.
        return this.give(ID.lbl, data.subarray(0, 6), zeros(8), data.subarray(6));
      }
      case OLD.externName3:
        return this.give(ID.externName, data.subarray(0, 2), zeros(4), data.subarray(2));
      case OLD.xf3:
      case OLD.xf4:
        return this.give(ID.xf, words(0, data[1] ?? 0));
      case ID.externSheet:
        return this.give(ID.externSheet, sheetNamed(data));
      case OLD.format:
      case ID.format:
        if (this.depth > 1 || (id === ID.format) !== (version === 4)) return this.give(NONE, NOTHING);
        return this.give(ID.format, words(this.formats++), data.subarray(version === 4 ? 2 : 0));
      case ID.obj:
        return this.give(ID.obj, version === 2 ? NOTHING : drawn(data, version));
      default:
        return version === 2 ? this.second() : this.give(NONE, NOTHING);
    }
  }

  /** The records Excel 2 alone writes so. */
  private second(): void {
    const { id, data } = this;
    switch (id) {
      case OLD.formula:
        if (data.length < 17) return this.give(ID.formula, short(data));
        return this.give(
          ID.formula,
          this.place(data),
          data.subarray(7, 15),
          words(data[15] ?? 0, 0, 0, data[16] ?? 0),
          data.subarray(17),
        );
      case OLD.array:
        return this.give(ID.array, data.subarray(0, 6), words(data[6] ?? 0, 0, 0, data[7] ?? 0), data.subarray(8));
      case OLD.table:
        // Whether its values stand in the row above it, or in the column beside it.
        return this.give(ID.table, data.subarray(0, 6), words(data[7] === 1 ? 4 : 0), data.subarray(8, 12), zeros(4));
      case OLD.table2:
        return this.give(ID.table, data.subarray(0, 6), words(8), data.subarray(8));
      case OLD.name: {
        const [length = 0, size = 0] = data.subarray(3, 5);
        const end = 5 + length + size;
        // The formula's size stands once more after it. None of these names is one a program marks as its own: such a
        // name is written whole, in the program's language.
        return this.give(
          ID.lbl,
          Uint8Array.of(0, 0, data[2] ?? 0, length),
          words(size),
          zeros(8),
          data.subarray(5, end),
          data.subarray(end + 1),
        );
      }
      case OLD.externName:
        return this.give(ID.externName, zeros(6), data);
      case OLD.xf:
        return this.give(ID.xf, ...(data.length < 3 ? [NOTHING] : [words(0, (data[2] ?? 0) & 0x3f)]));
      case OLD.xfOfNext:
        this.style = u16(data, 0);
        return this.give(NONE, NOTHING);
      // No record of Excel 2 says that a row or a column is hidden. One of no height or no width shows nothing, which is
      // all that hiding did then; so it is read, though no description states it.
      case OLD.row:
        if (data.length < 8) return this.give(ID.row, short(data));
        return this.give(ID.row, data.subarray(0, 8), zeros(4), words(u16(data, 6) === 0 ? 0x20 : 0, 0));
      case OLD.rowHeight:
        if (data.length < 2) return this.give(ID.defaultRowHeight, NOTHING);
        return this.give(ID.defaultRowHeight, words(u16(data, 0) === 0 ? 2 : 0, u16(data, 0)));
      case OLD.columnWidth: {
        if (data.length < 4) return this.give(ID.colInfo, NOTHING);
        const [first = 0, last = 0] = data;
        return this.give(ID.colInfo, words(first, last, u16(data, 2), 0, u16(data, 2) === 0 ? 1 : 0, 0));
      }
      default:
        return this.give(NONE, NOTHING);
    }
  }

  /** The row, the column and the style of a cell of Excel 2, whose three bytes hold its style's number, or that it stands
   * before it; or, in a file that lists no styles, its format's. */
  private place(data: Uint8Array): Uint8Array {
    const own = (data[4] ?? 0) & STYLE_BEFORE;
    const style = this.plain ? (data[5] ?? 0) & STYLE_BEFORE : own === STYLE_BEFORE ? this.style : own;
    return Uint8Array.of(data[0] ?? 0, data[1] ?? 0, data[2] ?? 0, data[3] ?? 0, style & 0xff, style >> 8);
  }
}

/** The number of no record. */
const NONE = 0xffff;
const CHART_LINK = 0x1004;

const packedWhole = (n: number): number[] => {
  const rk = n * 4 + 2;
  return [rk & 0xff, (rk >> 8) & 0xff, (rk >> 16) & 0xff, 0];
};

/** The cipher of these versions, which is Excel 5's: all but the first record of a sheet or a chart is encrypted, a
 * workbook's list of sheets wholly. */
function olderCipher(filePass: Uint8Array): Cipher | null {
  const cipher = cipherOf(filePass, false);
  return (
    cipher && {
      plain: (id, data, at) => (BOFS.has(id) ? data : cipher.plain(id === SHEET_LISTED ? NONE : id, data, at)),
    }
  );
}

const ENCODED = 0x01;
const OWN_SHEET = 0x03;
const IN_WORKBOOK = 0x09;

/** What a link leads to. An Excel 4 workbook writes one of its own sheets in a way of its own; Excel 5 by a mark that its
 * length leaves out. */
function sheetNamed(data: Uint8Array): Uint8Array {
  if (data[1] !== ENCODED || data[2] !== IN_WORKBOOK) return data;
  // Whether the length counts the first mark, the record's own tells.
  const count = data[0] ?? 0;
  const name = data.subarray(3, 1 + count + (data.length > count + 1 ? 1 : 0));
  return data.length <= count ? data : joined([Uint8Array.of(name.length, OWN_SHEET), name]);
}

const TEXT_BOX = 6;
const BUTTON = 7;
/** The last type these versions have. */
const POLYGON = 9;

/** A drawn object. After its anchor and the length of its macro Excel 5 has its name's, which is none here. What a text
 * box and a button say of their words is shorter, and nothing stands between that and the macro. */
function drawn(data: Uint8Array, version: OlderVersion): Uint8Array {
  const type = u16(data, 4);
  // What another type would hold, nothing says.
  if (type > POLYGON) return data.subarray(0, HEAD_OF_OBJECT);
  const start = [data.subarray(0, HEAD_OF_OBJECT), zeros(4)];
  if (type !== TEXT_BOX && type !== BUTTON) return joined([...start, data.subarray(HEAD_OF_OBJECT)]);
  if (data.length < 62) return data.subarray(0, HEAD_OF_OBJECT);
  const macro = 62 + u16(data, 26);
  // Excel 3 begins the words at an even place.
  const text = macro + (version === 3 ? macro % 2 : 0);
  return joined([...start, data.subarray(30, 54), zeros(12), data.subarray(62, macro), data.subarray(text)]);
}
const HEAD_OF_OBJECT = 30;
