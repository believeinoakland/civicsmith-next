// Writes Word files from before 2007 (MS-DOC, and Word 6's form of it), for the tests: paragraphs of runs with their
// properties as the format codes them, in the pieces asked for, with any table given. LibreOffice reads what it writes.
// Deterministic.

import { ole, type Tree } from "./ole.ts";

/** The bytes of numbers of one, two and four bytes, and of lists of bytes, one after another. */
export const u16 = (...all: number[]): number[] => all.flatMap((x) => [x & 0xff, (x >>> 8) & 0xff]);
export const u32 = (...all: number[]): number[] => all.flatMap((x) => [...u16(x), ...u16(x >>> 16)]);
export const wide = (s: string): number[] => Array.from({ length: s.length }, (_, i) => u16(s.charCodeAt(i))).flat();

/** A change of a property: its code, and its value's bytes. */
export const sprm = (code: number, ...value: number[]): number[] => [...u16(code), ...value];

export type RunSpec = string | readonly [text: string, properties: readonly number[]];
/** A paragraph: its runs, its mark (`\r` unless told), its style by number, its properties and its mark's own. */
export type ParaSpec = {
  readonly runs: readonly RunSpec[];
  readonly mark?: string;
  readonly style?: number;
  readonly properties?: readonly number[];
  readonly markProperties?: readonly number[];
};
export const p = (...runs: RunSpec[]): ParaSpec => ({ runs });

const STORIES = ["body", "footnotes", "headers", "macros", "comments", "endnotes", "boxes", "headerBoxes"] as const;
export type StoryKey = (typeof STORIES)[number];

/** Where each table is stated: its place in the list of a Word 97 file, and its offset in a Word 6 file's head. */
const TABLES = {
  styles: [1, 0x60],
  footnoteMarks: [2, 0x68],
  footnoteTexts: [3, 0x70],
  commentMarks: [4, 0x78],
  commentTexts: [5, 0x80],
  sections: [6, 0x88],
  headerTexts: [11, 0xb0],
  runPages: [12, 0xb8],
  paragraphPages: [13, 0xc0],
  fonts: [15, 0xd0],
  bookmarkNames: [21, 0x100],
  bookmarkStarts: [22, 0x108],
  oldMacros: [26, 0x128],
  settings: [31, 0x150],
  associations: [32, 0x158],
  pieces: [33, 0x160],
  commentAuthors: [36, 0x178],
  shapes: [40, 0],
  headerShapes: [41, 0],
  endnoteMarks: [46, 0x1d2],
  endnoteTexts: [47, 0x1da],
  drawings: [50, 0],
  authors: [51, 0x1fa],
  boxTexts: [56, 0],
  headerBoxTexts: [58, 0],
  lists: [73, 0],
  listUses: [74, 0],
  commentDates: [112, 0],
} as const;
export type TableKey = keyof typeof TABLES;

/** A piece of the text: where it ends, whether two bytes a character, and what it changes of itself. */
export type PieceSpec = { readonly to: number; readonly narrow?: boolean; readonly change?: number };

export type DocSpec = {
  readonly stories: { readonly [S in StoryKey]?: readonly ParaSpec[] };
  readonly tables?: { readonly [T in TableKey]?: readonly number[] };
  /** The pieces of the text, in the document's order; written to the file from the last to the first. */
  readonly pieces?: readonly PieceSpec[];
  /** Lists of changes the pieces may name. */
  readonly lists?: readonly (readonly number[])[];
  /** Word 6's form: a byte a character, as `encode` gives them. */
  readonly old?: {
    readonly language: number;
    readonly encode?: (text: string) => number[];
    readonly pieces?: boolean;
    /** The character set the head states of the text. */
    readonly charset?: number;
    /** Two bytes a character, as `encode` gives them. */
    readonly extended?: boolean;
  };
  /** What stands after the table of lists and is no part of its length: their levels. */
  readonly levels?: readonly number[];
  readonly flags?: number;
  readonly version?: number;
  /** Bytes put in the main stream after the text's tables, at the offset `extraAt` gives. */
  readonly extra?: readonly number[];
  readonly streams?: Tree;
};

/** The places of a table and its records. */
export const plc = (cps: readonly number[], ...records: readonly (readonly number[])[]): number[] => [
  ...u32(...cps),
  ...records.flat(),
];

/** Texts behind their count, as Word 97 lists them. */
export const texts = (...all: readonly string[]): number[] => [
  ...u16(0xffff, all.length, 0),
  ...all.flatMap((t) => [...u16(t.length), ...wide(t)]),
];

