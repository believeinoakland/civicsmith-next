// A JBIG2 decoder (T.88) for the embedded streams a PDF carries: every region type a page composes from (generic,
// refinement, text, halftone, and the symbol and pattern dictionaries they draw on), arithmetic- or MMR- or
// Huffman-coded, pixel-exact with jbig2dec. What it does not decode is refused naming the feature. Every bitmap is
// judged against the image ceilings, and a dictionary's symbols against the retained-objects ceiling, before any of
// it is allocated; a bitmap is held a byte a pixel, so the pixel ceiling bounds its bytes too.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DecodedBilevel, Facts, Jbig2Feature, Jbig2Refusal } from "../../contract.ts";
import { catching, Refused, refused, refusedAt, tooLarge } from "../refusal.ts";
import { MqDecoder, mqContexts } from "./mq.ts";

const unsupported = (feature: Jbig2Feature, facts?: Facts) =>
  refused("unsupported", facts === undefined ? { feature } : { feature, facts });
const corrupt = (detail: string, facts?: Facts) => refusedAt("corrupt", detail, facts);
const truncated = (detail: string, facts?: Facts) => refusedAt("truncated", detail, facts);

const PIXELS_MAX = boundOf("image", "pixels");
const EDGE_MAX = boundOf("image", "edge");
const OBJECTS_MAX = boundOf("image", "retained_objects");
const BITMAPS_MAX = boundOf("image", "bitmaps");

const tooWide = (w: number, h: number) =>
  tooLarge(["image", "edge"], Math.max(w, h), "bitmap-edge", { width: w, height: h });
const tooMany = (w: number, h: number) =>
  tooLarge(["image", "pixels"], w * h, "bitmap-pixels", { width: w, height: h });
const tooManyObjects = (n: number, detail: string) => tooLarge(["image", "retained_objects"], n, detail);

/** How many points a decode makes and places in all: a few times the largest picture, for one drawn in layers. */
const POINTS_MOST = 4 * PIXELS_MAX;
/** What a bitmap takes beside its points, or a line of a code's table; and an entry of a list. */
const EACH_BYTES = 200;
const ENTRY_BYTES = 8;
/** What one bitmap, placing or class of heights counts for beside its points: a file of a few KB may state millions that
 *  have none, or lie outside the region. */
const EACH_POINTS = 100;

/** What the decode in hand holds, in bytes, and how many points it made and placed. A decode never waits, so there is one
 *  at a time; each begins them anew. */
let held = 0;
let points = 0;
function hold(bytes: number): void {
  held += bytes;
  if (held > BITMAPS_MAX) throw tooLarge(["image", "bitmaps"], held, "bitmaps-held");
}
function draw(n: number): void {
  points += n;
  if (points > POINTS_MOST) throw tooLarge(["image", "pixels"], points, "points-drawn");
}
const sizeOf = (bm: Bitmap): number => bm.w * bm.h + EACH_BYTES;

/** A bitmap, a byte a pixel, 1 black. */
interface Bitmap {
  readonly w: number;
  readonly h: number;
  d: Uint8Array;
}

const bitmap = (w: number, h: number, fill = 0): Bitmap => {
  if (!(Number.isInteger(w) && Number.isInteger(h)) || w < 0 || h < 0) throw corrupt("bitmap-size-x");
  if (Math.max(w, h) > EDGE_MAX) throw tooWide(w, h);
  if (w * h > PIXELS_MAX) throw tooMany(w, h);
  hold(w * h + EACH_BYTES);
  draw(w * h + EACH_POINTS);
  const d = new Uint8Array(w * h);
  if (fill) d.fill(1);
  return { w, h, d };
};
const NO_POINTS = new Uint8Array(0);

function compose(dst: Bitmap, src: Bitmap, x: number, y: number, op: number): void {
  const x0 = Math.max(0, x),
    y0 = Math.max(0, y);
  const x1 = Math.min(dst.w, x + src.w),
    y1 = Math.min(dst.h, y + src.h);
  if (x0 >= x1 || y0 >= y1) return;
  draw((x1 - x0) * (y1 - y0));
  const D = dst.d,
    S = src.d;
  for (let yy = y0; yy < y1; yy++) {
    let di = yy * dst.w + x0,
      si = (yy - y) * src.w + (x0 - x);
    const de = yy * dst.w + x1;
    switch (op) {
      case 0:
        for (; di < de; di++, si++) D[di]! |= S[si]!;
        break;
      case 1:
        for (; di < de; di++, si++) D[di]! &= S[si]!;
        break;
      case 2:
        for (; di < de; di++, si++) D[di]! ^= S[si]!;
        break;
      case 3:
        for (; di < de; di++, si++) D[di] = 1 - (D[di]! ^ S[si]!);
        break;
      case 4:
        for (; di < de; di++, si++) D[di] = S[si]!;
        break;
      default:
        throw corrupt("combination-operator");
    }
  }
}

