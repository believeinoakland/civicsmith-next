// The JPEG cover, in the DCT domain: the photo is never decoded to pixels. Its entropy-coded data is read an MCU at a
// time into quantised coefficients; each block of an MCU an area touches is replaced by a DC-only block of the cover
// colour, every other block kept coefficient for coefficient; and the coefficients are Huffman-coded again into a
// fresh file holding the frame, its tables and the scan, and nothing else. Two passes: the first counts the symbols
// the covered stream needs and builds optimal tables from them (a phone's own optimised tables may lack the symbols a
// cover's DC differences need), the second writes. Neither holds more than one block, so the working set is the
// photo's bytes and the answer's.
//
// The cover snaps out to whole MCUs: with subsampled chroma one chroma block spans several luma blocks, so covering
// only the luma an area touches would leave original luma under a flat chroma block, and covering only the chroma
// would leave the face's luma.
//
// The colour is black: each luma (or each component, for a file not in YCbCr) gets a DC whose dequantised level lies
// deep in the decoder's saturating range, so any IDCT, exact or fast, answers 0; chroma gets DC 0, which every
// decoder answers as 128.

import type { Area } from "../../contract.ts";
import { Bits, colourTransformOf, type JpegHeader, readJpegHeader, ZIGZAG } from "../codecs/dct.ts";
import { Refused, refusedAt } from "../refusal.ts";
import {
  checkCount,
  checkPixels,
  displayedSize,
  mergeSpans,
  orientationOf,
  orientationTiff,
  storedRects,
} from "./geometry.ts";

const SOF_MARKER: Readonly<Record<string, number>> = { baseline: 0xc0, "extended-sequential-huffman": 0xc1 };

// The decoder's refusals as the cover's: data that ends early is truncated, data that cannot be read corrupt, and
// any coding the cover does not take an unsupported process.
function fromDct(e: unknown): Refused {
  if (!(e instanceof Refused)) throw e;
  const r = e.refusal;
  const facts = { decoder: r.code, ...r.facts };
  if (r.code === "not-a-jpeg") return refusedAt("not-a-coverable-format", "not-a-jpeg", facts);
  if (r.code === "truncated") return refusedAt("truncated-image-data", r.detail ?? "jpeg-data-short", facts);
  if (r.code === "corrupt") return refusedAt("image-data-corrupt", r.detail ?? "jpeg-data-unreadable", facts);
  return refusedAt("unsupported-jpeg-process", r.detail ?? r.code, facts);
}

/** A JPEG holding more marker segments than the ceiling, counted outside the entropy-coded data before anything is
 *  kept for them. A walk that cannot go on stops quietly: the reader refuses what is malformed. */
export function checkMarkers(d: Uint8Array): void {
  let p = 2;
  let count = 0;
  while (p + 1 < d.length) {
    if (d[p] !== 0xff) return;
    while (p + 1 < d.length && d[p + 1] === 0xff) p++;
    const m = d[p + 1]!;
    checkCount(++count, "markers");
    if (m === 0xd9) return;
    if (m === 0x01 || (m >= 0xd0 && m <= 0xd7)) {
      p += 2;
      continue;
    }
    if (p + 4 > d.length) return;
    p += 2 + ((d[p + 2]! << 8) | d[p + 3]!);
    if (m !== 0xda) continue;
    for (;;) {
      while (p < d.length && d[p] !== 0xff) p++;
      if (p + 1 >= d.length) return;
      const n = d[p + 1]!;
      if (n === 0 || (n >= 0xd0 && n <= 0xd7) || n === 0xff) {
        p += n === 0xff ? 1 : 2;
        continue;
      }
      break;
    }
  }
}

/** The orientation in the first EXIF APP1 before the scan; 1 when there is none. */
export function exifOrientation(d: Uint8Array): number {
  let p = 2;
  while (p + 4 <= d.length) {
    while (p < d.length && d[p] !== 0xff) p++;
    while (p < d.length && d[p] === 0xff) p++;
    if (p + 2 >= d.length) return 1;
    const m = d[p++]!;
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) continue;
    if (m === 0xd9 || m === 0xda) return 1;
    const len = (d[p]! << 8) | d[p + 1]!;
    if (
      m === 0xe1 &&
      len >= 8 &&
      d[p + 2] === 0x45 &&
      d[p + 3] === 0x78 &&
      d[p + 4] === 0x69 &&
      d[p + 5] === 0x66 &&
      d[p + 6] === 0 &&
      d[p + 7] === 0
    )
      return orientationOf(d.subarray(p + 8, Math.min(d.length, p + len)));
    p += len;
  }
  return 1;
}

