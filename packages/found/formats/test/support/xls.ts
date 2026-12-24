// Writes workbook streams of XLS files record by record (MS-XLS), for the tests: BIFF8, and BIFF5 where asked.
// Deterministic.
import { cat } from "./files.ts";
import { ole, type Tree } from "./ole.ts";

export const u16 = (...all: readonly number[]): Uint8Array =>
  Uint8Array.from(all.flatMap((n) => [n & 255, (n >> 8) & 255]));
export const u32 = (...all: readonly number[]): Uint8Array =>
  Uint8Array.from(all.flatMap((n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]));
export const f64 = (n: number): Uint8Array => new Uint8Array(Float64Array.of(n).buffer);
export const latin = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
export const wide = (s: string): Uint8Array => u16(...Array.from({ length: s.length }, (_, i) => s.charCodeAt(i)));
const narrow = (s: string): boolean => !/[^\0-\xff]/.test(s);

type Bytes = Uint8Array | readonly number[];
/** A record. */
export const rec = (id: number, ...data: readonly Bytes[]): Uint8Array => {
  const body = cat(...data);
  return cat(u16(id, body.length), body);
};
/** A BIFF8 text less its count: its flags and its characters. */
export const chars = (s: string): Uint8Array => (narrow(s) ? cat([0], latin(s)) : cat([1], wide(s)));
/** A BIFF8 text after a count of two bytes, or of one. */
export const long = (s: string): Uint8Array => cat(u16(s.length), chars(s));
export const short = (s: string): Uint8Array => cat([s.length], chars(s));
/** BIFF5's text after a count of two bytes, or of one. */
export const long5 = (s: string): Uint8Array => cat(u16(s.length), latin(s));
export const short5 = (s: string): Uint8Array => cat([s.length], latin(s));

/** BIFF5's record of an object: its kind, its number, the row and column of its corner, and what is of its kind alone;
 * the bytes of its name where that is told, which stand in `own`. */
export const obj5 = (
  type: number,
  id: number,
  at: readonly [row: number, column: number],
  own: Bytes,
  { hidden = false, named = 0, macro = 0 }: { hidden?: boolean; named?: number; macro?: number } = {},
): Uint8Array => {
  const anchor = u16(at[1], 0, at[0], 0, at[1] + 1, 0, at[0] + 1, 0);
  return rec(0x005d, u32(1), u16(type, id, hidden ? 0x100 : 0), anchor, u16(macro, 0, named, 0), own);
};
/** What a text box's record has of its own: its frame, how long its words are, its name where it has one, and they. */
export const boxed5 = (text: string, name = "", length = text.length): Uint8Array => {
  const named = name === "" ? [] : [name.length, ...latin(name), ...(name.length % 2 === 0 ? [0] : [])];
  return cat(new Uint8Array(10), u16(length), new Uint8Array(24), named, latin(text));
};

export const bof = (kind: number, version = 0x0600): Uint8Array => rec(0x0809, u16(version, kind, 0, 0), u32(0, 0));
export const EOF = rec(0x000a);

// ---- cells, by row and column from zero ----

const at = (row: number, column: number, style = 0): Uint8Array => u16(row, column, style);
export const num = (row: number, column: number, n: number, style = 0) => rec(0x0203, at(row, column, style), f64(n));
export const str = (row: number, column: number, index: number) => rec(0x00fd, at(row, column), u32(index));
export const label = (row: number, column: number, s: string) => rec(0x0204, at(row, column), long(s));
export const rk = (row: number, column: number, packed: number, style = 0) =>
  rec(0x027e, at(row, column, style), u32(packed));
export const boolErr = (row: number, column: number, code: number, error: boolean) =>
  rec(0x0205, at(row, column), [code, error ? 1 : 0]);
/** A formula: its tokens, what stands after them, and its value, a number or the eight bytes of another kind. */
export const formula = (
  row: number,
  column: number,
  tokens: Bytes,
  {
    value = 0,
    extra = [],
    style = 0,
    flags = 0,
  }: { value?: number | Bytes; extra?: Bytes; style?: number; flags?: number } = {},
) =>
  rec(
    0x0006,
    at(row, column, style),
    typeof value === "number" ? f64(value) : value,
    u16(flags),
    u32(0),
    u16(tokens.length),
    tokens,
    extra,
  );
