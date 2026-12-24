// Excel 2, 3 and 4 (BIFF2 to BIFF4): a file that is its records and nothing around them. Each of their records is given,
// as it passes, in the form Excel 5 writes the same thing in, so what reads a sheet knows one older form. What differs
// too deep for that is read in its own: a formula's tokens (`formula.ts`, told the version), a drawn object's record
// (`beside.ts`), and the list of an Excel 4 workbook's sheets (`book.ts`).

import { ID, joined, KIND, type Turn, u16 } from "./records.ts";

/** An Excel from before 5, by its version. */
export type OlderVersion = 2 | 3 | 4;

/** The record each version's file, sheet and chart begins with, and how many bytes it holds. */
const HEADS: ReadonlyMap<number, { readonly version: OlderVersion; readonly bytes: number }> = new Map([
  [0x0009, { version: 2, bytes: 4 }],
  [0x0209, { version: 3, bytes: 6 }],
  [0x0409, { version: 4, bytes: 6 }],
]);
const WORKBOOK = 0x0100;
const LONGEST_RECORD = 2080;
const HIGHEST_ID = 0x10ff;

/** Which older Excel wrote a file that begins so, or null for a file of anything else. Its first record's number and
 * length must be one version's, and the version stated in it none or the same; the sheet a kind there is; and what
 * comes next, where the head holds it, a record these versions could write. Excel 3's list of other files alone
 * (a workspace) holds no sheet and is none of these, and nor is a bare stream of Excel 5 or later. */
export function olderVersion(head: Uint8Array): OlderVersion | null {
  const found = HEADS.get(u16(head, 0));
  if (found === undefined || head.length < 4 + found.bytes || u16(head, 2) !== found.bytes) return null;
  const { version } = found;
  const [stated, kind] = [head[5] ?? 0, u16(head, 6)];
  if (stated !== 0 && stated !== version) return null;
  if (kind !== KIND.sheet && kind !== KIND.chart && kind !== KIND.macro && !(version === 4 && kind === WORKBOOK))
    return null;
  const next = 4 + found.bytes;
  if (head.length >= next + 4 && (u16(head, next) > HIGHEST_ID || u16(head, next + 2) > LONGEST_RECORD)) return null;
  return version;
}

const shorts = (...all: readonly number[]): Uint8Array => Uint8Array.from(all.flatMap((n) => [n & 255, n >> 8]));
const zeros = (n: number): Uint8Array => new Uint8Array(n);
/** A record too short for what it is, kept to the cell it names, so that it is counted as lost. */
const place = (data: Uint8Array): Uint8Array => data.subarray(0, 4);

// The marks an encoded name of a file or a sheet begins with, and the one that says a sheet of the same workbook.
const ENCODED = 1;
const OWN_SHEET = 3;
const LAST_MARK = 4;
const SAME_WORKBOOK = 9;
const NO_STYLE = 0xffff;

/** Turns the records of one walk, which keeps two things from one record to the next: how many number formats came, since
 * a format's number is its place in their list; and the style Excel 2 states before the cells whose own field is too small
 * for it, which holds until it states another. `styled` says whether the file holds styles: Excel 2.0 writes none, and
 * its cells name their number format themselves, which then stands for the style. */
export class OlderRecords implements Turn {
  private formats = 0;
  private style = NO_STYLE;
  private readonly styled: boolean;
  constructor(styled: boolean) {
    this.styled = styled;
  }

  plainAs(id: number): number {
    // A sheet's record in Excel 4 holds no position, which is what Excel 5 leaves plain in its own.
    return HEADS.has(id) ? ID.bof : id === ID.boundSheet ? 0 : id;
  }

  /** A cell of Excel 2 with what it holds in Excel 5's form: its three bytes of looks begin with the style's number. */
  private with(data: Uint8Array, ...held: readonly Uint8Array[]): Uint8Array {
    if (data.length < 7) return place(data);
    const own = (data[4] ?? 0) & 0x3f;
    const style = !this.styled ? (data[5] ?? 0) & 0x3f : own === 0x3f ? this.style : own;
    return joined([place(data), shorts(style), ...held]);
  }

