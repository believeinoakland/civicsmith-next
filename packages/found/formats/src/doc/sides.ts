// What a Word file keeps beside its body, piece by piece: where each note, comment, header, footer and text box stands
// in the text, what it is named by, and where in the body it hangs.

import type { UnitKind } from "../../contract.ts";
import { type Art, artOf } from "../ole/art.ts";
import { codePageDecoder } from "../ole/text.ts";
import type { Fib, Range, TableName } from "./fib.ts";
import { ownersOf, timeOf } from "./lists.ts";
import { SPRM, sprmsOf } from "./sprm.ts";
import { placesOf, type Streams } from "./streams.ts";

/** A piece of text beside the body: `anchor` is the place in the body it hangs from, `null` where the file ties it to
 * no one place. */
export type Side = Range & {
  readonly kind: Extract<UnitKind, "footnote" | "endnote" | "comment" | "header" | "footer" | "text-box">;
  readonly name: string;
  readonly anchor: number | null;
  /** Where the mark of the drawing it is in stands, and whether the file hides that drawing; for a text box. */
  readonly mark: number | null;
  readonly gone: boolean;
  readonly author: string | null;
  readonly initials: string | null;
  readonly date: string | null;
};

/** Words a shape draws as a picture, a watermark's; `mark` is its own place, and `gone` tells that the file hides it. */
export type DrawnWords = {
  readonly name: string;
  readonly words: string;
  readonly anchor: number | null;
  readonly mark: number | null;
  readonly gone: boolean;
};

/** What the file says of a drawing for those who cannot see it: the drawing's place in the body, or the header or footer
 * it is in and that one's place. */
export type Described = Omit<DrawnWords, "name"> & { readonly beside: string | null };

export type Sides = {
  readonly footnotes: readonly Side[];
  readonly endnotes: readonly Side[];
  readonly headers: readonly Side[];
  readonly comments: readonly Side[];
  readonly boxes: readonly Side[];
  readonly drawn: readonly DrawnWords[];
  readonly described: readonly Described[];
  /** Where each section of the body ends. */
  readonly sections: readonly number[];
  /** The drawings and the pictures' store; null where they could not be read. */
  readonly art: Art | null;
  /** What stands at a drawing's mark in the body, a header or a footer: whether it shows a picture; undefined for one not known. */
  readonly pictureAt: (cp: number) => boolean | undefined;
};

const none = { author: null, initials: null, date: null, mark: null, gone: false } as const;

/** The notes of one kind: each by its mark in the body and its text's range. */
async function notesOf(
  streams: Streams,
  fib: Fib,
  kind: "footnote" | "endnote",
  marks: TableName,
  texts: TableName,
  story: Range,
): Promise<readonly Side[]> {
  const at = placesOf(await streams.table(fib, marks), 2);
  const text = placesOf(await streams.table(fib, texts), 0);
  // The text's last range is of the mark that ends the story.
  return ranges(streams, fib, text.count - 1, text.cp, story).map(
    (range, n): Side => ({ ...range, ...none, kind, name: `${kind} ${n + 1}`, anchor: n < at.count ? at.cp(n) : null }),
  );
}

/** The first `count` ranges of a table of places within a story. Where one leaves it, or there is no table for a story
 * that has text, that is stated, and the rest of the story is one range, so that its words are read all the same. */
function ranges(streams: Streams, fib: Fib, count: number, cp: (n: number) => number, story: Range): readonly Range[] {
  const all: Range[] = [];
  let last = story.from;
  if (story.from === story.to) return all;
  const rest = (): readonly Range[] => {
    streams.broken(fib.tables);
    return [...all, { from: last, to: story.to }];
  };
  if (count < 1) return rest();
  for (let n = 0; n < count; n++) {
    const [from, to] = [story.from + cp(n), story.from + cp(n + 1)];
    if (from < last || to < from || to > story.to) return rest();
    all.push({ from, to });
    last = to;
  }
  return all;
}

async function commentsOf(streams: Streams, fib: Fib): Promise<readonly Side[]> {
  const { old, tablesPage } = fib;
  const marks = placesOf(await streams.table(fib, "commentMarks"), old ? 20 : 30);
  const text = placesOf(await streams.table(fib, "commentTexts"), 0);
  const owners = ownersOf(await streams.table(fib, "commentAuthors"), fib);
  const dates = await streams.table(fib, "commentDates");
  const decoder = codePageDecoder(old ? tablesPage : 1200);
  return ranges(streams, fib, text.count - 1, text.cp, fib.stories.comments).map((range, n): Side => {
    const mark = n < marks.count ? marks.record(n) : null;
    const bytes = mark === null ? new Uint8Array(0) : new Uint8Array(mark.buffer, mark.byteOffset, mark.byteLength);
    const [first, unit, most] = old ? [1, 1, 9] : [2, 2, 9];
    const length = Math.min(most, bytes[0] ?? 0) * unit;
    const time = dates !== null && 18 * n + 4 <= dates.length ? dates.subarray(18 * n) : null;
    return {
      ...range,
      ...none,
      kind: "comment",
      name: `comment ${n + 1}`,
      anchor: n < marks.count ? marks.cp(n) : null,
      initials: decoder.decode(bytes.subarray(first, first + length)) || null,
      author: owners[mark?.getUint16(old ? 10 : 20, true) ?? -1] || null,
      date: time === null ? null : timeOf(new DataView(time.buffer, time.byteOffset).getUint32(0, true)),
    };
  });
}