// A segment's fields, big-endian; `what` names the field a short read was reading.
class Reader {
  readonly d: Uint8Array;
  p: number;
  readonly end: number;
  constructor(d: Uint8Array, p = 0, end = d.length) {
    this.d = d;
    this.p = p;
    this.end = end;
  }
  need(n: number, what: string): void {
    if (this.p + n > this.end) throw truncated("field-short", { field: what, need: n });
  }
  u8(what = "byte"): number {
    this.need(1, what);
    return this.d[this.p++]!;
  }
  u16(what = "16-bit-field"): number {
    this.need(2, what);
    const v = (this.d[this.p]! << 8) | this.d[this.p + 1]!;
    this.p += 2;
    return v;
  }
  u32(what = "32-bit-field"): number {
    this.need(4, what);
    const d = this.d;
    const p = this.p;
    this.p += 4;
    return ((d[p]! << 24) | (d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!) >>> 0;
  }
  i32(what: string): number {
    return this.u32(what) | 0;
  }
  i8(what: string): number {
    const v = this.u8(what);
    return v > 127 ? v - 256 : v;
  }
}

// Out-of-band: the integer decoders' end-of-run value.
const OOB = null;
type Int = number | null;
const iaCtx = () => mqContexts(512);

function iaDecode(mq: MqDecoder, ctx: Uint8Array): Int {
  let prev = 1;
  const bit = () => {
    const b = mq.decode(ctx, prev);
    prev = prev < 256 ? (prev << 1) | b : (((prev << 1) | b) & 511) | 256;
    return b;
  };
  const s = bit();
  let n: number;
  let off: number;
  if (!bit()) {
    n = 2;
    off = 0;
  } else if (!bit()) {
    n = 4;
    off = 4;
  } else if (!bit()) {
    n = 6;
    off = 20;
  } else if (!bit()) {
    n = 8;
    off = 84;
  } else if (!bit()) {
    n = 12;
    off = 340;
  } else {
    n = 32;
    off = 4436;
  }
  let v = 0;
  for (let i = 0; i < n; i++) v = v * 2 + bit();
  v = Math.min(v + off, 0x7fffffff);
  if (s && v === 0) return OOB;
  return s ? -v : v;
}

function iaidDecode(mq: MqDecoder, ctx: Uint8Array, len: number): number {
  let prev = 1;
  for (let i = 0; i < len; i++) prev = (prev << 1) | mq.decode(ctx, prev);
  return prev - (1 << len);
}

const intOrThrow = (v: Int, what: string): number => {
  if (v === OOB) throw corrupt("oob-where-required", { field: what });
  return v;
};

/** A Huffman table line: prefix length, range length, range low, and its kind ("", "low", "high", "oob"). */
type Line = readonly [number, number, number, string];
const L = (p: number, r: number, low: number, kind = ""): Line => [p, r, low, kind];
// T.88 Annex B's standard tables B.1 to B.15.
const STANDARD_TABLES: Readonly<Record<number, readonly Line[]>> = {
  1: [L(1, 4, 0), L(2, 8, 16), L(3, 16, 272), L(3, 32, 65808, "high")],
  2: [L(1, 0, 0), L(2, 0, 1), L(3, 0, 2), L(4, 3, 3), L(5, 6, 11), L(6, 32, 75, "high"), L(6, 0, 0, "oob")],
  3: [
    L(8, 8, -256),
    L(1, 0, 0),
    L(2, 0, 1),
    L(3, 0, 2),
    L(4, 3, 3),
    L(5, 6, 11),
    L(8, 32, -257, "low"),
    L(7, 32, 75, "high"),
    L(6, 0, 0, "oob"),
  ],
  4: [L(1, 0, 1), L(2, 0, 2), L(3, 0, 3), L(4, 3, 4), L(5, 6, 12), L(5, 32, 76, "high")],
  5: [
    L(7, 8, -255),
    L(1, 0, 1),
    L(2, 0, 2),
    L(3, 0, 3),
    L(4, 3, 4),
    L(5, 6, 12),
    L(7, 32, -256, "low"),
    L(6, 32, 76, "high"),
  ],
  6: [
    L(5, 10, -2048),
    L(4, 9, -1024),
    L(4, 8, -512),
    L(4, 7, -256),
    L(5, 6, -128),
    L(5, 5, -64),
    L(4, 5, -32),
    L(2, 7, 0),
    L(3, 7, 128),
    L(3, 8, 256),
    L(4, 9, 512),
    L(4, 10, 1024),
    L(6, 32, -2049, "low"),
    L(6, 32, 2048, "high"),
  ],
  7: [
    L(4, 9, -1024),
    L(3, 8, -512),
    L(4, 7, -256),
    L(5, 6, -128),
    L(5, 5, -64),
    L(4, 5, -32),
    L(4, 5, 0),
    L(5, 5, 32),
    L(5, 6, 64),
    L(4, 7, 128),
    L(3, 8, 256),
    L(3, 9, 512),
    L(3, 10, 1024),
    L(5, 32, -1025, "low"),
    L(5, 32, 2048, "high"),
  ],
  8: [
    L(8, 3, -15),
    L(9, 1, -7),
    L(8, 1, -5),
    L(9, 0, -3),
    L(7, 0, -2),
    L(4, 0, -1),
    L(2, 1, 0),
    L(5, 0, 2),
    L(6, 0, 3),
    L(3, 4, 4),
    L(6, 1, 20),
    L(4, 4, 22),
    L(4, 5, 38),
    L(5, 6, 70),
    L(5, 7, 134),
    L(6, 7, 262),
    L(7, 8, 390),
    L(6, 10, 646),
    L(9, 32, -16, "low"),
    L(9, 32, 1670, "high"),
    L(2, 0, 0, "oob"),
  ],
  9: [
    L(8, 4, -31),
    L(9, 2, -15),
    L(8, 2, -11),
    L(9, 1, -7),
    L(7, 1, -5),
    L(4, 1, -3),
    L(3, 1, -1),
    L(3, 1, 1),
    L(5, 1, 3),
    L(6, 1, 5),
    L(3, 5, 7),
    L(6, 2, 39),
    L(4, 5, 43),
    L(4, 6, 75),
    L(5, 7, 139),
    L(5, 8, 267),
    L(6, 8, 523),
    L(7, 9, 779),
    L(6, 11, 1291),
    L(9, 32, -32, "low"),
    L(9, 32, 3339, "high"),
    L(2, 0, 0, "oob"),
  ],
  10: [
    L(7, 4, -21),
    L(8, 0, -5),
    L(7, 0, -4),
    L(5, 0, -3),
    L(2, 2, -2),
    L(5, 0, 2),
    L(6, 0, 3),
    L(7, 0, 4),
    L(8, 0, 5),
    L(2, 6, 6),
    L(5, 5, 70),
    L(6, 5, 102),
    L(6, 6, 134),
    L(6, 7, 198),
    L(6, 8, 326),
    L(6, 9, 582),
    L(6, 10, 1094),
    L(7, 11, 2118),
    L(8, 32, -22, "low"),
    L(8, 32, 4166, "high"),
    L(2, 0, 0, "oob"),
  ],
  11: [
    L(1, 0, 1),
    L(2, 1, 2),
    L(4, 0, 4),
    L(4, 1, 5),
    L(5, 1, 7),
    L(5, 2, 9),
    L(6, 2, 13),
    L(7, 2, 17),
    L(7, 3, 21),
    L(7, 4, 29),
    L(7, 5, 45),
    L(7, 6, 77),
    L(7, 32, 141, "high"),
  ],
  12: [
    L(1, 0, 1),
    L(2, 0, 2),
    L(3, 1, 3),
    L(5, 0, 5),
    L(5, 1, 6),
    L(6, 1, 8),
    L(7, 0, 10),
    L(7, 1, 11),
    L(7, 2, 13),
    L(7, 3, 17),
    L(7, 4, 25),
    L(8, 5, 41),
    L(8, 32, 73, "high"),
  ],
  13: [
    L(1, 0, 1),
    L(3, 0, 2),
    L(4, 0, 3),
    L(5, 0, 4),
    L(4, 1, 5),
    L(3, 3, 7),
    L(6, 1, 15),
    L(6, 2, 17),
    L(6, 3, 21),
    L(6, 4, 29),
    L(6, 5, 45),
    L(7, 6, 77),
    L(7, 32, 141, "high"),
  ],
  14: [L(3, 0, -2), L(3, 0, -1), L(1, 0, 0), L(3, 0, 1), L(3, 0, 2)],
  15: [
    L(7, 4, -24),
    L(6, 2, -8),
    L(5, 1, -4),
    L(4, 0, -2),
    L(3, 0, -1),
    L(1, 0, 0),
    L(3, 0, 1),
    L(4, 0, 2),
    L(5, 1, 3),
    L(6, 2, 5),
    L(7, 4, 9),
    L(7, 32, -25, "low"),
    L(7, 32, 25, "high"),
  ],
};

interface Table {
  readonly maxLen: number;
  readonly byLen: ReadonlyMap<number, Line>;
}

function table(lines: readonly Line[]): Table {
  const maxLen = lines.reduce((most, l) => Math.max(most, l[0]), 0);
  draw(maxLen * lines.length);
  const count = new Array(maxLen + 1).fill(0);
  for (const l of lines) if (l[0]) count[l[0]]++;
  const byLen = new Map<number, Line>();
  let first = 0;
  for (let len = 1; len <= maxLen; len++) {
    first = (first + count[len - 1]) * 2;
    let code = first;
    for (const l of lines) if (l[0] === len) byLen.set(len * 0x100000000 + code++, l);
  }
  return { maxLen, byLen };
}
const STD: ReadonlyMap<number, Table> = new Map(
  Object.entries(STANDARD_TABLES).map(([n, lines]) => [Number(n), table(lines)]),
);
const standardTable = (n: number): Table => STD.get(n)!;

// Huffman-coded data, most significant bit first.
class Bits {
  readonly d: Uint8Array;
  p: number;
  readonly end: number;
  bit = 0;
  constructor(d: Uint8Array, p: number, end: number) {
    this.d = d;
    this.p = p;
    this.end = end;
  }
  read(n: number): number {
    let v = 0;
    for (let i = 0; i < n; i++) {
      if (this.p >= this.end) throw truncated("huffman-coded-data-ends-early");
      v = v * 2 + ((this.d[this.p]! >> (7 - this.bit)) & 1);
      if (++this.bit === 8) {
        this.bit = 0;
        this.p++;
      }
    }
    return v;
  }
  align(): void {
    if (this.bit) {
      this.bit = 0;
      this.p++;
    }
  }
  huff(t: Table): Int {
    let code = 0;
    for (let len = 1; len <= t.maxLen; len++) {
      code = code * 2 + this.read(1);
      const l = t.byLen.get(len * 0x100000000 + code);
      if (!l) continue;
      const [, rangeLen, low, kind] = l;
      if (kind === "oob") return OOB;
      const off = this.read(rangeLen);
      return kind === "low" ? low - off : low + off;
    }
    throw corrupt("huffman-code-no-table");
  }
}

function parseTableSegment(data: Uint8Array): Table {
  const r = new Reader(data);
  const flags = r.u8("table-flags");
  const htoob = flags & 1,
    htps = ((flags >> 1) & 7) + 1,
    htrs = ((flags >> 4) & 7) + 1;
  const low = r.i32("htlow"),
    high = r.i32("hthigh");
  const b = new Bits(data, r.p, data.length);
  const lines: Line[] = [];
  let cur = low;
  while (cur < high) {
    const p = b.read(htps),
      rl = b.read(htrs);
    lines.push(L(p, rl, cur));
    cur += 2 ** rl;
    if (lines.length > 1 << 16) throw corrupt("custom-huffman-table-with");
  }
  lines.push(L(b.read(htps), 32, low - 1, "low"));
  lines.push(L(b.read(htps), 32, high, "high"));
  if (htoob) lines.push(L(b.read(htps), 0, 0, "oob"));
  return table(lines);
}

const TPGD_CONTEXT = [0x9b25, 0x0795, 0x00e5, 0x0195];

function decodeGenericArith(
  mq: MqDecoder,
  ctx: Uint8Array,
  w: number,
  h: number,
  template: number,
  tpgdon: number,
  at: readonly number[],
  skip: Bitmap | null = null,
): Bitmap {
  const bm = bitmap(w, h);
  const D = bm.d;
  const nat = template === 0 ? 4 : 1;
  for (let i = 0; i < nat; i++) {
    const ax = at[2 * i],
      ay = at[2 * i + 1];
    if (ay! > 0 || (ay === 0 && ax! >= 0)) throw corrupt("adaptive-template-pixel-ax-ay");
  }
  const px = (x: number, y: number): number => (x < 0 || x >= w || y < 0 ? 0 : D[y * w + x]!);
  let ltp = 0;
  const sltp = TPGD_CONTEXT[template];
  const [a1x, a1y, a2x, a2y, a3x, a3y, a4x, a4y] = at;
  for (let y = 0; y < h; y++) {
    if (tpgdon) {
      ltp ^= mq.decode(ctx, sltp!);
      if (ltp) {
        if (y > 0) D.copyWithin(y * w, (y - 1) * w, y * w);
        continue;
      }
    }
    const r0 = y * w,
      r1 = r0 - w,
      r2 = r1 - w;
    const has1 = y >= 1,
      has2 = y >= 2;
    const p1 = (x: number): number => (has1 && x >= 0 && x < w ? D[r1 + x]! : 0);
    const p2 = (x: number): number => (has2 && x >= 0 && x < w ? D[r2 + x]! : 0);

    let c0 = 0;
    let c1: number;
    let c2: number;
    if (template === 0) {
      c1 = (p1(-2) << 4) | (p1(-1) << 3) | (p1(0) << 2) | (p1(1) << 1) | p1(2);
      c2 = (p2(-1) << 2) | (p2(0) << 1) | p2(1);
    } else if (template === 1) {
      c1 = (p1(-2) << 4) | (p1(-1) << 3) | (p1(0) << 2) | (p1(1) << 1) | p1(2);
      c2 = (p2(-1) << 3) | (p2(0) << 2) | (p2(1) << 1) | p2(2);
    } else if (template === 2) {
      c1 = (p1(-2) << 3) | (p1(-1) << 2) | (p1(0) << 1) | p1(1);
      c2 = (p2(-1) << 2) | (p2(0) << 1) | p2(1);
    } else {
      c1 = (p1(-3) << 4) | (p1(-2) << 3) | (p1(-1) << 2) | (p1(0) << 1) | p1(1);
      c2 = 0;
    }
    for (let x = 0; x < w; x++) {
      let bit = 0;
      if (!(skip && skip.d[y * w + x])) {
        let cx: number;
        if (template === 0) {
          cx =
            c0 |
            (px(x + a1x!, y + a1y!) << 4) |
            (c1 << 5) |
            (px(x + a2x!, y + a2y!) << 10) |
            (px(x + a3x!, y + a3y!) << 11) |
            (c2 << 12) |
            (px(x + a4x!, y + a4y!) << 15);
        } else if (template === 1) {
          cx = (c0 & 0x7) | (px(x + a1x!, y + a1y!) << 3) | (c1 << 4) | (c2 << 9);
        } else if (template === 2) {
          cx = (c0 & 0x3) | (px(x + a1x!, y + a1y!) << 2) | (c1 << 3) | (c2 << 7);
        } else {
          cx = c0 | (px(x + a1x!, y + a1y!) << 4) | (c1 << 5);
        }
        bit = mq.decode(ctx, cx);
      }
      D[r0 + x] = bit;
      c0 = ((c0 << 1) | bit) & 0xf;
      if (template === 0) {
        c1 = ((c1 << 1) & 0x1f) | p1(x + 3);
        c2 = ((c2 << 1) & 0x7) | p2(x + 2);
      } else if (template === 1) {
        c1 = ((c1 << 1) & 0x1f) | p1(x + 3);
        c2 = ((c2 << 1) & 0xf) | p2(x + 3);
      } else if (template === 2) {
        c1 = ((c1 << 1) & 0xf) | p1(x + 2);
        c2 = ((c2 << 1) & 0x7) | p2(x + 2);
      } else {
        c1 = ((c1 << 1) & 0x1f) | p1(x + 2);
      }
    }
  }
  return bm;
}

// T.6's two-dimensional modes: code length, code, mode, offset.
const MODES: readonly (readonly [number, number, string, number])[] = [
  [1, 0b1, "V", 0],
  [3, 0b011, "V", 1],
  [3, 0b010, "V", -1],
  [3, 0b001, "H", 0],
  [4, 0b0001, "P", 0],
  [6, 0b000011, "V", 2],
  [6, 0b000010, "V", -2],
  [7, 0b0000011, "V", 3],
  [7, 0b0000010, "V", -3],
];

// T.4's run-length codes: length, code, run.
const WHITE: readonly (readonly [number, number, number])[] = [
  [8, 0x35, 0],
  [6, 0x7, 1],
  [4, 0x7, 2],
  [4, 0x8, 3],
  [4, 0xb, 4],
  [4, 0xc, 5],
  [4, 0xe, 6],
  [4, 0xf, 7],
  [5, 0x13, 8],
  [5, 0x14, 9],
  [5, 0x7, 10],
  [5, 0x8, 11],
  [6, 0x8, 12],
  [6, 0x3, 13],
  [6, 0x34, 14],
  [6, 0x35, 15],
  [6, 0x2a, 16],
  [6, 0x2b, 17],
  [7, 0x27, 18],
  [7, 0xc, 19],
  [7, 0x8, 20],
  [7, 0x17, 21],
  [7, 0x3, 22],
  [7, 0x4, 23],
  [7, 0x28, 24],
  [7, 0x2b, 25],
  [7, 0x13, 26],
  [7, 0x24, 27],
  [7, 0x18, 28],
  [8, 0x2, 29],
  [8, 0x3, 30],
  [8, 0x1a, 31],
  [8, 0x1b, 32],
  [8, 0x12, 33],
  [8, 0x13, 34],
  [8, 0x14, 35],
  [8, 0x15, 36],
  [8, 0x16, 37],
  [8, 0x17, 38],
  [8, 0x28, 39],
  [8, 0x29, 40],
  [8, 0x2a, 41],
  [8, 0x2b, 42],
  [8, 0x2c, 43],
  [8, 0x2d, 44],
  [8, 0x4, 45],
  [8, 0x5, 46],
  [8, 0xa, 47],
  [8, 0xb, 48],
  [8, 0x52, 49],
  [8, 0x53, 50],
  [8, 0x54, 51],
  [8, 0x55, 52],
  [8, 0x24, 53],
  [8, 0x25, 54],
  [8, 0x58, 55],
  [8, 0x59, 56],
  [8, 0x5a, 57],
  [8, 0x5b, 58],
  [8, 0x4a, 59],
  [8, 0x4b, 60],
  [8, 0x32, 61],
  [8, 0x33, 62],
  [8, 0x34, 63],
  [5, 0x1b, 64],
  [5, 0x12, 128],
  [6, 0x17, 192],
  [7, 0x37, 256],
  [8, 0x36, 320],
  [8, 0x37, 384],
  [8, 0x64, 448],
  [8, 0x65, 512],
  [8, 0x68, 576],
  [8, 0x67, 640],
  [9, 0xcc, 704],
  [9, 0xcd, 768],
  [9, 0xd2, 832],
  [9, 0xd3, 896],
  [9, 0xd4, 960],
  [9, 0xd5, 1024],
  [9, 0xd6, 1088],
  [9, 0xd7, 1152],
  [9, 0xd8, 1216],
  [9, 0xd9, 1280],
  [9, 0xda, 1344],
  [9, 0xdb, 1408],
  [9, 0x98, 1472],
  [9, 0x99, 1536],
  [9, 0x9a, 1600],
  [6, 0x18, 1664],
  [9, 0x9b, 1728],
];
const BLACK: readonly (readonly [number, number, number])[] = [
  [10, 0x37, 0],
  [3, 0x2, 1],
  [2, 0x3, 2],
  [2, 0x2, 3],
  [3, 0x3, 4],
  [4, 0x3, 5],
  [4, 0x2, 6],
  [5, 0x3, 7],
  [6, 0x5, 8],
  [6, 0x4, 9],
  [7, 0x4, 10],
  [7, 0x5, 11],
  [7, 0x7, 12],
  [8, 0x4, 13],
  [8, 0x7, 14],
  [9, 0x18, 15],
  [10, 0x17, 16],
  [10, 0x18, 17],
  [10, 0x8, 18],
  [11, 0x67, 19],
  [11, 0x68, 20],
  [11, 0x6c, 21],
  [11, 0x37, 22],
  [11, 0x28, 23],
  [11, 0x17, 24],
  [11, 0x18, 25],
  [12, 0xca, 26],
  [12, 0xcb, 27],
  [12, 0xcc, 28],
  [12, 0xcd, 29],
  [12, 0x68, 30],
  [12, 0x69, 31],
  [12, 0x6a, 32],
  [12, 0x6b, 33],
  [12, 0xd2, 34],
  [12, 0xd3, 35],
  [12, 0xd4, 36],
  [12, 0xd5, 37],
  [12, 0xd6, 38],
  [12, 0xd7, 39],
  [12, 0x6c, 40],
  [12, 0x6d, 41],
  [12, 0xda, 42],
  [12, 0xdb, 43],
  [12, 0x54, 44],
  [12, 0x55, 45],
  [12, 0x56, 46],
  [12, 0x57, 47],
  [12, 0x64, 48],
  [12, 0x65, 49],
  [12, 0x52, 50],
  [12, 0x53, 51],
  [12, 0x24, 52],
  [12, 0x37, 53],
  [12, 0x38, 54],
  [12, 0x27, 55],
  [12, 0x28, 56],
  [12, 0x58, 57],
  [12, 0x59, 58],
  [12, 0x2b, 59],
  [12, 0x2c, 60],
  [12, 0x5a, 61],
  [12, 0x66, 62],
  [12, 0x67, 63],
  [10, 0xf, 64],
  [12, 0xc8, 128],
  [12, 0xc9, 192],
  [12, 0x5b, 256],
  [12, 0x33, 320],
  [12, 0x34, 384],
  [12, 0x35, 448],
  [13, 0x6c, 512],
  [13, 0x6d, 576],
  [13, 0x4a, 640],
  [13, 0x4b, 704],
  [13, 0x4c, 768],
  [13, 0x4d, 832],
  [13, 0x72, 896],
  [13, 0x73, 960],
  [13, 0x74, 1024],
  [13, 0x75, 1088],
  [13, 0x76, 1152],
  [13, 0x77, 1216],
  [13, 0x52, 1280],
  [13, 0x53, 1344],
  [13, 0x54, 1408],
  [13, 0x55, 1472],
  [13, 0x5a, 1536],
  [13, 0x5b, 1600],
  [13, 0x64, 1664],
  [13, 0x65, 1728],
];
const EXT: readonly (readonly [number, number, number])[] = [
  [11, 0x8, 1792],
  [11, 0xc, 1856],
  [11, 0xd, 1920],
  [12, 0x12, 1984],
  [12, 0x13, 2048],
  [12, 0x14, 2112],
  [12, 0x15, 2176],
  [12, 0x16, 2240],
  [12, 0x17, 2304],
  [12, 0x1c, 2368],
  [12, 0x1d, 2432],
  [12, 0x1e, 2496],
  [12, 0x1f, 2560],
];

function runLookup(codes: readonly (readonly [number, number, number])[]): Int32Array {
  const t = new Int32Array(1 << 13);
  for (const [n, code, run] of [...codes, ...EXT]) {
    const base = code << (13 - n);
    for (let i = 0; i < 1 << (13 - n); i++) t[base | i] = (n << 16) | (run + 1);
  }
  return t;
}
const WHITE_LUT = runLookup(WHITE),
  BLACK_LUT = runLookup(BLACK);

class MmrBits {
  private readonly d: Uint8Array;
  pos: number;
  private readonly endBit: number;
  constructor(d: Uint8Array, p: number, end: number) {
    this.d = d;
    this.pos = p * 8;
    this.endBit = end * 8;
  }
  // Past the end the reader answers zero bits.
  peek(n: number): number {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const b = this.pos + i;
      v = (v << 1) | (b < this.endBit ? (this.d[b >> 3]! >> (7 - (b & 7))) & 1 : 0);
    }
    return v;
  }
  skip(n: number): void {
    this.pos += n;
  }
  get left(): number {
    return this.endBit - this.pos;
  }
}

