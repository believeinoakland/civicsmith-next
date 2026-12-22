// The images a page paints: a small interpreter of exactly the operators that move the current matrix (`q`, `Q`, `cm`)
// and of `Do` and an inline image's `EI`, entering Form XObjects through their matrix and resources. An image paints
// the unit square through the matrix (ISO 32000-1 §8.9.4), so its rectangle is that square's box. The list is whole or
// absent with the reason: a list missing a page would read as that page having no images.

import type { ImagesUnread, Marker, PdfDictMap, PdfDocument, PdfImage, PdfStream, Rect } from "../contract.ts";
import { type Token, tokenize } from "./content.ts";
import { own, type PdfDoc } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import {
  clipRect,
  decodeContentStreams,
  FORM_DEPTH_LIMIT,
  matrixOf,
  pageResources,
  rectArea,
  visibleBox,
} from "./pages.ts";
import { glyphCount, matMul, SLICE_UNITS, type Slicer } from "./text.ts";
import { isRef, isStream } from "./values.ts";

const IMAGE_FILE_MIME: Readonly<Record<string, "image/jpeg" | "image/jp2">> = {
  DCTDecode: "image/jpeg",
  DCT: "image/jpeg",
  JPXDecode: "image/jp2",
};

/** A placement and what is behind it: the image XObject's stream (null inline) and the matrix it is painted through. */
export interface Placement {
  readonly image: PdfImage;
  readonly stream: PdfStream | null;
  readonly ctm: readonly number[];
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

/** A stream's filter names, names only. */
export function imageFilters(doc: PdfDoc, dict: PdfDictMap): string[] {
  const f = doc.resolve(dict.Filter);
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

const numberOr = (v: unknown): number | null => (typeof v === "number" ? v : null);

/** Every placement the page at `pageIdx` paints, in painting order, or the reason it cannot be walked. */
export async function placementsOf(
  doc: PdfDoc,
  pageIdx: number,
  sl: Slicer | null = null,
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
  const walk = async (
    content: Uint8Array,
    resources: PdfDictMap | null,
    ctm0: readonly number[],
    depth: number,
    chain: readonly number[],
  ): Promise<void> => {
    const xobjects = resources ? doc.dictOf(resources.XObject) : null;
    let ctm = ctm0;
    const saved: (readonly number[])[] = [];
    const operands: Token[] = [];
    for (const tk of tokenize(content, true)) {
      if (sl && ++sl.n >= SLICE_UNITS) await sl.go();
      if (tk.t !== "op") {
        operands.push(tk);
        continue;
      }
      switch (tk.v) {
        case "q":
          saved.push(ctm);
          break;
        case "Q":
          ctm = saved.pop() ?? ctm;
          break;
        case "cm": {
          const nums = operands.flatMap((o) => (o.t === "num" ? [o.v] : [])).slice(-6);
          if (nums.length === 6) ctm = matMul(nums, ctm);
          break;
        }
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
            placements.push({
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
            });
          } else if (sub === "Form") {
            const key = isRef(ref) ? ref.n : null;
            if (depth >= FORM_DEPTH_LIMIT || (key !== null && chain.includes(key)))
              throw new Unwalkable({ code: "form-nesting-unwalkable", page: pageIdx });
            const data = await doc.streamDecoded(st);
            if (!data) throw new Unwalkable({ code: "form-stream-undecodable", page: pageIdx });
            const m = matrixOf(doc, st.dict.Matrix) ?? [1, 0, 0, 1, 0, 0];
            const formRes = doc.dictOf(st.dict.Resources) ?? resources;
            await walk(data, formRes, matMul(m, ctm), depth + 1, key !== null ? [...chain, key] : chain);
          }
          break;
        }
        case "EI":
          // An inline image paints the unit square as an XObject does; it is on the page, so it is listed.
          placements.push({
            image: {
              kind: "image",
              page: pageIdx,
              rect: unitSquareRect(ctm),
              mime: null,
              name: null,
              inline: true,
              width: null,
              height: null,
              filters: [],
              axisAligned: axis(ctm),
            },
            stream: null,
            ctm,
          });
          break;
        default:
          break;
      }
      operands.length = 0;
    }
  };
  try {
    await walk(top.data, pageResources(doc, pageMap), [1, 0, 0, 1, 0, 0], 0, []);
  } catch (e) {
    if (e instanceof Unwalkable) return { placements: null, why: e.why };
    return { placements: null, why: { code: "content-stream-undecodable", page: pageIdx } };
  }
  return { placements, why: null };
}

export async function pageImages(
  doc: PdfDocument,
  pageIndex: number,
): Promise<
  { readonly images: readonly PdfImage[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread }
> {
  const d = own(doc);
  if (!d) return { images: null, why: { code: "page-unreadable", page: pageIndex } };
  const got = await placementsOf(d, pageIndex);
  return got.placements ? { images: got.placements.map((p) => p.image), why: null } : { images: null, why: got.why };
}

/** Every page's images, or none with the first page's reason. */
export async function documentImages(
  doc: PdfDoc,
): Promise<
  { readonly images: PdfImage[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread }
> {
  if (doc.isEncrypted()) return { images: null, why: { code: "encrypted" } };
  const all: PdfImage[] = [];
  for (let idx = 0; idx < doc.pageCount; idx++) {
    const got = await placementsOf(doc, idx);
    if (!got.placements) return { images: null, why: got.why };
    for (const p of got.placements) all.push(p.image);
  }
  return { images: all, why: null };
}

/** The area the union of rectangles covers, each point once. */
function unionArea(rects: readonly Rect[]): number {
  const rs = rects.filter((r) => rectArea(r) > 0);
  const xs = [...new Set(rs.flatMap((r) => [r[0], r[2]]))].sort((a, b) => a - b);
  let total = 0;
  for (let i = 0; i + 1 < xs.length; i++) {
    const x0 = xs[i]!;
    const x1 = xs[i + 1]!;
    const spans = rs
      .filter((r) => r[0] <= x0 && r[2] >= x1)
      .map((r) => [r[1], r[3]] as const)
      .sort((a, b) => a[0] - b[0]);
    let covered = 0;
    let lo: number | null = null;
    let hi = 0;
    for (const [a, b] of spans) {
      if (lo === null || a > hi) {
        if (lo !== null) covered += hi - lo;
        lo = a;
        hi = b;
      } else hi = Math.max(hi, b);
    }
    if (lo !== null) covered += hi - lo;
    total += covered * (x1 - x0);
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
 * `image-unread` with its rectangle and share. A page carrying `no-text-layer` already says it is unread. Answers
 * whether any marker was added.
 */
export function markImages(doc: PdfDoc, pages: readonly MarkablePage[], images: readonly PdfImage[]): boolean {
  let added = false;
  for (const pg of pages) {
    const painted = images.filter((im) => im.page === pg.page);
    if (!painted.length) continue;
    const marks = pg.undetermined;
    if (marks.some((m) => m.reason === "no-text-layer")) continue;
    const glyphs = glyphCount(pg.text) + marks.reduce((n, m) => n + (Number.isFinite(m.count) ? m.count : 0), 0);
    if (glyphs >= IMAGE_CONTENT_TEXT_GLYPHS) continue;
    const pageMap = doc.pageDict(pg.page);
    const box = pageMap ? visibleBox(doc, pageMap) : null;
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
    const painted = images.filter((im) => im.page === pg.page);
    if (!painted.length) continue;
    const pageMap = doc.pageDict(pg.page);
    const box = pageMap ? visibleBox(doc, pageMap) : null;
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
