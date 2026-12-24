// Writes files of Word for DOS, for the tests: paragraphs of runs with their properties as the format keeps them, the
// notes after them, and any part of the head as asked. LibreOffice reads what it writes. Deterministic.

import { u16, u32 } from "./doc.ts";

/** A run: its bytes, a character each, and what its record says from its first byte. */
export type RunOf = string | readonly [text: string, record: readonly number[]];
/** A paragraph: its runs, what its record says, and what ends it. */
export type Para = { readonly runs: readonly RunOf[]; readonly record?: readonly number[]; readonly end?: string };
export const p = (...runs: RunOf[]): Para => ({ runs });
export const styled = (style: number, ...runs: RunOf[]): Para => ({ runs, record: [(style << 1) | 1] });
/** A header on every page, or with 1 a footer. */
export const head = (footer: 0 | 1, ...runs: RunOf[]): Para => ({
  runs,
  record: [...new Array<number>(16).fill(0), 6 | footer],
});

/** The records of runs: a mark, hidden words, words inserted and words struck out. */
export const MARK = [0, 0, 24, 0x40];
export const HIDDEN = [0, 0, 24, 0x80];
export const INSERTED = [0, 0, 24, 0x08];
export const STRUCK = [0, 0, 24, 0x02];

export type DosFile = {
  readonly body: readonly Para[];
  /** Each note's text; its mark is the next `\x04` or `\x05` of a marked run in the body. */
  readonly notes?: readonly Para[];
  /** Whether each paragraph that ends with a page's end ends a section. */
  readonly sections?: boolean;
  /** The bytes of the summary and of the table of bookmarks. */
  readonly summary?: readonly number[];
  readonly bookmarks?: readonly number[];
  readonly version?: number;
  readonly flags?: number;
  readonly codePage?: number;
};

const PAGE = 128;
type Piece = { readonly to: number; readonly record: readonly number[] };

/** Pages of properties: as many entries in each as there is room for, records alike being kept once. */
function pagesOf(pieces: readonly Piece[]): number[] {
  const out: number[] = [];
  let from = PAGE;
  for (let i = 0; i < pieces.length; ) {
    const page = new Uint8Array(PAGE);
    page.set(u32(from));
    let low = PAGE - 1;
    const kept = new Map<string, number>();
    let n = 0;
    for (; i < pieces.length; n++, i++) {
      const { to, record } = pieces[i] as Piece;
      const key = String(record);
      const at = record.length === 0 ? 0xffff + 4 : (kept.get(key) ?? low - record.length - 1);
      if (4 + 6 * (n + 1) > Math.min(low, at)) break;
      if (at < low) {
        page.set([record.length, ...record], at);
        kept.set(key, at);
        low = at;
      }
      page.set([...u32(to), ...u16(at - 4)], 4 + 6 * n);
      from = to;
    }
    page[PAGE - 1] = n;
    for (const b of page) out.push(b);
  }
  return out;
}

export function dos({ body, notes = [], sections, summary, bookmarks, ...told }: DosFile): Uint8Array {
  const text: number[] = [];
  const runs: Piece[] = [];
  const paragraphs: Piece[] = [];
  const marks: number[] = [];
  const texts: number[] = [];
  const ends: number[] = [];
  const add = (record: readonly number[], words: string): void => {
    for (const c of words) text.push(c.charCodeAt(0));
    if (words !== "") runs.push({ to: PAGE + text.length, record });
  };
  for (const [i, { runs: of, record = [], end = "\r\n" }] of [...body, ...notes].entries()) {
    if (i >= body.length) texts.push(text.length);
    for (const run of of) {
      const [words, own] = typeof run === "string" ? [run, []] : run;
      if (i < body.length && own === MARK && /[\x04\x05]/.test(words)) marks.push(text.length);
      add(own, words);
    }
    add([], end);
    paragraphs.push({ to: PAGE + text.length, record });
    if (sections && end === "\f") ends.push(text.length);
  }
  if (sections) ends.push(text.length);

  const out = [...new Array<number>(PAGE).fill(0)];
  const place = (at: number, bytes: readonly number[]): void => {
    for (const [i, b] of bytes.entries()) out[at + i] = b;
  };
  const table = (at: number | null, bytes: readonly number[]): void => {
    while (out.length % PAGE !== 0) out.push(0);
    if (at !== null) place(at, u16(out.length / PAGE));
    for (const b of bytes) out.push(b);
  };
  place(0, [0x31, 0xbe, 0, 0, 0, 0xab]);
  place(14, u32(PAGE + text.length));
  place(116, [told.version ?? 7, told.flags ?? 0]);
  place(126, u16(told.codePage ?? 850));
  for (const b of text) out.push(b);
  table(null, pagesOf(runs));
  table(18, pagesOf(paragraphs));
  const count = notes.length + 1;
  const records = [...texts, text.length].flatMap((at, n) => u32(marks[n] ?? text.length, at));
  table(20, notes.length === 0 ? [] : [...u16(count, count), ...records]);
  table(22, bookmarks ?? []);
  const of = ends.flatMap((at) => [...u32(at), 0, 0, 0xff, 0xff, 0xff, 0xff]);
  table(24, sections ? [...u16(ends.length, ends.length), ...of] : []);
  table(26, []);
  table(28, summary ?? []);
  table(106, []);
  return Uint8Array.from(out);
}

/** The bytes of a summary: its first places, then its texts, a day of eight characters with nothing after it. */
export const summaryOf = (texts: readonly string[], days: readonly string[]): number[] => [
  ...new Array<number>(20).fill(0),
  ...[...texts.map((t) => `${t}\0`), ...days.map((d) => (d.length === 8 ? d : `${d}\0`))]
    .join("")
    .split("")
    .map((c) => c.charCodeAt(0)),
];
