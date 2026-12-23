// A picture file (a JPEG or PNG a member uploaded, a photographed page) as upright PNG pixels small enough to send
// on. The file's own bytes are never handed on: a picture is always decoded, turned, reduced and re-encoded here, so
// a PNG's text chunks or a JPEG's EXIF block never pass. Every step is Pillow's own (`ImageOps.exif_transpose`,
// `convert("L")`, `reduce(k)`), so an independent reader reproduces `pixelsSha256`.
//
// A 48-megapixel colour photo is 145 MB of samples, more than an isolate holds, so a JPEG is decoded while it is
// reduced: each strip of rows the decoder hands over is summed into the band of boxes it falls in, and only the small
// picture is kept. Its full frame is judged from the header against the picture-source ceiling, the reduced one
// against the picture-frame ceiling. A PNG is decoded whole, so its full frame is judged against the picture-frame
// ceiling.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PictureOptions, PicturePixels, PixelsRefusal, Prepared, UprightRows } from "../../contract.ts";
import { sha256Hex } from "../bytes.ts";
import { decodeJpegRows, readJpegHeader } from "../codecs/dct.ts";
import { decodePng, decodePngRows } from "../codecs/png.ts";
import { jpegOrientation } from "../exif.ts";
import { Refused } from "../refusal.ts";
import { encodePng8 } from "./encode.ts";
import { fromCodec, refuse } from "./page.ts";
import { preparePicture } from "./prepare.ts";

const PICTURE_FRAME_MAX = boundOf("image", "picture_frame");
const PICTURE_SOURCE_MAX = boundOf("image", "picture_source");
const EDGE_MAX = boundOf("image", "edge");

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

// The picture's format from its first bytes, or null.
function sniff(b: Uint8Array): "jpeg" | "png" | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (b.length >= 8 && PNG_SIGNATURE.every((v, i) => b[i] === v)) return "png";
  return null;
}

// A PNG's IHDR: its size and the channels its colour type declares (a palette counts as the three it expands to);
// null when the first chunk is not a well-formed IHDR, which the decoder then refuses.
const PNG_CHANNELS: Readonly<Record<number, number>> = { 0: 1, 2: 3, 3: 3, 4: 2, 6: 4 };
function pngHeader(b: Uint8Array): { width: number; height: number; comps: number } | null {
  if (b.length < 33) return null;
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (dv.getUint32(8) !== 13 || String.fromCharCode(b[12]!, b[13]!, b[14]!, b[15]!) !== "IHDR") return null;
  const comps = PNG_CHANNELS[b[25]!];
  return comps ? { width: dv.getUint32(16), height: dv.getUint32(20), comps } : null;
}

// Each orientation as a map from the source's axes to the picture's: whether x becomes X, and whether x and y run
// backwards. 1 as stored; 2 mirror; 3 turn 180; 4 flip; 5 transpose; 6 turn 90 clockwise; 7 transverse; 8 turn 270.
const AXES: readonly (readonly [boolean, boolean, boolean])[] = [
  [true, false, false],
  [true, false, false],
  [true, true, false],
  [true, true, true],
  [true, false, true],
  [false, false, false],
  [false, false, true],
  [false, true, true],
  [false, true, false],
];

const matrixOf = (o: number): number[] => {
  const [xToX, xRev, yRev] = AXES[o]!;
  const sx = xRev ? -1 : 1,
    sy = yRev ? -1 : 1;
  return xToX ? [sx, 0, 0, sy] : [0, sy, sx, 0];
};
// The orientation that is `o` followed by a clockwise turn of `deg`: a clockwise quarter turn of a picture with y
// downwards is (x, y) -> (-y, x).
function turnedOrientation(o: number, deg: number): number {
  let m = matrixOf(o);
  for (let q = deg / 90; q > 0; q--) m = [-m[2]!, -m[3]!, m[0]!, m[1]!];
  for (let c = 1; c <= 8; c++) if (matrixOf(c).every((v, i) => v === m[i])) return c;
  throw new Error("no orientation for the turn");
}

const orientedSize = (w: number, h: number, o: number): [number, number] => (AXES[o]![0] ? [w, h] : [h, w]);