// The output's bytes, grown as it must, with bit writing that stuffs a zero after every 0xFF.
class ByteSink {
  buf: Uint8Array;
  n = 0;
  private acc = 0;
  private nb = 0;
  constructor(cap: number) {
    this.buf = new Uint8Array(Math.max(1024, cap));
  }
  private grow(k: number): void {
    if (this.n + k <= this.buf.length) return;
    const b = new Uint8Array(Math.max(this.n + k, Math.ceil(this.buf.length * 1.5)));
    b.set(this.buf.subarray(0, this.n));
    this.buf = b;
  }
  bytes(a: ArrayLike<number>): void {
    this.grow(a.length);
    this.buf.set(a, this.n);
    this.n += a.length;
  }
  segment(marker: number, body: Uint8Array): void {
    this.grow(body.length + 4);
    const b = this.buf;
    b[this.n++] = 0xff;
    b[this.n++] = marker;
    b[this.n++] = (body.length + 2) >> 8;
    b[this.n++] = (body.length + 2) & 0xff;
    b.set(body, this.n);
    this.n += body.length;
  }
  /** Appends `size` (at most 16) bits. */
  put(code: number, size: number): void {
    this.acc = ((this.acc << size) | (code & ((1 << size) - 1))) >>> 0;
    this.nb += size;
    while (this.nb >= 8) {
      const v = (this.acc >>> (this.nb - 8)) & 0xff;
      if (this.n + 2 > this.buf.length) this.grow(2);
      this.buf[this.n++] = v;
      if (v === 0xff) this.buf[this.n++] = 0;
      this.nb -= 8;
    }
    this.acc &= (1 << this.nb) - 1;
  }
  /** Pads the last byte with one bits (T.81 F.1.2.3). */
  align(): void {
    if (this.nb > 0) this.put((1 << (8 - this.nb)) - 1, 8 - this.nb);
  }
}

interface OptimalTable {
  readonly counts: number[];
  readonly symbols: number[];
  readonly code: Int32Array;
  readonly size: Int32Array;
}

/** Optimal code lengths for the counted symbols, limited to 16 bits: libjpeg's `jpeg_gen_optimal_table` (T.81 K.2),
 *  with its reserved all-ones code. */
export function optimalTable(freqIn: Float64Array): OptimalTable {
  const freq = new Float64Array(257);
  freq.set(freqIn.subarray(0, 256));
  freq[256] = 1;
  const codesize = new Int32Array(257);
  const others = new Int32Array(257).fill(-1);
  for (;;) {
    let c1 = -1;
    let c2 = -1;
    let v = Number.POSITIVE_INFINITY;
    for (let i = 0; i <= 256; i++)
      if (freq[i] && freq[i]! <= v) {
        v = freq[i]!;
        c1 = i;
      }
    v = Number.POSITIVE_INFINITY;
    for (let i = 0; i <= 256; i++)
      if (freq[i] && freq[i]! <= v && i !== c1) {
        v = freq[i]!;
        c2 = i;
      }
    if (c2 < 0) break;
    freq[c1]! += freq[c2]!;
    freq[c2] = 0;
    codesize[c1]!++;
    while (others[c1]! >= 0) {
      c1 = others[c1]!;
      codesize[c1]!++;
    }
    others[c1] = c2;
    codesize[c2]!++;
    while (others[c2]! >= 0) {
      c2 = others[c2]!;
      codesize[c2]!++;
    }
  }
  const bits = new Int32Array(33);
  for (let i = 0; i <= 256; i++) if (codesize[i]) bits[codesize[i]!]!++;
  for (let i = 32; i > 16; i--) {
    while (bits[i]! > 0) {
      let j = i - 2;
      while (bits[j] === 0) j--;
      bits[i]! -= 2;
      bits[i - 1]!++;
      bits[j + 1]! += 2;
      bits[j]!--;
    }
  }
  let i = 16;
  while (bits[i] === 0) i--;
  bits[i]!--;
  const symbols: number[] = [];
  for (let l = 1; l <= 32; l++) for (let s = 0; s < 256; s++) if (codesize[s] === l) symbols.push(s);
  const counts = Array.from(bits.subarray(1, 17));
  const code = new Int32Array(256);
  const size = new Int32Array(256);
  let c = 0;
  let k = 0;
  for (let l = 1; l <= 16; l++) {
    for (let n = 0; n < counts[l - 1]!; n++, k++) {
      code[symbols[k]!] = c++;
      size[symbols[k]!] = l;
    }
    c <<= 1;
  }
  return { counts, symbols: symbols.slice(0, k), code, size };
}

