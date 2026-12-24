// Writes files of Word 1, 3, 4 and 5 for the Macintosh, for the tests: paragraphs of runs with their properties as the
// format keeps them, their notes, headers and styles, and any part of the head as asked. LibreOffice reads what it
// writes. Deterministic.

/** Bytes of numbers, the high one first. */
export const b16 = (...all: number[]): number[] => all.flatMap((x) => [(x >>> 8) & 0xff, x & 0xff]);
export const b32 = (...all: number[]): number[] => all.flatMap((x) => [...b16(x >>> 16), ...b16(x)]);
const ascii = (s: string): number[] => Array.from(s, (c) => c.charCodeAt(0));
/** A text behind its length. */
export const counted = (s: string): number[] => [s.length, ...ascii(s)];

/** A run: its bytes, a character each, and its record. */
export type RunOf = string | readonly [text: string, record: readonly number[]];
/** A paragraph: its runs, its style's number, its list of changes (for Word 1 its whole record), and what ends it. */
export type Para = {
  readonly runs: readonly RunOf[];
  readonly style?: number;
  readonly changes?: readonly number[];
  readonly end?: string;
};
export const p = (...runs: RunOf[]): Para => ({ runs });
export const styled = (style: number, ...runs: RunOf[]): Para => ({ runs, style });
export const HIDDEN = [0x01];
export const inFont = (font: number): number[] => [0, 0x10, ...b16(font)];
/** A row of a table: a paragraph for each cell, and the mark that ends it with its cells' edges and which are merged. */
export const row = (edges: readonly number[], flags: readonly number[], ...cells: RunOf[]): Para[] => [
  ...cells.map((cell): Para => ({ runs: [cell], changes: [0x18, 1], end: "\x07" })),
  {
    runs: [],
    end: "\x07",
    changes: [
      ...[0x18, 1, 0x19, 1, 0x98],
      ...b16(2 + 2 * edges.length + 10 * flags.length),
      ...[flags.length, ...b16(...edges)],
      ...flags.flatMap((flag) => [...b16(flag), 0, 0, 0, 0, 0, 0, 0, 0]),
    ],
  },
];

type Piece = { readonly to: number; readonly record: readonly number[] };
type Pages = { readonly pages: Uint8Array[]; readonly starts: number[] };

/** Pages of properties, as many entries in each as there is room for, records alike being kept once: Word 1's, whose
 * entries have each their end and an offset of two bytes, or the later ones', with the ends before the offsets. */
function pagesOf(
  pieces: readonly Piece[],
  begin: number,
  size: number,
  unit: 0 | 1 | 2,
  pairs: boolean,
  most = 255,
): Pages {
  const pages: Uint8Array[] = [];
  const starts: number[] = [];
  let from = begin;
  for (let i = 0; i < pieces.length; ) {
    const page = new Uint8Array(size);
    const ends = [from];
    const ats: number[] = [];
    const kept = new Map<string, number>();
    let low = size - 1;
    for (; i < pieces.length && ats.length < most; i++) {
      const { to, record } = pieces[i] as Piece;
      const key = String(record);
      let at = record.length === 0 ? 0 : (kept.get(key) ?? low - record.length - 1);
      if (unit === 2) at &= ~1;
      const n = ats.length + 1;
      if ((unit === 0 ? 4 + 6 * n : 4 * (n + 1) + n) > Math.min(low, at || low)) break;
      if (at !== 0 && at < low) {
        page.set([pairs ? record.length / 2 : record.length, ...record], at);
        kept.set(key, at);
        low = at;
      }
      ends.push(to);
      ats.push(at);
    }
    if (unit === 0) {
      page.set(b32(from));
      for (const [n, at] of ats.entries())
        page.set([...b32(ends[n + 1] ?? 0), ...b16(at === 0 ? 0xffff : at - 4)], 4 + 6 * n);
    } else page.set([...b32(...ends), ...ats.map((at) => at / unit)]);
    page[size - 1] = ats.length;
    pages.push(page);
    starts.push(from);
    from = ends.at(-1) ?? from;
  }
  return { pages, starts: [...starts, from] };
}

/** The text of paragraphs and the pieces of it that share properties. */
class Text {
  readonly bytes: number[] = [];
  readonly runs: Piece[] = [];
  readonly paragraphs: Piece[] = [];
  private readonly begin: number;
  constructor(begin: number) {
    this.begin = begin;
  }
  add({ runs, end = "\r", ...told }: Para, record: (para: Omit<Para, "runs" | "end">) => readonly number[]): void {
    for (const run of [...runs, end]) {
      const [words, own] = typeof run === "string" ? [run, []] : run;
      if (words === "") continue;
      for (const c of words) this.bytes.push(c.charCodeAt(0));
      this.runs.push({ to: this.begin + this.bytes.length, record: own });
    }
    this.paragraphs.push({ to: this.begin + this.bytes.length, record: record(told) });
  }
}

/** A style: its number, -2 for Word's first heading, 0 for the default; its name, the one it is based on, and what it
 * says of runs. */