/** The fonts of a Word 6 file, by their character sets. */
export const fonts = (...charsets: number[]): number[] => {
  const all = charsets.flatMap((set, i) => [7, 4, ...u16(400), set, 0, 0x41 + i, 0]);
  return [...u16(all.length + 2), ...all];
};

/** A style: the number Word gives its own, its kind (1 for paragraphs, 2 for characters), the one it is based on, its
 * name, its paragraphs' properties and its runs'. */
export type StyleSpec = {
  readonly id?: number;
  readonly kind?: 1 | 2;
  readonly basedOn?: number;
  readonly name: string;
  readonly paragraph?: readonly number[];
  readonly run?: readonly number[];
};
/** The table of styles; null leaves a place empty. */
export function styles(all: readonly (StyleSpec | null)[], old = false): number[] {
  const even = (b: number[]): number[] => (b.length % 2 === 0 ? b : [...b, 0]);
  const entries = all.map((s) => {
    if (s === null) return u16(0);
    const { id = 0xffe, kind = 1, basedOn = 0xfff, name, paragraph = [], run = [] } = s;
    const lists = kind === 1 ? [[...u16(0), ...paragraph], run] : [run];
    const head = [...u16(id, kind | (basedOn << 4), lists.length, 0), ...(old ? [] : u16(0))];
    const named = old
      ? [name.length, ...[...name].map((c) => c.charCodeAt(0)), 0]
      : [...u16(name.length), ...wide(name), 0, 0];
    let body = even([...head, ...named]);
    for (const list of lists) body = even([...body, ...u16(list.length), ...list]);
    return [...u16(body.length), ...body];
  });
  const head = u16(all.length, old ? 8 : 10, 0, 0, 0, 0, 0, 0, 0);
  return [...u16(head.length), ...head, ...entries.flat()];
}

export type DocFile = {
  readonly bytes: Uint8Array;
  readonly main: Uint8Array;
  readonly tables: Uint8Array;
  readonly tree: Tree;
  /** The offset in the main stream of the bytes put there for the test. */
  readonly extraAt: number;
  /** The document's text. */
  readonly text: string;
};

/** The offset of the extra bytes of any file of this form: they stand before the text. */
export const EXTRA_AT = 0x800;

