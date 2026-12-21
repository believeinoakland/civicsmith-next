// The one test of coverage: how two extents of one document stand, and whether a passage lies within held text.
import type { Extent, ExtentRelation, Passage, Rect } from "../contract.ts";
import { type Corners, canonicalExtent, cellAt, isRecord, orderedRect, rangeCorners, readExtent } from "./extent.ts";

type Loose = { readonly [key: string]: unknown };

const none = (v: unknown): boolean => v === undefined || v === null;

/** Whether the grammar can place the value at all: it reads as an extent once given a human form, which takes no part
 *  in where it is. */
function placeable(e: Loose): boolean {
  return readExtent({ ...e, ref: "-" }).ok;
}

const rectInside = (outer: Rect, inner: Rect): boolean => {
  const o = orderedRect(outer);
  const i = orderedRect(inner);
  return i[0] >= o[0] && i[1] >= o[1] && i[2] <= o[2] && i[3] <= o[3];
};

const sameRect = (a: unknown, b: unknown): boolean =>
  (none(a) && none(b)) ||
  (!none(a) && !none(b) && rectInside(a as Rect, b as Rect) && rectInside(b as Rect, a as Rect));

const cornersInside = (o: Corners, i: Corners): boolean => i.r0 >= o.r0 && i.c0 >= o.c0 && i.r1 <= o.r1 && i.c1 <= o.c1;

/** The cells a sheet extent names, a cell as a one-cell range. */
function sheetCells(e: Loose): Corners {
  if (e.kind === "sheet-range") return rangeCorners(e.range) as Corners;
  const at = cellAt(e.cell) as { row: number; col: number };
  return { r0: at.row, c0: at.col, r1: at.row, c1: at.col };
}

const sheetOf = (e: Loose): string => String(e.sheet).trim();
const SHEET = new Set(["sheet-cell", "sheet-range"]);

/** Whether the first extent holds every part of the second. Both are placeable and of one document; the whole
 *  document is answered before this. A finer field stated on the first must be the second's too: a run is a chunk of
 *  the unit it is stated on, so it holds only that chunk. */
function contains(a: Loose, b: Loose): boolean {
  if (SHEET.has(a.kind as string) && SHEET.has(b.kind as string)) {
    if (sheetOf(a) !== sheetOf(b)) return false;
    const o = sheetCells(a);
    const i = sheetCells(b);
    if (!cornersInside(o, i)) return false;
    return none(a.run) || (a.run === b.run && cornersInside(i, o));
  }
  if (a.kind !== b.kind) return false;
  switch (a.kind) {
    case "pdf-page":
      if (a.page !== b.page) return false;
      if (!none(a.rect) && (none(b.rect) || !rectInside(a.rect as Rect, b.rect as Rect))) return false;
      return none(a.run) || (a.run === b.run && sameRect(a.rect, b.rect));
    case "doc-para":
      return a.para === b.para && (none(a.run) || a.run === b.run);
    case "slide-shape":
      if (a.slide !== b.slide) return false;
      if (!none(a.shape) && a.shape !== b.shape) return false;
      return none(a.run) || (a.run === b.run && (a.shape ?? null) === (b.shape ?? null));
    case "doc-table": {
      if (a.table !== b.table) return false;
      if (none(a.cell)) return true;
      const p = cellAt(a.cell);
      const q = cellAt(b.cell);
      return p !== null && q !== null && p.row === q.row && p.col === q.col;
    }
    default:
      // An image, a part outside the body and an envelope item each hold only themselves, which the canonical forms
      // have already answered.
      return false;
  }
}

/** Two images that differ, on the same page or naming the same member: an image on a page and one region of it, or
 *  one image cited once as bytes and once as text. The grammar holds no answer to whether either holds the other. */
function imagesUnplaced(a: Loose, b: Loose): boolean {
  if (a.kind !== "image" || b.kind !== "image") return false;
  if (!none(a.part) && !none(b.part))
    return String(a.part).trim().toLowerCase() === String(b.part).trim().toLowerCase();
  return !none(a.page) && a.page === b.page;
}

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export function extentRelation(outer: Extent, inner: Extent): ExtentRelation {
  try {
    if (!isRecord(outer) || !isRecord(inner)) return "unreadable";
    const a = outer as unknown as Loose;
    const b = inner as unknown as Loose;
    if (!placeable(a) || !placeable(b)) return "unreadable";
    if (canonicalExtent(outer) === canonicalExtent(inner)) return "same";
    if (a.kind === "document") return "narrower";
    if (b.kind === "document") return "wider";
    if (imagesUnplaced(a, b)) return "unreadable";
    const holds = contains(a, b);
    const held = contains(b, a);
    if (holds && held) return "same";
    if (holds) return "narrower";
    if (held) return "wider";
    // A moved citation (another page, paragraph, slide, sheet or table) is a different claim, never a narrower one.
    return "disjoint";
  } catch {
    return "unreadable";
  }
}

export function extentCovers(outer: Extent, inner: Extent): boolean {
  const relation = extentRelation(outer, inner);
  return relation === "same" || relation === "narrower";
}

// canon:fgppdq — A portion's passage must be part of the norm's held text
export function passageWithin<D extends string>(passage: Passage<D>, held: readonly Passage<D>[]): boolean {
  return held.some((one) => one.document === passage.document && extentCovers(one.extent, passage.extent));
}
