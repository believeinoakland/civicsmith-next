// Small images built in the test, for the cases no fixture holds: an EXIF Orientation stored as a LONG, a PNG with an
// eXIf chunk, a page of many areas. Each is built from its format's specification, not by this package.

import { crc32, deflateSync } from "node:zlib";

const be16 = (v: number): number[] => [(v >> 8) & 255, v & 255];
const be32 = (v: number): number[] => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];

/** A JPEG marker segment. */
export const segment = (m: number, body: readonly number[]): number[] => [0xff, m, ...be16(body.length + 2), ...body];

/** A baseline JPEG of `w` x `h`, one or three components, every block a DC difference of 0 and an EOB under one-bit
 *  codes, so every sample is 128; `app1` after its JFIF APP0. */
export function jpegOf(w: number, h: number, nc: 1 | 3, app1: readonly number[] = []): Uint8Array {
  const dqt = segment(0xdb, [0, ...new Array<number>(64).fill(1)]);
  const comps: number[] = [];
  for (let i = 0; i < nc; i++) comps.push(i + 1, 0x11, 0);
  const sof = segment(0xc0, [8, ...be16(h), ...be16(w), nc, ...comps]);
  const counts = [1, ...new Array<number>(15).fill(0)];
  const dht = segment(0xc4, [0x00, ...counts, 0, 0x10, ...counts, 0]);
  const sc: number[] = [];
  for (let i = 0; i < nc; i++) sc.push(i + 1, 0x00);
  const sos = segment(0xda, [nc, ...sc, 0, 63, 0]);
  const blocks = Math.ceil(w / 8) * Math.ceil(h / 8) * nc;
  const data = new Array<number>(Math.ceil((blocks * 2) / 8)).fill(0);
  const jfif = segment(0xe0, [0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  return Uint8Array.from([0xff, 0xd8, ...jfif, ...app1, ...dqt, ...sof, ...dht, ...sos, ...data, 0xff, 0xd9]);
}

/** A big-endian TIFF block whose IFD0 holds Orientation `o` stored as TIFF type `type` (3 SHORT, 4 LONG, 1 BYTE). */
export function orientationBlock(o: number, type: number): number[] {
  const value = type === 3 ? [...be16(o), 0, 0] : type === 1 ? [o, 0, 0, 0] : be32(o);
  return [0x4d, 0x4d, 0, 42, ...be32(8), ...be16(1), ...be16(0x0112), ...be16(type), ...be32(1), ...value, ...be32(0)];
}

/** An EXIF APP1 segment holding `tiff`. */
export const exifApp1 = (tiff: readonly number[]): number[] => segment(0xe1, [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff]);

/** A PNG chunk: length, type, body, CRC. */
export function chunk(type: string, body: ArrayLike<number> = []): number[] {
  const tb = Uint8Array.from([...[...type].map((c) => c.charCodeAt(0)), ...Array.from(body)]);
  return [...be32(body.length), ...tb, ...be32(crc32(tb))];
}

/** An 8-bit PNG of colour type `ct` whose pixel (x, y) is `fill(x, y)` in every channel; `before` and `after` are
 *  chunks put before and after its IDAT. */
export function pngOf(
  w: number,
  h: number,
  ct: 0 | 2,
  fill: (x: number, y: number) => number,
  extra: { readonly before?: readonly number[]; readonly after?: readonly number[] } = {},
): Uint8Array {
  const ch = ct === 0 ? 1 : 3;
  const raw: number[] = [];
  for (let y = 0; y < h; y++) {
    raw.push(0);
    for (let x = 0; x < w; x++) for (let c = 0; c < ch; c++) raw.push(fill(x, y));
  }
  return pngOfRows(w, h, ct, Uint8Array.from(raw), extra);
}

/** An 8-bit PNG of colour type `ct` whose IDAT is `raw` (rows, each led by its filter byte) deflated as it is. */
export function pngOfRows(
  w: number,
  h: number,
  ct: 0 | 2,
  raw: Uint8Array,
  extra: { readonly before?: readonly number[]; readonly after?: readonly number[] } = {},
): Uint8Array {
  return Uint8Array.from([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    ...chunk("IHDR", [...be32(w), ...be32(h), 8, ct, 0, 0, 0]),
    ...(extra.before ?? []),
    ...chunk("IDAT", deflateSync(raw)),
    ...(extra.after ?? []),
    ...chunk("IEND"),
  ]);
}
