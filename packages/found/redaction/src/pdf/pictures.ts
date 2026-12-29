// A picture a page paints, with part of it taken out: the samples that fall in an area made one value, in the picture's
// own coding where that can be written, else as plain samples. And the check that they are, on the copy.

import {
  type ColourSpace,
  coverAreas,
  type DecodeParms,
  decodeJpeg,
  decodePng,
  imagePixels,
  type PaintedImage,
} from "@civicsmith/found-images";
import { isBlack } from "../black.ts";
import { latin1 } from "../platform.ts";
import { unproven } from "../refusal.ts";
import type { Area, Matrix } from "./content.ts";
import { compressed, copyOf, type Graph, isStream, name, nameOf, ref, type Stream } from "./graph.ts";

type Box = [number, number, number, number];

/** The part of a picture of `w` by `h` samples, from its top left, that the areas take, each widened to whole samples: with
 *  what is black beside words on their line. */
export function samplesIn(areas: readonly Area[], m: Matrix, w: number, h: number): Box[] {
  const det = m[0] * m[3] - m[1] * m[2];
  if (Math.abs(det) < 1e-12) return [[0, 0, w, h]];
  return areas.map(({ rect, line }) => {
    const [x0, y0, x1, y1] = line?.black ?? rect;
    const corners = [
      [x0, y0],
      [x1, y0],
      [x0, y1],
      [x1, y1],
    ].map(([x, y]) => {
      const [dx, dy] = [x! - m[4], y! - m[5]];
      return [((dx * m[3] - dy * m[2]) / det) * w, (1 - (dy * m[0] - dx * m[1]) / det) * h] as const;
    });
    const [xs, ys] = [corners.map((c) => c[0]), corners.map((c) => c[1])];
    const within = (n: number, most: number): number => Math.min(most, Math.max(0, n));
    return [
      within(Math.floor(Math.min(...xs) + 1e-6), w),
      within(Math.floor(Math.min(...ys) + 1e-6), h),
      within(Math.ceil(Math.max(...xs) - 1e-6), w),
      within(Math.ceil(Math.max(...ys) - 1e-6), h),
    ];
  });
}

const filtersOf = (g: Graph, s: Stream): string[] => {
  const f = g.get(s.dict.Filter);
  if (nameOf(f) !== null) return [nameOf(f)!];
  return (g.array(f) ?? []).map((x) => g.name(x) ?? "");
};

// How many samples a point of a colour space has, or null where it cannot be told.
function samplesOf(g: Graph, s: Stream): number | null {
  if (g.get(s.dict.ImageMask) === true) return 1;
  const v = g.get(s.dict.ColorSpace);
  const items = g.array(v);
  switch (nameOf(v) ?? g.name(items?.[0])) {
    case "DeviceGray":
    case "CalGray":
    case "Indexed":
    case "Separation":
    case "G":
      return 1;
    case "DeviceRGB":
    case "CalRGB":
    case "Lab":
      return 3;
    case "DeviceCMYK":
      return 4;
    case "ICCBased":
      return g.number(g.dict(items?.[1])?.N);
    case "DeviceN":
      return g.array(items?.[1])?.length ?? null;
    default:
      return null;
  }
}

// Makes the samples in the boxes nought.
function blank(d: Uint8Array, w: number, bits: number, boxes: readonly Box[]): void {
  const row = Math.ceil((w * bits) / 8);
  for (const [x0, y0, x1, y1] of boxes)
    for (let y = y0; y < y1; y++)
      for (let b = x0 * bits; b < x1 * bits; ) {
        const i = y * row + (b >> 3);
        if ((b & 7) === 0 && x1 * bits - b >= 8) {
          d[i] = 0;
          b += 8;
        } else {
          d[i] = d[i]! & ~(0x80 >> (b & 7));
          b++;
        }
      }
}

