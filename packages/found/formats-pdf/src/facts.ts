// A page as the image decoders read it, stated as plain data: what is on it (the images it paints, whether it shows
// text, whether it paints path or shading marks or an inline image), each reported apart and none inferred from
// another, since fonts are not text and an image is not a scan.

import type {
  ColourSpace,
  DecodeParms,
  ImageStream,
  PageFacts,
  PaintedImage,
  PdfDictMap,
  PdfDocument,
  Rect,
} from "../contract.ts";
import { tokenize } from "./content.ts";
import { own, type PdfDoc } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { type Placement, placementsOf } from "./images.ts";
import { decodeContentStreams, inheritedBox, pageRotate, showsText } from "./pages.ts";
import { isArr, isStream, type MutableDict, newDict, type Obj } from "./values.ts";

/** The operators that put marks other than an image on a page: path fills and strokes, and a shading. A clip paints
 *  nothing, and every scanned page has one. */
const VECTOR_OPS = new Set(["f", "f*", "F", "B", "B*", "b", "b*", "S", "s", "sh"]);

function colourSpaceOf(doc: PdfDoc, v: Obj | undefined): ColourSpace | null {
  const cs = doc.resolve(v);
  if (cs === null) return null;
  if (typeof cs === "object" && cs.t === "name") return { kind: "name", name: cs.v };
  if (isArr(cs)) {
    const head = nameOfIn(doc, cs.items[0]);
    if (head === "ICCBased") {
      const n = doc.resolve(doc.dictOf(cs.items[1])?.N);
      return { kind: "icc", n: typeof n === "number" ? n : null };
    }
    if (head === "Indexed" || head === "I") return { kind: "indexed" };
    if (head === "Separation") return { kind: "separation" };
  }
  return { kind: "other" };
}

// The `/DecodeParms` of the last filter of the chain: an image is `[FlateDecode codec]` at most, never the other way.
function lastParms(doc: PdfDoc, dict: PdfDictMap, idx: number): PdfDictMap | null {
  let p = doc.resolve(dict.DecodeParms);
  if (p === null) p = doc.resolve(dict.DP);
  if (isArr(p)) p = doc.resolve(p.items[idx] ?? p.items[p.items.length - 1]);
  return p !== null && typeof p === "object" && p.t === "dict" ? p.map : null;
}

function parmsOf(doc: PdfDoc, p: PdfDictMap | null): DecodeParms | null {
  if (!p) return null;
  const out: { -readonly [K in keyof DecodeParms]: DecodeParms[K] } = {};
  const num = (v: Obj | undefined): number | undefined => {
    const x = doc.resolve(v);
    return typeof x === "number" ? x : undefined;
  };
  const k = num(p.K);
  if (k !== undefined) out.k = k;
  const columns = num(p.Columns);
  if (columns !== undefined) out.columns = columns;
  const rows = num(p.Rows);
  if (rows !== undefined) out.rows = rows;
  if (p.BlackIs1 !== undefined) out.blackIs1 = doc.resolve(p.BlackIs1) === true;
  if (p.EncodedByteAlign !== undefined) out.encodedByteAlign = doc.resolve(p.EncodedByteAlign) === true;
  const predictor = num(p.Predictor);
  if (predictor !== undefined) out.predictor = predictor;
  const colorTransform = num(p.ColorTransform);
  if (colorTransform !== undefined) out.colorTransform = colorTransform;
  return out;
}

const present = (doc: PdfDoc, v: Obj | undefined): boolean => v !== undefined && doc.resolve(v) !== null;

// `doc` is held to what a part of a reading may cost; the streams are read when they are asked for, from the `whole`.
function paintedOf(doc: PdfDoc, whole: PdfDoc, pl: Placement): PaintedImage {
  const st = pl.stream;
  const dict: PdfDictMap = st ? st.dict : newDict();
  const filters = pl.image.filters;
  const p = lastParms(doc, dict, filters.length - 1);
  const dec = doc.resolve(dict.Decode);
  const bpc = doc.resolve(dict.BitsPerComponent);
  const globals = p ? doc.resolve(p.JBIG2Globals) : null;
  const stream: ImageStream | null = st
    ? {
        raw: () => whole.streamRawBytes(st),
        decoded: () => whole.streamDecoded(st),
        inflated: () => {
          const d: MutableDict = Object.assign(newDict(), st.dict);
          d.Filter = { t: "name", v: "FlateDecode" };
          d.DecodeParms = null;
          return whole.streamDecoded({ ...st, dict: d });
        },
        jbig2Globals: async () => (isStream(globals) ? whole.streamDecoded(globals) : null),
      }
    : null;
  return {
    name: pl.image.name,
    inline: pl.image.inline,
    rect: pl.image.rect,
    ctm: pl.ctm.slice(),
    width: pl.image.width ?? 0,
    height: pl.image.height ?? 0,
    filters,
    bitsPerComponent: typeof bpc === "number" ? bpc : null,
    colorSpace: st ? colourSpaceOf(doc, dict.ColorSpace) : null,
    imageMask: doc.resolve(dict.ImageMask) === true,
    decode: isArr(dec)
      ? dec.items.map((x) => {
          const v = doc.resolve(x);
          return typeof v === "number" ? v : null;
        })
      : null,
    parms: parmsOf(doc, p),
    hasJbig2Globals: isStream(globals),
    hasSMask: present(doc, dict.SMask),
    hasMask: present(doc, dict.Mask),
    stream,
  };
}

export async function pageFacts(doc: PdfDocument, pageIndex: number): Promise<PageFacts | null> {
  const d = own(doc);
  if (!d || !Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= d.pageCount) return null;
  const pageMap = d.pageDict(pageIndex);
  // A page of the document is stated whatever fails inside it: each part answers on its own, undetermined when it
  // cannot be read, and the page is never answered as not the document's.
  const painted = await placementsOf(d.within(), pageIndex);
  let textShown: boolean | null;
  try {
    textShown = await showsText(d.within(), pageMap);
  } catch {
    textShown = null;
  }
  let vectorMarks = false;
  let inlineImage = false;
  try {
    const content = pageMap ? await decodeContentStreams(d.within(), pageMap.Contents) : { data: null };
    if (content.data) {
      for (const tk of tokenize(content.data, true)) {
        if (tk.t !== "op") continue;
        if (VECTOR_OPS.has(tk.v)) vectorMarks = true;
        else if (tk.v === "BI") inlineImage = true;
      }
    }
  } catch {
    // The marks stay as far as they were read.
  }
  let box: Rect | null = null;
  let rotate: number | null = null;
  try {
    box = pageMap ? inheritedBox(d, pageMap, "MediaBox") : null;
    rotate = pageMap ? pageRotate(d, pageMap) : null;
  } catch {
    box = null;
    rotate = null;
  }
  const base = {
    page: pageIndex,
    rotate,
    mediaBox: box ? { w: box[2] - box[0], h: box[3] - box[1] } : null,
    textShown,
    vectorMarks,
    inlineImage,
  };
  if (!painted.placements) return { ...base, images: null, imagesUnread: painted.why.code };
  const images: PaintedImage[] = [];
  try {
    const doc = d.within();
    for (const pl of painted.placements) images.push(paintedOf(doc, d, pl));
  } catch {
    return { ...base, images: null, imagesUnread: "images-unreadable" };
  }
  return { ...base, images };
}
