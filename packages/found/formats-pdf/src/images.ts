// The images a page paints: a small interpreter of exactly the operators that move the current matrix (`q`, `Q`, `cm`)
// and of `Do` and an inline image's `EI`, entering Form XObjects through their matrix and resources. An image paints
// the unit square through the matrix (ISO 32000-1 §8.9.4), so its rectangle is that square's box. The list is whole or
// absent with the reason: a list missing a page would read as that page having no images.

import type {
  ImagesUnread,
  Marker,
  PdfDictMap,
  PdfDocument,
  PdfImage,
  PdfStream,
  PicturePlaced,
  Rect,
} from "../contract.ts";
import { getBound, IMAGES_MAX, SAVED_WEIGHT } from "./bounds.ts";
import { TOKENIZE_COST, type Token, tokenize } from "./content.ts";
import { own, type PdfDoc } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { WORK_SPENT } from "./object-table.ts";
import {
  clipRect,
  decodeContentStreams,
  FORM_DEPTH_LIMIT,
  inheritedBox,
  matrixOf,
  pageResources,
  rectArea,
  visibleBox,
} from "./pages.ts";
import { Scope } from "./scope.ts";
import { glyphCount, matMul, SLICE_UNITS, type Slicer } from "./text.ts";
import { isArr, isRef, isStream } from "./values.ts";
import { shortFilter } from "./xref.ts";

const IMAGE_FILE_MIME: Readonly<Record<string, "image/jpeg" | "image/jp2">> = {
  DCTDecode: "image/jpeg",
  DCT: "image/jpeg",
  JPXDecode: "image/jp2",
};

/** A placement and what is behind it: the image XObject's stream (null inline), the matrix it is painted through, and the
 *  rectangle it is clipped to, null where that isn't all that decides what of it is seen: a clip of another shape or not
 *  followed, a layer, a mask, transparency, or something painted after it. */
export interface Placement {
  readonly image: PdfImage;
  readonly stream: PdfStream | null;
  readonly ctm: readonly number[];
  readonly clip: Rect | null;
}

// To a thousandth of a point, so float noise does not give one placement two addresses; -0 is 0.
const r3 = (v: number): number => {
  const x = Math.round(v * 1000) / 1000;
  return x === 0 ? 0 : x;
};

/** The unit square through `ctm`, as an axis-aligned rectangle. */
function unitSquareRect(ctm: readonly number[]): Rect {
  const [a, b, c, d, e, f] = ctm as [number, number, number, number, number, number];
  const xs = [e, a + e, c + e, a + c + e];
  const ys = [f, b + f, d + f, b + d + f];
  return [r3(Math.min(...xs)), r3(Math.min(...ys)), r3(Math.max(...xs)), r3(Math.max(...ys))];
}

const EVERYWHERE: Rect = [-Infinity, -Infinity, Infinity, Infinity];
/** How far, in points, an edge may lean from end to end and still be taken for upright: nothing of a letter's size. */
const LEAN_MAX = 0.5;