function isBlank(d: Uint8Array, w: number, bits: number, boxes: readonly Box[]): boolean {
  const row = Math.ceil((w * bits) / 8);
  for (const [x0, y0, x1, y1] of boxes)
    for (let y = y0; y < y1; y++)
      for (let b = x0 * bits; b < x1 * bits; b++) if (d[y * row + (b >> 3)]! & (0x80 >> (b & 7))) return false;
  return true;
}

const CODED = /^(?:DCTDecode|DCT|JPXDecode|CCITTFaxDecode|CCF|JBIG2Decode)$/;
const NOT_KEPT = ["Metadata", "Alternates", "OPI", "PieceInfo", "LastModified", "Thumb"];

/** Whether a picture's last filter, by its name, is a coding of points. */
export const isCoded = (filter: string): boolean => CODED.test(filter);

/** What a picture's points come to in bytes, uncoded, or null where that can't be told. */
export function bytesIn(g: Graph, s: Stream): number | null {
  const [w, h] = [g.number(s.dict.Width), g.number(s.dict.Height)];
  const mask = g.get(s.dict.ImageMask) === true;
  const [comps, bits] = [samplesOf(g, s), mask ? 1 : g.number(s.dict.BitsPerComponent)];
  if (w === null || h === null || w < 1 || h < 1 || comps === null || bits === null) return null;
  return Math.ceil((w * bits * comps) / 8) * h;
}

interface Shape {
  readonly w: number;
  readonly h: number;
  readonly comps: number | null;
  readonly bits: number;
  readonly filters: readonly string[];
}

function shapeOf(g: Graph, s: Stream): Shape {
  const [w, h] = [g.number(s.dict.Width) ?? 0, g.number(s.dict.Height) ?? 0];
  if (w < 1 || h < 1) throw unproven("picture_unread");
  const mask = g.get(s.dict.ImageMask) === true;
  return {
    w,
    h,
    comps: samplesOf(g, s),
    bits: mask ? 1 : (g.number(s.dict.BitsPerComponent) ?? 8),
    filters: filtersOf(g, s),
  };
}

/** A picture without the samples that fall in `areas`, and its masks without them too. */
export async function cutPicture(g: Graph, s: Stream, m: Matrix, areas: readonly Area[]): Promise<Stream> {
  const p = shapeOf(g, s);
  const boxes = samplesIn(areas, m, p.w, p.h);
  const d = copyOf(s.dict);
  for (const k of NOT_KEPT) delete d[k];
  for (const k of ["SMask", "Mask"]) {
    const mask = g.get(d[k]);
    if (isStream(mask)) d[k] = ref(g.add(await cutPicture(g, mask, m, areas)));
  }
  const coded = CODED.test(p.filters.at(-1) ?? "");
  if (!coded) {
    const plain = await g.plain(s);
    const bits = p.comps === null ? 0 : p.comps * p.bits;
    if (!plain || bits === 0 || plain.length < Math.ceil((p.w * bits) / 8) * p.h) throw unproven("picture_unread");
    const left = plain.slice(0, Math.ceil((p.w * bits) / 8) * p.h);
    blank(left, p.w, bits, boxes);
    return compressed(d, left);
  }
  const last = p.filters.at(-1)!;
  const raw = await g.coded(s);
  if (!raw) throw unproven("picture_unread");
  const jpeg = /^DCT/.test(last);
  // A page shows a JPEG as its points are stored, whatever way up its details say it is.
  if (jpeg && !latin1(raw, 0, Math.min(raw.length, 0x20000)).includes("Exif\0\0")) {
    const cut = await coverAreas(raw, boxes);
    if (cut.ok && cut.width === p.w && cut.height === p.h) {
      d.Filter = name(last);
      const parms = g.array(d.DecodeParms);
      if (parms) d.DecodeParms = parms.at(-1) ?? null;
      return { t: "stream", dict: d, raw: cut.bytes, from: null };
    }
  }
  const { samples, comps } = await samplesOfCoded(g, s, p, raw);
  for (const k of ["SMaskInData", ...(/JPX/.test(last) ? ["Decode"] : [])]) delete d[k];
  const oneBit = p.bits === 1 && comps === 1;
  if (!oneBit) {
    blank(samples, p.w, comps * 8, boxes);
    if (p.comps !== comps) d.ColorSpace = name(comps === 1 ? "DeviceGray" : "DeviceRGB");
    d.BitsPerComponent = 8;
    return compressed(d, samples);
  }
  const packed = new Uint8Array(Math.ceil(p.w / 8) * p.h);
  for (let y = 0; y < p.h; y++)
    for (let x = 0; x < p.w; x++)
      if (samples[y * p.w + x]! > 127) packed[y * Math.ceil(p.w / 8) + (x >> 3)]! |= 0x80 >> (x & 7);
  blank(packed, p.w, 1, boxes);
  return compressed(d, packed);
}