/** The value of a formula whose text follows, that is a boolean, an error, or an empty text. */
export const valued = (kind: 0 | 1 | 2 | 3, code = 0): Uint8Array => Uint8Array.of(kind, 0, code, 0, 0, 0, 0xff, 0xff);

// ---- the workbook ----

export type SheetGiven = {
  readonly name: string;
  readonly records?: readonly Uint8Array[];
  readonly state?: 0 | 1 | 2;
  /** The sheet's kind in the workbook's list, and in its own first record. */
  readonly kind?: readonly [listed: number, own: number];
  /** The sheet's end is left out. */
  readonly open?: boolean;
};
export type BookGiven = {
  readonly sheets: readonly SheetGiven[];
  /** The workbook's records before the list of its sheets, and after it. */
  readonly before?: readonly Uint8Array[];
  readonly after?: readonly Uint8Array[];
  readonly strings?: readonly string[];
  readonly biff5?: boolean;
};

/** The shared strings, in as many records as they need, each ended between two of them. */
export function sst(strings: readonly string[]): Uint8Array {
  const records: Uint8Array[][] = [[u32(strings.length, strings.length)]];
  let size = 8;
  for (const text of strings.map(long)) {
    if (size + text.length > 8224) {
      records.push([]);
      size = 0;
    }
    records.at(-1)?.push(text);
    size += text.length;
  }
  return cat(...records.map((texts, i) => rec(i === 0 ? 0x00fc : 0x003c, ...texts)));
}

/** The workbook's stream. */
export function stream({ sheets, before = [], after = [], strings, biff5 = false }: BookGiven): Uint8Array {
  const version = biff5 ? 0x0500 : 0x0600;
  const own = sheets.map((s) =>
    cat(bof(s.kind?.[1] ?? 0x10, version), ...(s.records ?? []), ...(s.open === true ? [] : [EOF])),
  );
  const globals = (from: readonly number[]): Uint8Array =>
    cat(
      bof(0x05, version),
      ...before,
      ...sheets.map((s, i) =>
        rec(0x0085, u32(from[i] ?? 0), [s.state ?? 0, s.kind?.[0] ?? 0], biff5 ? short5(s.name) : short(s.name)),
      ),
      ...after,
      ...(strings === undefined ? [] : [sst(strings)]),
      EOF,
    );
  let from = globals([]).length;
  const places = own.map((s) => {
    const here = from;
    from += s.length;
    return here;
  });
  return cat(globals(places), ...own);
}

/** An XLS of a workbook's stream, with what else its container holds. */
export const xls = (book: BookGiven | Uint8Array, beside: Tree = {}): Uint8Array =>
  ole(
    book instanceof Uint8Array
      ? { Workbook: book, ...beside }
      : { [book.biff5 === true ? "Book" : "Workbook"]: stream(book), ...beside },
  ).bytes;

/** The styles of cells: each a format's number, some with a code of their own. */
export const styles = (codes: Readonly<Record<number, string>>, formats: readonly number[]): readonly Uint8Array[] => [
  ...Object.entries(codes).map(([id, code]) => rec(0x041e, u16(Number(id)), long(code))),
  ...formats.map((id) => rec(0x00e0, u16(0, id), new Uint8Array(16))),
];

/** The stream with every sheet of its list but the first `from` said to begin where the one before it does. */
export function sharing(given: Uint8Array, from: number): Uint8Array {
  const out = given.slice();
  const v = new DataView(out.buffer);
  let last = 0;
  for (let at = 0, n = 0; v.getUint16(at, true) !== 0x000a; at += 4 + v.getUint16(at + 2, true)) {
    if (v.getUint16(at, true) !== 0x0085) continue;
    if (n++ >= from) v.setUint32(at + 4, last, true);
    last = v.getUint32(at + 4, true);
  }
  return out;
}

/** Records again and again, `times` over. */
export function repeated(records: Uint8Array, times: number): Uint8Array {
  const out = new Uint8Array(records.length * times);
  out.set(records);
  for (let filled = records.length; filled < out.length; filled *= 2) out.copyWithin(filled, 0, filled);
  return out;
}
