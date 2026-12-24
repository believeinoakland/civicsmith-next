// Writes files of Excel 2, 3 and 4 record by record, for the tests, each version in its own form. Deterministic.
import { cat } from "./files.ts";
import { EOF, f64, latin, long5, rec, short5, u16, u32 } from "./xls.ts";

export type Version = 2 | 3 | 4;
type Bytes = Uint8Array | readonly number[];

export const SHEET = 0x10;
export const CHART = 0x20;
export const MACRO = 0x40;

const zeros = (n: number): Uint8Array => new Uint8Array(n);

/** The records of one version. A cell of Excel 2 holds its style in three bytes, or that it stands before the cell. */
export const written = (v: Version) => {
  const at = (row: number, column: number, style: number): Uint8Array =>
    v === 2 ? cat(u16(row, column), [Math.min(style, 63), 0, 0]) : u16(row, column, style);
  const own = (two: number, later: number): number => (v === 2 ? two : later);
  const before = (style: number): Uint8Array => (v === 2 && style >= 63 ? rec(0x0044, u16(style)) : zeros(0));
  return {
    bof: (kind = SHEET): Uint8Array =>
      rec(own(0x0009, v === 3 ? 0x0209 : 0x0409), u16(v << 8, kind), v === 2 ? [] : u16(0)),
    num: (row: number, column: number, n: number, style = 0): Uint8Array =>
      cat(before(style), rec(own(0x0003, 0x0203), at(row, column, style), f64(n))),
    label: (row: number, column: number, s: string | Uint8Array, style = 0): Uint8Array => {
      const text = typeof s === "string" ? latin(s) : s;
      const count = v === 2 ? [text.length] : u16(text.length);
      return cat(before(style), rec(own(0x0004, 0x0204), at(row, column, style), count, text));
    },
    boolErr: (row: number, column: number, code: number, error: boolean): Uint8Array =>
      rec(own(0x0005, 0x0205), at(row, column, 0), [code, error ? 1 : 0]),
    formula: (
      row: number,
      column: number,
      tokens: Bytes,
      { value = 0, extra = [], flags = 0 }: { value?: number | Bytes; extra?: Bytes; flags?: number } = {},
    ): Uint8Array =>
      rec(
        own(0x0006, v === 3 ? 0x0206 : 0x0406),
        at(row, column, 0),
        typeof value === "number" ? f64(value) : value,
        v === 2 ? [flags, tokens.length] : u16(flags, tokens.length),
        tokens,
        extra,
      ),
    string: (s: string): Uint8Array => (v === 2 ? rec(0x0007, short5(s)) : rec(0x0207, long5(s))),
    array: (r1: number, r2: number, c1: number, c2: number, tokens: Bytes, extra: Bytes = []): Uint8Array => {
      const sized = v === 2 ? [0, tokens.length] : u16(0, tokens.length);
      return rec(own(0x0021, 0x0221), u16(r1, r2), [c1, c2], sized, tokens, extra);
    },
    row: (row: number, hidden: boolean): Uint8Array =>
      v === 2
        ? rec(0x0008, u16(row, 0, 1, hidden ? 0 : 255, 0), [0], u16(0))
        : rec(0x0208, u16(row, 0, 1, 255, 0, 0, hidden ? 0x20 : 0, 0)),
    columns: (first: number, last: number, hidden: boolean): Uint8Array =>
      v === 2
        ? rec(0x0024, [first, last], u16(hidden ? 0 : 2560))
        : rec(0x007d, u16(first, last, 2560, 0, hidden ? 1 : 0, 0)),
    /** Codes in the order of their numbers, and styles, each a format's number. */
    styles: (codes: readonly string[], formats: readonly number[]): Uint8Array =>
      cat(
        ...codes.map((code) => (v === 4 ? rec(0x041e, u16(0), short5(code)) : rec(0x001e, short5(code)))),
        ...formats.map((id) =>
          v === 2 ? rec(0x0043, [0, 0, id, 0]) : rec(v === 3 ? 0x0243 : 0x0443, [0, id], zeros(10)),
        ),
      ),
    name: (s: string, tokens: Bytes, builtin = false): Uint8Array =>
      v === 2
        ? rec(0x0018, [0, 0, 0, s.length, tokens.length], latin(s), tokens, [tokens.length])
        : rec(0x0218, u16(builtin ? 0x20 : 0), [0, s.length], u16(tokens.length), latin(s), tokens),
    /** What a text box, a button or another object is, by its type: its cell, and its words after `macro` bytes. */
    object: (type: number, row: number, column: number, s = "", macro = 0, hidden = false): Uint8Array => {
      const head = cat(u32(1), u16(type, 1, hidden ? 0x0100 : 0, column, 0, row, 0, column + 1, 0, row + 1, 0));
      const start = cat(head, u16(macro, 0));
      if (type !== 6 && type !== 7) return rec(0x005d, start, zeros(12));
      const said = cat(u16(s.length, 0, 8, 0, 0, 0, 0), zeros(8));
      const pad = v === 3 && macro % 2 === 1 ? [0] : [];
      return rec(0x005d, start, zeros(10), said, zeros(macro), pad, latin(s), zeros(8));
    },
  };
};