/** The headers and footers of a section, in the order their text stands. */
const HEADERS = ["even header", "header", "even footer", "footer", "first header", "first footer"];
/** What stands before them: the line above the notes, the line above those that go on from the page before, and the
 * words that say that they go on. A line is a mark and no text, unless its author wrote words for it. */
const SEPARATORS: readonly { readonly kind: "footnote" | "endnote"; readonly name: string }[] = (
  ["footnote", "endnote"] as const
).flatMap((kind) =>
  ["separator", "continuation separator", "continuation notice"].map((what) => ({ kind, name: `${kind} ${what}` })),
);

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
async function headersOf(
  streams: Streams,
  fib: Fib,
  sections: Uint8Array | null,
): Promise<{ readonly headers: readonly Side[]; readonly separators: readonly Side[] }> {
  const text = placesOf(await streams.table(fib, "headerTexts"), 0);
  const ends = placesOf(sections, 12);
  // One whose headers stand among the body's paragraphs has no table of them.
  const { former } = fib;
  const all = former?.headers == null ? ranges(streams, fib, text.count - 1, text.cp, fib.stories.headers) : [];
  const sides: Side[] = [];
  const separators: Side[] = [];
  const separator = (range: Range | undefined, which: number): void => {
    const of = SEPARATORS[which];
    if (range !== undefined && of !== undefined && range.to > range.from)
      separators.push({ ...range, ...none, ...of, anchor: null });
  };
  const add = (range: Range | undefined, section: number, which: number): void => {
    if (range === undefined || range.from === range.to) return;
    const word = HEADERS[which] ?? "header";
    sides.push({
      ...range,
      ...none,
      kind: word.endsWith("header") ? "header" : "footer",
      name: `section ${section + 1} ${word}`,
      // As Word's newer format does, a section is told by its last paragraph, and the last by none.
      anchor: section + 1 < ends.count ? ends.cp(section + 1) - 1 : null,
    });
  };
  if (former?.headers != null) {
    const met = { header: 0, footer: 0 };
    for (const { kind, anchor, from, to } of former.headers)
      sides.push({ from, to, ...none, kind, name: `${kind} ${++met[kind]}`, anchor });
  } else if (text.count === 0) {
    for (const range of all) sides.push({ ...range, ...none, kind: "header", name: "headers", anchor: null });
  } else if (!fib.old) {
    for (const [n, range] of all.entries()) {
      const place = n - SEPARATORS.length;
      if (place < 0) separator(range, n);
      else add(range, Math.floor(place / HEADERS.length), place % HEADERS.length);
    }
  } else {
    // Word 6 writes only those there are, and says which in the document's settings and in each section's.
    const settings = await streams.table(fib, "settings");
    const own: (readonly [section: number, which: number])[] = [];
    for (let section = 0; section < ends.count; section++)
      for (const which of bits(await headerKinds(streams, fib, ends.record(section).getUint32(2, true))))
        own.push([section, which]);
    // The Macintosh's settings are not known to say which stand before the sections' own.
    if (former?.unsureHeaders && own.length !== all.length) own.length = 0;
    let n = 0;
    for (const which of bits(settings?.[1] ?? 0)) separator(all[n++], which);
    for (const [section, which] of own) add(all[n++], section, which);
    // Those no section claims are read all the same, though nothing says what they are.
    const left = all.slice(n).filter(({ from, to }) => to - from > 1);
    if (left.length > 0 && !former?.unsureHeaders) streams.broken(fib.tables);
    for (const range of left) sides.push({ ...range, ...none, kind: "header", name: "headers", anchor: null });
  }
  // Read in the order a page shows them: every header, then every footer.
  const headers = [...sides.filter((s) => s.kind === "header"), ...sides.filter((s) => s.kind === "footer")];
  return { headers, separators };
}

const bits = (flags: number): number[] => HEADERS.flatMap((_, i) => ((flags >>> i) & 1 ? [i] : []));

