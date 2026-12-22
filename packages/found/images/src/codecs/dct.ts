// A baseline JPEG decoder, bit-exact with libjpeg's integer path: ISLOW inverse DCT, the h2v1 and h2v2 "fancy"
// upsamplers, and YCbCr to RGB in libjpeg's fixed point. Sequential DCT, Huffman-coded, 8-bit (SOF0, and SOF1 at
// 8 bits, which libjpeg decodes through the same path); every other process is refused by its name. The image is
// decoded a strip of MCU rows at a time, so only a strip of each component is held.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DecodedSamples, JpegOptions, JpegRefusal } from "../../contract.ts";
import { catching, refusedAt, tooLarge } from "../refusal.ts";

const PIXELS_MAX = boundOf("image", "pixels");
// The strip decoder holds no full-size plane, so a frame read by rows keeps a ceiling of its own.
const ROWS_PIXELS_MAX = boundOf("image", "rows_pixels");
// A frame decoded whole is held in one buffer, so it is held to the working set as a PNG's or a JPEG 2000's decode is.
const WORKING_SET_MAX = boundOf("image", "working_set");

const SOF_PROCESS: Readonly<Record<number, string>> = {
  0xc0: "baseline",
  0xc1: "extended-sequential-huffman",
  0xc2: "progressive-huffman",
  0xc3: "lossless-huffman",
  0xc5: "differential-sequential-huffman",
  0xc6: "differential-progressive-huffman",
  0xc7: "differential-lossless-huffman",
  0xc9: "extended-sequential-arithmetic",
  0xca: "progressive-arithmetic",
  0xcb: "lossless-arithmetic",
  0xcd: "differential-sequential-arithmetic",
  0xce: "differential-progressive-arithmetic",
  0xcf: "differential-lossless-arithmetic",
};

const DECODED_SOF = new Set([0xc0, 0xc1]);

/** The zig-zag order of a block's coefficients. */
export const ZIGZAG = Int32Array.from([
  0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12, 19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28,
  35, 42, 49, 56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45, 38, 31, 39, 46, 53, 60, 61, 54, 47,
  55, 62, 63,
]);

/** A Huffman table, with a lookup of the codes up to `FAST` bits long. */
export interface Huffman {
  readonly maxcode: Int32Array;
  readonly valptr: Int32Array;
  readonly mincode: Int32Array;
  readonly symbols: Uint8Array;
  readonly fast: Int32Array;
  readonly FAST: number;
}

/** One frame component: its id, sampling factors and quantisation table. */
export interface FrameComponent {
  readonly id: number;
  readonly h: number;
  readonly v: number;
  readonly tq: number;
}

/** One scan component: its id and its DC and AC table numbers. */
export interface ScanComponent {
  readonly id: number;
  readonly td: number;
  readonly ta: number;
}

/** Everything read up to the first SOS. */
export interface JpegHeader {
  readonly frame: {
    readonly process: string;
    readonly precision: number;
    readonly width: number;
    readonly height: number;
    readonly comps: readonly FrameComponent[];
  };
  readonly qt: (Int32Array | undefined)[];
  readonly hts: { readonly dc: (Huffman | undefined)[]; readonly ac: (Huffman | undefined)[] };
  readonly jfif: boolean;
  readonly adobe: { readonly transform: number } | null;
  readonly restart: number;
  readonly scan: { readonly comps: readonly ScanComponent[]; readonly dataAt: number };
}

/** Reads the markers up to the first SOS: the frame, the tables and the colour-transform evidence. Throws a refusal
 *  on anything not decoded here. */
