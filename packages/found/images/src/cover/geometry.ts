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

/** The areas' shape, checked before any byte is read. */
export function checkAreas(areas: unknown): asserts areas is readonly Area[] {
  if (!Array.isArray(areas)) throw refusedAt("area-malformed", "areas-not-a-list");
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

/** The Orientation (1 to 8) in a TIFF-structured EXIF block (IFD0, tag 0x0112); 1 when absent or unreadable. */
export function orientationOf(t: Uint8Array | null): number {
  if (!t || t.length < 8) return 1;
  const le = t[0] === 0x49 && t[1] === 0x49;
  if (!le && !(t[0] === 0x4d && t[1] === 0x4d)) return 1;
  const u16 = (p: number): number => (p + 2 > t.length ? -1 : le ? t[p]! | (t[p + 1]! << 8) : (t[p]! << 8) | t[p + 1]!);
  const u32 = (p: number): number =>
    p + 4 > t.length
      ? -1
      : le
        ? (t[p]! | (t[p + 1]! << 8) | (t[p + 2]! << 16)) + t[p + 3]! * 0x1000000
        : t[p]! * 0x1000000 + ((t[p + 1]! << 16) | (t[p + 2]! << 8) | t[p + 3]!);
  if (u16(2) !== 42) return 1;
  const ifd = u32(4);
  const n = u16(ifd);
  if (ifd < 8 || n < 0) return 1;
  for (let i = 0; i < n; i++) {
    const e = ifd + 2 + 12 * i;
    if (e + 12 > t.length) return 1;
    if (u16(e) !== 0x0112) continue;
    if (u16(e + 2) !== 3 || u32(e + 4) !== 1) return 1;
    const v = u16(e + 8);
    return v >= 1 && v <= 8 ? v : 1;
  }
  return 1;
}

/** A TIFF structure holding one IFD with Orientation alone and no next IFD (so no thumbnail): 26 bytes. */
export function orientationTiff(o: number): Uint8Array {
  return Uint8Array.from([0x4d, 0x4d, 0, 42, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, o, 0, 0, 0, 0, 0, 0]);
}