function mmrRun(br: MmrBits, lut: Int32Array): number {
  let total = 0;
  for (;;) {
    const e = lut[br.peek(13)];
    if (!e || e >> 16 > br.left) return -1;
    br.skip(e >> 16);
    const run = (e & 0xffff) - 1;
    total += run;
    if (run < 64) return total;
  }
}

function decodeMmr(d: Uint8Array, p: number, end: number, w: number, h: number): { bm: Bitmap; end: number } {
  const bm = bitmap(w, h);
  const br = new MmrBits(d, p, end);
  let ref = [w, w];
  for (let y = 0; y < h; y++) {
    if (br.peek(24) === 0x001001 && br.left >= 24) throw truncated("mmr-data-ends-eofb-after");
    const cur: number[] = [];
    let a0 = -1;
    let colour = 0;
    // `a0` never goes back within a row, so what the row above has before it is passed once.
    let passed = 0;
    const b1Index = () => {
      while (passed < ref.length && ref[passed]! <= a0) passed++;
      return (passed & 1) === colour ? passed : passed + 1;
    };
    let guard = 0;
    while (a0 < w) {
      if (++guard > 4 * w + 16) throw corrupt("mmr-row-that-does-not");
      let hit: (typeof MODES)[number] | null = null;
      for (const m of MODES)
        if (br.left >= m[0] && br.peek(m[0]) === m[1]) {
          hit = m;
          break;
        }
      if (!hit) throw truncated("mmr-data-ends-or-breaks");
      br.skip(hit[0]);
      if (hit[2] === "H") {
        const start = a0 < 0 ? 0 : a0;
        const r1 = mmrRun(br, colour ? BLACK_LUT : WHITE_LUT);
        const r2 = r1 < 0 ? -1 : mmrRun(br, colour ? WHITE_LUT : BLACK_LUT);
        if (r1 < 0 || r2 < 0) throw truncated("mmr-data-ends-or-breaks");
        const m1 = Math.min(w, start + r1),
          m2 = Math.min(w, m1 + r2);
        cur.push(m1, m2);
        a0 = m2;
      } else if (hit[2] === "P") {
        const i = b1Index();
        a0 = i + 1 < ref.length ? ref[i + 1]! : w;
      } else {
        const a1 = Math.max(0, Math.min(w, (ref[b1Index()] ?? w) + hit[3]));
        if (a1 < a0) throw corrupt("mmr-row-y-runs-backwards");
        cur.push(a1);
        a0 = a1;
        colour ^= 1;
      }
    }
    const row = y * w;
    let pos = 0,
      c = 0;
    for (const t of cur) {
      if (c) bm.d.fill(1, row + pos, row + Math.min(t, w));
      pos = t;
      c ^= 1;
    }
    if (c && pos < w) bm.d.fill(1, row + pos, row + w);
    ref = cur.length ? [...cur, w, w] : [w, w];
  }
  if (br.left >= 24 && br.peek(24) === 0x001001) br.skip(24);
  return { bm, end: Math.min(end, Math.ceil(br.pos / 8)) };
}

