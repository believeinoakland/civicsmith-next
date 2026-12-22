// The areas, from the picture as displayed to the pixels as stored, and the one EXIF field a covered or stripped copy
// keeps. An area `[x0, y0, x1, y1]` is a half-open rectangle in the pixels a viewer sees: the stored raster with its
// EXIF orientation applied. The cover is laid on the stored raster, so each area is mapped back through the
// orientation, clipped, and only then snapped by the format's own code to whole blocks or pixels.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { Area } from "../../contract.ts";
import { refused, refusedAt, tooLarge } from "../refusal.ts";

/** The largest photo covered or stripped, in bytes. */
export const COVER_MAX_BYTES = boundOf("image", "cover_bytes");
/** The most pixels a photo may declare: a small file can declare a huge image, and the cover's time grows with it. */
export const COVER_MAX_PIXELS = boundOf("image", "pixels");
const COVER_MAX_STRIDE = boundOf("image", "row_stride");
const COVER_MAX_CHUNKS = boundOf("image", "chunks");

/** The most areas one photo's cover takes: far more than a member marks, and few enough that the cover's work, the
 *  bands of rows times the areas, stays small for any photo within the pixels ceiling. */
export const COVER_MAX_AREAS = 1024;

/** The areas' count and shape, checked before any byte is read. */
export function checkAreas(areas: unknown): asserts areas is readonly Area[] {
  if (!Array.isArray(areas)) throw refusedAt("area-malformed", "areas-not-a-list");
  if (areas.length > COVER_MAX_AREAS)
    throw refused("too-many-areas", {
      detail: "areas-count",
      size: areas.length,
      bound: COVER_MAX_AREAS,
      facts: { areas: areas.length },
    });
  areas.forEach((a: unknown, i) => {
    const ok =
      Array.isArray(a) &&
      a.length === 4 &&
      a.every((v) => Number.isSafeInteger(v)) &&
      (a[0] as number) < (a[2] as number) &&
      (a[1] as number) < (a[3] as number);
    if (!ok) throw refusedAt("area-malformed", "area-not-four-ordered-integers", { area: i });
  });
}

/** A photo declaring more than `max` pixels, refused from its header alone. */
export function checkPixels(w: number, h: number, max: number): void {
  if (w * h > max)
    throw refused("photo-too-large", {
      detail: "declared-pixels",
      key: "limit.image.pixels",
      size: w * h,
      bound: max,
      facts: { width: w, height: h },
    });
}

/** A PNG whose declared row is over the ceiling, refused before a buffer is sized. */
export function checkStride(stride: number): void {
  if (stride > COVER_MAX_STRIDE) throw tooLarge(["image", "row_stride"], stride, "row-stride");
}

/** An image holding more chunks, markers or boxes than the ceiling; `count` is the number reached when the walk
 *  stopped. */
export function checkCount(count: number, unit: string): void {
  if (count > COVER_MAX_CHUNKS) throw tooLarge(["image", "chunks"], count, "chunks", { unit });
}

/** The displayed size of a stored `w` x `h` raster under EXIF orientation `o`. */
export const displayedSize = (w: number, h: number, o: number): [number, number] => (o >= 5 ? [h, w] : [w, h]);

// A displayed pixel back to its stored pixel (EXIF 2.32, Orientation).
function toStored(dx: number, dy: number, W: number, H: number, o: number): [number, number] {
  switch (o) {
    case 2:
      return [W - 1 - dx, dy];
    case 3:
      return [W - 1 - dx, H - 1 - dy];
    case 4:
      return [dx, H - 1 - dy];
    case 5:
      return [dy, dx];
    case 6:
      return [dy, H - 1 - dx];
    case 7:
      return [W - 1 - dy, H - 1 - dx];
    case 8:
      return [W - 1 - dy, dx];
    default:
      return [dx, dy];
  }
}

/** Each area as a half-open rectangle of the stored raster, clipped to it; an area wholly outside the displayed
 *  picture is refused. */
export function storedRects(
  areas: readonly Area[],
  W: number,
  H: number,
  o: number,
): [number, number, number, number][] {
  const [DW, DH] = displayedSize(W, H, o);
  return areas.map((a, i) => {
    const [x0, y0, x1, y1] = a;
    if (x1 <= 0 || y1 <= 0 || x0 >= DW || y0 >= DH)
      throw refusedAt("area-outside", "area-outside-picture", { area: i, width: DW, height: DH });
    const cx0 = Math.max(0, x0);
    const cy0 = Math.max(0, y0);
    const cx1 = Math.min(DW, x1);
    const cy1 = Math.min(DH, y1);
    const [ax, ay] = toStored(cx0, cy0, W, H, o);
    const [bx, by] = toStored(cx1 - 1, cy1 - 1, W, H, o);
    return [Math.min(ax, bx), Math.min(ay, by), Math.max(ax, bx) + 1, Math.max(ay, by) + 1];
  });
}

/** The covered spans of each row of cells, from half-open rectangles `[x0, y0, x1, y1]` of cells: the rows are cut
 *  into bands at every rectangle's top and bottom, and each band's spans are merged once, so the work is the bands
 *  times the rectangles, never the rows times the rectangles. Rows outside every band have no spans. */
export function rowSpans(
  rects: readonly (readonly [number, number, number, number])[],
): (y: number) => [number, number][] {
  const edges = [...new Set(rects.flatMap((r) => [r[1], r[3]]))].sort((p, q) => p - q);
  const bands = edges.slice(0, -1).map((y0, i) => ({
    y0,
    y1: edges[i + 1]!,
    spans: mergeSpans(rects.filter((r) => r[1] <= y0 && y0 < r[3]).map((r): [number, number] => [r[0], r[2]])),
  }));
  return (y) => {
    let lo = 0;
    let hi = bands.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const band = bands[mid]!;
      if (y < band.y0) hi = mid - 1;
      else if (y >= band.y1) lo = mid + 1;
      else return band.spans;
    }
    return [];
  };
}

/** The union of spans `[c0, c1)` in one row of cells, sorted and merged. */
export function mergeSpans(spans: [number, number][]): [number, number][] {
  if (spans.length < 2) return spans;
  spans.sort((p, q) => p[0] - q[0]);
  const out: [number, number][] = [[spans[0]![0], spans[0]![1]]];
  for (let i = 1; i < spans.length; i++) {
    const last = out[out.length - 1]!;
    const s = spans[i]!;
    if (s[0] <= last[1]) last[1] = Math.max(last[1], s[1]);
    else out.push([s[0], s[1]]);
  }
  return out;
}

/** A TIFF structure holding one IFD with Orientation alone and no next IFD (so no thumbnail): 26 bytes. */
export function orientationTiff(o: number): Uint8Array {
  return Uint8Array.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
}