export function readJpegHeader(d: Uint8Array): JpegHeader {
  if (d.length < 4 || d[0] !== 0xff || d[1] !== 0xd8) throw refusedAt("not-a-jpeg", "no-soi");
  const qt: (Int32Array | undefined)[] = [];
  const hts: { dc: (Huffman | undefined)[]; ac: (Huffman | undefined)[] } = { dc: [], ac: [] };
  // A table that fails libjpeg's checks refuses only a scan that uses it, as libjpeg does: a later valid definition
  // of the same table replaces it.
  const bogus = new Map<string, string>();
  let frame: JpegHeader["frame"] | null = null;
  let jfif = false;
  let adobe: { transform: number } | null = null;
  let restart = 0;
  let p = 2;
  for (;;) {
    while (p < d.length && d[p] !== 0xff) p++;
    while (p < d.length && d[p] === 0xff) p++;
    if (p >= d.length) throw refusedAt("truncated", "no-sos");
    const m = d[p++]!;
    if (m === 0xd8 || (m >= 0xd0 && m <= 0xd7) || m === 0x01) continue;
    if (m === 0xd9) throw refusedAt("truncated", "eoi-before-sos");
    if (p + 2 > d.length) throw refusedAt("truncated", "marker-length-past-end");
    const len = (d[p]! << 8) | d[p + 1]!;
    const seg = d.subarray(p + 2, p + len);
    if (p + len > d.length) throw refusedAt("truncated", "marker-runs-past-end", { marker: m });
    const process = SOF_PROCESS[m];
    if (process !== undefined) {
      if (!DECODED_SOF.has(m)) throw refusedAt("unsupported-process", "process", { process, marker: m });
      const precision = seg[0] ?? 0;
      if (precision !== 8) throw refusedAt("unsupported-precision", "precision", { precision });
      const height = (seg[1]! << 8) | seg[2]!;
      const width = (seg[3]! << 8) | seg[4]!;
      const n = seg[5] ?? 0;
      if (!width || !height) throw refusedAt("unsupported-frame", "zero-dimension", { width, height });
      const comps: FrameComponent[] = [];
      for (let i = 0; i < n; i++) {
        const b = 6 + i * 3;
        comps.push({ id: seg[b] ?? 0, h: (seg[b + 1] ?? 0) >> 4, v: (seg[b + 1] ?? 0) & 15, tq: seg[b + 2] ?? 0 });
      }
      frame = { process, precision, width, height, comps };
    } else if (m === 0xdb) {
      let q = 0;
      while (q < seg.length) {
        const pq = seg[q]! >> 4;
        const tq = seg[q]! & 15;
        const t = new Int32Array(64);
        for (let i = 0; i < 64; i++) {
          t[ZIGZAG[i]!] = pq ? ((seg[q + 1 + 2 * i] ?? 0) << 8) | (seg[q + 2 + 2 * i] ?? 0) : (seg[q + 1 + i] ?? 0);
        }
        qt[tq] = t;
        q += 1 + (pq ? 128 : 64);
      }
    } else if (m === 0xc4) {
      let q = 0;
      while (q < seg.length) {
        const tc = seg[q]! >> 4;
        const th = seg[q]! & 15;
        const table = `${tc === 0 ? "dc" : "ac"} ${th}`;
        if (tc > 1 || th > 3) throw refusedAt("corrupt", "huffman-table-class-or-id", { class: tc, id: th });
        if (q + 17 > seg.length) throw refusedAt("corrupt", "huffman-table-counts-run-past", { table });
        const counts = seg.subarray(q + 1, q + 17);
        let total = 0;
        for (let i = 0; i < 16; i++) total += counts[i]!;
        if (total > 256 || q + 17 + total > seg.length) throw refusedAt("corrupt", "huffman-table-symbols", { table });
        const symbols = seg.subarray(q + 17, q + 17 + total);
        const why = bogusHuffman(counts, symbols, tc === 0);
        const list = tc === 0 ? hts.dc : hts.ac;
        if (why) {
          list[th] = undefined;
          bogus.set(table, why);
        } else {
          list[th] = buildHuffman(counts, symbols);
          bogus.delete(table);
        }
        q += 17 + total;
      }
    } else if (m === 0xcc) {
      throw refusedAt("unsupported-process", "process", { process: "arithmetic-conditioning" });
    } else if (m === 0xde || m === 0xdf) {
      throw refusedAt("unsupported-process", "process", { process: "hierarchical" });
    } else if (m === 0xdd) {
      restart = ((seg[0] ?? 0) << 8) | (seg[1] ?? 0);
    } else if (m === 0xe0) {
      if (seg.length >= 5 && seg[0] === 0x4a && seg[1] === 0x46 && seg[2] === 0x49 && seg[3] === 0x46 && seg[4] === 0)
        jfif = true;
    } else if (m === 0xee) {
      if (
        seg.length >= 12 &&
        seg[0] === 0x41 &&
        seg[1] === 0x64 &&
        seg[2] === 0x6f &&
        seg[3] === 0x62 &&
        seg[4] === 0x65
      )
        adobe = { transform: seg[11]! };
    } else if (m === 0xda) {
      if (!frame) throw refusedAt("unsupported-frame", "sos-before-sof");
      const ns = seg[0] ?? 0;
      const scomps: ScanComponent[] = [];
      for (let i = 0; i < ns; i++)
        scomps.push({ id: seg[1 + 2 * i] ?? 0, td: (seg[2 + 2 * i] ?? 0) >> 4, ta: (seg[2 + 2 * i] ?? 0) & 15 });
      for (const sc of scomps)
        for (const table of [`dc ${sc.td}`, `ac ${sc.ta}`]) {
          if (bogus.has(table)) throw refusedAt("corrupt", "bogus-huffman-table", { table, component: sc.id });
        }
      return { frame, qt, hts, jfif, adobe, restart, scan: { comps: scomps, dataAt: p + len } };
    }
    p += len;
  }
}

