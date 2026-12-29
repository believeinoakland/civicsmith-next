// What a caller looks for, found in the pages of a PDF, each by the rectangles its letters stand in: one for each line.

import { readPdf } from "@civicsmith/found-formats-pdf";
import type { Extent } from "@civicsmith/found-passages";
import type { CellBeside, FoundPlace, LookedAt, Place, PlacesFound, Stretch } from "../../contract.ts";
import { pause } from "../reading.ts";
import { Refused, unreadable } from "../refusal.ts";
import { fold } from "../words.ts";
import { type Rect, Shown, Walk, walkContent } from "./content.ts";
import { Graph, isStream } from "./graph.ts";
import { annotationsOf, contentOf, drawnBy, isCutShort, place, SEEN, UNKNOWN_WORD, wordsOf } from "./redact.ts";

type Look<T extends Stretch> = (text: string, of: LookedAt, beside: CellBeside | null, at: Extent) => readonly T[];
type Found<T extends Stretch> = Omit<PlacesFound<T>, "ok" | "hidden">;

const SAME = [1, 0, 0, 1, 0, 0] as const;

export async function findInPdf<T extends Stretch>(
  bytes: Uint8Array,
  look: Look<T>,
  yieldNow: (() => unknown) | undefined,
): Promise<Found<T>> {
  const g = await Graph.open(bytes);
  g.release();
  const read = await readPdf(bytes);
  if (!read.ok) throw unreadable(read.code === "too-large-to-read" ? "too_large" : "damaged");
  const found: FoundPlace<T>[] = [];
  const unread: Extent[] = [];
  let walk = new Walk(g, null);
  for (const [i, page] of g.pages.entries()) {
    await pause(yieldNow);
    let onPage = await unlessHeavy(() => lookThrough(g, page, i, look, walk));
    if (onPage === null) {
      // What earlier pages left held may be what was too much. A page too heavy alone is told as one not read.
      walk = new Walk(g, null);
      onPage = await unlessHeavy(() => lookThrough(g, page, i, look, walk));
      if (onPage === null) walk = new Walk(g, null);
    }
    const here = [...(onPage?.found ?? [])];
    // The reader sets a page's words in their order where its content draws them in another.
    const said = new Set(here.map(({ words }) => fold(words).letters));
    const text = read.text.pages[i]?.text ?? "";
    for (const of of look(text, "passage", null, place(i))) {
      const words = text.slice(of.from, of.to);
      if (!said.has(fold(words).letters)) here.push({ of, words, at: place(i), places: [] });
    }
    found.push(...here);
    if (isCutShort(read) || !onPage?.isRead) unread.push(place(i));
  }
  return { found, unread };
}

/** What `look` finds in what a page draws and in what is laid on it, and whether all of that was read. */
async function lookThrough<T extends Stretch>(
  g: Graph,
  page: number,
  i: number,
  look: Look<T>,
  walk: Walk,
): Promise<{ readonly found: readonly FoundPlace<T>[]; readonly isRead: boolean }> {
  const { pictures } = walk;
  walk.partial = false;
  const shown = new Shown(true);
  const plain = await contentOf(g, page);
  if (plain !== null) await walkContent(walk, plain, g.inherited(page, "Resources"), SAME, [], shown);
  const found = [...look(shown.text, "passage", null, place(i))].map((of): FoundPlace<T> => {
    const words = shown.text.slice(of.from, of.to);
    return { of, words, at: place(i), places: linesAt(shown, of).map((rect) => areaOf(i, rect)) };
  });
  for (const a of annotationsOf(g, page)) found.push(...(await onAnnotation(g, a, i, look, walk)));
  const isRead = plain !== null && !walk.partial && walk.pictures === pictures && !UNKNOWN_WORD.test(shown.text);
  return { found, isRead };
}

/** What `read` answers, or null where that would hold too much, or cost too much to read. */
async function unlessHeavy<R>(read: () => Promise<R>): Promise<R | null> {
  try {
    return await read();
  } catch (e) {
    if (e instanceof Refused && e.refusal.detail === "too_large") return null;
    throw e;
  }
}

