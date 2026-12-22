// The crop of a cited page image, a derived rendition for display: the evidence is the capture and the extent, and
// anyone holding them re-derives the crop. With no rasteriser, the crop of an image cited by page and rectangle is the
// image the page paints at exactly that rectangle, as the file stores it.

import type { ImageExtent } from "@civicsmith/found-passages";
import type { Crop, CropCode, CropRefusal, PaintedImage } from "../../contract.ts";
import { sha256Hex } from "../bytes.ts";
import { decodeImage } from "./page.ts";

// The PDF reader writes a placement's rectangle to a thousandth of a point.
const RECT_TOL = 0.001;

type Rect = readonly [number, number, number, number];

const sameRect = (a: Rect, b: Rect): boolean => a.every((v, i) => Math.abs(v - b[i]!) <= RECT_TOL);
const normRect = (r: Rect): Rect => [
  Math.min(r[0], r[2]),
  Math.min(r[1], r[3]),
  Math.max(r[0], r[2]),
  Math.max(r[1], r[3]),
];

const refuse = (code: CropCode, more: Omit<CropRefusal, "ok" | "code" | "derived"> = {}): CropRefusal => ({
  ok: false,
  derived: true,
  code,
  ...more,
});

/** The contract's `cropImage`. */
export async function cropImage(
  images: readonly PaintedImage[] | null,
  extent: ImageExtent,
): Promise<Crop | CropRefusal> {
  if (extent.page === undefined || extent.part !== undefined) return refuse("not-a-painted-image");
  const page = extent.page;
  const rect = extent.rect;
  // A page without a rectangle names no one image when it paints several; choosing one would invent the referent.
  if (!(Array.isArray(rect) && rect.length === 4 && rect.every((n) => typeof n === "number" && Number.isFinite(n))))
    return refuse("rect-required", { facts: { page } });
  if (images === null) return refuse("page-unwalkable", { facts: { page } });
  const want = normRect(rect);
  const hits = images.filter((im) => im.rect !== null && sameRect(normRect(im.rect), want));
  if (hits.length === 0) return refuse("no-image-at-rect", { facts: { page, painted: images.length } });
  if (hits.length > 1) return refuse("ambiguous-rect", { facts: { page, count: hits.length } });
  const hit = hits[0]!;
  if (hit.inline || !hit.stream) return refuse("inline-image", { facts: { page } });
  const out = await decodeImage(hit, 0, false);
  if (!("route" in out)) return refuse("decode-refused", { decoder: out, facts: { page } });
  // Upright only for a plain scale-and-translate with positive scales (a PDF commonly paints an image through a
  // negative y-scale) of samples the decoder reports upright; otherwise not known.
  const m = hit.ctm;
  const plain = m !== null && m.length >= 4 && m[1] === 0 && m[2] === 0 && m[0]! > 0 && m[3]! > 0;
  return {
    ok: true,
    derived: true,
    of: { page, rect: want },
    placement: { name: hit.name, filters: hit.filters },
    route: out.route,
    mediaType: out.mediaType,
    bytes: out.bytes,
    width: out.width,
    height: out.height,
    upright: plain && out.upright ? true : null,
    fileSha256: await sha256Hex(out.bytes),
    ...(out.pixelsSha256 === undefined ? {} : { pixelsSha256: out.pixelsSha256 }),
    ...(out.facts === undefined ? {} : { facts: out.facts }),
  };
}