// libjpeg's `jpeg_make_d_derived_tbl` checks: no length overflows its code space, and a DC symbol is a category of at
// most 15.
function bogusHuffman(counts: Uint8Array, symbols: Uint8Array, isDC: boolean): string | null {
  let code = 0;
  for (let l = 1; l <= 16; l++) {
    code += counts[l - 1]!;
    if (code >= 1 << l) return "codes-overflow";
    code <<= 1;
  }
  if (isDC) for (const s of symbols) if (s > 15) return "dc-symbol-past-15";
  return null;
}

function buildHuffman(counts: Uint8Array, symbols: Uint8Array): Huffman {
  const maxcode = new Int32Array(18).fill(-1);
  const valptr = new Int32Array(17);
  const mincode = new Int32Array(17);
  let code = 0;
  let k = 0;
  for (let l = 1; l <= 16; l++) {
    valptr[l] = k;
    mincode[l] = code;
    code += counts[l - 1]!;
    k += counts[l - 1]!;
    maxcode[l] = counts[l - 1] ? code - 1 : -1;
    code <<= 1;
  }
  maxcode[17] = 0x7fffffff;
  const FAST = 9;
  const fast = new Int32Array(1 << FAST).fill(-1);
  code = 0;
  k = 0;
  for (let l = 1; l <= FAST; l++) {
    for (let i = 0; i < counts[l - 1]!; i++, k++) {
      const shift = FAST - l;
      for (let j = 0; j < 1 << shift; j++) fast[(code << shift) | j] = (l << 8) | symbols[k]!;
      code++;
    }
    code <<= 1;
  }
  return { maxcode, valptr, mincode, symbols: Uint8Array.from(symbols), fast, FAST };
}

/** The entropy-coded data's bit reader. Past the data, and at a marker, it feeds zero bytes as libjpeg does, and
 *  counts them, so a decode that ran out is told from one that ended. */
export class Bits {
  private readonly d: Uint8Array;
  private p: number;
  private acc = 0;
  private n = 0;
  private marker: number | null = null;
  private fed0 = 0;
  constructor(d: Uint8Array, at: number) {
    this.d = d;
    this.p = at;
  }
  private fill(): void {
    while (this.n <= 24) {
      let b = 0;
      if (this.marker === null && this.p < this.d.length) {
        b = this.d[this.p]!;
        if (b === 0xff) {
          let q = this.p + 1;
          while (q < this.d.length && this.d[q] === 0xff) q++;
          const nx = q < this.d.length ? this.d[q]! : 0xd9;
          if (nx === 0) {
            this.p = q + 1;
          } else {
            this.marker = nx;
            this.p = q + 1;
            b = 0;
            this.fed0++;
          }
        } else this.p++;
      } else {
        b = 0;
        this.fed0++;
      }
      this.acc = ((this.acc << 8) | b) >>> 0;
      this.n += 8;
    }
  }
  bits(k: number): number {
    if (k === 0) return 0;
    if (this.n < k) this.fill();
    this.n -= k;
    return (this.acc >>> this.n) & ((1 << k) - 1);
  }
  private peek(k: number): number {
    if (this.n < k) this.fill();
    return (this.acc >>> (this.n - k)) & ((1 << k) - 1);
  }
  decode(h: Huffman): number {
    if (this.n < 16) this.fill();
    const f = h.fast[this.peek(h.FAST)]!;
    if (f >= 0) {
      this.n -= f >> 8;
      return f & 0xff;
    }
    let code = this.bits(h.FAST);
    let l = h.FAST;
    for (;;) {
      code = (code << 1) | this.bits(1);
      l++;
      if (l > 16) throw refusedAt("corrupt", "huffman-code-past-16-bits");
      if (h.maxcode[l]! >= 0 && code <= h.maxcode[l]!) return h.symbols[h.valptr[l]! + code - h.mincode[l]!]!;
    }
  }
  receiveExtend(s: number): number {
    if (s === 0) return 0;
    const v = this.bits(s);
    return v < 1 << (s - 1) ? v - (1 << s) + 1 : v;
  }
  /** Bits handed out that were not in the stream: any at all means the data ran out. */
  fabricated(): number {
    return Math.max(0, this.fed0 * 8 - this.n);
  }
  /** Drops the buffered bits at a restart and answers the marker found, consuming it when it is an RSTn. */
  restart(): number | null {
    this.acc = 0;
    this.n = 0;
    this.fed0 = 0;
    if (this.marker === null) {
      let q = this.p;
      while (q < this.d.length && this.d[q] !== 0xff) q++;
      while (q < this.d.length && this.d[q] === 0xff) q++;
      if (q < this.d.length) {
        this.marker = this.d[q]!;
        this.p = q + 1;
      }
    }
    const m = this.marker;
    if (m !== null && m >= 0xd0 && m <= 0xd7) this.marker = null;
    return m;
  }
}