async function headerKinds(streams: Streams, { former }: Fib, at: number): Promise<number> {
  if (at === 0xffffffff) return 0;
  const head = await streams.range(streams.main, at, 2);
  if (!(head instanceof Uint8Array) || head.length < 2) return 0;
  // Before Word 6 one byte says how long the list is.
  const read =
    former === null
      ? await streams.range(streams.main, at + 2, (head[0] ?? 0) | ((head[1] ?? 0) << 8))
      : await streams.range(streams.main, at + 1, head[0] ?? 0);
  let kinds = 0;
  const list = read instanceof Uint8Array ? (former?.section(read) ?? read) : null;
  if (list !== null)
    for (const { code, at: value } of sprmsOf(list, true)) if (code === SPRM.headerKinds) kinds = list[value] ?? 0;
  return kinds;
}

const SHAPE_BYTES = 26;
const BOX_BYTES = 22;

/** Where each drawing's mark is in the document, by its shape's number. */
async function marksOf(
  streams: Streams,
  fib: Fib,
  table: TableName,
  story: Range,
): Promise<ReadonlyMap<number, number>> {
  const at = placesOf(await streams.table(fib, table), SHAPE_BYTES);
  const marks = new Map<number, number>();
  for (let n = 0; n < at.count; n++) marks.set(at.record(n).getUint32(0, true), story.from + at.cp(n));
  return marks;
}

export async function sidesOf(streams: Streams, fib: Fib): Promise<Sides> {
  const { stories } = fib;
  const footnotes = await notesOf(streams, fib, "footnote", "footnoteMarks", "footnoteTexts", stories.footnotes);
  const endnotes = await notesOf(streams, fib, "endnote", "endnoteMarks", "endnoteTexts", stories.endnotes);
  const comments = await commentsOf(streams, fib);
  const sectionTable = await streams.table(fib, "sections");
  const { headers, separators } = await headersOf(streams, fib, sectionTable);
  const ends = placesOf(sectionTable, 12);

  const bytes = await streams.table(fib, "drawings");
  // A byte that says whose drawings follow stands before each document's.
  const art = bytes === null ? { shapes: [], stored: [] } : artOf(bytes, 1);
  if (art === null) streams.broken(fib.tables);
  const inBody = await marksOf(streams, fib, "shapes", stories.body);
  const inHeaders = await marksOf(streams, fib, "headerShapes", stories.headers);
  const headerOf = (shape: number): Side | undefined => {
    const at = inHeaders.get(shape);
    return at === undefined ? undefined : headers.find((h) => at >= h.from && at < h.to);
  };
  const anchorOf = (shape: number): number | null => inBody.get(shape) ?? headerOf(shape)?.anchor ?? null;

  const markOf = (shape: number): number | null => inBody.get(shape) ?? inHeaders.get(shape) ?? null;
  const hides = new Set((art?.shapes ?? []).filter((s) => s.hidden).map((s) => s.id));

  const boxes: Side[] = [];
  for (const [table, story] of [
    ["boxTexts", stories.boxes],
    ["headerBoxTexts", stories.headerBoxes],
  ] as const) {
    if (story.from === story.to) continue;
    const box = (range: Range, shape: number | null): void => {
      const name = `text box ${boxes.length + 1}`;
      const placed = shape === null ? { anchor: null } : { anchor: anchorOf(shape), mark: markOf(shape) };
      boxes.push({ ...range, ...none, kind: "text-box", name, ...placed, gone: shape !== null && hides.has(shape) });
    };
    // Word 6 ties a box to its place through its frame, which is not read: its boxes' words are given together.
    if (fib.old) {
      box(story, null);
      continue;
    }
    const text = placesOf(await streams.table(fib, table), BOX_BYTES);
    for (const [n, range] of ranges(streams, fib, text.count, text.cp, story).entries())
      if (range.to > range.from) box(range, text.record(n).getUint32(14, true));
  }
  const drawn: DrawnWords[] = [];
  const described: Described[] = [];
  for (const { id, words, description, group, hidden: gone } of art?.shapes ?? []) {
    // A shape in a group is placed as the group is.
    const placed = group?.id ?? id;
    const at = { anchor: anchorOf(placed), mark: markOf(placed), gone };
    if (words !== null) drawn.push({ name: `drawn text ${drawn.length + 1}`, words, ...at });
    if (description !== null) described.push({ words: description, ...at, beside: headerOf(placed)?.name ?? null });
  }

  const shapeAt = new Map([...inBody, ...inHeaders].map(([shape, cp]) => [cp, shape]));
  const shows = new Map((art?.shapes ?? []).map((s) => [s.id, s.picture]));
  return {
    footnotes: [...footnotes, ...separators.filter((s) => s.kind === "footnote")],
    endnotes: [...endnotes, ...separators.filter((s) => s.kind === "endnote")],
    comments,
    headers,
    boxes,
    drawn,
    described,
    sections: Array.from({ length: ends.count }, (_, n) => ends.cp(n + 1)),
    art,
    pictureAt: (cp) => shows.get(shapeAt.get(cp) ?? -1),
  };
}
