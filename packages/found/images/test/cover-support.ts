// Reading a covered or stripped answer back, independently of the code under test where it can be: a JPEG answer is
// decoded by this package's JPEG decoder (itself checked against libjpeg-turbo in codecs.test.ts), a PNG answer by
// node's zlib and the PNG standard's unfiltering, here; each is turned as its own EXIF orientation says, as the
// reference (`ImageOps.exif_transpose`) turned the original. And small hostile images built byte by byte.

import { createHash } from "node:crypto";
import { crc32, inflateSync } from "node:zlib";
import * as I from "../contract.ts";
import { fixtureBytes, fixtureJson } from "./support.ts";

export const fixture = (name: string): Uint8Array => fixtureBytes(`cover/${name}`);

export type CoverCase = {
  file: string;
  areas: [number, number, number, number][];
  format: "jpeg" | "png";
  width: number;
  height: number;
  covered: number;
  cover_rects: [number, number, number, number][];
  bleed: number;
  cover: number[];
  outside_sha256: string;
};
export const CASES = fixtureJson<{ cases: CoverCase[]; refusals: { file: string; code: string; areas: number[][] }[] }>(
  "cover/cases.json",
);

/** An old code as this package's. */
export const codeOf = (old: string): string => old.toLowerCase().replace(/_/g, "-");

export type Segment = { marker: number; body: Uint8Array };

/** Every segment of a JPEG answer up to its scan, the restart markers in the scan, and what follows EOI. */
export function jpegSegments(d: Uint8Array): { segs: Segment[]; rst: number[]; after: Uint8Array } {
  if (d[0] !== 0xff || d[1] !== 0xd8) throw new Error("no SOI");
  const segs: Segment[] = [];
  let p = 2;
  for (;;) {
    if (d[p] !== 0xff) throw new Error("no marker");
    const m = d[p + 1]!;
    const len = (d[p + 2]! << 8) | d[p + 3]!;
    segs.push({ marker: m, body: d.subarray(p + 4, p + 2 + len) });
    p += 2 + len;
    if (m === 0xda) break;
  }
  const rst: number[] = [];
  for (; p < d.length - 1; p++) {
    if (d[p] !== 0xff) continue;
    const n = d[p + 1]!;
    if (n === 0) {
      p++;
      continue;
    }
    if (n >= 0xd0 && n <= 0xd7) {
      rst.push(n - 0xd0);
      p++;
      continue;
    }
    if (n === 0xd9) return { segs, rst, after: d.subarray(p + 2) };
    throw new Error("marker inside the scan");
  }
  throw new Error("no EOI");
}

/** Every chunk of a PNG, then what follows IEND. */
export function pngChunks(d: Uint8Array): { chunks: { type: string; body: Uint8Array }[]; after: Uint8Array } {
  const chunks: { type: string; body: Uint8Array }[] = [];
  let p = 8;
  for (;;) {
    const len = new DataView(d.buffer, d.byteOffset + p).getUint32(0);
    const type = String.fromCharCode(...d.subarray(p + 4, p + 8));
    chunks.push({ type, body: d.subarray(p + 8, p + 8 + len) });
    p += 12 + len;
    if (type === "IEND") return { chunks, after: d.subarray(p) };
  }
}

/** Every tag of an EXIF TIFF block's IFD0 (its first value), and its next-IFD offset. */
export function tiffIfd0(t: Uint8Array): {
  tags: Record<number, { type: number; count: number; value: number }>;
  next: number;
} {
  const le = t[0] === 0x49;
  const dv = new DataView(t.buffer, t.byteOffset, t.length);
  const u16 = (p: number) => dv.getUint16(p, le);
  const u32 = (p: number) => dv.getUint32(p, le);
  const at = u32(4);
  const n = u16(at);
  const tags: Record<number, { type: number; count: number; value: number }> = {};
  for (let i = 0; i < n; i++) {
    const e = at + 2 + 12 * i;
    tags[u16(e)] = { type: u16(e + 2), count: u32(e + 4), value: u16(e + 8) };
  }
  return { tags, next: u32(at + 2 + 12 * n) };
}