// libjpeg's jidctint.c constants, 13-bit fixed point.
const CONST_BITS = 13;
const PASS1_BITS = 2;
const F_0_298 = 2446;
const F_0_390 = 3196;
const F_0_541 = 4433;
const F_0_765 = 6270;
const F_0_899 = 7373;
const F_1_175 = 9633;
const F_1_501 = 12299;
const F_1_847 = 15137;
const F_1_961 = 16069;
const F_2_053 = 16819;
const F_2_562 = 20995;
const F_3_072 = 25172;
const D1 = CONST_BITS - PASS1_BITS;
const R1 = 1 << (D1 - 1);
const D2 = CONST_BITS + PASS1_BITS + 3;
const R2 = 1 << (D2 - 1);

// libjpeg's range limit: the output is taken modulo 1024 and saturated, which is how a wild coefficient lands.
const IDCT_LIMIT = (() => {
  const t = new Uint8Array(1024);
  for (let v = 0; v < 1024; v++) {
    const s = v < 512 ? v : v - 1024;
    t[v] = Math.max(0, Math.min(255, s + 128));
  }
  return t;
})();

function idctIslow(coef: Int32Array, q: Int32Array, out: Uint8Array, o: number, stride: number, ws: Int32Array): void {
  for (let c = 0; c < 8; c++) {
    const i1 = coef[8 + c]!;
    const i2 = coef[16 + c]!;
    const i3 = coef[24 + c]!;
    const i4 = coef[32 + c]!;
    const i5 = coef[40 + c]!;
    const i6 = coef[48 + c]!;
    const i7 = coef[56 + c]!;
    if ((i1 | i2 | i3 | i4 | i5 | i6 | i7) === 0) {
      const dc = (coef[c]! * q[c]!) << PASS1_BITS;
      for (let r = 0; r < 8; r++) ws[r * 8 + c] = dc;
      continue;
    }
    let z2 = i2 * q[16 + c]!;
    let z3 = i6 * q[48 + c]!;
    let z1 = (z2 + z3) * F_0_541;
    let tmp2 = z1 + z3 * -F_1_847;
    let tmp3 = z1 + z2 * F_0_765;
    z2 = coef[c]! * q[c]!;
    z3 = i4 * q[32 + c]!;
    let tmp0 = (z2 + z3) * 8192;
    let tmp1 = (z2 - z3) * 8192;
    const t10 = tmp0 + tmp3;
    const t13 = tmp0 - tmp3;
    const t11 = tmp1 + tmp2;
    const t12 = tmp1 - tmp2;
    tmp0 = i7 * q[56 + c]!;
    tmp1 = i5 * q[40 + c]!;
    tmp2 = i3 * q[24 + c]!;
    tmp3 = i1 * q[8 + c]!;
    z1 = tmp0 + tmp3;
    z2 = tmp1 + tmp2;
    z3 = tmp0 + tmp2;
    let z4 = tmp1 + tmp3;
    const z5 = (z3 + z4) * F_1_175;
    tmp0 *= F_0_298;
    tmp1 *= F_2_053;
    tmp2 *= F_3_072;
    tmp3 *= F_1_501;
    z1 *= -F_0_899;
    z2 *= -F_2_562;
    z3 *= -F_1_961;
    z4 *= -F_0_390;
    z3 += z5;
    z4 += z5;
    tmp0 += z1 + z3;
    tmp1 += z2 + z4;
    tmp2 += z2 + z3;
    tmp3 += z1 + z4;
    ws[c] = (t10 + tmp3 + R1) >> D1;
    ws[56 + c] = (t10 - tmp3 + R1) >> D1;
    ws[8 + c] = (t11 + tmp2 + R1) >> D1;
    ws[48 + c] = (t11 - tmp2 + R1) >> D1;
    ws[16 + c] = (t12 + tmp1 + R1) >> D1;
    ws[40 + c] = (t12 - tmp1 + R1) >> D1;
    ws[24 + c] = (t13 + tmp0 + R1) >> D1;
    ws[32 + c] = (t13 - tmp0 + R1) >> D1;
  }
  const L = IDCT_LIMIT;
  for (let r = 0; r < 8; r++) {
    const w = r * 8;
    const d = o + r * stride;
    let z2 = ws[w + 2]!;
    let z3 = ws[w + 6]!;
    let z1 = (z2 + z3) * F_0_541;
    let tmp2 = z1 + z3 * -F_1_847;
    let tmp3 = z1 + z2 * F_0_765;
    let tmp0 = (ws[w]! + ws[w + 4]!) * 8192;
    let tmp1 = (ws[w]! - ws[w + 4]!) * 8192;
    const t10 = tmp0 + tmp3;
    const t13 = tmp0 - tmp3;
    const t11 = tmp1 + tmp2;
    const t12 = tmp1 - tmp2;
    tmp0 = ws[w + 7]!;
    tmp1 = ws[w + 5]!;
    tmp2 = ws[w + 3]!;
    tmp3 = ws[w + 1]!;
    z1 = tmp0 + tmp3;
    z2 = tmp1 + tmp2;
    z3 = tmp0 + tmp2;
    let z4 = tmp1 + tmp3;
    const z5 = (z3 + z4) * F_1_175;
    tmp0 *= F_0_298;
    tmp1 *= F_2_053;
    tmp2 *= F_3_072;
    tmp3 *= F_1_501;
    z1 *= -F_0_899;
    z2 *= -F_2_562;
    z3 *= -F_1_961;
    z4 *= -F_0_390;
    z3 += z5;
    z4 += z5;
    tmp0 += z1 + z3;
    tmp1 += z2 + z4;
    tmp2 += z2 + z3;
    tmp3 += z1 + z4;
    out[d] = L[((t10 + tmp3 + R2) >> D2) & 1023]!;
    out[d + 7] = L[((t10 - tmp3 + R2) >> D2) & 1023]!;
    out[d + 1] = L[((t11 + tmp2 + R2) >> D2) & 1023]!;
    out[d + 6] = L[((t11 - tmp2 + R2) >> D2) & 1023]!;
    out[d + 2] = L[((t12 + tmp1 + R2) >> D2) & 1023]!;
    out[d + 5] = L[((t12 - tmp1 + R2) >> D2) & 1023]!;
    out[d + 3] = L[((t13 + tmp0 + R2) >> D2) & 1023]!;
    out[d + 4] = L[((t13 - tmp0 + R2) >> D2) & 1023]!;
  }
}