const category = (v: number): number => {
  let a = v < 0 ? -v : v;
  let s = 0;
  while (a) {
    s++;
    a >>= 1;
  }
  return s;
};

// The DC of a component's cover block: the dequantised level libjpeg's ISLOW (and any IDCT that clamps) answers as
// `target`. For 0 the level is chosen deep in the saturating range (about -256, not the edge at -128), so a fast or
// float IDCT's rounding cannot lift it off 0; never so deep that the difference from a neighbour's DC passes the 8-bit
// limit of 2047, which only a DC quantiser of 1 reaches, and there the level is -128, still 0.
function coverDc(q0: number, target: number): number {
  const level = (dc: number): number => {
    const v = Math.floor((dc * q0 + 4) / 8) & 1023;
    return v < 512 ? v : v - 1024;
  };
  const pixel = (dc: number): number => Math.max(0, Math.min(255, level(dc) + 128));
  if (target === 128) return 0;
  let best = 0;
  let bestScore = Number.POSITIVE_INFINITY;
  for (let dc = 0, lb = -2047 + Math.ceil(1024 / q0); dc >= lb; dc--) {
    const score = pixel(dc) === 0 ? Math.abs(level(dc) + 256) : 1e6 + pixel(dc);
    if (score < bestScore) {
      best = dc;
      bestScore = score;
    }
  }
  return best;
}