export type StyleOf = {
  readonly code: number;
  readonly name?: string;
  readonly basedOn?: number;
  readonly run?: readonly number[];
};
const NONE = 0xff;

function sheetOf(all: readonly StyleOf[], heights: number): number[] {
  const own = Math.max(0, ...all.map(({ code }) => -code));
  const last = Math.max(0, ...all.map(({ code }) => code));
  const each = Array.from({ length: own + last + 1 }, (_, n) => all.find(({ code }) => code === n - own));
  const zone = (records: readonly number[][]): number[] => [...b16(2 + records.flat().length), ...records.flat()];
  return [
    ...b16(own),
    ...zone(each.map((s) => (s === undefined ? [NONE] : counted(s.name ?? "")))),
    ...zone(each.map((s) => (s === undefined ? [NONE] : [s.run?.length ?? 0, ...(s.run ?? [])]))),
    ...zone(
      each.map((s) => (s === undefined ? [NONE] : [1 + heights, s.code & 0xff, ...new Array<number>(heights).fill(0)])),
    ),
    ...b16(each.length),
    ...each.flatMap((s) => [s === undefined ? 0 : s.code & 0xff, (s?.basedOn ?? 0xde) & 0xff]),
  ];
}

export type MacFile = {
  readonly version: 3 | 4 | 5;
  readonly body: readonly Para[];
  /** Each note's text; its mark is the next `\x05` of the body. */
  readonly notes?: readonly Para[];
  readonly headers?: readonly Para[];
  /** The set of headers each section tells, each ended by the next `\f` of the body, the last by its end. */
  readonly kinds?: readonly number[];
  readonly styles?: readonly StyleOf[];
  readonly fonts?: Readonly<Record<number, string>>;
  readonly summary?: readonly string[];
  /** The pieces in the document's order, each from a place in the text as it stands in the file, with a change of two
   * bytes; and lists of changes a change may name. */
  readonly pieces?: readonly (readonly [from: number, length: number, change?: number])[];
  readonly lists?: readonly (readonly number[])[];
  /** The places of objects, and the bytes of flags. */
  readonly objects?: readonly number[];
  readonly flags?: number;
  /** The table of pages of runs and paragraphs names its first page alone. */
  readonly short?: boolean;
  /** Each page of runs has one of them alone. */
  readonly single?: boolean;
};