export function doc(spec: DocSpec): DocFile {
  const { old, flags = 0, lists = [], extra = [] } = spec;
  type Mark = { from: number; to: number; list: readonly number[] };
  const runs: Mark[] = [];
  const paragraphs: Mark[] = [];
  const lengths: number[] = [];
  let text = "";
  for (const name of STORIES) {
    const begun = text.length;
    for (const { runs: words, mark = "\r", style = 0, properties = [], markProperties = [] } of spec.stories[name] ??
      []) {
      const from = text.length;
      for (const run of [...words, [mark, markProperties] as const]) {
        const [said, list] = typeof run === "string" ? [run, []] : run;
        if (said === "") continue;
        runs.push({ from: text.length, to: text.length + said.length, list });
        text += said;
      }
      paragraphs.push({ from, to: text.length, list: [...u16(style), ...properties] });
    }
    lengths.push(text.length - begun);
  }

  // The text, its pieces from the last to the first.
  const pieces = spec.pieces ?? [{ to: text.length }];
  const textAt = EXTRA_AT + Math.ceil(extra.length / 512) * 512;
  const body: number[] = [];
  const placed = pieces.map((piece, i) => ({ ...piece, from: pieces[i - 1]?.to ?? 0, at: 0 }));
  for (const piece of [...placed].reverse()) {
    piece.at = textAt + body.length;
    const said = text.slice(piece.from, piece.to);
    const bytes = old ? (old.encode?.(said) ?? latin(said)) : piece.narrow ? latin(said) : wide(said);
    for (const b of bytes) body.push(b);
    if (body.length % 2 === 1) body.push(0);
  }
  const unit = (narrow: boolean | undefined): number => (old?.extended ? 2 : old || narrow ? 1 : 2);
  const spread = (marks: readonly Mark[]): Mark[] =>
    placed
      .flatMap((piece) =>
        marks
          .filter((m) => m.from < piece.to && m.to > piece.from)
          .map(({ from, to, list }) => ({
            from: piece.at + (Math.max(from, piece.from) - piece.from) * unit(piece.narrow),
            to: piece.at + (Math.min(to, piece.to) - piece.from) * unit(piece.narrow),
            list,
          })),
      )
      .sort((a, b) => a.from - b.from);

  const main: number[] = [...new Array<number>(textAt).fill(0), ...body];
  extra.forEach((b, i) => {
    main[EXTRA_AT + i] = b;
  });
  while (main.length % 512 !== 0) main.push(0);

  // Pages of properties: the places, an entry each, and the lists from the page's end.
  const pages = (marks: readonly Mark[], size: number, listOf: (list: readonly number[]) => number[]): number[] => {
    const table: { from: number; page: number }[] = [];
    let end = 0;
    for (let i = 0; i < marks.length; ) {
      const page = new Array<number>(512).fill(0);
      const held: Mark[] = [];
      let free = 510;
      const offsets: number[] = [];
      for (; i < marks.length; i++) {
        const mark = marks[i] as Mark;
        const list = listOf(mark.list);
        const at = list.length === 0 ? free : (free - list.length) & ~1;
        if (4 * (held.length + 2) + (held.length + 1) * size > at) break;
        if (list.length > 0)
          list.forEach((b, k) => {
            page[at + k] = b;
          });
        offsets.push(list.length === 0 ? 0 : at / 2);
        free = at;
        held.push(mark);
        end = mark.to;
      }
      if (held.length === 0) throw new Error("a list too long for a page");
      u32(...held.map((m) => m.from), held.at(-1)?.to ?? 0).forEach((b, k) => {
        page[k] = b;
      });
      offsets.forEach((o, k) => {
        page[4 * (held.length + 1) + k * size] = o;
      });
      page[511] = held.length;
      table.push({ from: held[0]?.from ?? 0, page: main.length / 512 });
      for (const b of page) main.push(b);
    }
    const number = (n: number): number[] => (old ? u16(n) : u32(n));
    return plc([...table.map((t) => t.from), end], ...table.map((t) => number(t.page)));
  };
  const runPages = pages(spread(runs), 1, (list) => (list.length === 0 ? [] : [list.length, ...list]));
  const paragraphPages = pages(spread(paragraphs), old ? 7 : 13, (list) =>
    list.length % 2 === 1
      ? [(list.length + 1) / 2, ...list]
      : old
        ? [(list.length + 2) / 2, ...list, 0]
        : [0, list.length / 2, ...list],
  );

  const pieceTable = plc(
    [0, ...placed.map((piece) => piece.to)],
    ...placed.map(({ at, narrow, change = 0 }) => [
      ...u16(0),
      ...u32(!old && narrow ? (2 * at) | 0x40000000 : at),
      ...u16(change),
    ]),
  );
  const pieceBytes = [
    ...lists.flatMap((list) => [1, ...u16(list.length), ...list]),
    2,
    ...u32(pieceTable.length),
    ...pieceTable,
  ];

  const all: { [T in TableKey]?: readonly number[] } = {
    runPages,
    paragraphPages,
    ...(old && old.pieces !== true ? {} : { pieces: pieceBytes }),
    ...spec.tables,
  };
  const tables: number[] = old ? main : [];
  const head = new DataView(new ArrayBuffer(textAt));
  head.setUint16(0, old ? 0xa5dc : 0xa5ec, true);
  head.setUint16(2, spec.version ?? (old ? 101 : 193), true);
  head.setUint16(6, old?.language ?? 0x0409, true);
  head.setUint16(
    0x0a,
    flags | (old ? 0 : 0x0200) | (old && !old.extended ? 0 : 0x1000) | (pieces.length > 1 ? 4 : 0),
    true,
  );
  head.setUint16(0x14, old?.charset ?? 0, true);
  head.setUint32(0x18, textAt, true);
  head.setUint32(0x1c, textAt + body.length, true);
  if (!old) {
    head.setUint16(0x0c, 191, true);
    head.setUint16(0x20, 14, true);
    head.setUint16(0x3e, 22, true);
    head.setUint16(0x98, 0x88, true);
  }
  lengths.forEach((n, i) => {
    head.setUint32((old ? 0x34 : 0x4c) + 4 * i, n, true);
  });
  for (const [name, bytes] of Object.entries(all) as [TableKey, readonly number[]][]) {
    const [index, former] = TABLES[name];
    const place = old ? former : 0x9a + 8 * index;
    if (place === 0 || bytes.length === 0) continue;
    while (tables.length % 2 === 1) tables.push(0);
    head.setUint32(place, tables.length, true);
    head.setUint32(place + 4, bytes.length, true);
    for (const b of [...bytes, ...(name === "lists" ? (spec.levels ?? []) : [])]) tables.push(b);
  }
  if (old) head.setUint32(0x20, main.length, true);
  else head.setUint32(0x40, main.length, true);
  const mainBytes = Uint8Array.from(main);
  mainBytes.set(new Uint8Array(head.buffer, 0, EXTRA_AT));
  // A stream shorter than this is kept among the small ones, where Word never puts its own.
  const filled = new Uint8Array(Math.max(4096, mainBytes.length));
  filled.set(mainBytes);
  const tableBytes = Uint8Array.from(
    old ? [] : [...tables, ...new Array<number>(Math.max(0, 4096 - tables.length)).fill(0)],
  );
  const tree: Tree = { WordDocument: filled, ...(old ? {} : { "1Table": tableBytes }), ...spec.streams };
  return { bytes: ole(tree).bytes, main: filled, tables: tableBytes, tree, extraAt: EXTRA_AT, text };
}