export const codePage = (n: number): Uint8Array => rec(0x0042, u16(n));
export const DATES_FROM_1904 = rec(0x0022, u16(1));
export const link = (s: string): Uint8Array => rec(0x0017, short5(s));
export const note = (row: number, column: number, s: string): Uint8Array =>
  rec(0x001c, u16(row, column, s.length), latin(s));
export const header = (s: string): Uint8Array => rec(0x0014, short5(s));
export const footer = (s: string): Uint8Array => rec(0x0015, short5(s));
export const window = (hidden: boolean): Uint8Array => rec(0x003d, u16(0, 0, 100, 100), [hidden ? 1 : 0]);

/** A sheet alone, as its file is. */
export const alone = (v: Version, records: readonly Uint8Array[], kind = SHEET): Uint8Array =>
  cat(written(v).bof(kind), ...records, EOF);

export type SheetOf4 = { readonly name: string; readonly records: readonly Uint8Array[]; readonly kind?: number };
/** An Excel 4 workbook of these sheets, `listed` where its list is another than theirs. */
export function workbook4(
  sheets: readonly SheetOf4[],
  { listed = sheets.map((s) => s.name), before = [codePage(1252)] as readonly Uint8Array[] } = {},
): Uint8Array {
  const held = sheets.map(({ name, records, kind }) => {
    const own = alone(4, records, kind);
    return cat(rec(0x008f, u32(own.length), short5(name)), own);
  });
  const head = cat(written(4).bof(0x0100), ...before);
  const names = cat(...listed.map((name) => rec(0x0085, short5(name))));
  const from = head.length + 8 + names.length;
  return cat(head, rec(0x008e, u32(from)), names, ...held, EOF);
}

/** The bytes of a stream after its FILEPASS record encrypted under the password every program tries (`known`), or that
 * record alone, of another. */
export const filePass = (known: boolean): Uint8Array => rec(0x002f, known ? u16(0xb359, 0x9a0a) : u16(1, 2));
const XOR = [0x87, 0x6b, 0x9a, 0xe2, 0x1e, 0xe3, 0x05, 0x62, 0x1e, 0x69, 0x96, 0x60, 0x98, 0x6e, 0x94, 0x04];
export function encrypted(stream: Uint8Array): Uint8Array {
  const out = stream.slice();
  const v = new DataView(out.buffer);
  let on = false;
  for (let at = 0; at + 4 <= out.length; ) {
    const id = v.getUint16(at, true);
    const length = v.getUint16(at + 2, true);
    const from = at + 4;
    at = from + length;
    if (on && ![0x0009, 0x0209, 0x0409].includes(id))
      for (let i = 0; i < length; i++) {
        const x = out[from + i] ?? 0;
        out[from + i] = ((x << 5) | (x >> 3)) ^ (XOR[(from + length + i) % 16] ?? 0);
      }
    on ||= id === 0x002f;
  }
  return out;
}

export { cat, EOF, f64, latin };
