// A sheet of Excel 2, 3 or 4, given record by record as Excel 5 writes one, so that nothing after this knows more than
// two forms. Before Excel 5 a file is one sheet, everything a workbook states standing among the sheet's own records;
// Excel 4 also wrote workbooks, whose sheets each stand in the stream behind a record of their name.
//
// The forms are those of "OpenOffice.org's Documentation of the Microsoft Excel File Format" (Daniel Rentz, revision
// 1.42, openoffice.org/sc/excelfileformat.pdf; EFF below, by its sections), checked against what xlrd 2.0.1 and
// LibreOffice's import read.

import { u16 } from "./records.ts";

/** The forms of a workbook's stream, by the Excel that first wrote each; 8 is Excel 97's. */
export type Version = 2 | 3 | 4 | 5 | 8;
/** One before Excel 5's. */
export type Former = 2 | 3 | 4;

/** What a stream is, as its first record says. `workspace` is Excel 4's workbook of several sheets. */
export type Opened = { readonly version: Version; readonly kind: number };

/** What each kind of stream is, by its first record (EFF 5.8). */
const KINDS: ReadonlySet<number> = new Set([0x0005, 0x0006, 0x0010, 0x0020, 0x0040, 0x0100]);
export const WORKSPACE = 0x0100;
const GLOBALS = 0x0005;

/** The first records, by the version each is of; the last one's states its own. */
const FIRSTS: ReadonlyMap<number, Version | null> = new Map([
  [0x0009, 2],
  [0x0209, 3],
  [0x0409, 4],
  [0x0809, null],
]);
/** What the last one states; some programs write it before a sheet of an older form (EFF 5.8.2). */
const STATED: ReadonlyMap<number, Version> = new Map([
  [0x0200, 2],
  [0x0300, 3],
  [0x0400, 4],
  [0x0000, 5],
  [0x0500, 5],
  [0x0600, 8],
]);

/** The records that begin a stream, which are never encrypted. */
export const FIRST_RECORDS: ReadonlySet<number> = new Set(FIRSTS.keys());

/** What a stream's first bytes say it is, or null where they begin no workbook. */
export function openedAs(head: Uint8Array): Opened | null {
  const id = u16(head, 0);
  const length = u16(head, 2);
  if (!FIRSTS.has(id) || head.length < 8 || length < 4 || length > 16) return null;
  const version = FIRSTS.get(id) ?? STATED.get(u16(head, 4));
  const kind = u16(head, 6);
  if (version === undefined || !KINDS.has(kind)) return null;
  // Before Excel 5 no stream begins with a workbook's own part, nor holds a module.
  return isFormer(version) && kind < 0x0010 ? null : { version, kind };
}

/** Whether a file that is no compound file begins as a workbook's stream, which one of any version may stand in by
 * itself (EFF 2.3.1). */
export const opensWorkbook = (head: Uint8Array): boolean => openedAs(head) !== null;

export const isFormer = (version: Version): version is Former => version < 5;

/** A style's number that is no style's but, less this, a format's: a cell of Excel 2 may name its format itself. */
export const OWN_FORMAT = 0x8000;

const NONE = new Uint8Array(0);
/** An id no record has, for one that says something else here than its number does in Excel 5. */
const PASSED = 0xffff;

const two = (n: number): readonly number[] => [n & 0xff, (n >>> 8) & 0xff];

function made(...parts: readonly (Uint8Array | readonly number[])[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    out.set(part, at);
    at += part.length;
  }
  return out;
}

const double = (n: number): Uint8Array => {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setFloat64(0, n, true);
  return out;
};

/** A text's own bytes behind a count of two bytes, from one behind a count of one. */
const longer = (b: Uint8Array, at: number): Uint8Array =>
  at < b.length ? made([b[at] ?? 0, 0], b.subarray(at + 1)) : NONE;

/** Gives the records of one walk of a sheet of an older form. A record too short for what it is stays too short, and is
 * then known as one that is cut. */
export class Older {
  readonly version: Former;
  /** How many styles the sheet states; 0 while they are not known. */
  private readonly styles: number;
  private style = 0;
  private formats = 0;

  constructor(version: Former, styles: number) {
    this.version = version;
    this.styles = styles;
  }