const STORED: Readonly<Record<number, (dx: number, dy: number, W: number, H: number) => [number, number]>> = {
  2: (dx, dy, W) => [W - 1 - dx, dy],
  3: (dx, dy, W, H) => [W - 1 - dx, H - 1 - dy],
  4: (dx, dy, _W, H) => [dx, H - 1 - dy],
  5: (dx, dy) => [dy, dx],
  6: (dx, dy, _W, H) => [dy, H - 1 - dx],
  7: (dx, dy, W, H) => [W - 1 - dy, H - 1 - dx],
  8: (dx, dy, W) => [W - 1 - dy, dx],
};

function orient(samples: Uint8Array, W: number, H: number, n: number, o: number) {
  const f = STORED[o];
  if (!f) return { samples, width: W, height: H };
  const [DW, DH] = o >= 5 ? [H, W] : [W, H];
  const out = new Uint8Array(samples.length);
  for (let dy = 0; dy < DH; dy++)
    for (let dx = 0; dx < DW; dx++) {
      const [sx, sy] = f(dx, dy, W, H);
      for (let k = 0; k < n; k++) out[(dy * DW + dx) * n + k] = samples[(sy * W + sx) * n + k]!;
    }
  return { samples: out, width: DW, height: DH };
}

export type Decoded = { samples: Uint8Array; width: number; height: number; comps: number };

/** A JPEG answer decoded and turned upright. */
export function decodeJpegAnswer(d: Uint8Array): Decoded {
  const o = I.decodeJpeg(d);
  if (!o.ok) throw new Error(`the answer does not decode: ${o.code}`);
  const app1 = jpegSegments(d).segs.find((s) => s.marker === 0xe1);
  const or = app1 ? (tiffIfd0(app1.body.subarray(6)).tags[0x0112]?.value ?? 1) : 1;
  return { ...orient(o.samples, o.width, o.height, o.comps, or), comps: o.comps };
}

/** A PNG answer (8-bit, non-interlaced) decoded to RGBA and turned upright. */
export function decodePngAnswer(d: Uint8Array): Decoded {
  const { chunks } = pngChunks(d);
  const ih = chunks[0]!.body;
  const dv = new DataView(ih.buffer, ih.byteOffset);
  const W = dv.getUint32(0);
  const H = dv.getUint32(4);
  const ct = ih[9]!;
  const bpp = ({ 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 } as Record<number, number>)[ct]!;
  const stride = W * bpp;
  const raw = inflateSync(Buffer.concat(chunks.filter((c) => c.type === "IDAT").map((c) => c.body)));
  const plte = chunks.find((c) => c.type === "PLTE")?.body;
  const trns = chunks.find((c) => c.type === "tRNS")?.body;
  const exif = chunks.find((c) => c.type === "eXIf");
  const rgba = new Uint8Array(W * H * 4);
  let prev = new Uint8Array(stride);
  for (let y = 0; y < H; y++) {
    const t = raw[y * (stride + 1)]!;
    const row = Uint8Array.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? row[i - bpp]! : 0;
      const b = prev[i]!;
      const c = i >= bpp ? prev[i - bpp]! : 0;
      const p = a + b - c;
      const pa = Math.abs(p - a);
      const pb = Math.abs(p - b);
      const pc = Math.abs(p - c);
      row[i] = (row[i]! + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][t]!) & 255;
    }
    for (let x = 0; x < W; x++) {
      const o = (y * W + x) * 4;
      const s = x * bpp;
      let px: number[];
      if (ct === 6) px = [row[s]!, row[s + 1]!, row[s + 2]!, row[s + 3]!];
      else if (ct === 4) px = [row[s]!, row[s]!, row[s]!, row[s + 1]!];
      else if (ct === 2) px = [row[s]!, row[s + 1]!, row[s + 2]!, 255];
      else if (ct === 0) px = [row[s]!, row[s]!, row[s]!, 255];
      else {
        const i = row[s]!;
        px = [plte![3 * i]!, plte![3 * i + 1]!, plte![3 * i + 2]!, trns && i < trns.length ? trns[i]! : 255];
      }
      rgba.set(px, o);
    }
    prev = row;
  }
  const or = exif ? (tiffIfd0(exif.body).tags[0x0112]?.value ?? 1) : 1;
  return { ...orient(rgba, W, H, 4, or), comps: 4 };
}

/** The reference's comparison: the decode with every pixel the cover may change (each rectangle grown by the chroma
 *  bleed) zeroed and hashed; and whether each pixel inside every rectangle (shrunk by it) is the cover colour. */