/** What a comment, a field or a stamp laid on a page says, which goes whole with it. */
async function onAnnotation<T extends Stretch>(
  g: Graph,
  annotation: Parameters<Graph["dict"]>[0],
  page: number,
  look: Look<T>,
  ofPage: Walk,
): Promise<readonly FoundPlace<T>[]> {
  const d = g.dict(annotation);
  if (!d) return [];
  const drawn = new Shown();
  const walk = new Walk(g, null);
  for (const v of drawnBy(g, d)) {
    const s = g.get(v);
    const plain = isStream(s) ? await g.plain(s) : null;
    if (!plain) walk.partial = true;
    if (!plain || !isStream(s)) continue;
    drawn.stop();
    await walkContent(walk, plain, s.dict.Resources, SAME, [], drawn);
  }
  ofPage.partial ||= walk.partial;
  const rect = g.numbers(d.Rect);
  const places = rect?.length === 4 ? [areaOf(page, inOrder(rect))] : [];
  const said = new Map<string, FoundPlace<T>>();
  for (const text of [...(await wordsOf(g, d, SEEN)), drawn.text])
    for (const of of look(text, "passage", null, place(page))) {
      const words = text.slice(of.from, of.to);
      said.set(fold(words).letters, { of, words, at: place(page), places });
    }
  return [...said.values()];
}

const inOrder = (r: readonly number[]): Rect => {
  const [x0 = 0, y0 = 0, x1 = 0, y1 = 0] = r;
  return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
};

const hundredth = (n: number): number => Math.round(n * 100) / 100;
const areaOf = (page: number, rect: Rect): Place => {
  const [x0, y0, x1, y1] = rect.map(hundredth) as [number, number, number, number];
  // One so small that it rounds to nothing still has a place.
  const box: Rect = [x0, y0, Math.max(x1, x0 + 0.05), Math.max(y1, y0 + 0.05)];
  return { at: "extent", extent: { kind: "pdf-page", ref: `page ${page + 1}`, page, rect: box } };
};

/** The rectangles a stretch's letters stand in, one for each run of them on one line; none where any letter's place can't
 *  be told. Each is a little narrower than its letters, so that it takes none beside them. */
function linesAt(shown: Shown, { from, to }: Stretch): readonly Rect[] {
  const letters = (shown.placed ?? []).filter((one) => one.from < to && one.to > from);
  const lines: Rect[] = [];
  let last: Rect | null = null;
  for (const { box, from: at, to: end } of letters) {
    if (shown.text.slice(at, end).trim() === "") continue;
    if (box === null) return [];
    const line = lines.at(-1);
    if (line !== undefined && last !== null && isBeside(last, box)) {
      lines[lines.length - 1] = [
        Math.min(line[0], box[0]),
        Math.min(line[1], box[1]),
        Math.max(line[2], box[2]),
        Math.max(line[3], box[3]),
      ];
    } else lines.push(box);
    last = box;
  }
  return lines.map(([x0, y0, x1, y1]): Rect => {
    // A line set upright has its letters one above another.
    const by = Math.min(x1 - x0, y1 - y0) * EDGE;
    return x1 - x0 >= y1 - y0 ? [x0 + by, y0, x1 - by, y1] : [x0, y0 + by, x1, y1 - by];
  });
}

/** How much of a letter's height is left at each end of a line for a letter that is set close against it. */
const EDGE = 0.12;
/** Whether two letters stand on one line, by their boxes: they share most of their height, or of their width where the
 *  line is upright, and are no further apart than a few letters are wide. */
function isBeside(a: Rect, b: Rect): boolean {
  const over = (k: 0 | 1): number => Math.min(a[k + 2] ?? 0, b[k + 2] ?? 0) - Math.max(a[k], b[k]);
  const size = (k: 0 | 1): number => Math.max((a[k + 2] ?? 0) - a[k], (b[k + 2] ?? 0) - b[k]);
  const on = (across: 0 | 1, along: 0 | 1): boolean =>
    over(across) > size(across) / 2 && -over(along) < 4 * size(across);
  return on(1, 0) || on(0, 1);
}