function decodeRefinement(
  mq: MqDecoder,
  ctx: Uint8Array,
  w: number,
  h: number,
  template: number,
  ref: Bitmap,
  dx: number,
  dy: number,
  tpgron: boolean | number,
  at: readonly number[],
): Bitmap {
  const bm = bitmap(w, h);
  const D = bm.d,
    R = ref.d,
    rw = ref.w,
    rh = ref.h;
  if (template === 0) {
    if (at[1]! > 0 || (at[1] === 0 && at[0]! >= 0)) throw corrupt("refinement-adaptive-pixel-is-not");
  }
  const g = (x: number, y: number): number => (x < 0 || x >= w || y < 0 || y >= h ? 0 : D[y * w + x]!);
  const r = (x: number, y: number): number => (x < 0 || x >= rw || y < 0 || y >= rh ? 0 : R[y * rw + x]!);
  const ctxOf =
    template === 0
      ? (x: number, y: number): number => {
          const i = x - dx,
            j = y - dy;
          return (
            g(x - 1, y) |
            (g(x + 1, y - 1) << 1) |
            (g(x, y - 1) << 2) |
            (g(x + at[0]!, y + at[1]!) << 3) |
            (r(i + 1, j + 1) << 4) |
            (r(i, j + 1) << 5) |
            (r(i - 1, j + 1) << 6) |
            (r(i + 1, j) << 7) |
            (r(i, j) << 8) |
            (r(i - 1, j) << 9) |
            (r(i + 1, j - 1) << 10) |
            (r(i, j - 1) << 11) |
            (r(i + at[2]!, j + at[3]!) << 12)
          );
        }
      : (x: number, y: number): number => {
          const i = x - dx,
            j = y - dy;
          return (
            g(x - 1, y) |
            (g(x + 1, y - 1) << 1) |
            (g(x, y - 1) << 2) |
            (g(x - 1, y - 1) << 3) |
            (r(i + 1, j + 1) << 4) |
            (r(i, j + 1) << 5) |
            (r(i + 1, j) << 6) |
            (r(i, j) << 7) |
            (r(i - 1, j) << 8) |
            (r(i, j - 1) << 9)
          );
        };

  const sltp = template === 0 ? 0x100 : 0x40;
  let ltp = 0;
  for (let y = 0; y < h; y++) {
    if (tpgron) ltp ^= mq.decode(ctx, sltp);
    for (let x = 0; x < w; x++) {
      if (ltp) {
        const i = x - dx,
          j = y - dy,
          m = r(i, j);
        if (
          r(i - 1, j - 1) === m &&
          r(i, j - 1) === m &&
          r(i + 1, j - 1) === m &&
          r(i - 1, j) === m &&
          r(i + 1, j) === m &&
          r(i - 1, j + 1) === m &&
          r(i, j + 1) === m &&
          r(i + 1, j + 1) === m
        ) {
          D[y * w + x] = m;
          continue;
        }
      }
      D[y * w + x] = mq.decode(ctx, ctxOf(x, y));
    }
  }
  return bm;
}

