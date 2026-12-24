// Writes files of Word for Windows 1 and 2, for the tests: paragraphs of runs with their properties as each version codes
// them, in the pieces asked for, with any table given. LibreOffice reads what it writes. Deterministic.

import { plc, u16, u32 } from "./doc.ts";

/** A run: its words, and the record of its properties as its version lays it. */
export type RunSpec = string | readonly [text: string, record: readonly number[]];
/** A paragraph: its runs, its mark (the paragraph's end unless told), its style by its code and its list of changes. */
export type ParaSpec = {
  readonly runs: readonly RunSpec[];
  readonly mark?: string;
  readonly style?: number;
  readonly changes?: readonly number[];
};
export const p = (...runs: RunSpec[]): ParaSpec => ({ runs });

const STORIES = ["body", "footnotes", "headers", "macros", "comments"] as const;

/** Where the head states each table, in Word 1 and in Word 2. */
const TABLES = {
  styles: [0x5e, 0x5e],
  footnoteMarks: [0x64, 0x64],
  footnoteTexts: [0x6a, 0x6a],
  commentMarks: [0x70, 0x70],
  commentTexts: [0x76, 0x76],
  sections: [0x7c, 0x7c],
  headerTexts: [0x9a, 0x9a],
  runPages: [0xa0, 0xa0],
  paragraphPages: [0xa6, 0xa6],
  fonts: [0xb2, 0xb2],
  bookmarkNames: [0xd6, 0xd6],
  bookmarkStarts: [0xdc, 0xdc],
  macroNames: [0xf4, 0xf4],
  settings: [0x106, 0x112],
  associations: [0x10c, 0x118],
  pieces: [0x112, 0x11e],
  commentAuthors: [0, 0x130],
} as const;

export type WindowsSpec = {
  readonly stories: { readonly [S in (typeof STORIES)[number]]?: readonly ParaSpec[] };
  readonly tables?: { readonly [T in keyof typeof TABLES]?: readonly number[] };
  /** The places where the sections end, each with the kinds of headers its own changes name. */
  readonly sections?: readonly (readonly [end: number, kinds: number])[];
  /** The ends of the pieces of the text, each with its property; written to the file from the last to the first. */
  readonly pieces?: readonly (readonly [to: number, property: number])[];
  /** Lists of changes the pieces may name. */
  readonly lists?: readonly (readonly number[])[];
  readonly language?: number;
  readonly charset?: number;
  readonly flags?: number;
  /** Bytes put before the text, at `EXTRA_AT`. */
  readonly extra?: readonly number[];
};

export const EXTRA_AT = 0x200;
const PAGE = 512;

type Entry = { readonly from: number; readonly to: number; readonly record: readonly number[] };

/** Pages of properties, and where the text each is of begins. */
function pages(entries: readonly Entry[]): { bytes: number[]; from: number[] } {
  const bytes: number[] = [];
  const from: number[] = [];
  for (let i = 0; i < entries.length; ) {
    const page = new Array<number>(PAGE).fill(0);
    const own: Entry[] = [];
    const places: number[] = [];
    let low = PAGE - 1;
    for (; i < entries.length; i++) {
      const entry = entries[i] as Entry;
      const { record } = entry;
      const next = record.length === 0 ? low : (low - record.length) & ~1;
      if (4 * (own.length + 2) + own.length + 1 > next) break;
      low = next;
      for (const [k, b] of record.entries()) page[low + k] = b;
      places.push(record.length === 0 ? 0 : low / 2);
      own.push(entry);
    }
    const head = [...u32(...own.map((e) => e.from), own.at(-1)?.to ?? 0), ...places];
    for (const [k, b] of head.entries()) page[k] = b;
    page[PAGE - 1] = own.length;
    from.push(own[0]?.from ?? 0);
    bytes.push(...page);
  }
  return { bytes, from };
}

const latin = (text: string): number[] => Array.from(text, (c) => c.charCodeAt(0));