/** A rectangle through `ctm` that stays one, upright or turned by quarters; null for one that leans or is skewed. */
function boxThrough(ctm: readonly number[], [left, bottom, right, top]: Rect): Rect | null {
  const [a, b, c, d, e, f] = ctm as [number, number, number, number, number, number];
  const [w, h] = [right - left, top - bottom];
  const isUpright = Math.abs(b * w) + Math.abs(c * h) <= LEAN_MAX;
  if (!isUpright && !(Math.abs(a * w) + Math.abs(d * h) <= LEAN_MAX)) return null;
  const xs = [left * a + bottom * c + e, right * a + top * c + e];
  const ys = [left * b + bottom * d + f, right * b + top * d + f];
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** The annotations that show nothing of their own, or mark words without hiding them. */
const LEAVES_SEEN = new Set(["Link", "Popup", "Highlight", "Underline", "StrikeOut", "Squiggly"]);

/** As many annotations of a page are looked at; of a page with more it isn't known what lies over its picture. */
const ANNOTATIONS_MAX = 200;

/** Whether an annotation, such as a stamp or a typed note, is or may be painted over `seen` of a page; true, too, where one
 *  can't be read, as in a page cut out of its file without them (`pageSource`). */
// canon:8ghvb1 — Undetermined is a first-class answer
function isLaidOver(doc: PdfDoc, pageMap: PdfDictMap, seen: Rect): boolean {
  const annots = doc.resolve(pageMap.Annots);
  if (!isArr(annots)) return doc.isLost(pageMap.Annots, annots);
  if (annots.items.length > ANNOTATIONS_MAX) return true;
  return annots.items.some((one) => {
    const map = doc.dictOf(one);
    if (map === null) return true;
    const subtype = nameOfIn(doc, map.Subtype);
    // One that states no look of its own is drawn by its viewer.
    if (subtype !== null && LEAVES_SEEN.has(subtype)) return false;
    const rect = inheritedBox(doc, map, "Rect");
    return rect === null || rectArea(clipRect(rect, seen)) > 0;
  });
}

/** Where the one picture of a page stands, and what of it is seen inside its clip and the page's visible box; null of a
 *  page that paints none or several, of one that leans, and where nobody can tell what of it is seen. */
// canon:8ghvb1 — Undetermined is a first-class answer
function pictureOn(doc: PdfDoc, page: number, [one, other]: readonly Placement[]): PicturePlaced | null {
  if (one === undefined || other !== undefined || one.clip === null) return null;
  const pageMap = doc.pageDict(page);
  const box = pageMap && visibleBox(doc, pageMap);
  if (pageMap === null || box === null) return null;
  const whole = boxThrough(one.ctm, [0, 0, 1, 1]);
  if (whole === null) return null;
  const [left, bottom, right, top] = clipRect(clipRect(whole, one.clip), box);
  const seen: Rect = [r3(left), r3(bottom), r3(right), r3(top)];
  return rectArea(seen) > 0 && !isLaidOver(doc, pageMap, seen) ? { page, matrix: one.ctm.map(r3), seen } : null;
}

/** A stream's filter names, names only. */
export function imageFilters(doc: PdfDoc, dict: PdfDictMap): string[] {
  const f = doc.resolve(dict.Filter) ?? shortFilter(doc.resolve(dict.F));
  if (f === null || typeof f !== "object") return [];
  if (f.t === "name") return [f.v];
  if (f.t === "arr") return f.items.map((x) => nameOfIn(doc, x)).filter((x): x is string => x !== null);
  return [];
}

class Unwalkable {
  readonly why: ImagesUnread;
  constructor(why: ImagesUnread) {
    this.why = why;
  }
}

/** The entries of a picture by which it may be hidden, whole or in part: a layer, a soft mask, a mask. */
const MAY_HIDE = ["OC", "SMask", "Mask"] as const;

/** Whether what is painted under a graphics state is seen as it is: no soft mask, and nothing seen through. */
function isPlain(doc: PdfDoc, state: PdfDictMap | null): boolean {
  if (state === null) return false;
  const isMasked = state.SMask !== undefined && nameOfIn(doc, state.SMask) !== "None";
  return !isMasked && (state.ca === undefined || doc.resolve(state.ca) === 1);
}

const numberOr = (v: unknown): number | null => (typeof v === "number" ? v : null);

/** Every placement the page at `pageIdx` paints, in painting order, or the reason it cannot be walked. */
/** A budget of placements shared by the pages of one reading. */
export interface PlacementBudget {
  left: number;
}

/** A fresh budget: IMAGES_MAX placements. */
export const placementBudget = (): PlacementBudget => ({ left: IMAGES_MAX });

/** Every placement the page at `pageIdx` paints, in painting order, or the reason it cannot be walked; `budget` is
 *  shared by the pages of one reading. Never throws: a failure not foreseen is `images-unreadable`. */
export async function placementsOf(
  doc: PdfDoc,
  pageIdx: number,
  sl: Slicer | null = null,
  budget: PlacementBudget = placementBudget(),
): Promise<
  { readonly placements: Placement[]; readonly why: null } | { readonly placements: null; readonly why: ImagesUnread }
> {
  try {
    return await placementsOrThrow(doc, pageIdx, sl, budget);
  } catch {
    return { placements: null, why: { code: "images-unreadable", page: pageIdx } };
  }
}

// The names an inline image's dictionary abbreviates its filters to (ISO 32000-1 Table 94), as the full names.
const INLINE_FILTERS: Readonly<Record<string, string>> = {
  AHx: "ASCIIHexDecode",
  A85: "ASCII85Decode",
  LZW: "LZWDecode",
  Fl: "FlateDecode",
  RL: "RunLengthDecode",
  CCF: "CCITTFaxDecode",
  DCT: "DCTDecode",
};

// An inline image's declared `/W` (`/Width`), `/H` (`/Height`) and `/F` (`/Filter`), from the operands before `ID`.
function inlineDeclared(operands: readonly Token[]): {
  width: number | null;
  height: number | null;
  filters: string[];
} {
  let width: number | null = null;
  let height: number | null = null;
  let filters: string[] = [];
  for (let i = 0; i + 1 < operands.length; i++) {
    const k = operands[i]!;
    if (k.t !== "name") continue;
    const v = operands[i + 1]!;
    if ((k.v === "W" || k.v === "Width") && v.t === "num") width = v.v;
    else if ((k.v === "H" || k.v === "Height") && v.t === "num") height = v.v;
    else if (k.v === "F" || k.v === "Filter") {
      if (v.t === "name") filters = [INLINE_FILTERS[v.v] ?? v.v];
      else if (v.t === "arr_open") {
        filters = [];
        for (let j = i + 2; j < operands.length; j++) {
          const f = operands[j]!;
          if (f.t !== "name") break;
          filters.push(INLINE_FILTERS[f.v] ?? f.v);
        }
      }
    }
  }
  return { width, height, filters };
}

async function placementsOrThrow(
  doc: PdfDoc,
  pageIdx: number,
  sl: Slicer | null,
  budget: PlacementBudget,
): Promise<
  { readonly placements: Placement[]; readonly why: null } | { readonly placements: null; readonly why: ImagesUnread }
> {
  const pageMap = doc.pageDict(pageIdx);
  if (!pageMap) return { placements: null, why: { code: "page-unreadable", page: pageIdx } };
  const top = await decodeContentStreams(doc, pageMap.Contents);
  if (top.data === null)
    return {
      placements: null,
      why: { code: top.over ? "page-over-bound" : "content-stream-undecodable", page: pageIdx },
    };
  const placements: Placement[] = [];
  const axis = (ctm: readonly number[]): boolean => ctm[1] === 0 && ctm[2] === 0;
  // Each placement is held as an answer, so a reading lists IMAGES_MAX at most; what the page expands to, each form
  // counted every time it is entered, is held to the page ceiling. A form is decoded once while those held fit it.
  const place = (p: Placement): void => {
    if (--budget.left < 0) throw new Unwalkable({ code: "images-over-bound", page: pageIdx });
    placements.push(p);
  };
  const pageBound = getBound("page_content");
  const operandsMax = getBound("operands");
  let expanded = top.data.length;
  const formData = new Map<number, Uint8Array | null>();
  let held = 0;
  let isPaintedOver = false;
  let inline: { width: number | null; height: number | null; filters: string[] } | null = null;
  const walk = async (
    content: Uint8Array,
    resources: PdfDictMap | null,
    ctm0: readonly number[],
    clip0: Rect | null,
    depth: number,
    chain: readonly number[],
  ): Promise<void> => {
    doc.objs.spendStream(content.length * TOKENIZE_COST);
    const xobjects = resources ? doc.dictOf(resources.XObject) : null;
    // Each graphics state named here, by whether what is painted under it is seen as it is.
    const plain = new Map<string, boolean>();
    let ctm = ctm0;
    let clip = clip0;
    // The path being made, as far as a clip may be taken from it: one rectangle, none yet, or null for any other.
    let path: Rect | "none" | null = "none";
    let isClipping = false;
    // How many marked contents are open from the outermost that stands on a layer, which may be hidden.
    let layered = 0;
    const saved: { readonly ctm: readonly number[]; readonly clip: Rect | null }[] = [];
    const operands: Token[] = [];
    const numbers = (count: number): number[] => operands.flatMap((o) => (o.t === "num" ? [o.v] : [])).slice(-count);
    for (const tk of tokenize(content, true)) {
      if (sl && ++sl.n >= SLICE_UNITS) await sl.go();
      if (tk.t !== "op") {
        // No operator that paints a picture takes any but the last of so many.
        if (operands.length >= operandsMax) operands.splice(0, operandsMax / 2);
        operands.push(tk);
        continue;
      }
      switch (tk.v) {
        case "q":
          expanded += SAVED_WEIGHT;
          if (expanded > pageBound) throw new Unwalkable({ code: "page-over-bound", page: pageIdx });
          saved.push({ ctm, clip });
          break;
        case "Q":
          if (saved.length > 0) expanded -= SAVED_WEIGHT;
          ({ ctm, clip } = saved.pop() ?? { ctm, clip });
          break;
        case "cm": {
          const nums = numbers(6);
          if (nums.length === 6) ctm = matMul(nums, ctm);
          break;
        }
        case "re": {
          const [x = 0, y = 0, w = 0, h] = numbers(4);
          path = path === "none" && h !== undefined ? boxThrough(ctm, [x, y, x + w, y + h]) : null;
          break;
        }
        case "m":
        case "l":
        case "c":
        case "v":
        case "y":
          path = null;
          break;
        case "W":
        case "W*":
          isClipping = true;
          break;
        case "n":
        case "S":
        case "s":
        case "f":
        case "F":
        case "f*":
        case "B":
        case "B*":
        case "b":
        case "b*":
          if (tk.v !== "n" && path !== "none" && placements.length > 0) isPaintedOver = true;
          if (isClipping) clip = clip === null || path === null || path === "none" ? null : clipRect(clip, path);
          path = "none";
          isClipping = false;
          break;
        // Letters shown in these modes are a clip.
        case "Tr":
          if ((numbers(1)[0] ?? 0) >= 4) clip = null;
          break;
        case "sh":
          if (placements.length > 0) isPaintedOver = true;
          break;
        case "gs": {
          const named = operands.at(-1);
          const name = named?.t === "name" ? named.v : "";
          if (!plain.has(name)) plain.set(name, isPlain(doc, doc.dictOf(doc.dictOf(resources?.ExtGState)?.[name])));
          if (plain.get(name) !== true) clip = null;
          break;
        }
        case "BMC":
        case "BDC": {
          const tag = operands[0];
          if (layered > 0 || (tk.v === "BDC" && tag?.t === "name" && tag.v === "OC")) layered++;
          break;
        }
        case "EMC":
          if (layered > 0) layered--;
          break;
        case "Do": {
          let name: string | null = null;
          for (let i = operands.length - 1; i >= 0; i--) {
            const o = operands[i]!;
            if (o.t === "name") {
              name = o.v;
              break;
            }
          }
          const ref = name !== null && xobjects ? xobjects[name] : undefined;
          const st = ref !== undefined ? doc.resolve(ref) : null;
          // A `Do` naming nothing the page resolves may have painted an image: the page is unwalkable, by name.
          if (!isStream(st)) throw new Unwalkable({ code: "xobject-unresolvable", page: pageIdx, name });
          const sub = nameOfIn(doc, st.dict.Subtype);
          if (sub === "Image") {
            const filters = imageFilters(doc, st.dict);
            const last = filters[filters.length - 1];
            place({
              image: {
                kind: "image",
                page: pageIdx,
                rect: unitSquareRect(ctm),
                mime: (last !== undefined ? IMAGE_FILE_MIME[last] : undefined) ?? null,
                name,
                inline: false,
                width: numberOr(doc.resolve(st.dict.Width)),
                height: numberOr(doc.resolve(st.dict.Height)),
                filters,
                axisAligned: axis(ctm),
              },
              stream: st,
              ctm,
              clip: layered > 0 || MAY_HIDE.some((key) => st.dict[key] !== undefined) ? null : clip,
            });
          } else if (sub === "Form") {
            const key = isRef(ref) ? ref.n : null;
            if (depth >= FORM_DEPTH_LIMIT || (key !== null && chain.includes(key)))
              throw new Unwalkable({ code: "form-nesting-unwalkable", page: pageIdx });
            let data = key !== null ? formData.get(key) : undefined;
            if (data === undefined) {
              data = await doc.streamDecoded(st);
              // One that doesn't decode ends the walk.
              if (key !== null && data && held + data.length <= pageBound) {
                formData.set(key, data);
                held += data.length;
              }
            }
            if (!data) throw new Unwalkable({ code: "form-stream-undecodable", page: pageIdx });
            expanded += data.length;
            if (expanded > pageBound) throw new Unwalkable({ code: "page-over-bound", page: pageIdx });
            const m = matrixOf(doc, st.dict.Matrix) ?? [1, 0, 0, 1, 0, 0];
            const entered = scope.enter(st);
            if (entered === null) throw new Unwalkable({ code: "images-unreadable", page: pageIdx });
            // A walk of a form holds none of what was written before it.
            operands.length = 0;
            const within = key !== null ? [...chain, key] : chain;
            const inner = matMul(m, ctm);
            const bounds = inheritedBox(doc, st.dict, "BBox");
            const box = bounds && boxThrough(inner, bounds);
            const isHidden = layered > 0 || st.dict.OC !== undefined;
            const shown = clip === null || box === null || isHidden ? null : clipRect(clip, box);
            await walk(data, entered.resources ?? resources, inner, shown, depth + 1, within);
            scope.leave(entered.held);
          }
          break;
        }
        case "ID":
          inline = inlineDeclared(operands);
          break;
        case "EI": {
          // An inline image paints the unit square as an XObject does; it is on the page, so it is listed, with what
          // its dictionary declares.
          const declared = inline ?? { width: null, height: null, filters: [] };
          inline = null;
          const last = declared.filters[declared.filters.length - 1];
          place({
            image: {
              kind: "image",
              page: pageIdx,
              rect: unitSquareRect(ctm),
              mime: (last !== undefined ? IMAGE_FILE_MIME[last] : undefined) ?? null,
              name: null,
              inline: true,
              width: declared.width,
              height: declared.height,
              filters: declared.filters,
              axisAligned: axis(ctm),
            },
            stream: null,
            ctm,
            clip: layered > 0 ? null : clip,
          });
          break;
        }
        default:
          break;
      }
      operands.length = 0;
    }
    expanded -= SAVED_WEIGHT * saved.length;
  };
  const own = pageResources(doc, pageMap);
  const scope = new Scope(doc, pageMap, own, ["XObject"]);
  try {
    await walk(top.data, own, [1, 0, 0, 1, 0, 0], EVERYWHERE, 0, []);
  } catch (e) {
    if (e instanceof Unwalkable) return { placements: null, why: e.why };
    throw e;
  }
  return { placements: isPaintedOver ? placements.map((p) => ({ ...p, clip: null })) : placements, why: null };
}

export async function pageImages(
  doc: PdfDocument,
  pageIndex: number,
): Promise<
  { readonly images: readonly PdfImage[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread }
> {
  const d = own(doc);
  if (!d) return { images: null, why: { code: "page-unreadable", page: pageIndex } };
  const got = await placementsOf(d.within(), pageIndex);
  return got.placements ? { images: got.placements.map((p) => p.image), why: null } : { images: null, why: got.why };
}

/** The images of a run of pages: those of every page that could be walked, the pages that could not be, and the first
 *  of these pages' reason. */
export interface ImagesListed {
  readonly images: readonly PdfImage[];
  readonly unlisted: ReadonlySet<number>;
  readonly why: ImagesUnread | null;
}

/** What is looked for, or null where the bound on the work ends the search for it. */
function within<T>(search: () => T): T | null {
  try {
    return search();
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    return null;
  }
}

/** Lists the images of pages one after another, no more together than one reading lists. An encrypted document's are not
 *  looked for, nor is any of its pages named: a reading of one has no page to mark. */
export class ImageList implements ImagesListed {
  readonly images: PdfImage[] = [];
  /** Where the one picture of a page stands, of each page that has one and where it can be told. */
  readonly placed = new Map<number, PicturePlaced>();
  readonly unlisted = new Set<number>();
  why: ImagesUnread | null = null;
  private readonly doc: PdfDoc;
  private readonly sl: Slicer | null;
  private readonly budget = placementBudget();
  // What stood before the page last listed.
  private before: { listed: number; why: ImagesUnread | null; left: number } | null = null;
  constructor(doc: PdfDoc, sl: Slicer | null = null) {
    this.doc = doc;
    this.sl = sl;
    if (doc.isEncrypted()) this.why = { code: "encrypted" };
  }
  /** Lists the page's, stating it unlisted where they cannot be. With `ends`, one whose images would pass what one
   *  reading lists is left out instead, and the answer is false: the list ends before it. */
  async add(idx: number, ends = false): Promise<boolean> {
    this.before = { listed: this.images.length, why: this.why, left: this.budget.left };
    const got = await placementsOf(this.doc, idx, this.sl, this.budget);
    if (ends && got.why?.code === "images-over-bound") return false;
    if (got.placements) {
      for (const p of got.placements) this.images.push(p.image);
      const its = within(() => pictureOn(this.doc, idx, got.placements));
      if (its !== null) this.placed.set(idx, its);
    } else {
      this.unlisted.add(idx);
      this.why ??= got.why;
    }
    return true;
  }
  /** Takes back the page last listed. */
  drop(idx: number): void {
    if (this.before === null) return;
    this.images.length = this.before.listed;
    this.why = this.before.why;
    this.budget.left = this.before.left;
    this.unlisted.delete(idx);
    this.placed.delete(idx);
  }
}

/** The area the union of rectangles covers, each point once: a sweep across x over a tree of the y edges, so the work
 *  grows as n log n in the rectangles and a page of many placements costs no more than its list. */
export function unionArea(rects: readonly Rect[]): number {
  const distinct = new Map<string, Rect>();
  for (const r of rects) if (rectArea(r) > 0) distinct.set(r.join(","), r);
  const rs = [...distinct.values()];
  if (!rs.length) return 0;
  const ys = [...new Set(rs.flatMap((r) => [r[1], r[3]]))].sort((a, b) => a - b);
  const yAt = new Map(ys.map((y, k) => [y, k] as const));
  const segs = ys.length - 1;
  const cover = new Int32Array(4 * Math.max(1, segs));
  const len = new Float64Array(4 * Math.max(1, segs));
  // Adds `d` to the cover of the y edges [lo, hi) under node `node` spanning [a, b), and keeps the covered length.
  const update = (node: number, a: number, b: number, lo: number, hi: number, d: number): void => {
    if (hi <= a || b <= lo) return;
    if (lo <= a && b <= hi) cover[node]! += d;
    else {
      const m = (a + b) >> 1;
      update(node * 2, a, m, lo, hi, d);
      update(node * 2 + 1, m, b, lo, hi, d);
    }
    if (cover[node]! > 0) len[node] = ys[b]! - ys[a]!;
    else len[node] = b - a === 1 ? 0 : len[node * 2]! + len[node * 2 + 1]!;
  };
  const events = rs.flatMap((r) => [
    { x: r[0], d: 1, lo: yAt.get(r[1])!, hi: yAt.get(r[3])! },
    { x: r[2], d: -1, lo: yAt.get(r[1])!, hi: yAt.get(r[3])! },
  ]);
  events.sort((a, b) => a.x - b.x);
  let total = 0;
  for (let k = 0; k < events.length; k++) {
    const e = events[k]!;
    if (k > 0) total += len[1]! * (e.x - events[k - 1]!.x);
    if (segs > 0) update(1, 0, segs, e.lo, e.hi, e.d);
  }
  return total;
}

/** A page's text with its markers, mutable while markers are added. */
export interface MarkablePage {
  readonly page: number;
  readonly text: string;
  undetermined: Marker[];
}

// Measured over 1,788 pages: the pages that paint an image and show at most a folio are images of content, at shares
// 0.1897 to 0.6542; every other image-painting page shows at least 22 glyphs.
const IMAGE_CONTENT_MAX_GLYPHS = 4;
const IMAGE_CONTENT_MIN_SHARE = 0.18;
const IMAGE_CONTENT_TEXT_GLYPHS = 22;
// Measured over 1,104 placements: bullets cover at most 0.0000624 of their page, the smallest other image 0.0079.
const IMAGE_UNREAD_MIN_SHARE = 0.001;

/**
 * Adds the image markers to pages that show text, in place: a page an image fills while its text is at most a folio is
 * `image-content-unread`, any other image-painting page under the text figure `image-content-undetermined` (never
 * forced either way), each naming its image share and glyphs; then every painted image above the size floor is
 * `image-unread` with its rectangle and share. A page carrying `no-text-layer` already says it is unread. A page whose
 * images could not be listed is `images-undetermined`. Answers whether any marker was added.
 */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function markImages(
  doc: PdfDoc,
  pages: readonly MarkablePage[],
  { images, unlisted }: Pick<ImagesListed, "images" | "unlisted">,
): boolean {
  let added = false;
  for (const pg of pages) {
    if (!unlisted.has(pg.page)) continue;
    pg.undetermined = [
      ...pg.undetermined,
      { page: pg.page, reason: "images-undetermined", font: null, codes: "", count: 0 },
    ];
    added = true;
  }
  const boxOf = (page: number): Rect | null =>
    within(() => {
      const pageMap = doc.pageDict(page);
      return pageMap ? visibleBox(doc, pageMap) : null;
    });
  const byPage = new Map<number, PdfImage[]>();
  for (const im of images) {
    const list = byPage.get(im.page);
    if (list) list.push(im);
    else byPage.set(im.page, [im]);
  }
  for (const pg of pages) {
    const painted = byPage.get(pg.page) ?? [];
    if (!painted.length) continue;
    const marks = pg.undetermined;
    if (marks.some((m) => m.reason === "no-text-layer")) continue;
    const glyphs = glyphCount(pg.text) + marks.reduce((n, m) => n + (Number.isFinite(m.count) ? m.count : 0), 0);
    if (glyphs >= IMAGE_CONTENT_TEXT_GLYPHS) continue;
    const box = boxOf(pg.page);
    const share =
      box && rectArea(box) > 0
        ? Math.round((unionArea(painted.map((im) => clipRect(im.rect, box))) / rectArea(box)) * 10000) / 10000
        : null;
    const unread = share !== null && share >= IMAGE_CONTENT_MIN_SHARE && glyphs <= IMAGE_CONTENT_MAX_GLYPHS;
    pg.undetermined = [
      ...marks,
      {
        page: pg.page,
        reason: unread ? "image-content-unread" : "image-content-undetermined",
        font: null,
        codes: "",
        count: 0,
        imageShare: share,
        glyphs,
      },
    ];
    added = true;
  }
  for (const pg of pages) {
    const painted = byPage.get(pg.page) ?? [];
    if (!painted.length) continue;
    const box = boxOf(pg.page);
    const boxArea = box ? rectArea(box) : 0;
    const marks: Marker[] = [];
    for (const im of painted) {
      const raw = box && boxArea > 0 ? rectArea(clipRect(im.rect, box)) / boxArea : null;
      if (raw !== null && raw < IMAGE_UNREAD_MIN_SHARE) continue;
      marks.push({
        page: pg.page,
        reason: "image-unread",
        font: null,
        codes: "",
        count: 0,
        rect: im.rect,
        areaShare: raw === null ? null : Math.round(raw * 10000) / 10000,
      });
    }
    if (!marks.length) continue;
    pg.undetermined = [...pg.undetermined, ...marks];
    added = true;
  }
  return added;
}