/** Refuses a picture in which anything is left where `areas` fall. */
export async function checkPicture(g: Graph, s: Stream, m: Matrix, areas: readonly Area[]): Promise<Stream> {
  const p = shapeOf(g, s);
  const boxes = samplesIn(areas, m, p.w, p.h);
  for (const k of ["SMask", "Mask"]) {
    const mask = g.get(s.dict[k]);
    if (isStream(mask)) await checkPicture(g, mask, m, areas);
  }
  let clean = false;
  if (CODED.test(p.filters.at(-1) ?? "")) {
    const read = decodeJpeg(s.raw);
    clean =
      read.ok &&
      read.width === p.w &&
      read.height === p.h &&
      boxes.every((b) => isBlack(read.samples, p.w, read.comps, b, true));
  } else {
    const plain = await g.plain(s);
    clean = plain !== null && p.comps !== null && isBlank(plain, p.w, p.comps * p.bits, boxes);
  }
  if (!clean) throw unproven("still_shown", areas[0]!.place);
  return s;
}

const GREY: ColourSpace = { kind: "name", name: "DeviceGray" };
const RGB: ColourSpace = { kind: "name", name: "DeviceRGB" };

// The samples of a coded picture as it stores them, a byte each, before any meaning its page gives them.
async function samplesOfCoded(
  g: Graph,
  s: Stream,
  p: Shape,
  raw: Uint8Array,
): Promise<{ samples: Uint8Array; comps: number }> {
  const all = g.array(s.dict.DecodeParms);
  const parms = g.dict(all ? all.at(-1) : s.dict.DecodeParms);
  const globals = g.get(parms?.JBIG2Globals);
  const number = (k: string): number | null => g.number(parms?.[k]);
  const flag = (k: string): boolean => g.get(parms?.[k]) === true;
  const stated: DecodeParms = {
    ...(number("K") === null ? {} : { k: number("K")! }),
    ...(number("Columns") === null ? {} : { columns: number("Columns")! }),
    ...(number("Rows") === null ? {} : { rows: number("Rows")! }),
    ...(number("ColorTransform") === null ? {} : { colorTransform: number("ColorTransform")! }),
    blackIs1: flag("BlackIs1"),
    encodedByteAlign: flag("EncodedByteAlign"),
  };
  const image: PaintedImage = {
    name: null,
    inline: false,
    rect: null,
    ctm: null,
    width: p.w,
    height: p.h,
    filters: [p.filters.at(-1)!],
    bitsPerComponent: p.bits,
    colorSpace: p.comps === null ? null : p.comps === 1 ? GREY : p.comps === 3 ? RGB : { kind: "other" },
    imageMask: false,
    decode: null,
    parms: stated,
    hasJbig2Globals: isStream(globals),
    hasSMask: false,
    hasMask: false,
    stream: {
      raw: () => raw,
      decoded: async () => null,
      inflated: async () => null,
      jbig2Globals: async () => (isStream(globals) ? await g.plain(globals) : null),
    },
  };
  const read = await imagePixels(image, { decodeDct: true });
  if (!read.ok) throw unproven("picture_unread");
  const pixels = await decodePng(read.bytes);
  if (!pixels.ok || pixels.width !== p.w || pixels.height !== p.h) throw unproven("picture_unread");
  return { samples: pixels.samples, comps: pixels.comps };
}