export function wordWindows(version: 1 | 2, spec: WindowsSpec): Uint8Array {
  const { stories, tables = {}, sections = [], pieces, lists = [], extra = [] } = spec;
  const second = version - 1;
  // Each character's byte, its run and its paragraph, in the document's order.
  const chars: { b: number; run: readonly number[]; paragraph: ParaSpec }[] = [];
  const lengths = STORIES.map((story) => {
    const before = chars.length;
    for (const paragraph of stories[story] ?? []) {
      const mark = paragraph.mark ?? (version === 1 ? "\r\n" : "\r");
      for (const one of [...paragraph.runs, mark]) {
        const [text, run] = typeof one === "string" ? [one, []] : one;
        for (const b of latin(text)) chars.push({ b, run, paragraph });
      }
    }
    return chars.length - before;
  });

  const out: number[] = new Array<number>(EXTRA_AT).fill(0);
  const put = (at: number, bytes: readonly number[]): void => {
    for (const [i, b] of bytes.entries()) out[at + i] = b;
  };
  const push = (bytes: readonly number[]): number => {
    const at = out.length;
    for (const b of bytes) out.push(b);
    return at;
  };
  push(extra);
  const ofSections = sections.map(([, kinds]) => push([2, 128, kinds]));

  const textFrom = out.length;
  const cuts = pieces ?? [[chars.length, 0]];
  const placed: { from: number; to: number; at: number; property: number }[] = cuts.map(([to, property], i) => ({
    from: cuts[i - 1]?.[0] ?? 0,
    to,
    at: 0,
    property,
  }));
  const written: typeof chars = [];
  for (const piece of placed.toReversed()) {
    piece.at = textFrom + written.length;
    for (let k = piece.from; k < piece.to; k++) written.push(chars[k] as (typeof chars)[number]);
  }
  push(written.map((c) => c.b));
  const textTo = out.length;

  const spans = <T>(of: (c: (typeof chars)[number]) => T, record: (value: T) => readonly number[]): Entry[] => {
    const all: Entry[] = [];
    for (let k = 0, from = 0; k < written.length; k++) {
      const value = of(written[k] as (typeof chars)[number]);
      const next = written[k + 1];
      if (next !== undefined && of(next) === value) continue;
      all.push({ from: textFrom + from, to: textFrom + k + 1, record: record(value) });
      from = k + 1;
    }
    return all;
  };
  const stated: [keyof typeof TABLES, readonly number[]][] = [];
  for (const [name, entries] of [
    [
      "runPages",
      spans(
        (c) => c.run,
        (run) => (run.length === 0 ? [] : [run.length, ...run]),
      ),
    ],
    [
      "paragraphPages",
      spans(
        (c) => c.paragraph,
        ({ style = 0, changes = [] }) => {
          const all = [style, 0, 0, 0, 0, 0, 0, ...changes];
          if (all.length % 2 === 1) all.push(0);
          return [all.length / 2, ...all];
        },
      ),
    ],
  ] as const) {
    push(new Array<number>((PAGE - (out.length % PAGE)) % PAGE).fill(0));
    const { bytes, from } = pages(entries);
    const first = push(bytes) / PAGE;
    stated.push([name, plc([...from, textTo], ...from.map((_, i) => u16(first + i)))]);
  }

  if (sections.length > 0)
    stated.push(["sections", plc([0, ...sections.map(([to]) => to)], ...ofSections.map((at) => [0, 0, ...u32(at)]))]);
  if (pieces !== undefined) {
    const table = plc(
      [0, ...placed.map((one) => one.to)],
      ...placed.map(({ at, property }) => [0, 0, ...u32(at), ...u16(property)]),
    );
    const bytes = [...lists.flatMap((l) => [1, ...u16(l.length), ...l]), 2, ...u16(table.length), ...table];
    stated.push(["pieces", bytes]);
  }
  for (const [name, bytes] of [...stated, ...Object.entries(tables)] as [keyof typeof TABLES, readonly number[]][])
    put(TABLES[name][second] ?? 0, [...u32(push(bytes)), ...u16(bytes.length)]);

  put(0, [version === 1 ? 0x9b : 0xdb, 0xa5, ...u16(version === 1 ? 33 : 45)]);
  put(6, u16(spec.language ?? (version === 1 ? 1 : 0x409)));
  put(0x0a, u16((spec.flags ?? 0) | (pieces === undefined ? 0 : 4)));
  if (version === 2) put(0x14, u16(spec.charset ?? 0));
  put(0x18, u32(textFrom, textTo, out.length));
  put(0x34, u32(...lengths));
  return Uint8Array.from(out);
}