const CORNER = { BOTTOMLEFT: 0, TOPLEFT: 1, BOTTOMRIGHT: 2, TOPRIGHT: 3 };

interface TextParams {
  readonly w: number;
  readonly h: number;
  readonly numInstances: number;
  readonly strips: number;
  readonly logStrips: number;
  readonly refine: number;
  readonly defPixel: number;
  readonly combOp: number;
  readonly transposed: number;
  readonly refCorner: number;
  readonly dsOffset: number;
  readonly rTemplate: number;
  readonly rAt: readonly number[];
}

type IaName = "DH" | "DW" | "EX" | "AI" | "DT" | "FS" | "DS" | "IT" | "RI" | "RDW" | "RDH" | "RDX" | "RDY" | "ID";
type IaContexts = Partial<Record<IaName, Uint8Array>>;

/** How a text region's integers are read: arithmetic (`mq`, `ia`) or Huffman (`bits`, `tables`, `symCodes`). */
type TextDecoder =
  | { readonly mq: MqDecoder; readonly ia: IaContexts; readonly idLen: number; readonly gr: Uint8Array }
  | { readonly bits: Bits; readonly tables: Readonly<Record<"FS" | "DS" | "DT", Table>>; readonly symCodes: Table };

const iaOf = (ia: IaContexts, name: IaName): Uint8Array => ia[name]!;

function decodeTextRegion(p: TextParams, syms: readonly (Bitmap | undefined)[], dec: TextDecoder): Bitmap {
  const reg = bitmap(p.w, p.h, p.defPixel);
  const huff = "bits" in dec;
  const num = (name: "FS" | "DS" | "DT"): Int => {
    if ("bits" in dec) return dec.bits.huff(dec.tables[name]);
    return iaDecode(dec.mq, iaOf(dec.ia, name));
  };
  const ar = (name: IaName, what: string): number => {
    if ("bits" in dec) throw corrupt("arithmetic-field-in-huffman-region", { field: what });
    return intOrThrow(iaDecode(dec.mq, iaOf(dec.ia, name)), what);
  };
  let stript = -intOrThrow(num("DT"), "the-first-strip-s-t") * p.strips;
  let firsts = 0,
    n = 0;
  while (n < p.numInstances) {
    stript += intOrThrow(num("DT"), "a-strip-s-t") * p.strips;
    let first = true,
      curs = 0;
    for (;;) {
      if (first) {
        firsts += intOrThrow(num("FS"), "a-strip-s-first-s");
        curs = firsts;
        first = false;
      } else {
        const ids = num("DS");
        if (ids === OOB) break;
        curs += ids + p.dsOffset;
      }
      let curt = 0;
      if (p.strips !== 1) curt = "bits" in dec ? dec.bits.read(p.logStrips) : ar("IT", "symbol-t");
      const t = stript + curt;
      const id =
        "bits" in dec
          ? intOrThrow(dec.bits.huff(dec.symCodes), "symbol-id")
          : iaidDecode(dec.mq, iaOf(dec.ia, "ID"), dec.idLen);
      let ib = syms[id];
      if (id < 0 || id >= syms.length || !ib) throw corrupt("symbol-id", { id, symbols: syms.length });
      const ri = p.refine ? ("bits" in dec ? dec.bits.read(1) : ar("RI", "refinement-flag")) : 0;
      const isRefined = ri === 1 && !("bits" in dec);
      if (isRefined) {
        const rdw = ar("RDW", "RDW");
        const rdh = ar("RDH", "RDH");
        const rdx = ar("RDX", "RDX");
        const rdy = ar("RDY", "RDY");
        if (ib.w + rdw < 0 || ib.h + rdh < 0) throw corrupt("refined-symbol-negative");
        ib = decodeRefinement(
          dec.mq,
          dec.gr,
          ib.w + rdw,
          ib.h + rdh,
          p.rTemplate,
          ib,
          (rdw >> 1) + rdx,
          (rdh >> 1) + rdy,
          false,
          p.rAt,
        );
      }
      if (!p.transposed && p.refCorner > 1) curs += ib.w - 1;
      else if (p.transposed && !(p.refCorner & 1)) curs += ib.h - 1;
      const s = curs;
      let x: number;
      let y: number;
      const [u, v] = p.transposed ? [t, s] : [s, t];
      switch (p.refCorner) {
        case CORNER.TOPLEFT:
          x = u;
          y = v;
          break;
        case CORNER.TOPRIGHT:
          x = u - ib.w + 1;
          y = v;
          break;
        case CORNER.BOTTOMLEFT:
          x = u;
          y = v - ib.h + 1;
          break;
        default:
          x = u - ib.w + 1;
          y = v - ib.h + 1;
          break;
      }
      draw(EACH_POINTS);
      compose(reg, ib, x, y, p.combOp);
      if (isRefined) held -= sizeOf(ib);
      if (!p.transposed && p.refCorner < 2) curs += ib.w - 1;
      else if (p.transposed && p.refCorner & 1) curs += ib.h - 1;
      n++;
      if (n > p.numInstances + 1e6) throw corrupt("text-region-with-no");
    }
  }
  return reg;
}

function readSymbolIdTable(bits: Bits, numSyms: number): Table {
  const runLines: Line[] = [];
  for (let i = 0; i < 35; i++) runLines.push(L(bits.read(4), 0, i));
  const runTable = table(runLines);
  const lens: number[] = [];
  while (lens.length < numSyms) {
    const code = bits.huff(runTable);
    if (code === OOB || code > 34) throw corrupt("symbol-id-length-code");
    if (code < 32) lens.push(code);
    else {
      const [rep, val] =
        code === 32
          ? [3 + bits.read(2), lens.length ? lens[lens.length - 1] : -1]
          : code === 33
            ? [3 + bits.read(3), 0]
            : [11 + bits.read(7), 0];
      if (val! < 0) throw corrupt("repeated-symbol-id-length");
      for (let i = 0; i < rep; i++) lens.push(val!);
    }
  }
  if (lens.length > numSyms) throw corrupt("more-symbol-id-lengths-than");
  bits.align();
  hold(EACH_BYTES * lens.length);
  return table(lens.map((len, i) => L(len, 0, i)));
}

interface RegionInfo {
  readonly w: number;
  readonly h: number;
  readonly x: number;
  readonly y: number;
  readonly op: number;
}

function regionInfo(r: Reader): RegionInfo {
  const w = r.u32("region-width"),
    h = r.u32("region-height"),
    x = r.u32("region-x"),
    y = r.u32("region-y");
  const flags = r.u8("region-flags");
  if (flags & 0x08) throw unsupported("colour-extension");
  return { w, h, x, y, op: flags & 7 };
}

function readAt(r: Reader, n: number): number[] {
  const at: number[] = [];
  for (let i = 0; i < n; i++) at.push(r.i8("adaptive-template-x"), r.i8("adaptive-template-y"));
  return at;
}

interface Segment {
  readonly number: number;
  readonly type: number;
  readonly refs: readonly number[];
  readonly page: number;
  readonly data: Uint8Array;
}

function readSegments(d: Uint8Array, into: Segment[], limit = d.length): void {
  const r = new Reader(d, 0, limit);
  let named = 0;
  while (r.p < limit) {
    if (into.length >= OBJECTS_MAX) throw tooManyObjects(into.length + 1, "segments");
    const number = r.u32("segment-number");
    const flags = r.u8("segment-flags");
    const type = flags & 63;
    const pageAssoc4 = flags & 64;
    let count = r.u8("referred-to-count") >> 5;
    if (count === 7) {
      r.p--;
      count = r.u32("long-referred-to-count") & 0x1fffffff;
      const bytes = Math.ceil((count + 1) / 8);
      r.need(bytes, "retention-flags");
      r.p += bytes;
    } else if (count > 4) throw corrupt("referred-to-count");
    named += count;
    if (named > OBJECTS_MAX) throw tooManyObjects(named, "segments-referred-to");
    const refSize = number <= 256 ? 1 : number <= 65536 ? 2 : 4;
    const refs: number[] = [];
    for (let i = 0; i < count; i++)
      refs.push(
        refSize === 1
          ? r.u8("referred-to-segment")
          : refSize === 2
            ? r.u16("referred-to-segment")
            : r.u32("referred-to-segment"),
      );
    const page = pageAssoc4 ? r.u32("page-association") : r.u8("page-association");
    let length = r.u32("segment-data-length");
    const start = r.p;
    if (length === 0xffffffff) {
      if (type !== 38 && type !== 39) throw corrupt("segment-number-type-type");
      length = unknownLengthGeneric(d, start, limit);
    }
    r.need(length, "segment-data");
    into.push({ number, type, refs, page, data: d.subarray(start, start + length) });
    r.p = start + length;
    if (type === 51) break;
  }
}