const latin = (s: string): number[] => Array.from({ length: s.length }, (_, i) => s.charCodeAt(i) & 0xff);

// ---- properties by their names ----

export const DELETED = sprm(0x0800, 1);
export const INSERTED = sprm(0x0801, 1);
export const insertedBy = (author: number, time: number): number[] => [
  ...INSERTED,
  ...sprm(0x4804, ...u16(author)),
  ...sprm(0x6805, ...u32(time)),
];
export const deletedBy = (author: number, time: number): number[] => [
  ...DELETED,
  ...sprm(0x4863, ...u16(author)),
  ...sprm(0x6864, ...u32(time)),
];
export const hidden = (says = 1): number[] => sprm(0x083c, says);
export const SPECIAL = sprm(0x0855, 1);
export const characterStyle = (n: number): number[] => sprm(0x4a30, ...u16(n));
export const pictureAt = (offset: number): number[] => [...SPECIAL, ...sprm(0x6a03, ...u32(offset))];
export const objectAt = (number: number): number[] => [...pictureAt(number), ...sprm(0x080a, 1)];
export const outline = (level: number): number[] => sprm(0x2640, level);

/** A time as Word packs it. */
export const time = (year: number, month: number, day: number, hour: number, minute: number): number =>
  minute | (hour << 6) | (day << 11) | (month << 16) | ((year - 1900) << 20);

/** A field: its code, and its result where it has one. */
export const field = (code: string, result?: string): RunSpec[] => [
  ["\u0013", SPECIAL],
  code,
  ...(result === undefined ? [] : ([["\u0014", SPECIAL], result] as RunSpec[])),
  ["\u0015", SPECIAL],
];

// ---- tables ----

const inTable = (depth: number): number[] => [...sprm(0x2416, 1), ...sprm(0x6649, ...u32(depth))];
/** A paragraph in a table's cell, not its last. */
export const inCell = (depth: number, ...runs: RunSpec[]): ParaSpec => ({ runs, properties: inTable(depth) });
/** The last paragraph of a cell. */
export const cell = (depth: number, ...runs: RunSpec[]): ParaSpec =>
  depth === 1
    ? { runs, mark: "\u0007", properties: inTable(1) }
    : { runs, properties: [...inTable(depth), ...sprm(0x244b, 1)] };
/** A row's definition: its cells' edges, and each cell's flags. */
export const definition = (edges: readonly number[], flags: readonly number[] = []): number[] => {
  const cells = edges.length - 1;
  const body = [
    cells,
    ...u16(...edges),
    ...Array.from({ length: cells }, (_, i) => [...u16(flags[i] ?? 0), ...new Array<number>(18).fill(0)]).flat(),
  ];
  return [...sprm(0xd608, ...u16(body.length + 1)), ...body];
};
/** The mark that ends a row. */
export const rowEnd = (depth: number, properties: readonly number[]): ParaSpec =>
  depth === 1
    ? { runs: [], mark: "\u0007", properties: [...inTable(1), ...sprm(0x2417, 1), ...properties] }
    : { runs: [], properties: [...inTable(depth), ...sprm(0x244b, 1), ...sprm(0x244c, 1), ...properties] };

/** A file whose body is this text, one byte a character, with no property but Word's own: for one too long to be written
 * a character at a time. */
export function longBody(text: string): Uint8Array {
  const small = doc({ stories: { body: [p("x")] }, pieces: [{ to: 2, narrow: true }] });
  const at = small.main.length;
  const main = new Uint8Array(at + text.length);
  main.set(small.main);
  new TextEncoder().encodeInto(text, main.subarray(at));
  const head = new DataView(main.buffer);
  head.setUint32(0x4c, text.length, true);
  head.setUint32(0x40, main.length, true);
  const tables = small.tables.slice();
  const pieces = head.getUint32(0x9a + 8 * TABLES.pieces[0], true) + 5;
  const table = new DataView(tables.buffer);
  table.setUint32(pieces + 4, text.length, true);
  table.setUint32(pieces + 10, (2 * at) | 0x40000000, true);
  return ole({ ...small.tree, WordDocument: main, "1Table": tables }).bytes;
}