/** The record of a run's properties. */
export const run = (
  version: 1 | 2,
  o: {
    readonly hidden?: true;
    readonly deleted?: true;
    readonly inserted?: true;
    readonly struck?: true;
    readonly special?: true;
    readonly object?: true;
    readonly font?: number;
    readonly picture?: number;
    /** Word 2's, with what is written from the right. */
    readonly long?: true;
  },
): number[] => {
  const font = o.font === undefined ? [0, 0] : u16(o.font);
  const first = o.hidden ? 0x80 : 0;
  const second = (o.inserted ? 1 : 0) | (o.special ? 2 : 0);
  const record =
    version === 1
      ? [
          first | (o.struck ? 4 : 0),
          second | (o.font === undefined ? 0 : 8),
          ...font,
          0,
          0,
          0,
          0,
          ...u32(o.picture ?? 0),
        ]
      : [
          first | (o.deleted ? 4 : 0),
          second | (o.struck ? 4 : 0) | (o.object ? 8 : 0),
          o.font === undefined ? 0 : 2,
          0,
          ...font,
          ...new Array<number>(o.long ? 14 : 8).fill(0),
          ...u32(o.picture ?? 0),
        ];
  // What is zero to its end is not written, but for the longer record, which is told by its length.
  while (!o.long && record.at(-1) === 0) record.pop();
  return record;
};

/** A style of the sheet: its name, empty for one of Word's own, its base by its code, its run's record and its
 * paragraphs' changes. */
export type StyleSpec = {
  readonly name: string;
  readonly base?: number;
  readonly run?: readonly number[];
  readonly changes?: readonly number[];
};

/** The style sheet: the styles by their codes. The first `own` codes below 0 are Word's own. */
export function styles(own: number, all: ReadonlyMap<number, StyleSpec>): number[] {
  const most = own + Math.max(0, ...[...all.keys()].filter((code) => code < 222)) + 1;
  const at = Array.from({ length: most }, (_, n) => all.get((n - own) & 0xff));
  const group = (one: (style: StyleSpec) => readonly number[]): number[] => {
    const bytes = at.flatMap((style) => {
      if (style === undefined) return [0xff];
      const record = one(style);
      return [record.length, ...record];
    });
    return [...u16(bytes.length + 2), ...bytes];
  };
  return [
    ...u16(own),
    ...group((s) => latin(s.name)),
    ...group((s) => s.run ?? []),
    ...group((s) => [0, 0, 0, 0, 0, 0, 0, ...(s.changes ?? [])]),
    ...u16(most),
    ...at.flatMap((s) => [0, s?.base ?? 222]),
  ];
}

/** Texts one after another behind their bytes, each behind its length. */
export const texts = (...all: readonly string[]): number[] => {
  const bytes = all.flatMap((t) => [t.length, ...latin(t)]);
  return [...u16(bytes.length + 2), ...bytes];
};

/** The fonts of either version: their names, and in Word 2 their character sets. */
export const fonts = (version: 1 | 2, ...all: readonly (readonly [name: string, charset: number])[]): number[] => {
  const bytes = all.flatMap(([name, set]) => {
    const font = [0, ...(version === 1 ? [] : [set]), ...latin(name), 0];
    return [font.length, ...font];
  });
  return [...u16(bytes.length + 2), ...bytes];
};

/** A cell's paragraph, and the mark that ends a row with the edges of its cells and which are merged. */
export const cell = (...runs: RunSpec[]): ParaSpec => ({ runs, mark: "\u0007", changes: [24, 1] });
export const rowEnd = (version: 1 | 2, edges: readonly number[], merged: readonly number[] = []): ParaSpec => {
  const cells = edges.slice(1).flatMap((_, i) => [merged[i] ?? 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const value = [edges.length - 1, ...u16(...edges), ...cells];
  return {
    runs: [],
    mark: "\u0007",
    changes: [24, 1, 25, 1, version === 1 ? 152 : 154, ...u16(value.length + 1), ...value],
  };
};

/** The bytes at a picture's place: a head of the version's length that says its kind, and what follows it. */
export const picture = (version: 1 | 2, kind: number, bytes: readonly number[]): number[] => {
  const before = version === 1 ? 46 : 58;
  const head = [...u32(before + bytes.length), ...u16(before, kind)];
  return [...head, ...new Array<number>(before - head.length).fill(0), ...bytes];
};
