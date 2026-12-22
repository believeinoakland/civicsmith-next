// Writes the sheets of Excel 2, 3 and 4 record by record, for the tests, in the forms of "OpenOffice.org's Documentation
// of the Microsoft Excel File Format" (sections 3, 5 and 10). Deterministic. LibreOffice and xlrd read what it writes:
// check a change against them.
import { cat } from "./files.ts";
import { f64, latin, rec, short5, u16, u32 } from "./xls.ts";

export type Before5 = 2 | 3 | 4;
type Bytes = Uint8Array | readonly number[];
const EOF = rec(0x000a);

/** The records of one version. `style` is a style's number, whose format Excel 2 repeats in each cell. */
export function records(v: Before5, formatOf: readonly number[] = []) {
  const at = (row: number, column: number, style: number): Uint8Array =>
    v === 2 ? cat(u16(row, column), [Math.min(style, 63), formatOf[style] ?? 0, 0]) : u16(row, column, style);
  const cell = (id: number, row: number, column: number, style: number, ...rest: Bytes[]): Uint8Array => {
    const own = rec(v === 2 ? id : id + 0x200, at(row, column, style), ...rest);
    return v === 2 && style > 62 ? cat(rec(0x0044, u16(style)), own) : own;
  };
  const text = (s: string): Uint8Array => (v === 2 ? short5(s) : cat(u16(s.length), latin(s)));
  return {
    bof: (kind = 0x10) =>
      rec([0, 0, 0x0009, 0x0209, 0x0409][v] ?? 0, u16(v === 2 ? 2 : 0, kind), v === 2 ? [] : u16(0)),
    num: (row: number, column: number, n: number, style = 0) => cell(3, row, column, style, f64(n)),
    /** A whole number, as Excel 2 has one. */
    int: (row: number, column: number, n: number, style = 0) => rec(2, at(row, column, style), u16(n)),
    rk: (row: number, column: number, packed: number, style = 0) => rec(0x027e, at(row, column, style), u32(packed)),
    label: (row: number, column: number, s: string) => cell(4, row, column, 0, text(s)),
    boolErr: (row: number, column: number, code: number, error: boolean) =>
      cell(5, row, column, 0, [code, error ? 1 : 0]),
    /** A formula: its tokens, what stands after them, and its value. */
    formula: (row: number, column: number, tokens: Bytes, value: number | Bytes = 0, extra: Bytes = [], style = 0) =>
      rec(
        [0, 0, 0x0006, 0x0206, 0x0406][v] ?? 0,
        at(row, column, style),
        typeof value === "number" ? f64(value) : value,
        v === 2 ? [0, tokens.length] : u16(0, tokens.length),
        tokens,
        extra,
      ),
    string: (s: string) => rec(v === 2 ? 0x0007 : 0x0207, text(s)),
    array: (range: Bytes, tokens: Bytes, extra: Bytes = []) =>
      rec(v === 2 ? 0x0021 : 0x0221, range, v === 2 ? [0, tokens.length] : u16(0, tokens.length), tokens, extra),
    format: (code: string) => (v === 4 ? rec(0x041e, u16(0), short5(code)) : rec(0x001e, short5(code))),
    xf: (format: number) =>
      v === 2
        ? rec(0x0043, [0, 0, format, 0])
        : v === 3
          ? rec(0x0243, [0, format, 1, 0], new Uint8Array(8))
          : rec(0x0443, [0, format, 1, 0], new Uint8Array(8)),
    name: (s: string, tokens: Bytes, flags = 0) =>
      v === 2
        ? rec(0x0018, [flags, 0, 0, s.length, tokens.length], latin(s), tokens, [tokens.length])
        : rec(0x0218, u16(flags), [0, s.length], u16(tokens.length), latin(s), tokens),
    row: (row: number, height: number, hidden = false) =>
      v === 2
        ? rec(0x0008, u16(row, 0, 256, height, 0), [0, 0, 0])
        : rec(0x0208, u16(row, 0, 256, height, 0, 0), u32(hidden ? 0x120 : 0x100)),
    columns: (first: number, last: number, width: number, hidden = false) =>
      v === 2 ? rec(0x0024, [first, last], u16(width)) : rec(0x007d, u16(first, last, width, 0, hidden ? 1 : 0, 0)),
    external: (s: string) => rec(0x0017, short5(s)),
    /** A name of the file last linked to, with its formula. */
    externalName: (s: string, tokens: Bytes = []) =>
      v === 2
        ? rec(0x0023, short5(s), [tokens.length], tokens)
        : rec(0x0223, u16(0), short5(s), u16(tokens.length), tokens),
  };
}

/** A sheet alone in its file. */
export const sheet = (v: Before5, ...held: readonly Uint8Array[]): Uint8Array =>
  cat(records(v).bof(), rec(0x0042, u16(v === 4 ? 1252 : 0x8001)), ...held, EOF);

/** Excel 4's workbook of several sheets, each of its own records. */
export function workspace(
  sheets: readonly { readonly name: string; readonly kind?: number; readonly records: readonly Uint8Array[] }[],
  own: readonly Uint8Array[] = [],
): Uint8Array {
  const w = records(4);
  const listed = sheets.map((s) => rec(0x0085, short5(s.name)));
  const head = cat(w.bof(0x100), rec(0x0042, u16(1252)), ...own, ...listed);
  const bodies = sheets.map((s) => {
    const body = cat(w.bof(s.kind ?? 0x10), ...s.records, EOF);
    return cat(rec(0x008f, u32(body.length), short5(s.name)), body);
  });
  return cat(head, rec(0x008e, u32(head.length + 8)), ...bodies, EOF);
}