// libjpeg's jdcolor.c tables, 16-bit fixed point.
const FIX16 = (x: number): number => Math.floor(x * 65536 + 0.5);
const CR_R = new Int32Array(256);
const CB_B = new Int32Array(256);
const CR_G = new Float64Array(256);
const CB_G = new Float64Array(256);
for (let i = 0, x = -128; i < 256; i++, x++) {
  CR_R[i] = Math.floor((FIX16(1.402) * x + 32768) / 65536);
  CB_B[i] = Math.floor((FIX16(1.772) * x + 32768) / 65536);
  CR_G[i] = -FIX16(0.71414) * x;
  CB_G[i] = -FIX16(0.34414) * x + 32768;
}
const clamp8 = (v: number): number => (v < 0 ? 0 : v > 255 ? 255 : v);

/** Whether a three-component JPEG is YCbCr, decided as libjpeg decides it, and the evidence. */
export function colourTransformOf(h: JpegHeader): { readonly ycc: boolean; readonly why: string } {
  const ids = h.frame.comps.map((c) => c.id);
  if (h.jfif) return { ycc: true, why: "jfif" };
  if (h.adobe) return { ycc: h.adobe.transform !== 0, why: `adobe-transform-${h.adobe.transform}` };
  if (ids[0] === 82 && ids[1] === 71 && ids[2] === 66) return { ycc: false, why: "component-ids-rgb" };
  return { ycc: true, why: "default-for-three" };
}

/** A strip of finished rows: `count` rows from row `y0`, `comps` samples a pixel. */
export type RowsHandler = (rows: Uint8Array, y0: number, count: number) => void;

/** The frame a strip decode answers. */
interface DecodedFrame {
  readonly width: number;
  readonly height: number;
  readonly comps: number;
  readonly source: Readonly<Record<string, string | number>>;
}