  /** A record as Excel 5 writes it. `from` is where the record's bytes end in the stream. */
  give(id: number, b: Uint8Array, end: number): readonly [id: number, data: Uint8Array] {
    // Excel 2's cells and texts have the numbers of the later ones less 0x200, and forms of their own (EFF 5.3).
    switch (id) {
      case 0x0009:
      case 0x0209:
      case 0x0409: {
        const kind = u16(b, 2);
        return [0x0809, made([0, 5], two(kind === WORKSPACE ? GLOBALS : kind))];
      }
      case 0x0001:
        return [0x0201, this.cell(b)];
      case 0x0002:
        return [
          0x0203,
          b.length < 9 ? this.cell(b.subarray(0, 7)) : made(this.cell(b.subarray(0, 7)), double(u16(b, 7))),
        ];
      case 0x0003:
        return [0x0203, this.cell(b)];
      case 0x0004:
        return [0x0204, made(this.cell(b.subarray(0, 7)), longer(b, 7))];
      case 0x0005:
        return [0x0205, this.cell(b)];
      case 0x0006: {
        const head = this.cell(b.subarray(0, 7));
        if (b.length < 17) return [0x0006, made(head, b.subarray(7))];
        return [0x0006, made(head, b.subarray(7, 15), [b[15] ?? 0, 0, 0, 0, 0, 0, b[16] ?? 0, 0], b.subarray(17))];
      }
      case 0x0206:
      case 0x0406:
        return [0x0006, b.length < 18 ? b : made(b.subarray(0, 16), [0, 0, 0, 0], b.subarray(16))];
      case 0x0007:
        return [0x0207, longer(b, 0)];
      case 0x0008: {
        // Nothing says that a row is hidden, but one of no height is not shown.
        const height = u16(b, 6);
        return [0x0208, made(b.subarray(0, 12), [height === 0 && b.length >= 8 ? 0x20 : 0, 0, 0, 0])];
      }
      case 0x0024: {
        // Nor a column.
        const hidden = b.length >= 4 && u16(b, 2) === 0;
        return [0x007d, made([b[0] ?? 0, 0, b[1] ?? 0, 0], b.subarray(2, 4), [0, 0, hidden ? 1 : 0, 0, 0, 0])];
      }
      case 0x0025:
        return [0x0225, made([b.length >= 2 && u16(b, 0) === 0 ? 2 : 0, 0], b.subarray(0, 2))];
      case 0x0018: {
        const [length = 0, size = 0] = b.subarray(3, 5);
        return [0x0018, b.length < 5 ? NONE : named([0, 0], length, [size, 0], b.subarray(5))];
      }
      case 0x0218:
        return [0x0018, b.length < 6 ? NONE : named(b.subarray(0, 2), b[3] ?? 0, b.subarray(4, 6), b.subarray(6))];
      case 0x001e:
        return [0x041e, made(two(this.formats++), b)];
      case 0x041e:
        return [0x041e, made(two(this.formats++), b.subarray(2))];
      case 0x0017:
        return [id, ownSheet(b)];
      case 0x0021:
        return [
          0x0221,
          b.length < 8 ? b : made(b.subarray(0, 6), [b[6] ?? 0, 0, 0, 0, 0, 0, b[7] ?? 0, 0], b.subarray(8)),
        ];
      case 0x0221:
        return [id, b.length < 10 ? b : made(b.subarray(0, 8), [0, 0, 0, 0], b.subarray(8))];
      case 0x0036: {
        const across = (b[7] ?? 0) !== 0 ? 4 : 0;
        return [0x0236, made(b.subarray(0, 6), [across, 0], b.subarray(8, 12), [0, 0, 0, 0])];
      }
      case 0x0037:
        return [0x0236, made(b.subarray(0, 6), [8, 0], b.subarray(8))];
      case 0x0023:
        return [id, made([0, 0, 0, 0, 0, 0], b)];
      case 0x0223:
        return [0x0023, made(b.subarray(0, 2), [0, 0, 0, 0], b.subarray(2))];
      case 0x0043:
        return [0x00e0, b.length < 4 ? NONE : Uint8Array.of(b[0] ?? 0, 0, (b[2] ?? 0) & 0x3f, 0)];
      case 0x0243:
      case 0x0443:
        return [0x00e0, b.length < 4 ? NONE : Uint8Array.of(b[0] ?? 0, 0, b[1] ?? 0, 0)];
      case 0x0044:
        // It is of every cell after it until another comes, as xlrd found of real files.
        this.style = u16(b, 0);
        return [PASSED, NONE];
      case 0x008f:
        // The name of the sheet whose stream follows, as the workbook of Excel 5 lists one (EFF 10.4).
        return [0x0085, b.length < 5 ? NONE : made(two(end), two(Math.floor(end / 0x10000)), [0, 0], b.subarray(4))];
      case 0x0085:
        // Excel 4 lists its sheets' names by these too, and nothing else of them.
        return [PASSED, NONE];
      default:
        return [id, b];
    }
  }

  /** A cell of Excel 2: its place, three bytes of its look, and the rest. The look names a style, or that another record
   * names it, and repeats the style's format (EFF 2.5.13). */
  private cell(b: Uint8Array): Uint8Array {
    if (b.length < 7) return b.subarray(0, Math.min(b.length, 5));
    const own = (b[4] ?? 0) & 0x3f;
    const style = own === 0x3f ? this.style : own;
    const named = style < this.styles ? style : OWN_FORMAT | ((b[5] ?? 0) & 0x3f);
    return made(b.subarray(0, 4), two(named), b.subarray(7));
  }
}

/** A name the sheet defines (EFF 5.33), of no sheet in particular. */
const named = (
  flags: Uint8Array | readonly number[],
  length: number,
  size: Uint8Array | readonly number[],
  rest: Uint8Array,
): Uint8Array => made(flags, [0, length], size, [0, 0, 0, 0, 0, 0, 0, 0], rest);

/** A sheet of Excel 4's own workbook is linked to as a file of a name of its own (EFF 2.5.9); in Excel 5 it is one of
 * the workbook's sheets. */
function ownSheet(b: Uint8Array): Uint8Array {
  return b[1] === 1 && b[2] === 9 ? made([Math.max(0, (b[0] ?? 0) - 2), 3], b.subarray(3)) : b;
}