export function judge(img: Decoded, c: CoverCase) {
  const { samples, width, height, comps } = img;
  const g = c.bleed;
  const a = Uint8Array.from(samples);
  let inside = 0;
  let wrong = 0;
  for (const [x0, y0, x1, y1] of c.cover_rects) {
    for (let y = Math.max(0, y0 - g); y < Math.min(height, y1 + g); y++)
      for (let x = Math.max(0, x0 - g); x < Math.min(width, x1 + g); x++) {
        const o = (y * width + x) * comps;
        if (y >= y0 + g && y < y1 - g && x >= x0 + g && x < x1 - g) {
          inside++;
          for (let k = 0; k < comps; k++)
            if (samples[o + k] !== c.cover[k]) {
              wrong++;
              break;
            }
        }
        a.fill(0, o, o + comps);
      }
  }
  return { width, height, outside_sha256: createHash("sha256").update(a).digest("hex"), inside, wrong };
}

const SIG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const be32 = (v: number) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];

/** One PNG chunk: length, type, body, CRC. */
export function pngChunk(type: string, body: number[] = []): number[] {
  const b = Uint8Array.from([...[...type].map((c) => c.charCodeAt(0)), ...body]);
  return [...be32(body.length), ...b, ...be32(crc32(b))];
}
const ihdr = (w: number, h: number, ct = 6, depth = 8) =>
  pngChunk("IHDR", [...be32(w), ...be32(h), depth, ct, 0, 0, 0]);

/** A PNG declaring `w` x `h` of colour type `ct`, holding one tiny IDAT. */
export const pngDeclaring = (w: number, h: number, ct = 6, depth = 8): Uint8Array =>
  Uint8Array.from([
    ...SIG,
    ...ihdr(w, h, ct, depth),
    ...pngChunk("IDAT", [0x78, 0x9c, 3, 0, 0, 0, 0, 1]),
    ...pngChunk("IEND"),
  ]);

/** A 1 x 1 grey PNG of `n` chunks: IHDR, `n - 2` empty IDATs, IEND. */
export function pngOfChunks(n: number): Uint8Array {
  const idat = pngChunk("IDAT");
  const out = new Uint8Array(8 + 25 + 12 + (n - 2) * 12);
  let o = 0;
  const put = (a: ArrayLike<number>) => {
    out.set(a, o);
    o += a.length;
  };
  put(SIG);
  put(ihdr(1, 1, 0));
  for (let i = 0; i < n - 2; i++) put(idat);
  put(pngChunk("IEND"));
  return out;
}

/** A JPEG of SOI, `n` two-byte markers (TEM), EOI. */
export function jpegOfMarkers(n: number): Uint8Array {
  const out = new Uint8Array(4 + 2 * n).fill(0xff);
  out[1] = 0xd8;
  for (let i = 0; i < n; i++) out[2 + 2 * i + 1] = 0x01;
  out[out.length - 1] = 0xd9;
  return out;
}

/** A JP2 file of its signature, an ftyp and `n` empty `free` boxes. */
export function jp2OfBoxes(n: number): Uint8Array {
  const head = [
    0,
    0,
    0,
    12,
    0x6a,
    0x50,
    0x20,
    0x20,
    0x0d,
    0x0a,
    0x87,
    0x0a,
    ...be32(20),
    0x66,
    0x74,
    0x79,
    0x70,
    0x6a,
    0x70,
    0x32,
    0x20,
    0,
    0,
    0,
    0,
    0x6a,
    0x70,
    0x32,
    0x20,
  ];
  const out = new Uint8Array(head.length + 8 * n);
  out.set(head);
  for (let i = 0; i < n; i++) out.set([0, 0, 0, 8, 0x66, 0x72, 0x65, 0x65], head.length + 8 * i);
  return out;
}

/** A J2K codestream of SOC, SIZ and `n` bare COM markers. */
export function j2kOfMarkers(n: number): Uint8Array {
  const head = [0xff, 0x4f, 0xff, 0x51, 0, 2];
  const out = new Uint8Array(head.length + 4 * n);
  out.set(head);
  for (let i = 0; i < n; i++) out.set([0xff, 0x64, 0, 2], head.length + 4 * i);
  return out;
}