// The box each index along a source axis falls in, for factor k; run backwards, the partial box is at its near end,
// so it lies on the edge that becomes the picture's right or bottom, where Pillow's lies.
function boxMap(len: number, k: number, reversed: boolean): Int32Array {
  const m = new Int32Array(len);
  for (let i = 0; i < len; i++) m[i] = Math.floor((reversed ? len - 1 - i : i) / k);
  return m;
}

// Pillow's `division_UINT32(n, 8)`: 2^32 / (256 n) in single precision, truncated.
const multiplier = (n: number): number => Math.trunc(Math.fround(4294967296 / Math.fround(256 * n)));

// The smallest k with ceil(longEdge / k) at most maxEdge.
const reductionFor = (width: number, height: number, maxEdge: number): number =>
  Math.max(1, Math.ceil(Math.max(width, height) / maxEdge));

// Pillow's `convert("L")` (ITU-R 601-2 luma in its fixed point) and `reduce(k)` (a box average, a full box of k 2 or 4
// divided by a shift, any other by its fixed-point multiplier), over source rows arriving in order: only the band of
// boxes the current row falls in is held.
function reducer(w: number, h: number, comps: number, opts: { grey: boolean; orientation: number; k: number }) {
  const { grey, orientation, k } = opts;
  const [xToX, xRev, yRev] = AXES[orientation]!;
  const oc = grey && comps === 3 ? 1 : comps;
  const xBox = boxMap(w, k, xRev),
    yBox = boxMap(h, k, yRev);
  const nbx = Math.ceil(w / k),
    nby = Math.ceil(h / k);
  const W = xToX ? nbx : nby,
    H = xToX ? nby : nbx;
  const out = new Uint8Array(W * H * oc);
  const sums = new Float64Array(nbx * oc);
  const shift = k === 2 ? 2 : k === 4 ? 4 : 0;
  let band = -1,
    bandRows = 0,
    seen = 0;
  const flush = () => {
    const bh = bandRows;
    for (let bx = 0; bx < nbx; bx++) {
      const bw = Math.min(k, w - bx * k),
        n = bw * bh,
        amend = n >> 1;
      const mul = bw === k && bh === k && shift ? 0 : multiplier(n);
      const o = (xToX ? band * W + bx : bx * W + band) * oc;
      for (let c = 0; c < oc; c++) {
        const s = sums[bx * oc + c];
        out[o + c] = mul ? Math.floor(((s! + amend) * mul) / 16777216) : (s! + amend) >>> shift;
      }
    }
    sums.fill(0);
    bandRows = 0;
  };
  const toGrey = oc !== comps;
  return {
    rows(strip: Uint8Array, y0: number, count: number): void {
      if (y0 !== seen) throw new Error("rows out of order");
      const stride = w * comps;
      for (let r = 0; r < count; r++) {
        const b = yBox[y0 + r]!;
        if (b !== band) {
          if (band >= 0) flush();
          band = b;
        }
        bandRows++;
        let i = r * stride;
        if (toGrey) {
          for (let x = 0; x < w; x++, i += 3)
            sums[xBox[x]!]! += (strip[i]! * 19595 + strip[i + 1]! * 38470 + strip[i + 2]! * 7471 + 0x8000) >>> 16;
        } else if (oc === 1) {
          for (let x = 0; x < w; x++) sums[xBox[x]!]! += strip[i++]!;
        } else {
          for (let x = 0; x < w; x++) {
            const s = xBox[x]! * oc;
            for (let c = 0; c < oc; c++) sums[s + c]! += strip[i++]!;
          }
        }
      }
      seen += count;
    },
    done() {
      if (seen !== h) throw new Error("rows missing");
      flush();
      return { samples: out, width: W, height: H, comps: oc };
    },
  };
}

interface Source {
  readonly format: "jpeg" | "png";
  readonly width: number;
  readonly height: number;
  readonly comps: number;
}