/** Decodes and turns a JPEG whole; throws a refusal. */
export function decodeJpegWhole(d: Uint8Array, options: JpegOptions = {}): DecodedSamples {
  const rotate = options.rotate ?? 0;
  const deg = ((Math.trunc(rotate) % 360) + 360) % 360;
  const expectComps = options.expectComps ?? null;
  const colorTransform = options.colorTransform ?? null;
  if (deg % 90) {
    // The data is read first so a file that does not decode is refused for that, as before any turn is judged.
    decodeStrips(d, expectComps, colorTransform, () => {}, false);
    throw refusedAt("unsupported-rotation", "rotate", { rotate });
  }
  let out: Uint8Array | null = null;
  let W2 = 0;
  let H2 = 0;
  let W = 0;
  let H = 0;
  let nc = 0;
  const info = decodeStrips(
    d,
    expectComps,
    colorTransform,
    (rows, y0, count) => {
      if (!out) {
        [W2, H2] = deg === 90 || deg === 270 ? [H, W] : [W, H];
        out = new Uint8Array(W2 * H2 * nc);
      }
      if (deg === 0) {
        out.set(rows, y0 * W * nc);
        return;
      }
      for (let j = 0; j < count; j++) {
        const y = y0 + j;
        for (let x = 0; x < W; x++) {
          let X: number;
          let Y: number;
          if (deg === 90) {
            X = H - 1 - y;
            Y = x;
          } else if (deg === 180) {
            X = W - 1 - x;
            Y = H - 1 - y;
          } else {
            X = y;
            Y = W - 1 - x;
          }
          const o = (Y * W2 + X) * nc;
          const s = (j * W + x) * nc;
          out[o] = rows[s]!;
          if (nc === 3) {
            out[o + 1] = rows[s + 1]!;
            out[o + 2] = rows[s + 2]!;
          }
        }
      }
    },
    false,
    (w, h, n) => {
      // Judged before the frame's buffer is sized, and so before the data is known to be whole.
      if (w * h * n > WORKING_SET_MAX)
        throw tooLarge(["image", "working_set"], w * h * n, "working-set", { width: w, height: h, components: n });
      W = w;
      H = h;
      nc = n;
    },
  );
  return {
    ok: true,
    width: W2,
    height: H2,
    comps: info.comps,
    samples: out ?? new Uint8Array(0),
    facts: info.source,
  };
}

/** Decodes a JPEG a strip of rows at a time, handing each to `onRows`; held to the rows ceiling; throws a refusal. */
export function decodeJpegRows(
  d: Uint8Array,
  onRows: RowsHandler,
  options: { readonly expectComps?: number | null; readonly colorTransform?: number | null } = {},
): DecodedFrame {
  return decodeStrips(d, options.expectComps ?? null, options.colorTransform ?? null, onRows, true);
}

interface Plane {
  readonly c: FrameComponent;
  readonly dc: Huffman;
  readonly ac: Huffman;
  readonly q: Int32Array;
  pred: number;
  readonly hx: number;
  readonly vx: number;
  readonly stride: number;
  readonly rowsPer: number;
  readonly dw: number;
  readonly dh: number;
  base: number;
  // One strip of the component, plus one row kept above it for the vertical upsampler.
  readonly data: Uint8Array;
  readonly tmp: Uint8Array;
}