// A generic region of unknown length ends with its end-of-data marker: 0000 for MMR, FFAC for arithmetic, then the
// row count.
function unknownLengthGeneric(d: Uint8Array, start: number, limit: number): number {
  if (start + 18 > limit) throw truncated("generic-region-header");
  const mmr = d[start + 17]! & 1;
  const hdr = 18 + (mmr ? 0 : ((d[start + 17]! >> 1) & 3) === 0 ? 8 : 2);
  for (let i = start + hdr; i + 6 <= limit; i++) {
    if (mmr ? d[i] === 0 && d[i + 1] === 0 : d[i] === 0xff && d[i + 1] === 0xac) return i + 6 - start;
  }
  throw truncated("generic-region-unknown");
}

type Result =
  | { readonly kind: "symbols"; readonly exported: readonly Bitmap[]; readonly made: number }
  | { readonly kind: "region"; readonly bm: Bitmap; readonly info: RegionInfo }
  | { readonly kind: "patterns"; readonly patterns: readonly Bitmap[] };

/** What a result takes that nothing before it holds. */
const bytesOf = (it: Result): number =>
  it.kind === "region"
    ? sizeOf(it.bm)
    : it.kind === "symbols"
      ? it.made + ENTRY_BYTES * it.exported.length
      : it.patterns.reduce((n, p) => n + sizeOf(p), 0);

interface PageInfo {
  readonly w: number;
  readonly h: number;
  readonly unknownHeight: boolean;
  readonly defPixel: number;
  readonly op: number;
  readonly maxStripe: number;
}

/** Decodes a stream and its globals; throws a refusal. */
export function decodeJbig2Whole(data: Uint8Array, globals: Uint8Array | null = null): DecodedBilevel {
  held = 0;
  points = 0;
  const segs: Segment[] = [];
  if (globals) readSegments(globals, segs);
  const nGlobal = segs.length;
  readSegments(data, segs);

  const results = new Map<number, Result>();
  const tables = new Map<number, Table>();
  let page: Bitmap | null = null;
  let pageInfo: PageInfo | null = null;
  const used = new Set<string>();
  // What the results and the tables take.
  let saved = 0;
  const save = (seg: Segment, it: Result): void => {
    results.set(seg.number, it);
    saved += bytesOf(it);
  };
  // The page's points are made when something is first drawn on it: most often one picture is all of it.
  const drawnOn = (it: Bitmap): Bitmap => {
    if (it.d === NO_POINTS) it.d = bitmap(it.w, it.h, pageInfo?.defPixel).d;
    return it;
  };

  for (let si = 0; si < segs.length; si++) {
    const seg = segs[si]!;
    try {
      page = decodeSegment(seg, page);
      // What it made and nothing keeps is let go.
      held = 0;
      hold(saved + (page ? page.d.length : 0));
    } catch (e) {
      if (e instanceof Refused)
        throw new Refused({ ...e.refusal, facts: { ...e.refusal.facts, segment_type: seg.type, segment: seg.number } });
      throw e;
    }
  }
  function decodeSegment(seg: Segment, page: Bitmap | null): Bitmap | null {
    const r = new Reader(seg.data);
    const t = seg.type;
    switch (t) {
      case 48: {
        if (page) throw unsupported("several-pages");
        const w = r.u32("page-width"),
          h = r.u32("page-height");
        r.u32("x-resolution");
        r.u32("y-resolution");
        const flags = r.u8("page-flags");
        const striping = r.u16("page-striping");
        const unknownHeight = h === 0xffffffff;
        if (unknownHeight && !(striping & 0x8000)) throw corrupt("page-unknown-height");
        pageInfo = {
          w,
          h: unknownHeight ? 0 : h,
          unknownHeight,
          defPixel: (flags >> 2) & 1,
          op: (flags >> 3) & 3,
          maxStripe: striping & 0x7fff,
        };
        page = undrawn(w, unknownHeight ? heightOf(segs) : h);
        used.add("page-information");
        break;
      }
      case 49:
      case 51:
      case 52:
        break;
      case 50: {
        r.u32("end-of-stripe-row");
        break;
      }
      case 53: {
        const lines = parseTableSegment(seg.data);
        saved += EACH_BYTES * lines.byLen.size;
        tables.set(seg.number, lines);
        used.add("custom-huffman-table");
        break;
      }
      case 62: {
        const kind = r.u32("extension-type");
        if (kind & 0x80000000) throw unsupported("necessary-extension", { extension: kind >>> 0 });
        break;
      }
      case 0: {
        save(seg, { kind: "symbols", ...decodeSymbolDict(seg, r, results, tables, used) });
        break;
      }
      case 4:
      case 6:
      case 7:
      case 20:
      case 22:
      case 23:
      case 36:
      case 38:
      case 39:
      case 40:
      case 42:
      case 43: {
        if (!page) throw unsupported("no-page");
        const info = regionInfo(r);
        let reg: Bitmap;
        if (t <= 7) reg = decodeTextSegment(seg, r, info, results, tables, used);
        else if (t <= 23) reg = decodeHalftoneSegment(seg, r, info, results, used);
        else if (t <= 39) reg = decodeGenericSegment(seg, r, info, used);
        else reg = decodeRefinementSegment(seg, r, info, results, () => drawnOn(page!), used);
        if (t === 4 || t === 20 || t === 36 || t === 40) {
          save(seg, { kind: "region", bm: reg, info });
        } else {
          const isAll = info.x === 0 && info.y === 0 && reg.w === page.w && reg.h === page.h;
          // On an empty page any of these leaves the region itself.
          if (isAll && page.d === NO_POINTS && pageInfo?.defPixel === 0 && [0, 2, 4].includes(info.op)) page.d = reg.d;
          else compose(drawnOn(page), reg, info.x, info.y, info.op);
        }
        break;
      }
      case 16: {
        save(seg, { kind: "patterns", patterns: decodePatternDict(seg, r, used) });
        break;
      }
      default:
        throw unsupported("segment-type");
    }
    return page;
  }
  if (!page) throw unsupported("no-page");
  drawnOn(page);
  const rowBytes = Math.ceil(page.w / 8);
  const packed = new Uint8Array(rowBytes * page.h);
  for (let y = 0; y < page.h; y++) {
    const row = y * page.w,
      o = y * rowBytes;
    for (let x = 0; x < page.w; x++) if (page.d[row + x]) packed[o + (x >> 3)]! |= 0x80 >> (x & 7);
  }
  return {
    ok: true,
    width: page.w,
    height: page.h,
    packed,
    facts: { segments: segs.length, global_segments: nGlobal, decoded: [...used].sort().join(",") },
  };
}

// A page of which nothing is drawn yet, held to the same ceilings.
function undrawn(w: number, h: number): Bitmap {
  if (Math.max(w, h) > EDGE_MAX) throw tooWide(w, h);
  if (w * h > PIXELS_MAX) throw tooMany(w, h);
  return { w, h, d: NO_POINTS };
}

// The height of a page that states none: as far as its stripes and what is drawn on it reach. Known before the first is
// drawn, so the page is made once, and not anew for each stripe.
function heightOf(segs: readonly Segment[]): number {
  let most = 0;
  for (const { type, data } of segs) {
    const r = new Reader(data);
    if (type === 50 && data.length >= 4) most = Math.max(most, r.u32() + 1);
    if (![6, 7, 22, 23, 38, 39, 42, 43].includes(type) || data.length < 16) continue;
    r.p = 4;
    const h = r.u32();
    r.p = 12;
    most = Math.max(most, r.u32() + h);
  }
  return most;
}

function referredSymbols(seg: Segment, results: ReadonlyMap<number, Result>): Bitmap[] {
  const out: Bitmap[] = [];
  for (const n of seg.refs) {
    const s = results.get(n);
    if (s?.kind !== "symbols") continue;
    draw(s.exported.length);
    if (out.length + s.exported.length > OBJECTS_MAX)
      throw tooManyObjects(out.length + s.exported.length, "symbols-referred-to");
    for (const one of s.exported) out.push(one);
  }
  return out;
}
function referredTables(seg: Segment, tables: ReadonlyMap<number, Table>): Table[] {
  return seg.refs.flatMap((n) => {
    const t = tables.get(n);
    return t ? [t] : [];
  });
}

function decodeGenericSegment(seg: Segment, r: Reader, info: RegionInfo, used: Set<string>): Bitmap {
  const flags = r.u8("generic-region-flags");
  const mmr = flags & 1,
    template = (flags >> 1) & 3,
    tpgdon = (flags >> 3) & 1;
  if (flags & 0x10) throw unsupported("extended-template");
  if (mmr) {
    used.add("generic-region-mmr");
    const { bm } = decodeMmr(seg.data, r.p, seg.data.length, info.w, info.h);
    return bm;
  }
  const at = readAt(r, template === 0 ? 4 : 1);
  used.add(`generic-region-arithmetic-template-${template}`);
  const mq = new MqDecoder(seg.data, r.p, seg.data.length, {
    onShort: () => {
      throw truncated("generic-regions-arithmetic-data");
    },
  });
  const bm = decodeGenericArith(mq, mqContexts(1 << 16), info.w, info.h, template, tpgdon, at);
  return bm;
}