// Either side of the header's frame against the edge ceiling.
function overEdge(s: Source): PixelsRefusal | null {
  const size = Math.max(s.width, s.height);
  return size > EDGE_MAX
    ? refuse("image-too-large", {
        page: 0,
        detail: "edge",
        key: "limit.image.edge",
        size,
        bound: EDGE_MAX,
        facts: { ...s },
      })
    : null;
}

// The frame's samples against a ceiling, before any decode.
function overBound(s: Source, k: number, name: "picture_frame" | "picture_source"): PixelsRefusal | null {
  const size = Math.ceil(s.width / k) * Math.ceil(s.height / k) * s.comps;
  const bound = name === "picture_frame" ? PICTURE_FRAME_MAX : PICTURE_SOURCE_MAX;
  return size > bound
    ? refuse("image-too-large", {
        page: 0,
        detail: name,
        key: `limit.image.${name}`,
        size,
        bound,
        facts: { ...s, reduced_by: k },
      })
    : null;
}

async function answer(
  r: { samples: Uint8Array; width: number; height: number; comps: number },
  source: Source,
  orientation: number,
  k: number,
  turn: number,
  prepare: boolean,
  maxEdge: number,
): Promise<PicturePixels> {
  let prepared: Prepared | undefined;
  if (prepare) {
    const p = preparePicture(r, maxEdge);
    prepared = p.prepared;
    r = p;
  }
  return {
    ok: true,
    page: 0,
    route: "decoded-picture",
    mediaType: "image/png",
    bytes: await encodePng8(r.samples, r.width, r.height, r.comps),
    width: r.width,
    height: r.height,
    upright: true,
    orientation,
    turnedDeg: turn,
    reducedBy: k,
    source,
    ...(prepared === undefined ? {} : { prepared }),
    pixelsSha256: await sha256Hex(r.samples),
  };
}

/** The contract's `picturePixels`. */
export async function picturePixels(
  bytes: Uint8Array,
  page: number,
  options: PictureOptions,
): Promise<PicturePixels | PixelsRefusal> {
  const maxEdge = options.maxEdge;
  if (!Number.isInteger(maxEdge) || maxEdge < 1) throw new TypeError("maxEdge must be a positive integer");
  // The preparation works on grey.
  const prepare = options.prepare === true;
  const grey = prepare || options.grey === true;
  const turn = options.turn === 90 || options.turn === 180 || options.turn === 270 ? options.turn : 0;
  const b = bytes instanceof Uint8Array ? bytes : null;
  const format = b && sniff(b);
  if (!b || !format) return refuse("not-a-picture");
  if (page !== 0) return refuse("no-such-page", { page, facts: { page_count: 1 } });

  if (format === "jpeg") {
    let comps: number;
    let width: number;
    let height: number;
    try {
      const h = readJpegHeader(b);
      ({ width, height } = h.frame);
      comps = h.frame.comps.length;
    } catch (e) {
      if (e instanceof Refused) return fromCodec(e.refusal, { page: 0 });
      throw e;
    }
    const source: Source = { format, width, height, comps };
    const orientation = jpegOrientation(b);
    const applied = turnedOrientation(orientation, turn);
    const k = reductionFor(...orientedSize(width, height, applied), maxEdge);
    const tooBig = overEdge(source) ?? overBound(source, 1, "picture_source") ?? overBound(source, k, "picture_frame");
    if (tooBig) return tooBig;
    const red = reducer(width, height, comps, { grey, orientation: applied, k });
    try {
      decodeJpegRows(b, (rows, y0, count) => red.rows(rows, y0, count));
    } catch (e) {
      if (e instanceof Refused) return fromCodec(e.refusal, { page: 0 });
      throw e;
    }
    return answer(red.done(), source, orientation, k, turn, prepare, maxEdge);
  }

  // A PNG is decoded whole and judged on its full frame. It is never turned by its own data, its eXIf left unapplied
  // (the old `pdf-pixels` R43, Bob's ruling K4831 (10)); only the caller's `turn` turns it.
  const hd = pngHeader(b);
  if (hd) {
    const pre: Source = { format, ...hd };
    const tooBig = overEdge(pre) ?? overBound(pre, 1, "picture_frame");
    if (tooBig) return tooBig;
  }
  const pic = await decodePng(b);
  if (!pic.ok) return fromCodec(pic, { page: 0 });
  const source: Source = hd ? { format, ...hd } : { format, width: pic.width, height: pic.height, comps: pic.comps };
  const applied = turnedOrientation(1, turn);
  const k = reductionFor(...orientedSize(pic.width, pic.height, applied), maxEdge);
  const red = reducer(pic.width, pic.height, pic.comps, { grey, orientation: applied, k });
  red.rows(pic.samples, 0, pic.height);
  return answer(red.done(), source, 1, k, turn, prepare, maxEdge);
}

