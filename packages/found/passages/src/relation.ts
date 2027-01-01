// The one test of coverage: how two extents of one document stand, and whether a passage lies within held text.
import type { Extent, ExtentRelation, Passage, Rect } from "../contract.ts";
import { type Corners, cellAt, rangeCorners } from "./a1.ts";
import { canonicalExtent, isRecord, orderedRect, plainCopy, readExtent } from "./extent.ts";

type Loose = { readonly [key: string]: unknown };

const none = (v: unknown): boolean => v === undefined || v === null;

/** The value as the grammar places it, read once given a human form, which takes no part in where it is; null where
 *  the grammar cannot place it. Every later read is of what this returns. */
function placed(value: unknown): Loose | null {
  const copy = plainCopy(value);
  if (!isRecord(copy)) return null;
  const read = readExtent({ ...copy, ref: "-" });
  return read.ok ? (read.extent as unknown as Loose) : null;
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

/** An extent read once to be set against others: where the grammar places it, or null, and its canonical form. */
type Read = { readonly at: Loose; readonly form: string } | null;

function readOnce(extent: unknown): Read {
  const at = placed(extent);
  return at === null ? null : { at, form: canonicalExtent(at as unknown as Extent) };
}

function relationOf(outer: Read, inner: Read): ExtentRelation {
  if (outer === null || inner === null) return "unreadable";
  if (outer.form === inner.form) return "same";
  const [a, b] = [outer.at, inner.at];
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
}

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export const extentRelation = (outer: Extent, inner: Extent): ExtentRelation =>
  relationOf(readOnce(outer), readOnce(inner));

/** The page, sheet, slide, paragraph or table an extent is on, outside which only the whole document holds it or is
 *  held by it. An extent of any other kind stands alone, under its own form. */
function groundOf({ at, form }: Exclude<Read, null>): string {
  if (SHEET.has(at.kind as string)) return `sheet ${sheetOf(at)}`;
  switch (at.kind) {
    case "pdf-page":
      return `page ${at.page}`;
    case "slide-shape":
      return `slide ${at.slide}`;
    case "doc-para":
      return `para ${at.para}`;
    case "doc-table":
      return `table ${at.table}`;
    default:
      return form;
  }
}

/** The form of the whole document. */
const WHOLE = canonicalExtent({ kind: "document", ref: "-" } as Extent);

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export function extentsBeside(held: readonly Extent[]): (extent: Extent) => readonly number[] {
  type One = { readonly read: Exclude<Read, null>; readonly places: number[] };
  const byForm = new Map<string, One>();
  const byGround = new Map<string, One[]>();
  for (const [place, extent] of held.entries()) {
    const read = readOnce(extent);
    if (read === null) continue;
    const known = byForm.get(read.form);
    if (known !== undefined) {
      known.places.push(place);
      continue;
    }
    const one = { read, places: [place] };
    byForm.set(read.form, one);
    const ground = groundOf(read);
    const beside = byGround.get(ground);
    if (beside === undefined) byGround.set(ground, [one]);
    else beside.push(one);
  }
  const whole = byForm.get(WHOLE);
  return (extent) => {
    const read = readOnce(extent);
    if (read === null) return [];
    if (read.form === WHOLE) return [...byForm.values()].flatMap(({ places }) => places).sort((a, b) => a - b);
    const near = (byGround.get(groundOf(read)) ?? []).filter((one) => {
      const relation = relationOf(read, one.read);
      return relation === "same" || relation === "narrower" || relation === "wider";
    });
    return [...near, ...(whole === undefined ? [] : [whole])].flatMap(({ places }) => places).sort((a, b) => a - b);
  };
}
export function extentCovers(outer: Extent, inner: Extent): boolean {
  const relation = extentRelation(outer, inner);
  return relation === "same" || relation === "narrower";
}

/** Whether the pieces together cover the target, all rectangles with ordered corners: the target is cut along every
 *  piece's edges, and each cut's centre must lie in some piece. */
function piecesCover(target: Rect, pieces: readonly Rect[]): boolean {
  const cuts = (lo: number, hi: number, edges: readonly number[]): number[] => {
    const at = [...new Set([lo, hi, ...edges.filter((v) => v > lo && v < hi)])].sort((p, q) => p - q);
    return at.length === 1 ? at : at.slice(1).map((v, i) => ((at[i] as number) + v) / 2);
  };
  const xs = cuts(
    target[0],
    target[2],
    pieces.flatMap((r) => [r[0], r[2]]),
  );
  const ys = cuts(
    target[1],
    target[3],
    pieces.flatMap((r) => [r[1], r[3]]),
  );
  return xs.every((x) => ys.every((y) => pieces.some((r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3])));
}

/** A sheet extent's cells as a rectangle over the grid, a cell `[c, r]` to `[c + 1, r + 1]`. */
function cellsRect(e: Loose): Rect {
  const k = sheetCells(e);
  return [k.c0, k.r0, k.c1 + 1, k.r1 + 1];
}

/** Whether held extents together cover the passage's extent where no one of them does: the cells of a sheet, or a
 *  region of a page. Only a held extent with no run joins, a run being a chunk whose place the grammar does not know;
 *  a run on the passage is a chunk of what its cells or region hold, so it is held when they are. */
function piecesHold(target: Loose, held: readonly Loose[]): boolean {
  if (SHEET.has(target.kind as string)) {
    const pieces = held.filter((h) => SHEET.has(h.kind as string) && none(h.run) && sheetOf(h) === sheetOf(target));
    return pieces.length > 1 && piecesCover(cellsRect(target), pieces.map(cellsRect));
  }
  if (target.kind === "pdf-page" && !none(target.rect)) {
    const pieces = held.filter((h) => h.kind === "pdf-page" && h.page === target.page && none(h.run) && !none(h.rect));
    return (
      pieces.length > 1 &&
      piecesCover(
        orderedRect(target.rect as Rect),
        pieces.map((h) => orderedRect(h.rect as Rect)),
      )
    );
  }
  return false;
}

// canon:fgppdq — A portion's passage must be part of the norm's held text
export function passageWithin<D extends string>(passage: Passage<D>, held: readonly Passage<D>[]): boolean {
  const same = held.filter((one) => one.document === passage.document);
  if (same.some((one) => extentCovers(one.extent, passage.extent))) return true;
  const target = placed(passage.extent);
  if (target === null) return false;
  return piecesHold(
    target,
    same.map((one) => placed(one.extent)).filter((one): one is Loose => one !== null),
  );
}