function decodeRefinementSegment(
  seg: Segment,
  r: Reader,
  info: RegionInfo,
  results: ReadonlyMap<number, Result>,
  page: () => Bitmap,
  used: Set<string>,
): Bitmap {
  const flags = r.u8("refinement-region-flags");
  const template = flags & 1,
    tpgron = (flags >> 1) & 1;
  const at = template === 0 ? readAt(r, 2) : [0, 0, 0, 0];
  let ref: Bitmap;
  const inter = seg.refs.map((n) => results.get(n)).find((s) => s?.kind === "region");
  if (inter?.kind === "region") {
    ref = inter.bm;
  } else {
    // With no intermediate region referred to, the region refines the page's own pixels under it.
    ref = bitmap(info.w, info.h);
    compose(ref, page(), -info.x, -info.y, 4);
  }
  used.add(`generic-refinement-region-template-${template}`);
  const mq = new MqDecoder(seg.data, r.p, seg.data.length, {
    onShort: () => {
      throw truncated("refinement-regions-arithmetic-data");
    },
  });
  const bm = decodeRefinement(mq, mqContexts(1 << 13), info.w, info.h, template, ref, 0, 0, tpgron, at);
  return bm;
}

function decodeSymbolDict(
  seg: Segment,
  r: Reader,
  results: ReadonlyMap<number, Result>,
  tables: ReadonlyMap<number, Table>,
  used: Set<string>,
): { exported: Bitmap[]; made: number } {
  const flags = r.u16("symbol-dictionary-flags");
  const huff = flags & 1,
    refagg = (flags >> 1) & 1;
  const selDH = (flags >> 2) & 3,
    selDW = (flags >> 4) & 3,
    selBM = (flags >> 6) & 1,
    selAI = (flags >> 7) & 1;
  const ctxUsed = (flags >> 8) & 1;
  const template = (flags >> 10) & 3,
    rTemplate = (flags >> 12) & 1;
  if (ctxUsed) throw unsupported("reused-contexts");
  if (huff && refagg) throw unsupported("huffman-refinement");
  const at = huff ? [] : readAt(r, template === 0 ? 4 : 1);
  const rAt = refagg && rTemplate === 0 ? readAt(r, 2) : [0, 0, 0, 0];
  const numEx = r.u32("sdnumexsyms"),
    numNew = r.u32("sdnumnewsyms");
  const inSyms = referredSymbols(seg, results);
  const custom = referredTables(seg, tables);
  let ci = 0;
  const pick = (sel: number, std: readonly number[]): Table => {
    if (sel === 3 || (std.length === 1 && sel === 1)) {
      if (ci >= custom.length) throw corrupt("custom-huffman-table");
      return custom[ci++]!;
    }
    if (sel >= std.length) throw corrupt("huffman-table-selection-sel");
    return standardTable(std[sel]!);
  };
  let tDH: Table | null = null;
  let tDW: Table | null = null;
  let tBM: Table | null = null;
  if (huff) {
    tDH = pick(selDH, [4, 5]);
    tDW = pick(selDW, [2, 3]);
    tBM = pick(selBM, [1]);
    pick(selAI, [1]);
  }
  used.add(`symbol-dictionary-${huff ? "huffman" : "arithmetic"}${refagg ? "-refinement-aggregate" : ""}`);
  const total = inSyms.length + numNew;
  if (total > OBJECTS_MAX) throw tooManyObjects(total, "the-symbol-dictionary-declares-n");
  let idLen = 0;
  while (2 ** idLen < total) idLen++;
  // The symbols referred to and, after them, those made here.
  const syms = inSyms.slice();
  const d = seg.data;
  let mq: MqDecoder | null = null;
  let bits: Bits | null = null;
  const gb = mqContexts(1 << 16),
    gr = mqContexts(1 << 13);
  const ia: IaContexts = {
    DH: iaCtx(),
    DW: iaCtx(),
    EX: iaCtx(),
    AI: iaCtx(),
    DT: iaCtx(),
    FS: iaCtx(),
    DS: iaCtx(),
    IT: iaCtx(),
    RI: iaCtx(),
    RDW: iaCtx(),
    RDH: iaCtx(),
    RDX: iaCtx(),
    RDY: iaCtx(),
    ID: mqContexts(1 << (idLen + 1)),
  };
  if (huff) bits = new Bits(d, r.p, d.length);
  else
    mq = new MqDecoder(d, r.p, d.length, {
      onShort: () => {
        throw truncated("symbol-dictionarys-arithmetic-data");
      },
    });
  const num = (name: IaName, tbl: Table | null): Int => (bits && tbl ? bits.huff(tbl) : iaDecode(mq!, iaOf(ia, name)));
  const arith = (): MqDecoder => {
    if (!mq) throw corrupt("arithmetic-field-in-huffman-dictionary");
    return mq;
  };
  let hcHeight = 0;
  while (syms.length < total) {
    draw(EACH_POINTS);
    hcHeight += intOrThrow(num("DH", tDH), "a-height-class-delta");
    if (hcHeight < 0) throw corrupt("negative-height-class");
    let symWidth = 0,
      totWidth = 0;
    const widths: number[] = [];
    for (;;) {
      const dw = num("DW", tDW);
      if (dw === OOB) break;
      if (syms.length + widths.length >= (huff ? inSyms.length + OBJECTS_MAX : total))
        throw corrupt("more-symbols-than-sdnumnewsyms");
      symWidth += dw;
      if (symWidth < 0) throw corrupt("negative-symbol-width");
      totWidth += symWidth;
      if (huff) {
        widths.push(symWidth);
        continue;
      }
      if (!refagg) {
        syms.push(decodeGenericArith(arith(), gb, symWidth, hcHeight, template, 0, at));
        continue;
      }
      const nInst = intOrThrow(iaDecode(arith(), iaOf(ia, "AI")), "REFAGGNINST");
      if (nInst <= 0) throw corrupt("refinement-aggregate-symbol");
      if (nInst > 1) {
        syms.push(
          decodeTextRegion(
            {
              w: symWidth,
              h: hcHeight,
              numInstances: nInst,
              strips: 1,
              logStrips: 0,
              refine: 1,
              defPixel: 0,
              combOp: 0,
              transposed: 0,
              refCorner: CORNER.TOPLEFT,
              dsOffset: 0,
              rTemplate,
              rAt,
            },
            syms,
            { mq: arith(), ia, idLen, gr },
          ),
        );
      } else {
        const m = arith();
        const id = iaidDecode(m, iaOf(ia, "ID"), idLen);
        const rdx = intOrThrow(iaDecode(m, iaOf(ia, "RDX")), "RDX");
        const rdy = intOrThrow(iaDecode(m, iaOf(ia, "RDY")), "RDY");
        const refSym = syms[id];
        if (!refSym) throw corrupt("refinement-symbol-id", { id });
        syms.push(decodeRefinement(m, gr, symWidth, hcHeight, rTemplate, refSym, rdx, rdy, false, rAt));
      }
    }
    if (bits && tBM) {
      // A Huffman dictionary codes a height class's symbols as one collective bitmap.
      const bmSize = intOrThrow(bits.huff(tBM), "bmsize");
      bits.align();
      let coll: Bitmap;
      if (bmSize === 0) {
        const stride = Math.ceil(totWidth / 8);
        if (bits.p + stride * hcHeight > d.length) throw truncated("uncompressed-collective-bitmap");
        coll = bitmap(totWidth, hcHeight);
        for (let y = 0; y < hcHeight; y++)
          for (let x = 0; x < totWidth; x++)
            coll.d[y * totWidth + x] = (d[bits.p + y * stride + (x >> 3)]! >> (7 - (x & 7))) & 1;
        bits.p += stride * hcHeight;
      } else {
        if (bits.p + bmSize > d.length) throw truncated("mmr-collective-bitmap");
        coll = decodeMmr(d, bits.p, bits.p + bmSize, totWidth, hcHeight).bm;
        bits.p += bmSize;
      }
      let x = 0;
      for (const w of widths) {
        const s = bitmap(w, hcHeight);
        for (let y = 0; y < hcHeight; y++) s.d.set(coll.d.subarray(y * totWidth + x, y * totWidth + x + w), y * w);
        syms.push(s);
        x += w;
      }
      held -= sizeOf(coll);
    }
  }

  const exported: Bitmap[] = [];
  let exFlag = 0;
  let i = 0;
  let made = 0;
  while (i < syms.length) {
    const run = intOrThrow(bits ? bits.huff(standardTable(1)) : iaDecode(arith(), iaOf(ia, "EX")), "export-run");
    if (run < 0 || i + run > syms.length) throw corrupt("export-run-past");
    if (exFlag)
      for (let k = i; k < i + run; k++) {
        exported.push(syms[k]!);
        if (k >= inSyms.length) made += sizeOf(syms[k]!);
      }
    i += run;
    exFlag ^= 1;
  }
  if (exported.length !== numEx) throw corrupt("length-symbols-exported-where-sdnumexsyms");
  return { exported, made };
}