  turn(id: number, data: Uint8Array): readonly [number, Uint8Array] {
    switch (id) {
      case 0x0009:
      case 0x0209:
      case 0x0409: {
        if (data.length < 4) return [ID.bof, data];
        const kind = u16(data, 2);
        // As Excel does, a kind there is none of is taken for a sheet of cells.
        const known = kind === WORKBOOK ? KIND.globals : kind === KIND.chart || kind === KIND.macro ? kind : KIND.sheet;
        return [ID.bof, shorts(0x0500, known)];
      }

      // ---- cells ----
      case 0x0002: {
        const whole = zeros(8);
        new DataView(whole.buffer).setFloat64(0, u16(data, 7), true);
        return [ID.number, data.length < 9 ? place(data) : this.with(data, whole)];
      }
      case 0x0003:
        return [ID.number, this.with(data, data.subarray(7))];
      case 0x0004:
        return [ID.label, this.with(data, ...(data.length < 8 ? [] : [shorts(data[7] ?? 0), data.subarray(8)]))];
      case 0x0005:
        return [ID.boolErr, this.with(data, data.subarray(7))];
      case 0x0006:
        return [
          ID.formula,
          data.length < 17
            ? place(data)
            : this.with(data, data.subarray(7, 15), zeros(6), shorts(data[16] ?? 0), data.subarray(17)),
        ];
      case 0x0206:
      case 0x0406:
        return [
          ID.formula,
          data.length < 18 ? place(data) : joined([data.subarray(0, 16), zeros(4), data.subarray(16)]),
        ];
      case 0x0007:
        return [ID.string, data.length === 0 ? data : joined([shorts(data[0] ?? 0), data.subarray(1)])];
      case 0x0021:
        return [
          ID.array,
          data.length < 8 ? data : joined([data.subarray(0, 6), zeros(6), shorts(data[7] ?? 0), data.subarray(8)]),
        ];
      case 0x0221:
        return [ID.array, data.length < 10 ? data : joined([data.subarray(0, 8), zeros(4), data.subarray(8)])];
      case 0x0036:
        return [
          ID.table,
          data.length < 12
            ? data
            : joined([data.subarray(0, 6), shorts((data[7] ?? 0) !== 0 ? 4 : 0), data.subarray(8, 12), zeros(4)]),
        ];
      case 0x0037:
        return [ID.table, joined([data.subarray(0, 6), shorts(8), data.subarray(8)])];

      // ---- rows and columns ----
      // Excel 2 has no mark of a hidden row or column: one it hides has no height, or no width.
      case 0x0008: {
        const height = u16(data, 6);
        return [ID.row, shorts(u16(data, 0), 0, 0, height, 0, 0, data.length >= 8 && height === 0 ? 0x20 : 0, 0)];
      }
      case 0x0025: {
        const height = u16(data, 0);
        return [ID.defaultRowHeight, shorts(data.length >= 2 && (height & 0x7fff) === 0 ? 2 : 0, height)];
      }
      case 0x0024: {
        const width = u16(data, 2);
        return [ID.colInfo, shorts(data[0] ?? 0, data[1] ?? 0, width, 0, data.length >= 4 && width === 0 ? 1 : 0, 0)];
      }

      // ---- styles ----
      case 0x0043:
        return [ID.xf, data.length < 3 ? zeros(0) : shorts(0, (data[2] ?? 0) & 0x3f)];
      case 0x0243:
      case 0x0443:
        return [ID.xf, data.length < 2 ? zeros(0) : shorts(0, data[1] ?? 0)];
      case 0x0044:
        this.style = data.length < 2 ? NO_STYLE : u16(data, 0);
        return [0, data];
      case 0x001e:
        return [ID.format, joined([shorts(this.formats++), data])];
      case 0x041e:
        return [ID.format, joined([shorts(this.formats++), data.subarray(2)])];

      // ---- names and links ----
      case 0x0018:
        // After its formula stands the formula's size again.
        return [
          ID.lbl,
          data.length < 5
            ? data
            : joined([
                Uint8Array.of(0, 0, data[2] ?? 0, data[3] ?? 0, data[4] ?? 0, 0),
                zeros(8),
                data.subarray(5, 5 + (data[3] ?? 0) + (data[4] ?? 0)),
              ]),
        ];
      case 0x0218:
        return [ID.lbl, data.length < 6 ? data : joined([data.subarray(0, 6), zeros(8), data.subarray(6)])];
      case 0x0023:
        return [ID.externName, joined([zeros(6), data])];
      case 0x0223:
        return [ID.externName, joined([data.subarray(0, 2), zeros(4), data.subarray(2)])];
      case ID.externSheet:
        return [id, sheetNamed(data)];
      case ID.boundSheet:
        return [ID.olderSheet, data];
      default:
        return [id, data];
    }
  }
}

/** The name of a file or a sheet, its count leaving out the mark it begins with, as Excel 5's does. Whether these
 * versions count the mark is told differently by their descriptions, so the record's own length says it. */
function sheetNamed(data: Uint8Array): Uint8Array {
  const [count = 0, mark = 0] = data;
  if (mark < ENCODED || mark > LAST_MARK) return data;
  const all = data.length === count + 2 ? count + 1 : count;
  if (all > data.length - 1 || all === 0) return data;
  // A sheet of an Excel 4 workbook's own is written as a file's, with a mark for the file.
  if (mark === ENCODED && data[2] === SAME_WORKBOOK && all > 1)
    return joined([Uint8Array.of(all - 2, OWN_SHEET), data.subarray(3, 1 + all)]);
  return joined([Uint8Array.of(all - 1), data.subarray(1, 1 + all)]);
}