// ---- a picture of any size, by its rows ----

/** One pixel as red, green and blue, a grey one three times over, whatever it is copied from. */
function copyPixel(from: Uint8Array, i: number, comps: number, to: Uint8Array, o: number): void {
  to[o] = from[i]!;
  to[o + 1] = from[comps === 1 ? i : i + 1]!;
  to[o + 2] = from[comps === 1 ? i : i + 2]!;
}

// A JPEG's rows come from its top as it is stored, so one that is only mirrored is handed on as it is decoded. Of one
// that is turned, no row of the picture is whole before its last is decoded; so it is decoded once for each band of
// the picture's rows, and no more of it is held than one band.
function jpegRows(b: Uint8Array, take: UprightRows, bandMax: number): { width: number; height: number } {
  const { width: w, height: h, comps } = readJpegHeader(b).frame;
  const nc = comps.length;
  const [xToX, xRev, yRev] = AXES[jpegOrientation(b)]!;
  const [W, H] = xToX ? [w, h] : [h, w];
  const size = { width: W, height: H };
  const xAt = (x: number): number => (xRev ? w - 1 - x : x);
  if (xToX && !yRev) {
    decodeJpegRows(b, (rows, _, count) => {
      const out = new Uint8Array(w * count * 3);
      for (let i = 0; i < w * count; i++) {
        const x = i % w;
        copyPixel(rows, i * nc, nc, out, (i - x + xAt(x)) * 3);
      }
      take(out, size);
    });
    return size;
  }
  const high = Math.max(1, Math.floor(bandMax / (W * 3)));
  for (let top = 0; top < H; top += high) {
    const end = Math.min(H, top + high);
    const band = new Uint8Array(W * (end - top) * 3);
    // The stored columns that fall in the band, where columns become rows.
    const [from, to] = xToX ? [0, w] : xRev ? [w - end, w - top] : [top, end];
    decodeJpegRows(b, (rows, y0, count) => {
      for (let r = 0; r < count; r++) {
        const y = yRev ? h - 1 - (y0 + r) : y0 + r;
        if (xToX && (y < top || y >= end)) continue;
        for (let x = from; x < to; x++) {
          const at = xToX ? (y - top) * W + xAt(x) : (xAt(x) - top) * W + y;
          copyPixel(rows, (r * w + x) * nc, nc, band, at * 3);
        }
      }
    });
    take(band, size);
  }
  return size;
}

/** The contract's `uprightRows`; `bandMax` is the most bytes of a turned picture held at once. */
export async function uprightRows(
  bytes: Uint8Array,
  take: UprightRows,
  bandMax: number = PICTURE_FRAME_MAX,
): Promise<{ readonly ok: true; readonly width: number; readonly height: number } | PixelsRefusal> {
  const format = bytes instanceof Uint8Array ? sniff(bytes) : null;
  if (format === null) return refuse("not-a-picture");
  try {
    if (format === "jpeg") return { ok: true, ...jpegRows(bytes, take, bandMax) };
    const size = pngHeader(bytes) ?? { width: 0, height: 0 };
    const { width, height } = await decodePngRows(bytes, (row, comps) => {
      const out = new Uint8Array(size.width * 3);
      for (let x = 0; x < size.width; x++) copyPixel(row, x * comps, comps, out, x * 3);
      take(out, { width: size.width, height: size.height });
    });
    return { ok: true, width, height };
  } catch (e) {
    if (e instanceof Refused) return fromCodec(e.refusal, { page: 0 });
    throw e;
  }
}