function decodeTextSegment(
  seg: Segment,
  r: Reader,
  info: RegionInfo,
  results: ReadonlyMap<number, Result>,
  tables: ReadonlyMap<number, Table>,
  used: Set<string>,
): Bitmap {
  const flags = r.u16("text-region-flags");
  const huff = flags & 1,
    refine = (flags >> 1) & 1,
    logStrips = (flags >> 2) & 3,
    refCorner = (flags >> 4) & 3;
  const transposed = (flags >> 6) & 1,
    combOp = (flags >> 7) & 3,
    defPixel = (flags >> 9) & 1;
  let dsOffset = (flags >> 10) & 31;
  if (dsOffset > 15) dsOffset -= 32;
  const rTemplate = (flags >> 15) & 1;
  if (huff && refine) throw unsupported("huffman-refinement");
  let hflags = 0;
  if (huff) hflags = r.u16("text-region-huffman-flags");
  const rAt = refine && rTemplate === 0 ? readAt(r, 2) : [0, 0, 0, 0];
  const numInstances = r.u32("sbnuminstances");
  const syms = referredSymbols(seg, results);
  used.add(`text-region-${huff ? "huffman" : "arithmetic"}${refine ? "-refinement" : ""}`);
  const p: TextParams = {
    w: info.w,
    h: info.h,
    numInstances,
    strips: 1 << logStrips,
    logStrips,
    refine,
    defPixel,
    combOp,
    transposed,
    refCorner,
    dsOffset,
    rTemplate,
    rAt,
  };
  const d = seg.data;
  if (huff) {
    const custom = referredTables(seg, tables);
    let ci = 0;
    const pick = (sel: number, std: readonly number[]): Table => {
      if (sel === 3) {
        if (ci >= custom.length) throw corrupt("custom-huffman-table");
        return custom[ci++]!;
      }
      if (sel >= std.length) throw corrupt("huffman-table-selection", { selection: sel });
      return standardTable(std[sel]!);
    };
    const tbl = {
      FS: pick(hflags & 3, [6, 7]),
      DS: pick((hflags >> 2) & 3, [8, 9, 10]),
      DT: pick((hflags >> 4) & 3, [11, 12, 13]),
    };

    // The refinement tables are selected and their custom tables consumed in order, though no refinement is decoded.
    for (const sh of [6, 8, 10, 12]) if (((hflags >> sh) & 3) === 3) pick(3, [14, 15]);
    if ((hflags >> 14) & 1) pick(3, [1]);
    const bits = new Bits(d, r.p, d.length);
    const symCodes = readSymbolIdTable(bits, syms.length);
    return decodeTextRegion(p, syms, { bits, tables: tbl, symCodes });
  }
  let idLen = 0;
  while (2 ** idLen < syms.length) idLen++;
  const mq = new MqDecoder(d, r.p, d.length, {
    onShort: () => {
      throw truncated("text-regions-arithmetic-data");
    },
  });
  const ia: IaContexts = {
    DT: iaCtx(),
    FS: iaCtx(),
    DS: iaCtx(),
    IT: iaCtx(),
    RI: iaCtx(),
    RDW: iaCtx(),
    RDH: iaCtx(),
    RDX: iaCtx(),
    RDY: iaCtx(),
    ID: mqContexts(1 << (idLen + 1)),
  };
  const reg = decodeTextRegion(p, syms, { mq, ia, idLen, gr: mqContexts(1 << 13) });
  return reg;
}

function decodePatternDict(seg: Segment, r: Reader, used: Set<string>): Bitmap[] {
  const flags = r.u8("pattern-dictionary-flags");
  const mmr = flags & 1,
    template = (flags >> 1) & 3;
  const pw = r.u8("hdpw"),
    ph = r.u8("hdph"),
    grayMax = r.u32("graymax");
  if (!pw || !ph) throw corrupt("pattern-no-size");
  if (grayMax + 1 > OBJECTS_MAX) throw tooManyObjects(grayMax + 1, "the-pattern-dictionary-declares-n");
  const w = (grayMax + 1) * pw;
  used.add(`pattern-dictionary-${mmr ? "mmr" : `arithmetic-template-${template}`}`);
  let coll: Bitmap;
  if (mmr) coll = decodeMmr(seg.data, r.p, seg.data.length, w, ph).bm;
  else {
    const at = template === 0 ? [-pw, 0, -3, -1, 2, -2, -2, -2] : [-pw, 0];
    const mq = new MqDecoder(seg.data, r.p, seg.data.length, {
      onShort: () => {
        throw truncated("pattern-dictionary-arithmetic");
      },
    });
    coll = decodeGenericArith(mq, mqContexts(1 << 16), w, ph, template, 0, at);
  }
  const pats: Bitmap[] = [];
  for (let g = 0; g <= grayMax; g++) {
    const p = bitmap(pw, ph);
    for (let y = 0; y < ph; y++) p.d.set(coll.d.subarray(y * w + g * pw, y * w + g * pw + pw), y * pw);
    pats.push(p);
  }
  return pats;
}

function decodeHalftoneSegment(
  seg: Segment,
  r: Reader,
  info: RegionInfo,
  results: ReadonlyMap<number, Result>,
  used: Set<string>,
): Bitmap {
  const flags = r.u8("halftone-region-flags");
  const mmr = flags & 1,
    template = (flags >> 1) & 3,
    enableSkip = (flags >> 3) & 1;
  const combOp = (flags >> 4) & 7,
    defPixel = (flags >> 7) & 1;
  const gw = r.u32("hgw"),
    gh = r.u32("hgh"),
    gx = r.i32("hgx"),
    gy = r.i32("hgy");
  const rx = r.u16("hrx"),
    ry = r.u16("hry");
  const dict = seg.refs.map((n) => results.get(n)).find((s) => s?.kind === "patterns");
  if (dict?.kind !== "patterns" || !dict.patterns[0]) throw corrupt("halftone-region-no-patterns");
  const pats = dict.patterns;
  const pw = dict.patterns[0].w;
  const ph = dict.patterns[0].h;
  used.add(`halftone-region-${mmr ? "mmr" : `arithmetic-template-${template}`}`);
  const reg = bitmap(info.w, info.h, defPixel);
  // Where there is one pattern no bitmap is made of the grid, so nothing else holds its size.
  draw(gw * gh);
  const place = (m: number, n: number): [number, number] => [
    Math.floor((gx + m * ry + n * rx) / 256),
    Math.floor((gy + m * rx - n * ry) / 256),
  ];
  let skip: Bitmap | null = null;
  if (enableSkip) {
    skip = bitmap(gw, gh);
    for (let m = 0; m < gh; m++)
      for (let n = 0; n < gw; n++) {
        const [x, y] = place(m, n);
        if (x + pw <= 0 || x >= info.w || y + ph <= 0 || y >= info.h) skip.d[m * gw + n] = 1;
      }
  }
  let bpp = 0;
  while (2 ** bpp < pats.length) bpp++;

  const planes: Bitmap[] = new Array(bpp);
  const at = [template <= 1 ? 3 : 2, -1, -3, -1, 2, -2, -2, -2];
  const d = seg.data;
  let p = r.p;
  const mq = mmr
    ? null
    : new MqDecoder(d, p, d.length, {
        onShort: () => {
          throw truncated("halftone-region-arithmetic");
        },
      });
  const gb = mqContexts(1 << 16);
  for (let j = bpp - 1; j >= 0; j--) {
    if (mmr) {
      const o = decodeMmr(d, p, d.length, gw, gh);
      planes[j] = o.bm;
      p = o.end;
    } else planes[j] = decodeGenericArith(mq!, gb, gw, gh, template, 0, at, skip);
    if (j < bpp - 1) for (let i = 0; i < planes[j]!.d.length; i++) planes[j]!.d[i!]! ^= planes[j + 1]!.d[i!]!;
  }
  for (let m = 0; m < gh; m++)
    for (let n = 0; n < gw; n++) {
      let g = 0;
      for (let j = bpp - 1; j >= 0; j--) g = (g << 1) | planes[j]!.d[m * gw + n!]!;
      if (g >= pats.length) g = pats.length - 1;
      const [x, y] = place(m, n);
      compose(reg, pats[g]!, x, y, combOp);
    }
  return reg;
}

/** The contract's `decodeJbig2`. */
export function decodeJbig2(bytes: Uint8Array, globals: Uint8Array | null = null): DecodedBilevel | Jbig2Refusal {
  if (!(bytes instanceof Uint8Array)) return { ok: false, code: "corrupt", detail: "not-bytes" };
  return catching<DecodedBilevel, Jbig2Refusal>(() => decodeJbig2Whole(bytes, globals));
}
