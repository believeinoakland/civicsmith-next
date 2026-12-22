// The PNG files this package writes, and the quarter turns of decoded samples. Bilevel pages are written at one bit
// a pixel: a 3300 x 2550 page is about 1 MB packed against the 33.6 MB an RGBA frame would cost. Each row is filter
// type 0, and an 8-bit raster is fed to the compressor in bands of about 1 MiB rather than built whole beside the
// samples.

import { concat, settled } from "../bytes.ts";
import { compressor } from "../platform.ts";

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

/** The CRC-32 of the parts, as one run of bytes. */
export function crc32(...parts: readonly Uint8Array[]): number {
  let c = 0xffffffff;
  for (const buf of parts) for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]!) & 0xff]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function pngFromIdat(idat: Uint8Array, width: number, height: number, bitDepth: number, colorType: number): Uint8Array {
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width);
  dv.setUint32(4, height);
  ihdr[8] = bitDepth;
  ihdr[9] = colorType;
  return concat([
    new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", idat),
    chunk("IEND", new Uint8Array(0)),
  ]);
}

/** Rows `raw` (each led by its filter byte) deflated, fed in the given slices. */
async function deflateRows(slices: Iterable<Uint8Array>): Promise<Uint8Array> {
  const cs = compressor("deflate");
  const w = cs.writable.getWriter();
  const reading = settled(
    (async () => {
      const chunks: Uint8Array[] = [];
      const rd = cs.readable.getReader();
      for (;;) {
        const r = await rd.read();
        if (r.done) break;
        chunks.push(r.value);
      }
      return chunks;
    })(),
  );
  // A failed write aborts the stream, which ends the reading too, so both are awaited whatever happens.
  const writing = settled(
    (async () => {
      try {
        for (const s of slices) await w.write(s);
        await w.close();
      } catch (e) {
        await settled(w.abort(e));
        throw e;
      }
    })(),
  );
  const wrote = await writing;
  const read = await reading;
  if (!wrote.ok) throw wrote.error;
  if (!read.ok) throw read.error;
  return concat(read.value);
}

/** Packed 1-bit rows, a set bit white, as a grey-1 PNG. The padding bits at each row's end are zeroed, so the file's
 *  rows are the samples an independent decoder answers. */
export async function encodePng1(packed: Uint8Array, width: number, height: number): Promise<Uint8Array> {
  const rowBytes = Math.ceil(width / 8);
  const pad = rowBytes * 8 - width;
  const mask = pad ? (0xff << pad) & 0xff : 0xff;
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y++) {
    raw.set(packed.subarray(y * rowBytes, (y + 1) * rowBytes), y * (rowBytes + 1) + 1);
    if (pad) raw[(y + 1) * (rowBytes + 1) - 1]! &= mask;
  }
  return pngFromIdat(await deflateRows([raw]), width, height, 1, 0);
}

/** Interleaved 8-bit samples, one or three a pixel, as a grey or RGB PNG. */
export async function encodePng8(
  samples: Uint8Array,
  width: number,
  height: number,
  comps: number,
): Promise<Uint8Array> {
  const rowBytes = width * comps;
  const band = Math.max(1, Math.floor((1 << 20) / (rowBytes + 1)));
  function* bands(): Generator<Uint8Array> {
    for (let y0 = 0; y0 < height; y0 += band) {
      const n = Math.min(band, height - y0);
      const raw = new Uint8Array((rowBytes + 1) * n);
      for (let k = 0; k < n; k++)
        raw.set(samples.subarray((y0 + k) * rowBytes, (y0 + k + 1) * rowBytes), k * (rowBytes + 1) + 1);
      yield raw;
    }
  }
  return pngFromIdat(await deflateRows(bands()), width, height, 8, comps === 3 ? 2 : 0);
}

/** The packed rows with each row's unused trailing bits zeroed: the representation an independent decoder answers,
 *  so a digest of it is comparable. */
export function normalisePacked(packed: Uint8Array, width: number, height: number): Uint8Array {
  const rowBytes = Math.ceil(width / 8);
  const pad = rowBytes * 8 - width;
  const out = Uint8Array.from(packed);
  if (!pad) return out;
  const mask = (0xff << pad) & 0xff;
  for (let y = 0; y < height; y++) out[(y + 1) * rowBytes - 1]! &= mask;
  return out;
}

const getBit = (packed: Uint8Array, rowBytes: number, x: number, y: number): number =>
  (packed[y * rowBytes + (x >> 3)]! >> (7 - (x & 7))) & 1;

function setBit(packed: Uint8Array, rowBytes: number, x: number, y: number, v: number): void {
  const i = y * rowBytes + (x >> 3);
  const m = 0x80 >> (x & 7);
  if (v) packed[i]! |= m;
  else packed[i]! &= ~m;
}

// Where a pixel of the turned picture comes from in the source, for a clockwise turn of `d` degrees.
function sourceOf(d: number, X: number, Y: number, width: number, height: number): [number, number] {
  if (d === 90) return [Y, height - 1 - X];
  if (d === 180) return [width - 1 - X, height - 1 - Y];
  return [width - 1 - Y, X];
}

/** Interleaved 8-bit samples turned clockwise by 0, 90, 180 or 270 degrees; a sample lands on a sample. */
export function rotate8(
  samples: Uint8Array,
  width: number,
  height: number,
  comps: number,
  deg: number,
): { samples: Uint8Array; width: number; height: number } {
  const d = ((deg % 360) + 360) % 360;
  if (d === 0) return { samples, width, height };
  const [w2, h2] = d === 180 ? [width, height] : [height, width];
  const out = new Uint8Array(samples.length);
  for (let Y = 0; Y < h2; Y++) {
    for (let X = 0; X < w2; X++) {
      const [sx, sy] = sourceOf(d, X, Y, width, height);
      const o = (Y * w2 + X) * comps;
      const i = (sy * width + sx) * comps;
      for (let c = 0; c < comps; c++) out[o + c] = samples[i + c]!;
    }
  }
  return { samples: out, width: w2, height: h2 };
}

/** A packed 1-bit image turned clockwise by 0, 90, 180 or 270 degrees; a bit lands on a bit. */
export function rotateBilevel(
  packed: Uint8Array,
  width: number,
  height: number,
  deg: number,
): { packed: Uint8Array; width: number; height: number } {
  const d = ((deg % 360) + 360) % 360;
  if (d === 0) return { packed, width, height };
  const srcRow = Math.ceil(width / 8);
  const [w2, h2] = d === 180 ? [width, height] : [height, width];
  const dstRow = Math.ceil(w2 / 8);
  const out = new Uint8Array(dstRow * h2);
  for (let Y = 0; Y < h2; Y++) {
    for (let X = 0; X < w2; X++) {
      const [sx, sy] = sourceOf(d, X, Y, width, height);
      setBit(out, dstRow, X, Y, getBit(packed, srcRow, sx, sy));
    }
  }
  return { packed: out, width: w2, height: h2 };
}