function decodeStrips(
  d: Uint8Array,
  expectComps: number | null,
  colorTransform: number | null,
  emit: RowsHandler,
  viaRows: boolean,
  shapeOf?: (width: number, height: number, comps: number) => void,
): DecodedFrame {
  const h = readJpegHeader(d);
  const { frame, qt, hts, scan } = h;
  const nc = frame.comps.length;
  if (nc !== 1 && nc !== 3) throw refusedAt("unsupported-components", "components", { components: nc });
  if (expectComps !== null && expectComps !== nc)
    throw refusedAt("component-mismatch", "components", { declared: expectComps, stream: nc });
  let colour: { readonly ycc: boolean; readonly why: string } | null = null;
  if (nc === 3) {
    colour = colourTransformOf(h);
    if (colorTransform !== null && (colorTransform !== 0) !== colour.ycc)
      throw refusedAt("color-transform-conflict", "color-transform", { declared: colorTransform, stream: colour.why });
  }
  if (scan.comps.length !== nc)
    throw refusedAt("unsupported-process", "multi-scan", { process: "multi-scan-sequential", components: nc });
  const hmax = Math.max(...frame.comps.map((c) => c.h));
  const vmax = Math.max(...frame.comps.map((c) => c.v));
  const sampling = frame.comps.map((c) => `${c.h}x${c.v}`).join(",");
  for (const c of frame.comps) {
    const hx = hmax / c.h;
    const vx = vmax / c.v;
    const ok = (hx === 1 || hx === 2) && (vx === 1 || vx === 2);
    if (!ok || c.h < 1 || c.v < 1) throw refusedAt("unsupported-sampling", "sampling", { sampling });
    if (!qt[c.tq]) throw refusedAt("corrupt", "quantisation-table-missing", { table: c.tq });
  }
  const W = frame.width;
  const H = frame.height;
  if (W * H > (viaRows ? ROWS_PIXELS_MAX : PIXELS_MAX))
    throw tooLarge(["image", viaRows ? "rows_pixels" : "pixels"], W * H, "frame-pixels", {
      width: W,
      height: H,
      components: nc,
    });
  shapeOf?.(W, H, nc);

  const single = nc === 1;
  const mcux = Math.ceil(W / (8 * hmax));
  const mcuy = Math.ceil(H / (8 * vmax));
  // A single-component scan is not interleaved: its units are blocks, whatever the component's sampling.
  const unitsPerRow = single ? Math.ceil(W / 8) : mcux;
  const strips = single ? Math.ceil(H / 8) : mcuy;
  const outPerStrip = single ? 8 : 8 * vmax;
  const planes: Plane[] = frame.comps.map((c) => {
    const sc = scan.comps.find((s) => s.id === c.id);
    const dc = sc ? hts.dc[sc.td] : undefined;
    const ac = sc ? hts.ac[sc.ta] : undefined;
    if (!dc || !ac) throw refusedAt("corrupt", "huffman-table-missing", { component: c.id });
    const hx = single ? 1 : hmax / c.h;
    const vx = single ? 1 : vmax / c.v;
    const stride = mcux * c.h * 8;
    const rowsPer = single ? 8 : 8 * c.v;
    const dw = Math.ceil((W * c.h) / hmax);
    return {
      c,
      dc,
      ac,
      q: qt[c.tq]!,
      pred: 0,
      hx,
      vx,
      stride,
      rowsPer,
      dw,
      dh: Math.ceil((H * c.v) / vmax),
      base: 0,
      data: new Uint8Array((rowsPer + 1) * stride),
      tmp: new Uint8Array(hx === 1 && vx === 1 ? 0 : dw * hx),
    };
  });
  // A vertically subsampled component's last row of a strip needs the next strip's first, so its strip is emitted
  // one row short until the next arrives.
  const waits = planes.some((pl) => pl.vx === 2);

  const br = new Bits(d, scan.dataAt);
  const coef = new Int32Array(64);
  const ws = new Int32Array(64);
  let fabricated = false;
  const decodeBlock = (pl: Plane, bx: number, by: number): void => {
    coef.fill(0);
    const t = br.decode(pl.dc);
    const diff = br.receiveExtend(t);
    pl.pred += diff;
    coef[0] = (pl.pred << 16) >> 16;
    for (let k = 1; k < 64; ) {
      const rs = br.decode(pl.ac);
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
      coef[ZIGZAG[k]!] = (br.receiveExtend(s) << 16) >> 16;
      k++;
    }
    if (!fabricated) idctIslow(coef, pl.q, pl.data, (1 + by * 8) * pl.stride + bx * 8, pl.stride, ws);
  };

  // The offset of a component row in its strip buffer, the image's edge rows repeated as libjpeg repeats them.
  const rowAt = (pl: Plane, y: number): number => ((y < 0 ? 0 : y >= pl.dh ? pl.dh - 1 : y) - pl.base + 1) * pl.stride;

  const fullRow = (pl: Plane, oy: number): [Uint8Array, number] => {
    const { hx, vx, data: src, dw, tmp } = pl;
    if (vx === 1) {
      if (hx === 1) return [src, rowAt(pl, oy)];
      h2v1Row(src, rowAt(pl, oy), dw, tmp, 0);
      return [tmp, 0];
    }
    const cy = oy >> 1;
    const below = oy & 1;
    const r0 = rowAt(pl, cy);
    if (hx === 1) {
      const r1 = rowAt(pl, below ? cy + 1 : cy - 1);
      const bias = below ? 2 : 1;
      for (let x = 0; x < dw; x++) tmp[x] = (src[r0 + x]! * 3 + src[r1 + x]! + bias) >> 2;
    } else if (dw <= 2) {
      for (let x = 0; x < dw; x++) {
        tmp[2 * x] = src[r0 + x]!;
        tmp[2 * x + 1] = src[r0 + x]!;
      }
    } else {
      const r1 = rowAt(pl, below ? cy + 1 : cy - 1);
      let thiscol = src[r0]! * 3 + src[r1]!;
      let nextcol = src[r0 + 1]! * 3 + src[r1 + 1]!;
      let lastcol: number;
      tmp[0] = (thiscol * 4 + 8) >> 4;
      tmp[1] = (thiscol * 3 + nextcol + 7) >> 4;
      let q = 2;
      for (let x = 2; x < dw; x++) {
        lastcol = thiscol;
        thiscol = nextcol;
        nextcol = src[r0 + x]! * 3 + src[r1 + x]!;
        tmp[q++] = (thiscol * 3 + lastcol + 8) >> 4;
        tmp[q++] = (thiscol * 3 + nextcol + 7) >> 4;
      }
      lastcol = thiscol;
      thiscol = nextcol;
      tmp[q++] = (thiscol * 3 + lastcol + 8) >> 4;
      tmp[q] = (thiscol * 4 + 7) >> 4;
    }
    return [tmp, 0];
  };

  const strip = new Uint8Array(outPerStrip * W * nc);
  let emitted = 0;
  const emitTo = (limit: number): void => {
    while (limit - emitted > outPerStrip) emitTo(emitted + outPerStrip);
    if (limit <= emitted) return;
    const count = limit - emitted;
    const rows = strip.subarray(0, count * W * nc);
    for (let j = 0; j < count; j++) {
      const oy = emitted + j;
      let o = j * W * nc;
      if (nc === 1) {
        const [a, ao] = fullRow(planes[0]!, oy);
        rows.set(a.subarray(ao, ao + W), o);
        continue;
      }
      const [a, ao] = fullRow(planes[0]!, oy);
      const [b, bo] = fullRow(planes[1]!, oy);
      const [c, co] = fullRow(planes[2]!, oy);
      if (colour?.ycc) {
        for (let x = 0; x < W; x++, o += 3) {
          const Y = a[ao + x]!;
          const cb = b[bo + x]!;
          const cr = c[co + x]!;
          rows[o] = clamp8(Y + CR_R[cr]!);
          rows[o + 1] = clamp8(Y + Math.floor((CB_G[cb]! + CR_G[cr]!) / 65536));
          rows[o + 2] = clamp8(Y + CB_B[cb]!);
        }
      } else {
        for (let x = 0; x < W; x++, o += 3) {
          rows[o] = a[ao + x]!;
          rows[o + 1] = b[bo + x]!;
          rows[o + 2] = c[co + x]!;
        }
      }
    }
    const y0 = emitted;
    emitted = limit;
    emit(rows, y0, count);
  };

  const totalUnits = unitsPerRow * strips;
  let restartsLeft = h.restart;
  let rstExpect = 0;
  for (let u = 0; u < totalUnits; u++) {
    if (h.restart) {
      if (restartsLeft === 0) {
        if (br.fabricated()) throw refusedAt("truncated", "restart-interval-short");
        const m = br.restart();
        if (m !== 0xd0 + rstExpect)
          throw refusedAt("corrupt", "restart-marker", { expected: 0xd0 + rstExpect, found: m });
        rstExpect = (rstExpect + 1) & 7;
        restartsLeft = h.restart;
        for (const pl of planes) pl.pred = 0;
      }
      restartsLeft--;
    }
    const ux = u % unitsPerRow;
    if (single) decodeBlock(planes[0]!, ux, 0);
    else
      for (const pl of planes)
        for (let v = 0; v < pl.c.v; v++) for (let hh = 0; hh < pl.c.h; hh++) decodeBlock(pl, ux * pl.c.h + hh, v);
    if (ux !== unitsPerRow - 1) continue;
    // A strip decoded from fabricated bits is never emitted: the decode is refused below instead.
    if (!fabricated && br.fabricated()) fabricated = true;
    if (fabricated) continue;
    const k = (u + 1) / unitsPerRow - 1;
    emitTo(k === strips - 1 ? H : Math.min(H, (k + 1) * outPerStrip - (waits ? 1 : 0)));
    for (const pl of planes) {
      pl.data.copyWithin(0, pl.rowsPer * pl.stride, (pl.rowsPer + 1) * pl.stride);
      pl.base += pl.rowsPer;
    }
  }
  if (br.fabricated()) throw refusedAt("truncated", "entropy-coded-data-short");

  return {
    width: W,
    height: H,
    comps: nc,
    source: {
      width: W,
      height: H,
      process: frame.process,
      sampling,
      restart: h.restart,
      colour: colour ? `${colour.why}${colour.ycc ? "-ycbcr" : "-no-transform"}` : "grey",
    },
  };
}