/** A file of Word 3, 4 or 5. */
export function mac({ version, body, notes = [], headers = [], ...told }: MacFile): Uint8Array {
  const small = version === 3;
  const [begin, size] = [0x100, small ? 0x80 : 0x200];
  const heights = small ? 2 : 6;
  const text = new Text(begin);
  const record = ({ style = 0, changes = [] }: Omit<Para, "runs" | "end">): number[] => {
    const whole = [style & 0xff, ...new Array<number>(heights).fill(0), ...changes];
    return !small && whole.length % 2 !== 0 ? [...whole, 0] : whole;
  };
  const story = (paras: readonly Para[]): readonly [length: number, starts: number[]] => {
    const from = text.bytes.length;
    const starts = paras.map((para) => {
      const at = text.bytes.length - from;
      text.add(para, record);
      return at;
    });
    // A story beside the body ends with a mark of its own.
    if (paras.length > 0 && paras !== body) {
      starts.push(text.bytes.length - from);
      text.add(p(), record);
    }
    return [text.bytes.length - from, [...starts, text.bytes.length - from]];
  };
  const [ofBody] = story(body);
  const [ofNotes, noteStarts] = story(notes);
  const [ofHeaders, headerStarts] = story(headers);
  const cut = told.pieces;
  const lengths = cut === undefined ? [ofBody, ofNotes, ofHeaders] : [cut.reduce((n, [, l]) => n + l, 0), 0, 0];

  const file: number[] = [];
  const fill = (to: number): void => {
    while (file.length % to !== 0) file.push(0);
  };
  file.push(...new Array<number>(begin).fill(0));
  for (const b of text.bytes) file.push(b);
  const put = (at: number, ...bytes: number[]): void => {
    for (const [i, b] of bytes.entries()) file[at + i] = b;
  };
  const table = (n: number, bytes: readonly number[]): void => {
    if (bytes.length === 0) return;
    put((small ? 0x1e : 0x40) + 6 * n + (n >= 20 ? 4 : 0), ...b32(file.length), ...b16(bytes.length));
    file.push(...bytes);
  };
  for (const [n, pieces, unit] of [
    [9, text.runs, 1],
    [10, text.paragraphs, 2],
  ] as const) {
    const { pages, starts } = pagesOf(
      pieces,
      begin,
      size,
      small ? 1 : 2,
      !small && unit === 2,
      unit === 1 && told.single ? 1 : 255,
    );
    fill(size);
    const first = file.length / size;
    for (const page of pages) for (const b of page) file.push(b);
    const named = told.short ? [starts[0] ?? 0, starts.at(-1) ?? 0] : starts;
    table(n, [...b32(...named), ...b16(...named.slice(1).map((_, i) => first + i))]);
  }
  const marks = text.bytes.slice(0, ofBody).flatMap((b, at) => (b === 5 ? [at] : []));
  if (notes.length > 0) {
    table(2, [...b32(...marks, ofBody), ...marks.flatMap(() => b16(0))]);
    table(3, b32(...noteStarts));
  }
  if (headers.length > 0) table(8, b32(...headerStarts));
  if (told.kinds !== undefined) {
    const at = told.kinds.map((bits) => {
      file.push(...(small ? [2, 0x41, bits] : [2, 0x80, bits]));
      return file.length - 3;
    });
    const ends = text.bytes.slice(0, ofBody).flatMap((b, cp) => (b === 0x0c ? [cp + 1] : []));
    table(4, [...b32(0, ...ends, ofBody), ...at.flatMap((from) => [0, 0, ...b32(from)])]);
  }
  if (told.styles !== undefined) table(1, sheetOf(told.styles, heights));
  if (told.fonts !== undefined) {
    const fonts = Object.entries(told.fonts);
    table(21, [...b16(fonts.length), ...fonts.flatMap(([n, name]) => [...b16(0, Number(n)), ...counted(name)])]);
  }
  if (told.summary !== undefined) {
    const texts = told.summary.flatMap(counted);
    table(24, [...b16(2 + texts.length), ...texts]);
  }
  if (told.objects !== undefined)
    table(22, [...b32(...told.objects, ofBody), ...told.objects.flatMap(() => new Array<number>(14).fill(0))]);
  if (cut !== undefined) {
    const cps = cut.reduce((all, [, length]) => [...all, (all.at(-1) ?? 0) + length], [0]);
    const places = [
      ...b32(...cps),
      ...cut.flatMap(([from, , change = 0]) => [0, 0, ...b32(begin + from), ...b16(change)]),
    ];
    const lists = (told.lists ?? []).flatMap((list) => [1, ...b16(list.length), ...list]);
    table(small ? 14 : 18, [...lists, 2, ...b16(places.length), ...places]);
  }
  const end = begin + text.bytes.length;
  if (small) {
    put(0, 0xfe, 0x34, 0, 0);
    put(0x0e, ...b32(end));
    put(0x78, ...b32(begin, ...lengths));
  } else {
    put(0, 0xfe, 0x37, 0, version === 4 ? 0x1c : 0x23);
    put(0x0a, ...b16(told.flags ?? 0));
    put(0x14, ...b32(begin, end, file.length));
    put(0x24, ...b32(...lengths));
  }
  return Uint8Array.from(file);
}

/** A header of Word 1 on every page, or with 1 a footer. */
export const head = (footer: 0 | 1, ...runs: RunOf[]): Para => ({
  runs,
  changes: [...new Array<number>(16).fill(0), 0x60 | (footer << 4)],
});

/** A file of Word 1, its notes' marks the `\x05`s of the body in turn, each `\f` of which ends a section. */
export function first(body: readonly Para[], notes: readonly Para[] = []): Uint8Array {
  const size = 0x80;
  const text = new Text(size);
  const record = ({ changes = [] }: Omit<Para, "runs" | "end">): readonly number[] => changes;
  for (const para of body) text.add(para, record);
  const ofBody = text.bytes.length;
  const starts = notes.map((note) => {
    const at = text.bytes.length;
    text.add(note, record);
    return at;
  });
  const length = text.bytes.length;
  const places = (code: number, after: number): number[] =>
    text.bytes.slice(0, ofBody).flatMap((b, at) => (b === code ? [at + after] : []));
  const [marks, sections] = [places(5, 0), [...places(0x0c, 1), length]];
  const records = (all: readonly (readonly number[])[]): number[] =>
    all.length === 0 ? [] : [...b16(all.length, all.length), ...all.flat()];
  const zones = [
    pagesOf(text.runs, size, size, 0, false).pages.flatMap((page) => [...page]),
    pagesOf(text.paragraphs, size, size, 0, false).pages.flatMap((page) => [...page]),
    records(notes.length === 0 ? [] : [...starts.map((at, n) => b32(marks[n] ?? 0, at)), b32(length, length)]),
    [],
    records(sections.map((at) => [...b32(at), 0, 1, ...b32(0xffffffff)])),
    [],
  ];
  const file = [...new Array<number>(size).fill(0), ...text.bytes];
  const fill = (): void => {
    while (file.length % size !== 0) file.push(0);
  };
  fill();
  const ends = zones.map((zone) => {
    for (const b of zone) file.push(b);
    fill();
    return file.length / size;
  });
  for (const [at, bytes] of [
    [0, [0xfe, 0x32, 0, 0]],
    [0x0e, b32(size + length)],
    [0x12, b16(...ends)],
    [0x40, b32(length, length)],
  ] as const)
    for (const [i, b] of bytes.entries()) file[at + i] = b;
  return Uint8Array.from(file);
}