/** A covered JPEG: its bytes, displayed size, and the blocks covered. Throws a refusal. */
export function coverJpeg(
  d: Uint8Array,
  areas: readonly Area[],
  maxPixels: number,
): { bytes: Uint8Array; format: "jpeg"; width: number; height: number; covered: number } {
  checkMarkers(d);
  let h: JpegHeader;
  try {
    h = readJpegHeader(d);
  } catch (e) {
    throw fromDct(e);
  }
  const { frame, qt, hts, scan } = h;
  const nc = frame.comps.length;
  const unsupported = (detail: string) => refusedAt("unsupported-jpeg-process", detail, { process: frame.process });
  if (nc !== 1 && nc !== 3) throw unsupported("components");
  if (scan.comps.length !== nc) throw unsupported("multi-scan-sequential");
  const hmax = Math.max(...frame.comps.map((c) => c.h));
  const vmax = Math.max(...frame.comps.map((c) => c.v));
  for (const c of frame.comps) {
    const hx = hmax / c.h;
    const vx = vmax / c.v;
    if (!(c.h >= 1 && c.v >= 1 && (hx === 1 || hx === 2) && (vx === 1 || vx === 2))) throw unsupported("sampling");
  }
  const ycc = nc === 3 && colourTransformOf(h).ycc;
  const single = nc === 1;
  const comps = frame.comps.map((c, i) => {
    const sc = scan.comps.find((s) => s.id === c.id);
    const dc = sc ? hts.dc[sc.td] : undefined;
    const ac = sc ? hts.ac[sc.ta] : undefined;
    const q = qt[c.tq];
    if (!dc || !ac || !q) throw refusedAt("image-data-corrupt", "table-missing", { component: c.id });
    return {
      id: c.id,
      tq: c.tq,
      h: single ? 1 : c.h,
      v: single ? 1 : c.v,
      sh: c.h,
      sv: c.v,
      dc,
      ac,
      cls: i === 0 ? 0 : 1,
      cover: coverDc(q[0]!, ycc && i > 0 ? 128 : 0),
    };
  });
  const W = frame.width;
  const H = frame.height;
  checkPixels(W, H, maxPixels);
  const mw = single ? 8 : 8 * hmax;
  const mh = single ? 8 : 8 * vmax;
  const mcux = Math.ceil(W / mw);
  const mcuy = Math.ceil(H / mh);
  const orientation = exifOrientation(d);
  const rects = storedRects(areas, W, H, orientation).map(([x0, y0, x1, y1]): [number, number, number, number] => [
    Math.floor(x0 / mw),
    Math.floor(y0 / mh),
    Math.floor((x1 - 1) / mw) + 1,
    Math.floor((y1 - 1) / mh) + 1,
  ]);
  const spansOf = (my: number) =>
    mergeSpans(rects.filter((r) => r[1] <= my && my < r[3]).map((r): [number, number] => [r[0], r[2]]));
  const blocksPerMcu = comps.reduce((n, c) => n + c.h * c.v, 0);
  // An MCU's blocks, in the scan's order.
  const order = scan.comps.map((s) => comps.findIndex((c) => c.id === s.id));

  const zz = new Int32Array(64);
  // One pass over the data: every block read, the MCUs in the spans covered, each block's coefficients (in zig-zag
  // order) handed to `emit`.
  const walk = (emit: (ci: number, cls: number, z: Int32Array) => void, restartAt: () => void): number => {
    const br = new Bits(d, scan.dataAt);
    const pred = new Int32Array(nc);
    let left = h.restart;
    let expect = 0;
    let covered = 0;
    for (let my = 0; my < mcuy; my++) {
      const spans = spansOf(my);
      let si = 0;
      for (let mx = 0; mx < mcux; mx++) {
        if (h.restart) {
          if (left === 0) {
            if (br.fabricated()) throw refusedAt("truncated", "restart-interval-short");
            const m = br.restart();
            if (m !== 0xd0 + expect)
              throw refusedAt("corrupt", "restart-marker", { expected: 0xd0 + expect, found: m });
            expect = (expect + 1) & 7;
            left = h.restart;
            pred.fill(0);
            restartAt();
          }
          left--;
        }
        while (si < spans.length && spans[si]![1] <= mx) si++;
        const cover = si < spans.length && spans[si]![0] <= mx;
        if (cover) covered += blocksPerMcu;
        for (const ci of order) {
          const c = comps[ci]!;
          for (let n = c.h * c.v; n > 0; n--) {
            zz.fill(0);
            pred[ci]! += br.receiveExtend(br.decode(c.dc));
            zz[0] = (pred[ci]! << 16) >> 16;
            for (let k = 1; k < 64; ) {
              const rs = br.decode(c.ac);
              const r = rs >> 4;
              const s = rs & 15;
              if (s === 0) {
                if (r === 15) {
                  k += 16;
                  continue;
                }
                break;
              }
              k += r;
              if (k > 63) break;
              zz[k] = (br.receiveExtend(s) << 16) >> 16;
              k++;
            }
            if (cover) {
              zz.fill(0);
              zz[0] = c.cover;
            }
            emit(ci, c.cls, zz);
          }
        }
      }
      if (br.fabricated())
        throw refusedAt("truncated", "entropy-coded-data-short", { mcu_row: my + 1, mcu_rows: mcuy });
    }
    return covered;
  };

  // Pass 1: the symbols the covered stream codes, per table class (luma, chroma).
  const freq = [0, 1].map(() => ({ dc: new Float64Array(256), ac: new Float64Array(256) }));
  let last = new Int32Array(nc);
  let dataBits = 0;
  const count = (ci: number, cls: number, z: Int32Array): void => {
    const f = freq[cls]!;
    const diff = z[0]! - last[ci]!;
    last[ci] = z[0]!;
    const s = category(diff);
    if (s > 11) throw refusedAt("corrupt", "dc-past-8-bit-range");
    f.dc[s]!++;
    dataBits += s;
    let r = 0;
    for (let k = 1; k < 64; k++) {
      const v = z[k]!;
      if (v === 0) {
        r++;
        continue;
      }
      while (r > 15) {
        f.ac[0xf0]!++;
        r -= 16;
      }
      const t = category(v);
      if (t > 10) throw refusedAt("corrupt", "ac-past-8-bit-range");
      f.ac[(r << 4) | t]!++;
      dataBits += t;
      r = 0;
    }
    if (r > 0) f.ac[0]!++;
  };
  let covered: number;
  try {
    covered = walk(count, () => last.fill(0));
  } catch (e) {
    throw fromDct(e);
  }

  const classes = single ? [0] : [0, 1];
  const tables = classes.map((cls) => ({ dc: optimalTable(freq[cls]!.dc), ac: optimalTable(freq[cls]!.ac) }));
  for (const cls of classes) {
    const f = freq[cls]!;
    const t = tables[cls]!;
    for (let s = 0; s < 256; s++) dataBits += f.dc[s]! * t.dc.size[s]! + f.ac[s]! * t.ac.size[s]!;
  }

  // The fresh file: nothing of the original but the frame, its tables and the scan.
  const out = new ByteSink(
    Math.ceil((dataBits / 8) * 1.01) + 4096 + (h.restart ? Math.ceil((mcux * mcuy) / h.restart) * 2 : 0),
  );
  out.bytes([0xff, 0xd8]);
  if (h.jfif) out.segment(0xe0, Uint8Array.from([0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0]));
  if (h.adobe)
    out.segment(0xee, Uint8Array.from([0x41, 0x64, 0x6f, 0x62, 0x65, 0, 100, 0, 0, 0, 0, h.adobe.transform]));
  if (orientation !== 1)
    out.segment(0xe1, Uint8Array.from([0x45, 0x78, 0x69, 0x66, 0, 0, ...orientationTiff(orientation)]));
  for (const tq of [...new Set(comps.map((c) => c.tq))].sort((a, b) => a - b)) {
    const q = qt[tq]!;
    const wide = q.some((v) => v > 255);
    const body = new Uint8Array(1 + 64 * (wide ? 2 : 1));
    body[0] = ((wide ? 1 : 0) << 4) | tq;
    for (let i = 0; i < 64; i++) {
      const v = q[ZIGZAG[i]!]!;
      if (wide) {
        body[1 + 2 * i] = v >> 8;
        body[2 + 2 * i] = v & 0xff;
      } else body[1 + i] = v;
    }
    out.segment(0xdb, body);
  }
  const sof = [8, H >> 8, H & 0xff, W >> 8, W & 0xff, nc];
  for (const c of comps) sof.push(c.id, (c.sh << 4) | c.sv, c.tq);
  out.segment(SOF_MARKER[frame.process]!, Uint8Array.from(sof));
  for (const cls of classes) {
    const t = tables[cls]!;
    out.segment(0xc4, Uint8Array.from([cls, ...t.dc.counts, ...t.dc.symbols]));
    out.segment(0xc4, Uint8Array.from([(1 << 4) | cls, ...t.ac.counts, ...t.ac.symbols]));
  }
  if (h.restart) out.segment(0xdd, Uint8Array.from([h.restart >> 8, h.restart & 0xff]));
  const sos = [nc];
  for (const ci of order) sos.push(comps[ci]!.id, (comps[ci]!.cls << 4) | comps[ci]!.cls);
  sos.push(0, 63, 0);
  out.segment(0xda, Uint8Array.from(sos));

  // Pass 2: write.
  last = new Int32Array(nc);
  let rst = 0;
  const write = (ci: number, cls: number, z: Int32Array): void => {
    const t = tables[cls]!;
    const diff = z[0]! - last[ci]!;
    last[ci] = z[0]!;
    const s = category(diff);
    out.put(t.dc.code[s]!, t.dc.size[s]!);
    if (s) out.put(diff < 0 ? diff + (1 << s) - 1 : diff, s);
    let r = 0;
    for (let k = 1; k < 64; k++) {
      const v = z[k]!;
      if (v === 0) {
        r++;
        continue;
      }
      while (r > 15) {
        out.put(t.ac.code[0xf0]!, t.ac.size[0xf0]!);
        r -= 16;
      }
      const u = category(v);
      const sym = (r << 4) | u;
      out.put(t.ac.code[sym]!, t.ac.size[sym]!);
      out.put(v < 0 ? v + (1 << u) - 1 : v, u);
      r = 0;
    }
    if (r > 0) out.put(t.ac.code[0]!, t.ac.size[0]!);
  };
  try {
    walk(write, () => {
      out.align();
      out.bytes([0xff, 0xd0 + rst]);
      rst = (rst + 1) & 7;
      last.fill(0);
    });
  } catch (e) {
    throw fromDct(e);
  }
  out.align();
  out.bytes([0xff, 0xd9]);
  const [width, height] = displayedSize(W, H, orientation);
  return { bytes: out.buf.slice(0, out.n), format: "jpeg", width, height, covered };
}