// libjpeg's h2v1 fancy upsampling of one row.
function h2v1Row(src: Uint8Array, r: number, dw: number, dst: Uint8Array, o: number): void {
  if (dw <= 2) {
    for (let x = 0; x < dw; x++) {
      dst[o + 2 * x] = src[r + x]!;
      dst[o + 2 * x + 1] = src[r + x]!;
    }
    return;
  }
  let v = src[r]!;
  dst[o] = v;
  dst[o + 1] = (v * 3 + src[r + 1]! + 2) >> 2;
  let q = o + 2;
  for (let x = 1; x < dw - 1; x++) {
    v = src[r + x]! * 3;
    dst[q++] = (v + src[r + x - 1]! + 1) >> 2;
    dst[q++] = (v + src[r + x + 1]! + 2) >> 2;
  }
  v = src[r + dw - 1]!;
  dst[q++] = (v * 3 + src[r + dw - 2]! + 1) >> 2;
  dst[q] = v;
}

/** The contract's `decodeJpeg`. */
export function decodeJpeg(bytes: Uint8Array, options: JpegOptions = {}): DecodedSamples | JpegRefusal {
  if (!(bytes instanceof Uint8Array)) return { ok: false, code: "not-a-jpeg", detail: "not-bytes" };
  return catching<DecodedSamples, JpegRefusal>(() => decodeJpegWhole(bytes, options));
}
