// A page's own reads: its inherited attributes and boxes, its resources, its content streams under the page ceiling,
// and the one predicate of whether it shows text, which the text walk and the page facts both ask.

import type { PageBox, PageBoxes, PdfDictMap, PdfDocument, Rect } from "../contract.ts";
import { FORM_DEPTH_LIMIT, getBound, REF_HOPS_MAX } from "./bounds.ts";
import { concat } from "./bytes.ts";
import { TEXT_SHOWING, TOKENIZE_COST, tokenize } from "./content.ts";
import { own, type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { WORK_SPENT } from "./object-table.ts";
import { Scope } from "./scope.ts";
import { isArr, isRef, isStream, type Obj } from "./values.ts";

export { FORM_DEPTH_LIMIT } from "./bounds.ts";

/** A page's resources, inherited up the page tree. */
export function pageResources(doc: PdfDoc, pageMap: PdfDictMap): PdfDictMap | null {
  let map: PdfDictMap | null = pageMap;
  for (let seen = 0; map && seen < REF_HOPS_MAX; seen++) {
    const res = doc.dictOf(map.Resources);
    if (res) return res;
    const parent = doc.resolve(map.Parent);
    map = parent !== null && typeof parent === "object" && parent.t === "dict" ? parent.map : null;
  }
  return null;
}

/** An inheritable page attribute, resolved from the nearest node that defines it; undefined when none does. */
export function inheritedAttr(doc: PdfDoc, pageMap: PdfDictMap, key: string): Obj | undefined {
  let p: PdfDictMap | null = pageMap;
  for (let d = 0; p && d < getBound("tree_depth"); d++) {
    if (p[key] !== undefined) return doc.resolve(p[key]);
    p = doc.dictOf(p.Parent);
  }
  return undefined;
}

/** An inherited box as `[x0, y0, x1, y1]`, corners ordered and origin kept; null unless four finite numbers. */
export function inheritedBox(doc: PdfDoc, pageMap: PdfDictMap, key: string): Rect | null {
  const a = inheritedAttr(doc, pageMap, key);
  if (!isArr(a) || a.items.length !== 4) return null;
  const v = a.items.map((x) => doc.resolve(x));
  if (!v.every((x): x is number => typeof x === "number" && Number.isFinite(x))) return null;
  const [x0, y0, x1, y1] = v as [number, number, number, number];
  return [Math.min(x0, x1), Math.min(y0, y1), Math.max(x0, x1), Math.max(y0, y1)];
}

export const clipRect = (a: Rect, b: Rect): Rect => [
  Math.max(a[0], b[0]),
  Math.max(a[1], b[1]),
  Math.min(a[2], b[2]),
  Math.min(a[3], b[3]),
];
export const rectArea = (r: Rect): number => Math.max(0, r[2] - r[0]) * Math.max(0, r[3] - r[1]);

/** A page's visible box: its crop box inside its media box, each inherited; null with no readable media box. */
export function visibleBox(doc: PdfDoc, pageMap: PdfDictMap): Rect | null {
  const mb = inheritedBox(doc, pageMap, "MediaBox");
  if (!mb) return null;
  const cb = inheritedBox(doc, pageMap, "CropBox");
  return cb ? clipRect(cb, mb) : mb;
}

/** A page's inherited `/Rotate` normalised to 0, 90, 180 or 270; 0 when absent, null when not a multiple of 90. */
export function pageRotate(doc: PdfDoc, pageMap: PdfDictMap): number | null {
  const r = inheritedAttr(doc, pageMap, "Rotate");
  if (r === undefined || r === null) return 0;
  return typeof r === "number" && Number.isInteger(r) && r % 90 === 0 ? ((r % 360) + 360) % 360 : null;
}

/** A page's media box, never a default: the box the content is laid out in (a crop box only hides part of it). */
export function pageBoxOf(doc: PdfDoc, pageMap: PdfDictMap | null): PageBox | null {
  if (!pageMap) return null;
  const box = inheritedBox(doc, pageMap, "MediaBox");
  if (!box || !(box[2] > box[0] && box[3] > box[1])) return null;
  return { mediaBox: box, w: box[2] - box[0], h: box[3] - box[1], rotate: pageRotate(doc, pageMap) };
}

/** Every page's box, each distinct box once, as steps of SLICE_OBJECTS pages; null with no page. */
export function* pageBoxSteps(doc: PdfDoc): Generator<void, PageBoxes | null> {
  if (!doc.pageCount) return null;
  const boxes: PageBox[] = [];
  const key = new Map<string, number>();
  const ofPage: (number | null)[] = [];
  for (let idx = 0; idx < doc.pageCount; idx++) {
    if (idx && idx % SLICE_OBJECTS === 0) yield;
    let b: PageBox | null = null;
    try {
      b = pageBoxOf(doc, doc.pageDict(idx));
    } catch (e) {
      if (e !== WORK_SPENT) throw e;
    }
    if (!b) {
      ofPage.push(null);
      continue;
    }
    const k = JSON.stringify(b);
    let at = key.get(k);
    if (at === undefined) {
      at = boxes.length;
      key.set(k, at);
      boxes.push(b);
    }
    ofPage.push(at);
  }
  return { boxes, ofPage };
}

/** Every page's box, read in one go. */
export function pageBoxes(doc: PdfDoc): PageBoxes | null {
  const steps = pageBoxSteps(doc);
  for (let r = steps.next(); ; r = steps.next()) if (r.done) return r.value;
}

/** A six-number matrix, or null. */
export function matrixOf(doc: PdfDoc, v: Obj | undefined): number[] | null {
  const a = doc.resolve(v);
  if (!isArr(a) || a.items.length !== 6) return null;
  const n = a.items.map((x) => doc.resolve(x));
  return n.every((x): x is number => typeof x === "number" && Number.isFinite(x)) ? n : null;
}

/** A page's content: its streams decoded under one shared page ceiling and joined by a line feed, and each part that
 *  could not be read (a stream that would not decode, a `/Contents` entry that is no stream). A page with no
 *  `/Contents` is blank and names nothing; one over the ceiling is stated with its size, nothing of it held. */
export interface PageContent {
  readonly data: Uint8Array;
  readonly unread: readonly ("content-stream-undecodable" | "content-stream-unresolvable")[];
  readonly over?: { readonly size: number; readonly bound: number };
}

export async function pageContent(doc: PdfDoc, pageMap: PdfDictMap): Promise<PageContent> {
  const unread: ("content-stream-undecodable" | "content-stream-unresolvable")[] = [];
  if (pageMap.Contents === undefined || pageMap.Contents === null) return { data: new Uint8Array(0), unread };
  const c = doc.resolve(pageMap.Contents);
  if (c === null) return { data: new Uint8Array(0), unread: ["content-stream-unresolvable"] };
  const streams = isArr(c) ? c.items.map((x) => doc.resolve(x)) : [c];
  const parts: Uint8Array[] = [];
  const bound = getBound("page_content");
  let total = 0;
  for (const st of streams) {
    if (!isStream(st)) {
      unread.push("content-stream-unresolvable");
      continue;
    }
    const got = await doc.decode(st, "page_content", bound - total);
    if (got.data === null && got.over)
      return { data: new Uint8Array(0), unread: [], over: { size: total + got.over.size, bound } };
    if (got.data) {
      total += got.data.length;
      if (total > bound) return { data: new Uint8Array(0), unread: [], over: { size: total, bound } };
      parts.push(got.data);
    } else {
      doc.note("content-stream-undecodable", false);
      unread.push("content-stream-undecodable");
    }
  }
  if (parts.length === 1) return { data: parts[0]!, unread };
  const joined: Uint8Array[] = [];
  parts.forEach((part, i) => {
    if (i) joined.push(Uint8Array.of(0x0a));
    joined.push(part);
  });
  return { data: concat(joined), unread };
}

/** A page's content streams decoded and joined, or which failed: null data when one would not decode or passed the
 *  page ceiling (`over`). A `/Contents` entry that is no stream is skipped. */
export async function decodeContentStreams(
  doc: PdfDoc,
  contents: Obj | undefined,
): Promise<{ readonly data: Uint8Array | null; readonly over?: true }> {
  const c = doc.resolve(contents);
  if (c === null) return { data: new Uint8Array(0) };
  const streams = isArr(c) ? c.items.map((x) => doc.resolve(x)) : [c];
  const parts: Uint8Array[] = [];
  const bound = getBound("page_content");
  let total = 0;
  for (const st of streams) {
    if (!isStream(st)) continue;
    const got = await doc.decode(st, "page_content", bound - total);
    if (got.data === null && got.over) return { data: null, over: true };
    if (!got.data) return { data: null };
    total += got.data.length;
    if (total > bound) return { data: null, over: true };
    parts.push(got.data);
  }
  const joined: Uint8Array[] = [];
  parts.forEach((part, i) => {
    if (i) joined.push(Uint8Array.of(0x0a));
    joined.push(part);
  });
  return { data: concat(joined) };
}

/** Whether a page shows text anywhere it paints, its forms included to FORM_DEPTH_LIMIT and never re-entered: true the
 *  moment a text-showing operator runs, false only when every stream and form was read and none ran, null when a part
 *  could not be read before text was found. Inline-image data is skipped, so samples spelling `Tj` are not text. */
// canon:vv43kp — A page has a text layer when something on it shows text
export async function showsText(doc: PdfDoc, pageMap: PdfDictMap | null): Promise<boolean | null> {
  if (!pageMap) return null;
  const top = await decodeContentStreams(doc, pageMap.Contents);
  if (top.data === null) return null;
  let unread = false;
  // What the page expands to, each form counted every time it is entered, is held to the page ceiling; past it, the
  // rest is unread.
  const bound = getBound("page_content");
  let expanded = top.data.length;
  const formData = new Map<number, Uint8Array | null>();
  let held = 0;
  const walk = async (
    content: Uint8Array,
    resources: PdfDictMap | null,
    depth: number,
    chain: readonly number[],
  ): Promise<boolean> => {
    doc.objs.spendStream(content.length * TOKENIZE_COST);
    const xobjects = resources ? doc.dictOf(resources.XObject) : null;
    let lastName: string | null = null;
    for (const tk of tokenize(content, true)) {
      if (tk.t === "name") {
        lastName = tk.v;
        continue;
      }
      if (tk.t !== "op") continue;
      if (TEXT_SHOWING.has(tk.v)) return true;
      if (tk.v !== "Do") continue;
      const ref = lastName !== null && xobjects ? xobjects[lastName] : undefined;
      const st = ref !== undefined ? doc.resolve(ref) : null;
      if (!isStream(st)) {
        unread = true;
        continue;
      }
      if (nameOfIn(doc, st.dict.Subtype) !== "Form") continue;
      const key = isRef(ref) ? ref.n : null;
      if (depth >= FORM_DEPTH_LIMIT || (key !== null && chain.includes(key))) {
        unread = true;
        continue;
      }
      let data = key !== null ? formData.get(key) : undefined;
      if (data === undefined) {
        data = await doc.streamDecoded(st);
        const size = data?.length ?? 0;
        if (key !== null && held + size <= bound) {
          formData.set(key, data);
          held += size;
        }
      }
      if (!data) {
        unread = true;
        continue;
      }
      expanded += data.length;
      if (expanded > bound) {
        unread = true;
        return false;
      }
      const entered = scope.enter(st);
      if (entered === null) {
        unread = true;
        continue;
      }
      if (await walk(data, entered.resources ?? resources, depth + 1, key !== null ? [...chain, key] : chain))
        return true;
      scope.leave(entered.held);
    }
    return false;
  };
  const own = pageResources(doc, pageMap);
  const scope = new Scope(doc, pageMap, own, ["XObject"]);
  if (await walk(top.data, own, 0, [])) return true;
  return unread ? null : false;
}

export async function pageShowsText(doc: PdfDocument, pageIndex: number): Promise<boolean | null> {
  const d = own(doc);
  if (!d) return null;
  try {
    return await showsText(d.within(), d.pageDict(pageIndex));
  } catch {
    return null;
  }
}
