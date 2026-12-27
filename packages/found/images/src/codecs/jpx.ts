// A JPEG 2000 decoder (T.800 Part 1) for the images a PDF carries: a JP2 file or a bare codestream, 8-bit grey or
// RGB, either wavelet, any progression order, precincts, code-block styles and region-of-interest shifts;
// pixel-exact with OpenJPEG. The decode is line-based: no component is held whole, so the working set is the 8-bit
// output and the buffers the tiles share. The image, the working set and the objects tier 2 would build are judged
// from the headers, before the first is allocated.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DecodedSamples, Facts, JpxFeature, JpxRefusal } from "../../contract.ts";
import { catching, refused, refusedAt, tooLarge } from "../refusal.ts";
import { MqDecoder, mqContexts } from "./mq.ts";

const unsupported = (feature: JpxFeature, facts?: Facts) =>
  refused("unsupported", facts === undefined ? { feature } : { feature, facts });
const samples = (detail: string, facts?: Facts) => refusedAt("unsupported-samples", detail, facts);
const corrupt = (detail: string, facts?: Facts) => refusedAt("corrupt", detail, facts);
const truncated = (detail: string, facts?: Facts) => refusedAt("truncated", detail, facts);

const PIXELS_MAX = boundOf("image", "pixels");
const EDGE_MAX = boundOf("image", "edge");
const WORKING_SET_MAX = boundOf("image", "working_set");
const OBJECTS_MAX = boundOf("image", "retained_objects");

const CHUNKS_MAX = boundOf("image", "chunks");
/** How often the packets of a picture may be gone through for the orders they stand in: a file lists as many orders as it
 *  will, each naming every packet again, and a program a few. */
const ORDER_STEPS_MAX = 100 * OBJECTS_MAX;
/** How many pieces the data of a picture's code-blocks may stand in: one for each layer that adds to a block. */
const PIECES_MAX = 8 * OBJECTS_MAX;
/** The steps of 32 levels' bands, beside the lowest: what a marker states past these belongs to no band. */
const STEPS_MOST = 97;

const f32 = Math.fround;

/** A line or window buffer: 32-bit floats for the 9/7 wavelet, integers for the 5/3. */
type Buf = Float32Array | Int32Array;

interface Rect {
  readonly x0: number;
  readonly y0: number;
  readonly x1: number;
  readonly y1: number;
}

interface Comp {
  readonly prec: number;
  readonly sgnd: number;
  readonly dx: number;
  readonly dy: number;
}

interface Siz {
  readonly rsiz: number;
  readonly X: number;
  readonly Y: number;
  readonly XO: number;
  readonly YO: number;
  readonly XT: number;
  readonly YT: number;
  readonly XTO: number;
  readonly YTO: number;
  readonly comps: Comp[];
}

interface Spcod {
  readonly nl: number;
  readonly xcb: number;
  readonly ycb: number;
  readonly cblksty: number;
  readonly qmfbid: number;
  readonly prc: [number, number][];
}

interface Cod {
  readonly scod: number;
  readonly prog: number;
  readonly layers: number;
  readonly mct: number;
  readonly sp: Spcod;
}

interface Qcd {
  readonly style: number;
  readonly guard: number;
  readonly steps: readonly { readonly expn: number; readonly mant: number }[];
}

interface Poc {
  readonly rs: number;
  readonly cs: number;
  readonly lye: number;
  readonly re: number;
  readonly ce: number;
  readonly prog: number;
}

interface Header {
  cod: Cod | null;
  coc: (Spcod | undefined)[];
  qcd: Qcd | null;
  qcc: (Qcd | undefined)[];
  rgn: (number | undefined)[];
  poc: Poc[] | null;
}

interface TileHeader extends Header {
  readonly index: number;
  readonly data: Uint8Array[];
}

interface Codestream {
  readonly siz: Siz;
  readonly main: Header & { readonly cod: Cod; readonly qcd: Qcd };
  readonly tiles: Map<number, TileHeader>;
}

interface CodeSeg {
  readonly max: number;
  passes: number;
  claimed: number;
  /** Where each piece of its data begins and ends in `body`, one after the other; none until it is given one: a list that
   *  begins empty takes room for many. */
  pieces: number[] | null;
  readonly body: Uint8Array;
}

interface CodeBlock extends Rect {
  included: boolean;
  numbps: number;
  lblock: number;
  segs: CodeSeg[] | null;
  passes: number;
}

interface Precinct {
  readonly cblks: CodeBlock[];
  cw: number;
  ch: number;
  incl: TagTree | null;
  imsb: TagTree | null;
}

interface Band extends Rect {
  readonly bandno: number;
  readonly numbps: number;
  readonly stepsize: number;
  readonly bpx: number;
  readonly bpy: number;
  readonly xcb: number;
  readonly ycb: number;
  readonly prec: Precinct[];
}

interface Res extends Rect {
  readonly r: number;
  readonly ppx: number;
  readonly ppy: number;
  readonly pgx: number;
  readonly pgy: number;
  readonly npw: number;
  readonly nph: number;
  readonly bands: Band[];
}

interface TileComp extends Rect {
  readonly nl: number;
  readonly sp: Spcod;
  readonly qc: Qcd;
  readonly roi: number;
  readonly res: Res[];
}

interface Layout {
  readonly tile: Rect;
  readonly cod: Cod;
  readonly tc: TileComp[];
}

// The working set of a line-based decode: the 8-bit output, and beside it the buffers the tiles share at 4 bytes a
// sample: one code-block row of every band, and each level's line and window of rows.
function workingSet(cs: Codestream, nTiles: number): number {
  const { siz } = cs;
  const slots: number[] = [];
  for (const [no, t] of cs.tiles) {
    if (no >= nTiles) continue;
    tileSlots(tileLayout(cs, t, no)).forEach((n, i) => {
      slots[i] = Math.max(slots[i] ?? 0, n);
    });
  }
  return (siz.X - siz.XO) * (siz.Y - siz.YO) * siz.comps.length + slots.reduce((a, n) => a + n, 0);
}

// The objects tier 2 builds before a packet byte is read: a precinct of every band, a code-block, two tag trees a
// precinct, and a layer's contribution of each; counted in closed form, stopping once past the ceiling.
function retainedObjects(cs: Codestream, nTiles: number): number {
  let n = 0;
  for (const [no, t] of cs.tiles) {
    if (no >= nTiles) continue;
    n++;
    let precincts = 0;
    const { tc, cod } = tileLayout(cs, t, no);
    for (const x of tc)
      for (const R0 of x.res) {
        precincts += R0.npw * R0.nph;
        for (const B of R0.bands) {
          const bw = Math.max(0, B.x1 - B.x0),
            bh = Math.max(0, B.y1 - B.y0);
          n += R0.npw * R0.nph + ceilDiv(bw, 2 ** B.xcb) * ceilDiv(bh, 2 ** B.ycb);
        }
        if (n > OBJECTS_MAX) return n;
      }
    n += cod.layers * precincts;
    if (n > OBJECTS_MAX) return n;
  }
  return n;
}

function boxes(d: Uint8Array, p: number, end: number): { type: string; start: number; end: number }[] {
  const out: { type: string; start: number; end: number }[] = [];
  while (p + 8 <= end) {
    let len = ((d[p]! << 24) | (d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!) >>> 0;
    const type = String.fromCharCode(d[p + 4]!, d[p + 5]!, d[p + 6]!, d[p + 7]!);
    let hdr = 8;
    if (len === 1) {
      if (p + 16 > end) throw truncated("jp2-box-extended-length");
      len =
        (((d[p + 8]! << 24) | (d[p + 9]! << 16) | (d[p + 10]! << 8) | d[p + 11]!) >>> 0) * 2 ** 32 +
        (((d[p + 12]! << 24) | (d[p + 13]! << 16) | (d[p + 14]! << 8) | d[p + 15]!) >>> 0);
      hdr = 16;
    } else if (len === 0) len = end - p;
    if (len < hdr || p + len > end) throw truncated("jp2-box-type-runs");
    if (out.length >= CHUNKS_MAX) throw tooLarge(["image", "chunks"], out.length + 1, "jp2-boxes");
    out.push({ type, start: p + hdr, end: p + len });
    p += len;
  }
  return out;
}

function container(d: Uint8Array): { cs: [number, number]; colour: string | null; jp2: boolean } {
  if (d.length >= 2 && d[0] === 0xff && d[1] === 0x4f) return { cs: [0, d.length], colour: null, jp2: false };
  if (d.length < 12 || !(d[4] === 0x6a && d[5] === 0x50 && d[6] === 0x20 && d[7] === 0x20))
    throw corrupt("neither-jpeg-2000-codestream-soc");
  let colour: { method: string; enumCs?: number } | null = null;
  let cs: [number, number] | null = null;
  let palette = false;
  for (const b of boxes(d, 0, d.length)) {
    if (b.type === "jp2c") {
      cs = [b.start, b.end];
      break;
    }
    if (b.type === "jp2h") {
      for (const h of boxes(d, b.start, b.end)) {
        if (h.type === "pclr") palette = true;
        if (h.type === "colr" && !colour) {
          const meth = d[h.start];
          colour =
            meth === 1
              ? {
                  method: "enumerated",
                  enumCs:
                    ((d[h.start + 3]! << 24) | (d[h.start + 4]! << 16) | (d[h.start + 5]! << 8) | d[h.start + 6]!) >>>
                    0,
                }
              : { method: meth === 2 ? "icc" : `method-${meth}` };
        }
      }
    }
  }
  if (!cs) throw truncated("jp2-file-holds-no");
  if (palette) throw unsupported("palette");
  if (colour && colour.method === "enumerated" && colour.enumCs === 18) throw unsupported("sycc");
  const named = colour === null ? null : colour.method === "enumerated" ? `enumerated-${colour.enumCs}` : colour.method;
  return { cs, colour: named, jp2: true };
}

// The codestream's fields, big-endian; `what` names the field a short read was reading.
class R {
  readonly d: Uint8Array;
  p: number;
  readonly end: number;
  constructor(d: Uint8Array, p: number, end: number) {
    this.d = d;
    this.p = p;
    this.end = end;
  }
  need(n: number, what: string): void {
    if (this.p + n > this.end) throw truncated("field-runs-past-codestream", { field: what });
  }
  u8(what = "field"): number {
    this.need(1, what);
    return this.d[this.p++]!;
  }
  u16(what = "field"): number {
    this.need(2, what);
    const v = (this.d[this.p]! << 8) | this.d[this.p + 1]!;
    this.p += 2;
    return v;
  }
  u32(what = "field"): number {
    this.need(4, what);
    const d = this.d;
    const p = this.p;
    this.p += 4;
    return ((d[p]! << 24) | (d[p + 1]! << 16) | (d[p + 2]! << 8) | d[p + 3]!) >>> 0;
  }
}

function readSiz(r: R, len: number): Siz {
  const end = r.p + len - 2;
  const rsiz = r.u16("rsiz");
  const s: Siz = {
    rsiz,
    X: r.u32(),
    Y: r.u32(),
    XO: r.u32(),
    YO: r.u32(),
    XT: r.u32(),
    YT: r.u32(),
    XTO: r.u32(),
    YTO: r.u32(),
    comps: [],
  };
  const n = r.u16("csiz");
  for (let i = 0; i < n; i++) {
    const ssiz = r.u8("ssiz");
    s.comps.push({ prec: (ssiz & 0x7f) + 1, sgnd: ssiz >> 7, dx: r.u8("xrsiz"), dy: r.u8("yrsiz") });
  }
  r.p = end;
  if (
    !s.XT ||
    !s.YT ||
    s.X <= s.XO ||
    s.Y <= s.YO ||
    s.XTO > s.XO ||
    s.YTO > s.YO ||
    s.XTO + s.XT <= s.XO ||
    s.YTO + s.YT <= s.YO
  )
    throw corrupt("image-and-tile-geometry");
  if (rsiz & 0x4000) throw unsupported("high-throughput");
  if (rsiz & 0x8000) throw unsupported("extended-capability", { rsiz });
  return s;
}

function readSpcod(r: R, precincts: number): Spcod {
  const c: Spcod = {
    nl: r.u8("decomposition-levels"),
    xcb: (r.u8("code-block-width") & 0xf) + 2,
    ycb: (r.u8("code-block-height") & 0xf) + 2,
    cblksty: r.u8("code-block-style"),
    qmfbid: r.u8("wavelet"),
    prc: [],
  };
  if (c.nl > 32) throw corrupt("decomposition-levels");
  if (c.xcb + c.ycb > 12 || c.xcb > 10 || c.ycb > 10) throw corrupt("code-block-larger-than");
  if (c.cblksty & 0x40) throw unsupported("high-throughput");
  for (let i = 0; i <= c.nl; i++) {
    if (precincts) {
      const b = r.u8("precinct-size");
      c.prc.push([b & 0xf, b >> 4]);
    } else c.prc.push([15, 15]);
  }
  return c;
}

function readQcd(r: R, len: number): Qcd {
  const end = r.p + len;
  const s = r.u8("sqcd");
  const style = s & 0x1f,
    guard = s >> 5;
  const steps: { expn: number; mant: number }[] = [];
  if (style === 0) while (r.p < end && steps.length < STEPS_MOST) steps.push({ expn: r.u8("exponent") >> 3, mant: 0 });
  else
    while (r.p + 1 < end && steps.length < STEPS_MOST) {
      const v = r.u16("step-size");
      steps.push({ expn: v >> 11, mant: v & 0x7ff });
    }
  r.p = end;
  if (style > 2 || !steps.length) throw corrupt("quantisation-style");
  return { style, guard, steps };
}

function parseCodestream(d: Uint8Array, start: number, end: number): Codestream {
  const r = new R(d, start, end);
  if (r.u16("soc") !== 0xff4f) throw corrupt("no-soc-marker");
  const main: Header = { cod: null, coc: [], qcd: null, qcc: [], rgn: [], poc: null };
  let siz: Siz | null = null;
  const tiles = new Map<number, TileHeader>();
  // What the headers state, each held until its tile is read.
  let stated = 0;
  const state = (n: number): void => {
    stated += n;
    if (stated > OBJECTS_MAX) throw tooLarge(["image", "retained_objects"], stated, "header-entries");
  };
  const readSeg = (h: Header, m: number, len: number): void => {
    const segEnd = r.p + len - 2;
    const wide = siz !== null && siz.comps.length > 256;
    const comp = (): number => (wide ? r.u16("component-index") : r.u8("component-index"));
    switch (m) {
      case 0xff52: {
        const scod = r.u8("scod");
        h.cod = {
          scod,
          prog: r.u8("progression-order"),
          layers: r.u16("layer-count"),
          mct: r.u8("colour-transform"),
          sp: readSpcod(r, scod & 1),
        };
        break;
      }
      case 0xff53: {
        const c = comp();
        const s = r.u8("scoc");
        h.coc[c] = readSpcod(r, s & 1);
        break;
      }
      case 0xff5c:
        h.qcd = readQcd(r, len - 2);
        state(h.qcd.steps.length);
        break;
      case 0xff5d: {
        const c = comp();
        const one = readQcd(r, segEnd - r.p);
        h.qcc[c] = one;
        state(one.steps.length);
        break;
      }
      case 0xff5e: {
        const c = comp();
        r.u8("srgn");
        h.rgn[c] = r.u8("roi-shift");
        break;
      }
      case 0xff5f: {
        h.poc ??= [];
        while (r.p < segEnd) {
          state(1);
          h.poc.push({
            rs: r.u8(),
            cs: comp(),
            lye: r.u16(),
            re: r.u8(),
            ce: wide ? r.u16() : r.u8() || 256,
            prog: r.u8(),
          });
        }
        break;
      }
      case 0xff60:
      case 0xff61:
        throw unsupported("packed-headers", { marker: m === 0xff60 ? "PPM" : "PPT" });
      case 0xff50:
        throw unsupported("extended-capability", { marker: "CAP" });
      default:
        break;
    }
    r.p = segEnd;
  };

  for (;;) {
    const m = r.u16("main-header-marker");
    if (m === 0xff90) {
      r.p -= 2;
      break;
    }
    if (m === 0xffd9) throw truncated("codestream-ends-before-any");
    if ((m & 0xff00) !== 0xff00) throw corrupt("main-header-marker-expected");
    const len = r.u16("marker-segment-length");
    if (len < 2) throw corrupt("marker-segment-length-under");
    r.need(len - 2, "a-marker-segment");
    if (m === 0xff51) {
      siz = readSiz(r, len);
      continue;
    }
    if (!siz) throw corrupt("marker-before-siz");
    readSeg(main, m, len);
  }
  if (!siz || !main.cod || !main.qcd) throw corrupt("main-header-lacks-siz-cod");
  const mainCod = main.cod;
  const mainQcd = main.qcd;

  let parts = 0;
  while (r.p + 2 <= end) {
    const m = r.u16("tile-part-marker");
    if (m === 0xffd9) break;
    if (++parts > CHUNKS_MAX) throw tooLarge(["image", "chunks"], parts, "tile-parts");
    if (m !== 0xff90) throw corrupt("marker-0x-m-where-sot");
    const sotAt = r.p - 2;
    r.u16("lsot");
    const isot = r.u16("isot"),
      psot = r.u32("psot");
    r.u8("tpsot");
    r.u8("tnsot");
    const tpEnd = psot ? sotAt + psot : end;
    if (tpEnd > end) throw truncated("tile-part-tile-isot");
    let t = tiles.get(isot);
    const first = !t;
    if (!t) {
      t = { index: isot, cod: null, coc: [], qcd: null, qcc: [], rgn: [], poc: null, data: [] };
      tiles.set(isot, t);
    }
    for (;;) {
      const mm = r.u16("tile-part-header-marker");
      if (mm === 0xff93) break;
      const len = r.u16("marker-segment-length");
      r.need(len - 2, "a-marker-segment");
      if (!first && mm !== 0xff61) {
        r.p += len - 2;
        continue;
      }
      readSeg(t, mm, len);
    }
    t.data.push(d.subarray(r.p, Math.min(tpEnd, end)));
    r.p = tpEnd;
  }
  return { siz, main: { ...main, cod: mainCod, qcd: mainQcd }, tiles };
}

const ceilDiv = (a: number, b: number): number => Math.ceil(a / b);
const floorLog2 = (v: number): number => 31 - Math.clz32(v);

// A tag tree (T.800 B.10.2): each node holds its value and the lower bound reached so far, level after level from the
// leaves in two plain lists, since a picture may have a precinct, and two trees, for every few of its points.
class TagTree {
  private readonly w: number;
  private readonly h: number;
  private readonly value: number[];
  private readonly low: number[];
  constructor(w: number, h: number) {
    this.w = w;
    this.h = h;
    let n = 1;
    for (; w > 1 || h > 1; w = ceilDiv(w, 2), h = ceilDiv(h, 2)) n += w * h;
    this.value = new Array<number>(n).fill(0x3fffffff);
    this.low = new Array<number>(n).fill(0);
  }

  decode(bio: Bio, x: number, y: number, threshold: number): boolean {
    const path: number[] = [];
    let { w, h } = this;
    for (let at = 0; ; ) {
      path.push(at + y * w + x);
      if (w === 1 && h === 1) break;
      at += w * h;
      w = ceilDiv(w, 2);
      h = ceilDiv(h, 2);
      x >>= 1;
      y >>= 1;
    }
    const { value, low } = this;
    let least = 0;
    for (let l = path.length - 1; l >= 0; l--) {
      const i = path[l]!;
      least = Math.max(least, low[i]!);
      while (least < threshold && least < value[i]!) {
        if (bio.bit()) value[i] = least;
        else least++;
      }
      low[i] = least;
    }
    return value[path[0]!]! < threshold;
  }
}

// The packet header's bit reader, with the stuffing bit after 0xFF (T.800 B.10.1).
class Bio {
  private readonly d: Uint8Array;
  p: number;
  private readonly end: number;
  private buf = 0;
  private ct = 0;
  over = false;
  constructor(d: Uint8Array, p: number, end: number) {
    this.d = d;
    this.p = p;
    this.end = end;
  }
  private byteIn(): void {
    this.buf = (this.buf << 8) & 0xffff;
    this.ct = this.buf === 0xff00 ? 7 : 8;
    if (this.p < this.end) this.buf |= this.d[this.p++]!;
    else {
      this.p++;
      this.over = true;
    }
  }
  bit(): number {
    if (this.ct === 0) this.byteIn();
    this.ct--;
    return (this.buf >> this.ct) & 1;
  }
  bits(n: number): number {
    let v = 0;
    for (let i = 0; i < n; i++) v = (v << 1) | this.bit();
    return v;
  }
  align(): void {
    if ((this.buf & 0xff) === 0xff) this.byteIn();
    this.ct = 0;
  }
}

const N = 1,
  S = 2,
  W = 4,
  E = 8,
  NW = 16,
  NE = 32,
  SW = 64,
  SE = 128;
const SGN_N = 256,
  SGN_S = 512,
  SGN_W = 1024,
  SGN_E = 2048;
const SIG = 4096,
  NEG = 8192,
  REFINED = 16384,
  VISIT = 32768;
const NBR = 255;

const bit = (b: boolean): number => (b ? 1 : 0);
// The zero-coding contexts of each band orientation (T.800 Table D.1), by the eight neighbours' significance.
const ZC = [0, 1, 2, 3].map((orient) =>
  Uint8Array.from({ length: 256 }, (_, f) => {
    let h = bit((f & W) !== 0) + bit((f & E) !== 0);
    let v = bit((f & N) !== 0) + bit((f & S) !== 0);
    const d = bit((f & NW) !== 0) + bit((f & NE) !== 0) + bit((f & SW) !== 0) + bit((f & SE) !== 0);
    if (orient === 1) [h, v] = [v, h];
    if (orient === 3) {
      const hv = h + v;
      if (!d) return hv === 0 ? 0 : hv === 1 ? 1 : 2;
      if (d === 1) return hv === 0 ? 3 : hv === 1 ? 4 : 5;
      if (d === 2) return hv === 0 ? 6 : 7;
      return 8;
    }
    if (!h) return !v ? (!d ? 0 : d === 1 ? 1 : 2) : v === 1 ? 3 : 4;
    if (h === 1) return !v ? (!d ? 5 : 6) : 7;
    return 8;
  }),
);

// The sign-coding contexts and their predicted sign (T.800 Table D.3), by the four neighbours' significance and sign.
const SC = new Uint8Array(256);
const SPB = new Uint8Array(256);
for (let i = 0; i < 256; i++) {
  const sig = (b: number): number => (i >> b) & 1;
  const neg = (b: number): number => (i >> (4 + b)) & 1;
  const pos = (b: number): number => (sig(b) && !neg(b) ? 1 : 0);
  const ng = (b: number): number => (sig(b) && neg(b) ? 1 : 0);
  const hc = Math.min(pos(2) + pos(3), 1) - Math.min(ng(2) + ng(3), 1);
  const vc0 = Math.min(pos(0) + pos(1), 1) - Math.min(ng(0) + ng(1), 1);
  SPB[i] = !hc && !vc0 ? 0 : !(hc > 0 || (!hc && vc0 > 0)) ? 1 : 0;
  let h = hc,
    v = vc0;
  if (h < 0) {
    h = -h;
    v = -v;
  }
  SC[i] = !h ? (v ? 1 : 0) : v === -1 ? 2 : v === 0 ? 3 : 4;
}
const CTX_SC = 9,
  CTX_MAG = 14,
  CTX_AGG = 17,
  CTX_UNI = 18;

// The raw (bypass) passes' bit reader (T.800 D.6).
class RawDecoder {
  private readonly d: Uint8Array;
  private bp: number;
  private readonly end: number;
  private c = 0;
  private ct = 0;
  constructor(d: Uint8Array, p: number, end: number) {
    this.d = d;
    this.bp = p;
    this.end = end;
  }
  bit(): number {
    if (this.ct === 0) {
      const next = this.bp < this.end ? this.d[this.bp]! : 0xff;
      if (this.c === 0xff) {
        if (next > 0x8f) {
          this.c = 0xff;
          this.ct = 8;
        } else {
          this.c = next;
          this.bp++;
          this.ct = 7;
        }
      } else {
        this.c = next;
        this.bp++;
        this.ct = 8;
      }
    }
    this.ct--;
    return (this.c >> this.ct) & 1;
  }
}

// One code-block's passes (T.800 Annex D), into `out` as sign and magnitude with the half-bit of the last plane.
function decodeCodeBlock(
  w: number,
  h: number,
  orient: number,
  numbps: number,
  lazyFrom: number,
  cblksty: number,
  segs: readonly { data: Uint8Array; passes: number }[],
  out: Int32Array,
  scratch: Uint16Array,
): void {
  const fw = w + 2;
  const flags = scratch.subarray(0, fw * (h + 2));
  flags.fill(0);
  const ctx = mqContexts(19);
  const resetCtx = () => {
    ctx.fill(0);
    ctx[CTX_UNI] = 46 << 1;
    ctx[CTX_AGG] = 3 << 1;
    ctx[0] = 4 << 1;
  };
  resetCtx();
  const zc = ZC[orient]!;
  const vsc = cblksty & 8,
    lazy = cblksty & 1,
    reset = cblksty & 2,
    segsym = cblksty & 32;
  let bpno = numbps;
  let passtype = 2;
  const at = (x: number, y: number): number => (y + 1) * fw + x + 1;
  const setSig = (x: number, y: number, neg: number): void => {
    const i = at(x, y);
    flags[i]! |= SIG | (neg ? NEG : 0);
    flags[i - fw]! |= S | (neg ? SGN_S : 0);
    flags[i + fw]! |= N | (neg ? SGN_N : 0);
    flags[i - 1]! |= E | (neg ? SGN_E : 0);
    flags[i + 1]! |= W | (neg ? SGN_W : 0);
    flags[i - fw - 1]! |= SE;
    flags[i - fw + 1]! |= SW;
    flags[i + fw - 1]! |= NE;
    flags[i + fw + 1]! |= NW;
  };

  // With vertically causal context the row below a stripe does not count.
  const nbr = (f: number, y: number): number => (vsc && (y & 3) === 3 ? f & ~(S | SW | SE | SGN_S) : f);
  const scIndex = (f: number): number =>
    (f & N ? 1 : 0) |
    (f & S ? 2 : 0) |
    (f & W ? 4 : 0) |
    (f & E ? 8 : 0) |
    (f & SGN_N ? 16 : 0) |
    (f & SGN_S ? 32 : 0) |
    (f & SGN_W ? 64 : 0) |
    (f & SGN_E ? 128 : 0);

  for (const seg of segs) {
    const raw = lazy && bpno <= lazyFrom - 4 && passtype < 2;
    const mq = raw ? null : new MqDecoder(seg.data, 0, seg.data.length);
    const rd = raw ? new RawDecoder(seg.data, 0, seg.data.length) : null;
    for (let pass = 0; pass < seg.passes && bpno >= 1; pass++) {
      const one = 1 << bpno,
        half = one >> 1,
        oneplushalf = one | half;
      if (passtype === 0) {
        for (let y0 = 0; y0 < h; y0 += 4)
          for (let x = 0; x < w; x++)
            for (let y = y0; y < y0 + 4 && y < h; y++) {
              const i = at(x, y),
                f = nbr(flags[i]!, y);
              if (f & SIG || !(f & NBR)) continue;
              const b = rd ? rd.bit() : mq!.decode(ctx, zc[f & NBR]!);
              if (b) {
                let neg: number;
                if (rd) neg = rd.bit();
                else {
                  const k = scIndex(f);
                  neg = mq!.decode(ctx, CTX_SC + SC[k]!) ^ SPB[k]!;
                }
                out[y * w + x] = neg ? -oneplushalf : oneplushalf;
                setSig(x, y, neg);
              }
              flags[i]! |= VISIT;
            }
      } else if (passtype === 1) {
        for (let y0 = 0; y0 < h; y0 += 4)
          for (let x = 0; x < w; x++)
            for (let y = y0; y < y0 + 4 && y < h; y++) {
              const i = at(x, y),
                f = flags[i];
              if ((f! & (SIG | VISIT)) !== SIG) continue;
              const b = rd
                ? rd.bit()
                : mq!.decode(ctx, f! & REFINED ? CTX_MAG + 2 : nbr(f!, y) & NBR ? CTX_MAG + 1 : CTX_MAG);
              const v = out[y * w + x];
              out[y * w + x] = v! + (b ^ (v! < 0 ? 1 : 0) ? half : -half);
              flags[i]! |= REFINED;
            }
      } else {
        const m = mq!;
        for (let y0 = 0; y0 < h; y0 += 4)
          for (let x = 0; x < w; x++) {
            let y = y0;
            if (y0 + 4 <= h) {
              let quiet = true;
              for (let k = 0; k < 4 && quiet; k++) {
                const f = nbr(flags[at(x, y0 + k)]!, y0 + k);
                if (f & (SIG | VISIT | NBR)) quiet = false;
              }
              if (quiet) {
                if (!m.decode(ctx, CTX_AGG)) continue;
                const k = (m.decode(ctx, CTX_UNI) << 1) | m.decode(ctx, CTX_UNI);
                y = y0 + k;
                const f = nbr(flags[at(x, y)]!, y);
                const sk = scIndex(f);
                const neg = m.decode(ctx, CTX_SC + SC[sk]!) ^ SPB[sk]!;
                out[y * w + x] = neg ? -oneplushalf : oneplushalf;
                setSig(x, y, neg);
                y++;
              }
            }
            for (; y < y0 + 4 && y < h; y++) {
              const i = at(x, y),
                f = nbr(flags[i]!, y);
              if (f & (SIG | VISIT)) continue;
              if (m.decode(ctx, zc[f & NBR]!)) {
                const sk = scIndex(f);
                const neg = m.decode(ctx, CTX_SC + SC[sk]!) ^ SPB[sk]!;
                out[y * w + x] = neg ? -oneplushalf : oneplushalf;
                setSig(x, y, neg);
              }
            }
          }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) flags[at(x, y)]! &= ~VISIT;
        if (segsym) for (let k = 0; k < 4; k++) m.decode(ctx, CTX_UNI);
      }
      if (reset && !raw) resetCtx();
      if (++passtype === 3) {
        passtype = 0;
        bpno--;
      }
    }
  }
}

const K = f32(1.230174105),
  TWO_INVK = f32(1.625732422);
const ALPHA = f32(-1.586134342),
  BETA = f32(-0.052980118),
  GAMMA = f32(0.882911075),
  DELTA = f32(0.443506852);

// The reversible 5/3 inverse lifting of one line (T.800 F.3.8), mirrored at its ends.
function idwt53(x: Buf, n: number, cas: number): void {
  if (n === 1) {
    if (cas) x[0] = Math.trunc(x[0]! / 2);
    return;
  }
  const at = (i: number): number => x[i < 0 ? -i : i >= n ? 2 * (n - 1) - i : i]!;
  for (let i = cas ? 1 : 0; i < n; i += 2) x[i]! -= Math.floor((at(i - 1) + at(i + 1) + 2) / 4);
  for (let i = cas ? 0 : 1; i < n; i += 2) x[i]! += Math.floor((at(i - 1) + at(i + 1)) / 2);
}

// The irreversible 9/7 inverse lifting of one line, in single precision as OpenJPEG computes it.
function idwt97(x: Buf, n: number, cas: number): void {
  const sn = cas ? n >> 1 : (n + 1) >> 1,
    dn = n - sn;
  if (cas === 0) {
    if (!(dn > 0 || sn > 1)) return;
  } else if (!(sn > 0 || dn > 1)) return;
  const a = cas,
    b = 1 - cas;
  for (let i = 0; i < sn; i++) x[a + 2 * i] = f32(x[a + 2 * i]! * K);
  for (let i = 0; i < dn; i++) x[b + 2 * i] = f32(x[b + 2 * i]! * TWO_INVK);
  step97(x, b, a + 1, sn, Math.min(sn, dn - a), f32(-DELTA));
  step97(x, a, b + 1, dn, Math.min(dn, sn - b), f32(-GAMMA));
  step97(x, b, a + 1, sn, Math.min(sn, dn - a), f32(-BETA));
  step97(x, a, b + 1, dn, Math.min(dn, sn - b), f32(-ALPHA));
}
function step97(x: Buf, l: number, w: number, end: number, m: number, c: number): void {
  const imax = Math.min(end, m);
  let fl = l,
    fw = w;
  for (let i = 0; i < imax; i++) {
    x[fw - 1] = f32(x[fw - 1]! + f32(f32(x[fl]! + x[fw]!) * c));
    fl = fw;
    fw += 2;
  }
  if (m < end) x[fw - 1] = f32(x[fw - 1]! + f32(x[fl]! * f32(c + c)));
}

// The packets of a tile in their progression orders, each once (T.800 B.12).
function packetOrder(
  tc: readonly TileComp[],
  layers: number,
  progs: readonly Poc[],
  tile: Rect,
  comps: readonly Comp[],
  spend: (steps: number) => void,
): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  // Each by one number: less than `OBJECTS_MAX` precincts, three components and 33 resolutions.
  const seen = new Set<number>();
  const push = (l: number, r: number, c: number, p: number): void => {
    const k = ((l * 33 + r) * 3 + c) * (OBJECTS_MAX + 1) + p;
    if (!seen.has(k)) {
      seen.add(k);
      out.push([l, r, c, p]);
    }
  };
  for (const pg of progs) {
    const LYE = Math.min(pg.lye, layers),
      RE = pg.re,
      CE = Math.min(pg.ce, comps.length);
    const cs: number[] = [];
    const rs: number[] = [];
    for (let c = pg.cs; c < CE; c++) cs.push(c);
    for (let r = pg.rs; r < RE; r++) rs.push(r);
    spend(1 + Math.max(0, LYE) * rs.length * cs.length);
    const has = (c: number, r: number): boolean => r < tc[c]!.res.length;
    if (pg.prog === 0 || pg.prog === 1) {
      for (const o1 of pg.prog === 0 ? [...Array(LYE).keys()] : rs)
        for (const o2 of pg.prog === 0 ? rs : [...Array(LYE).keys()])
          for (const c of cs) {
            const [l, r] = pg.prog === 0 ? [o1, o2] : [o2, o1];
            if (!has(c, r)) continue;
            const res = tc[c]!.res[r]!;
            spend(res.npw * res.nph);
            for (let p = 0; p < res.npw * res.nph; p++) push(l, r, c, p);
          }
      continue;
    }

    const items: { c: number; r: number; p: number; X: number; Y: number }[] = [];
    for (const c of cs)
      for (const r of rs) {
        if (!has(c, r)) continue;
        const res = tc[c]!.res[r]!;
        const n = tc[c]!.nl - r;
        const cp = comps[c]!;
        spend((1 + LYE) * res.npw * res.nph);
        for (let py = 0; py < res.nph; py++)
          for (let px = 0; px < res.npw; px++) {
            const gx = (res.pgx + px) << res.ppx,
              gy = (res.pgy + py) << res.ppy;
            const X =
              gx <= res.x0
                ? ((res.x0 << n) * cp.dx) % (cp.dx << (res.ppx + n)) === 0
                  ? (res.x0 * cp.dx) << n
                  : tile.x0
                : (gx * cp.dx) << n;
            const Y =
              gy <= res.y0
                ? ((res.y0 << n) * cp.dy) % (cp.dy << (res.ppy + n)) === 0
                  ? (res.y0 * cp.dy) << n
                  : tile.y0
                : (gy * cp.dy) << n;
            items.push({ c, r, p: py * res.npw + px, X, Y });
          }
      }
    type Item = (typeof items)[number];
    const keys: Readonly<Record<number, (a: Item) => number[]>> = {
      2: (a) => [a.r, a.Y, a.X, a.c],
      3: (a) => [a.Y, a.X, a.c, a.r],
      4: (a) => [a.c, a.Y, a.X, a.r],
    };
    const key = keys[pg.prog];
    if (!key) throw corrupt("progression-order", { progression: pg.prog });
    items.sort((a, b) => {
      const ka = key(a);
      const kb = key(b);
      for (let i = 0; i < 4; i++) if (ka[i] !== kb[i]) return ka[i]! - kb[i]!;
      return 0;
    });
    for (const it of items) for (let l = 0; l < LYE; l++) push(l, it.r, it.c, it.p);
  }
  return out;
}

// A tile's components, resolutions, bands and their quantisation, from its own header over the main header's.
function tileLayout(cs: Codestream, t: TileHeader, tileNo: number): Layout {
  const { siz, main } = cs;
  const cod = t.cod || main.cod;
  const nTx = ceilDiv(siz.X - siz.XTO, siz.XT);
  const p = tileNo % nTx,
    q = Math.floor(tileNo / nTx);
  const tile: Rect = {
    x0: Math.max(siz.XTO + p * siz.XT, siz.XO),
    y0: Math.max(siz.YTO + q * siz.YT, siz.YO),
    x1: Math.min(siz.XTO + (p + 1) * siz.XT, siz.X),
    y1: Math.min(siz.YTO + (q + 1) * siz.YT, siz.Y),
  };
  const tc = siz.comps.map((cp, c): TileComp => {
    const sp = t.coc[c] ?? t.cod?.sp ?? main.coc[c] ?? main.cod.sp;
    const qc = t.qcc[c] ?? t.qcd ?? main.qcc[c] ?? main.qcd;
    const roi = t.rgn[c] ?? main.rgn[c] ?? 0;
    const x0 = ceilDiv(tile.x0, cp.dx),
      y0 = ceilDiv(tile.y0, cp.dy),
      x1 = ceilDiv(tile.x1, cp.dx),
      y1 = ceilDiv(tile.y1, cp.dy);
    const res: Res[] = [];
    for (let r = 0; r <= sp.nl; r++) {
      const sc = 2 ** (sp.nl - r);
      const rx0 = ceilDiv(x0, sc);
      const ry0 = ceilDiv(y0, sc);
      const rx1 = ceilDiv(x1, sc);
      const ry1 = ceilDiv(y1, sc);
      const [ppx, ppy] = sp.prc[r]!;
      const pgx = Math.floor(rx0 / 2 ** ppx);
      const pgy = Math.floor(ry0 / 2 ** ppy);
      const bandSpecs =
        r === 0
          ? [[0, 0, 0]]
          : [
              [1, 1, 0],
              [2, 0, 1],
              [3, 1, 1],
            ];
      const nb = r === 0 ? sp.nl : sp.nl - r + 1;
      const xcb = Math.min(sp.xcb, r === 0 ? ppx : ppx - 1),
        ycb = Math.min(sp.ycb, r === 0 ? ppy : ppy - 1);
      const bands = bandSpecs.map(([bandno, xob, yob]): Band => {
        const s = 2 ** nb;
        const hx = xob ? 2 ** (nb - 1) : 0;
        const hy = yob ? 2 ** (nb - 1) : 0;
        const bi = r === 0 ? 0 : 3 * (r - 1) + bandno!;
        const st =
          qc.style === 1
            ? {
                expn: Math.max(0, qc.steps[0]!.expn - (r === 0 ? 0 : Math.floor((bi - 1) / 3))),
                mant: qc.steps[0]!.mant,
              }
            : qc.steps[bi];
        if (!st) throw corrupt("no-quantisation-step-for-band");
        const rb = cp.prec + (sp.qmfbid === 0 ? 0 : bandno === 0 ? 0 : bandno === 3 ? 2 : 1);
        return {
          bandno: bandno!,
          x0: ceilDiv(x0 - hx, s),
          y0: ceilDiv(y0 - hy, s),
          x1: ceilDiv(x1 - hx, s),
          y1: ceilDiv(y1 - hy, s),
          numbps: st.expn + qc.guard - 1,
          stepsize: f32((1 + st.mant / 2048) * 2 ** (rb - st.expn)),
          bpx: r === 0 ? ppx : ppx - 1,
          bpy: r === 0 ? ppy : ppy - 1,
          xcb,
          ycb,
          prec: [],
        };
      });
      res.push({
        r,
        x0: rx0,
        y0: ry0,
        x1: rx1,
        y1: ry1,
        ppx,
        ppy,
        pgx,
        pgy,
        npw: rx1 > rx0 ? ceilDiv(rx1, 2 ** ppx) - pgx : 0,
        nph: ry1 > ry0 ? ceilDiv(ry1, 2 ** ppy) - pgy : 0,
        bands,
      });
    }
    return { x0, y0, x1, y1, nl: sp.nl, sp, qc, roi, res };
  });
  return { tile, cod, tc };
}

function addPrecincts(x: TileComp): void {
  for (const R0 of x.res)
    for (const B of R0.bands) {
      const { bpx, bpy, xcb, ycb } = B;
      for (let py = 0; py < R0.nph; py++)
        for (let px = 0; px < R0.npw; px++) {
          const X0 = Math.max(B.x0, (R0.pgx + px) * 2 ** bpx),
            Y0 = Math.max(B.y0, (R0.pgy + py) * 2 ** bpy);
          const X1 = Math.min(B.x1, (R0.pgx + px + 1) * 2 ** bpx),
            Y1 = Math.min(B.y1, (R0.pgy + py + 1) * 2 ** bpy);
          const pr: Precinct = { cblks: [], cw: 0, ch: 0, incl: null, imsb: null };
          if (X1 > X0 && Y1 > Y0) {
            const cx0 = Math.floor(X0 / 2 ** xcb),
              cy0 = Math.floor(Y0 / 2 ** ycb);
            pr.cw = ceilDiv(X1, 2 ** xcb) - cx0;
            pr.ch = ceilDiv(Y1, 2 ** ycb) - cy0;
            for (let j = 0; j < pr.ch; j++)
              for (let i = 0; i < pr.cw; i++) {
                pr.cblks.push({
                  x0: Math.max(X0, (cx0 + i) * 2 ** xcb),
                  y0: Math.max(Y0, (cy0 + j) * 2 ** ycb),
                  x1: Math.min(X1, (cx0 + i + 1) * 2 ** xcb),
                  y1: Math.min(Y1, (cy0 + j + 1) * 2 ** ycb),
                  included: false,
                  numbps: 0,
                  lblock: 3,
                  segs: null,
                  passes: 0,
                });
              }
            pr.incl = new TagTree(pr.cw, pr.ch);
            pr.imsb = new TagTree(pr.cw, pr.ch);
          }
          B.prec.push(pr);
        }
    }
}

// Tier 2: a tile's packets read in order, each code-block's passes and data gathered into its segments.
function decodeTile(cs: Codestream, t: TileHeader, tileNo: number, spend: (steps: number) => void): Layout {
  const comps = cs.siz.comps;
  const layout = tileLayout(cs, t, tileNo);
  const { tile, cod, tc } = layout;
  for (const x of tc) addPrecincts(x);

  const poc = t.poc ?? cs.main.poc;
  const progs: Poc[] = poc
    ? poc.map((pg) => ({ ...pg, re: Math.min(pg.re, 33) }))
    : [{ rs: 0, cs: 0, lye: cod.layers, re: 33, ce: comps.length, prog: cod.prog }];
  const packets = packetOrder(tc, cod.layers, progs, tile, comps, spend);
  const body = concat(t.data);
  // A pass may be a segment of its own, in three bits of the file.
  let segments = 0;
  let pieces = 0;
  let bp = 0;
  const sop = cod.scod & 2,
    eph = cod.scod & 4;
  for (const [l, r, c, pi] of packets) {
    const res = tc[c]!.res[r]!;
    const sp = tc[c]!.sp;
    if (sop && bp + 6 <= body.length && body[bp] === 0xff && body[bp + 1] === 0x91) bp += 6;
    const bio = new Bio(body, bp, body.length);
    const contrib: { seg: CodeSeg; len: number; n: number }[] = [];
    if (bio.p >= body.length) throw truncated("tiles-packets-run-out");
    if (bio.bit()) {
      for (const B of res.bands) {
        const pr = B.prec[pi]!;
        for (let k = 0; k < pr.cblks.length; k++) {
          const cb = pr.cblks[k]!;
          const cx = k % pr.cw;
          const cy = Math.floor(k / pr.cw);
          let inc: boolean | number;
          if (!cb.included) inc = pr.incl!.decode(bio, cx, cy, l + 1);
          else inc = bio.bit();
          if (!inc) continue;
          if (!cb.included) {
            let i = 0;
            while (!pr.imsb!.decode(bio, cx, cy, i)) {
              // Past the data every bit is 0, and none would end this.
              if (bio.over) throw truncated("packet-header-runs-out");
              i++;
            }
            cb.numbps = B.numbps + 1 - i;
            cb.included = true;
          }
          let np: number;
          if (!bio.bit()) np = 1;
          else if (!bio.bit()) np = 2;
          else {
            const v = bio.bits(2);
            if (v < 3) np = 3 + v;
            else {
              const v2 = bio.bits(5);
              np = v2 < 31 ? 6 + v2 : 37 + bio.bits(7);
            }
          }
          while (bio.bit()) cb.lblock++;
          // A length of more bits than this is no file's.
          if (cb.lblock + floorLog2(np) > 31) throw corrupt("packet-data-length");

          let left = np;
          while (left > 0) {
            let seg = cb.segs?.at(-1);
            if (!seg || seg.claimed >= seg.max) {
              const max =
                sp.cblksty & 4 ? 1 : sp.cblksty & 1 ? (!seg ? 10 : seg.max === 1 || seg.max === 10 ? 2 : 1) : 109;
              if (++segments > OBJECTS_MAX)
                throw tooLarge(["image", "retained_objects"], segments, "code-block-segments");
              seg = { max, passes: 0, claimed: 0, pieces: null, body };
              if (cb.segs) cb.segs.push(seg);
              else cb.segs = [seg];
            }
            const n = Math.min(left, seg.max - seg.claimed);
            seg.claimed += n;
            const len = bio.bits(cb.lblock + floorLog2(n));
            contrib.push({ seg, len, n });
            left -= n;
          }
        }
      }
    }
    bio.align();
    bp = bio.p;
    if (eph && bp + 2 <= body.length && body[bp] === 0xff && body[bp + 1] === 0x92) bp += 2;
    for (const k of contrib) {
      if (bp + k.len > body.length) throw truncated("packets-code-block-data");
      k.seg.passes += k.n;
      if (k.len === 0) continue;
      if (++pieces > PIECES_MAX) throw tooLarge(["image", "retained_objects"], pieces, "code-block-pieces");
      if (k.seg.pieces) k.seg.pieces.push(bp, bp + k.len);
      else k.seg.pieces = [bp, bp + k.len];
      bp += k.len;
    }
  }
  return layout;
}

const LIFT97 = [f32(-DELTA), f32(-GAMMA), f32(-BETA), f32(-ALPHA)];

// The buffers the tiles share: each slot is reused by the next tile, grown when that tile needs more.
class Pool {
  private readonly slots: ArrayBuffer[] = [];
  i = 0;
  take(irr: boolean, n: number): Buf {
    const i = this.i++;
    let slot = this.slots[i];
    if (!slot || slot.byteLength < n * 4) {
      slot = new ArrayBuffer(n * 4);
      this.slots[i] = slot;
    }
    return irr ? new Float32Array(slot, 0, n) : new Int32Array(slot, 0, n);
  }
}

const stripSize = (B: Band): number => (B.x1 - B.x0) * Math.max(0, Math.min(2 ** B.ycb, B.y1 - B.y0));

/** What tier 1 decodes into: a code-block's coefficients and its flags. */
interface Tier1 {
  readonly tmp: Int32Array;
  readonly flags: Uint16Array;
}

/** A source of rows of one band or level: its buffer, and the offset in it of the next row. */
interface Rows {
  readonly buf: Buf;
}

// A band read a code-block row at a time: the row asked for is decoded with its strip, dequantised.
class BandRows implements Rows {
  private readonly x: TileComp;
  private readonly B: Band;
  private readonly irr: boolean;
  private readonly t1: Tier1;
  private readonly w: number;
  private readonly g: number;
  private readonly s0: number;
  private readonly strips = new Map<number, CodeBlock[]>();
  readonly buf: Buf;
  private strip = -1;
  private top = 0;
  constructor(x: TileComp, B: Band, irr: boolean, t1: Tier1, pool: Pool) {
    this.x = x;
    this.B = B;
    this.irr = irr;
    this.t1 = t1;
    this.w = B.x1 - B.x0;
    this.g = 2 ** B.ycb;
    this.s0 = Math.floor(B.y0 / this.g);
    for (const pr of B.prec)
      for (const cb of pr.cblks) {
        const s = Math.floor(cb.y0 / this.g) - this.s0;
        const list = this.strips.get(s);
        if (list) list.push(cb);
        else this.strips.set(s, [cb]);
      }
    this.buf = pool.take(irr, stripSize(B));
  }
  row(y: number): number {
    const s = Math.floor((this.B.y0 + y) / this.g) - this.s0;
    if (s !== this.strip) this.load(s);
    return (y - this.top) * this.w;
  }

  private load(s: number): void {
    const { x, B, irr, w, buf } = this;
    this.strip = s;
    this.top = Math.max(0, (this.s0 + s) * this.g - B.y0);
    buf.fill(0);
    const half = f32(0.5 * B.stepsize),
      tmp = this.t1.tmp;
    for (const cb of this.strips.get(s) ?? []) {
      const cw = cb.x1 - cb.x0,
        ch = cb.y1 - cb.y0;
      const segs = (cb.segs ?? []).filter((sg) => sg.passes > 0).map((sg) => ({ data: dataOf(sg), passes: sg.passes }));
      cb.segs = null;
      if (!segs.length) continue;
      const bpn = x.roi + cb.numbps;
      if (bpn >= 31) throw corrupt("code-block-31");
      tmp.fill(0, 0, cw * ch);
      decodeCodeBlock(cw, ch, B.bandno, bpn, cb.numbps, x.sp.cblksty, segs, tmp, this.t1.flags);
      if (x.roi) {
        const th = 2 ** x.roi;
        for (let i = 0; i < cw * ch; i++) {
          const v = tmp[i],
            m = Math.abs(v!);
          if (m >= th) tmp[i] = v! < 0 ? -(m >> x.roi) : m >> x.roi;
        }
      }
      const bx = cb.x0 - B.x0,
        by = cb.y0 - B.y0 - this.top;
      for (let j = 0; j < ch; j++)
        for (let i = 0; i < cw; i++) {
          const v = tmp[j * cw + i];
          buf[(by + j) * w + bx + i] = irr ? f32(f32(v!) * half) : Math.trunc(v! / 2);
        }
    }
  }
}

// The lowest resolution: its one band's rows in order.
class LowestRows implements Rows {
  private readonly band: BandRows;
  readonly buf: Buf;
  private y = 0;
  constructor(band: BandRows) {
    this.band = band;
    this.buf = band.buf;
  }
  next(): number {
    return this.band.row(this.y++);
  }
}

// One resolution level, made line by line: each row of the level below and of its three bands is interleaved and
// lifted horizontally as it arrives, and the vertical lifting runs over a window of S + 3 rows, S the lifting steps.
class LevelRows implements Rows {
  private readonly prev: LowestRows | LevelRows;
  private readonly hl: BandRows;
  private readonly lh: BandRows;
  private readonly hh: BandRows;
  private readonly irr: boolean;
  private readonly rw: number;
  private readonly rh: number;
  private readonly sw: number;
  private readonly casx: number;
  private readonly casy: number;
  private readonly S: number;
  private readonly line: Buf;
  private readonly R: number;
  readonly buf: Buf;
  private k = 0;
  private m = 0;
  private lo = 0;
  private hi = 0;
  constructor(prev: LowestRows | LevelRows, bands: BandRows[], R0: Res, P: Res, irr: boolean, pool: Pool) {
    this.prev = prev;
    this.hl = bands[0]!;
    this.lh = bands[1]!;
    this.hh = bands[2]!;
    this.irr = irr;
    this.rw = R0.x1 - R0.x0;
    this.rh = R0.y1 - R0.y0;
    this.sw = P.x1 - P.x0;
    this.casx = R0.x0 & 1;
    this.casy = R0.y0 & 1;
    this.S = irr ? 4 : 2;
    this.line = pool.take(irr, this.rw);
    this.R = this.S + 3;
    this.buf = pool.take(irr, this.R * this.rw);
  }
  next(): number {
    const m = this.m++;
    while (this.k <= m + this.S && this.k < this.rh + this.S) this.arrive();
    return (m % this.R) * this.rw;
  }
  private arrive(): void {
    const k = this.k++;
    const { rw, rh, sw, casx, casy, irr, S, R, buf, line } = this;
    if (k < rh) {
      const low = (k & 1) === casy;
      const A = low ? this.prev : this.lh,
        B = low ? this.hl : this.hh;
      const ao = low ? this.prev.next() : this.lh.row(this.hi);
      const bo = low ? this.hl.row(this.lo++) : this.hh.row(this.hi++);
      const a = A.buf,
        b = B.buf;
      for (let i = 0; i < sw; i++) line[casx ? 2 * i + 1 : 2 * i] = a[ao + i]!;
      for (let i = 0; i < rw - sw; i++) line[casx ? 2 * i : 2 * i + 1] = b[bo + i]!;
      (irr ? idwt97 : idwt53)(line, rw, casx);
      const o = (k % R) * rw;
      if (rh === 1) {
        if (!irr && casy) for (let i = 0; i < rw; i++) buf[o + i] = Math.trunc(line[i]! / 2);
        else buf.set(line, o);
      } else if (irr) {
        const g = low ? K : TWO_INVK;
        for (let i = 0; i < rw; i++) buf[o + i] = f32(line[i]! * g);
      } else buf.set(line, o);
    }
    if (rh < 2) return;
    for (let s = 1; s <= S; s++) {
      const j = k - s;
      if (j < 0 || j >= rh || (j & 1) !== (s & 1 ? casy : 1 - casy)) continue;
      const o = (j % R) * rw,
        up = j > 0 ? ((j - 1) % R) * rw : -1,
        dn = j + 1 < rh ? ((j + 1) % R) * rw : -1;
      if (irr) {
        const c = LIFT97[s - 1]!;
        if (up < 0)
          for (let i = 0; i < rw; i++) buf[o + i] = f32(buf[o + i]! + f32(f32(buf[dn + i]! + buf[dn + i]!) * c));
        else if (dn < 0) {
          const c2 = f32(c + c);
          for (let i = 0; i < rw; i++) buf[o + i] = f32(buf[o + i]! + f32(buf[up + i]! * c2));
        } else for (let i = 0; i < rw; i++) buf[o + i] = f32(buf[o + i]! + f32(f32(buf[up + i]! + buf[dn + i]!) * c));
      } else {
        const u = up < 0 ? dn : up,
          d = dn < 0 ? up : dn;
        if (s === 1) for (let i = 0; i < rw; i++) buf[o + i]! -= Math.floor((buf[u + i]! + buf[d + i]! + 2) / 4);
        else for (let i = 0; i < rw; i++) buf[o + i]! += Math.floor((buf[u + i]! + buf[d + i]!) / 2);
      }
    }
  }
}

function componentRows(x: TileComp, irr: boolean, t1: Tier1, pool: Pool): LowestRows | LevelRows {
  const band = (B: Band): BandRows => new BandRows(x, B, irr, t1, pool);
  let src: LowestRows | LevelRows = new LowestRows(band(x.res[0]!.bands[0]!));
  for (let r = 1; r < x.res.length; r++)
    src = new LevelRows(src, x.res[r]!.bands.map(band), x.res[r]!, x.res[r - 1]!, irr, pool);
  return src;
}

function tileSlots({ tc }: Layout): number[] {
  const out: number[] = [];
  for (const x of tc) {
    const S = x.sp.qmfbid === 0 ? 4 : 2;
    for (const R0 of x.res) {
      for (const B of R0.bands) out.push(4 * stripSize(B));
      if (R0.r) out.push(4 * (R0.x1 - R0.x0), 4 * (S + 3) * (R0.x1 - R0.x0));
    }
  }
  return out;
}

function dataOf({ body, pieces }: CodeSeg): Uint8Array {
  const parts: Uint8Array[] = [];
  for (let i = 0; pieces && i < pieces.length; i += 2) parts.push(body.subarray(pieces[i], pieces[i + 1]));
  return concat(parts);
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  if (parts.length === 1) return parts[0]!;
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
}

// Rounding half to even, as OpenJPEG's `lrintf` rounds an irreversible sample.
function rintEven(v: number): number {
  const f = Math.floor(v),
    d = v - f;
  if (d < 0.5) return f;
  if (d > 0.5) return f + 1;
  return f % 2 === 0 ? f : f + 1;
}

/** Decodes a JPEG 2000 file; throws a refusal. */
export function decodeJpxWhole(d: Uint8Array): DecodedSamples {
  const box = container(d);
  const cs = parseCodestream(d, box.cs[0], box.cs[1]);
  const { siz } = cs;
  const nc = siz.comps.length;
  if (nc !== 1 && nc !== 3) throw samples("nc-components-only-1-grey", { components: nc });
  for (const cp of siz.comps) {
    if (cp.dx !== 1 || cp.dy !== 1) throw samples("sub-sampled-component", { dx: cp.dx, dy: cp.dy });
    if (cp.sgnd) throw samples("signed-samples");
    if (cp.prec !== 8) throw samples("prec-bit-samples-only-8", { precision: cp.prec });
  }
  const W = siz.X - siz.XO,
    H = siz.Y - siz.YO;
  const nTiles = ceilDiv(siz.X - siz.XTO, siz.XT) * ceilDiv(siz.Y - siz.YTO, siz.YT);
  const facts = { width: W, height: H, components: nc };
  if (Math.max(W, H) > EDGE_MAX) throw tooLarge(["image", "edge"], Math.max(W, H), "edge", facts);
  if (W * H > PIXELS_MAX) throw tooLarge(["image", "pixels"], W * H, "pixels", facts);
  const need = workingSet(cs, nTiles);
  if (need > WORKING_SET_MAX) throw tooLarge(["image", "working_set"], need, "working-set", facts);
  const objects = retainedObjects(cs, nTiles);
  if (objects > OBJECTS_MAX) throw tooLarge(["image", "retained_objects"], objects, "precincts-and-code-blocks", facts);
  if (cs.tiles.size < nTiles) throw truncated("size-ntiles-tiles-are");
  let out: Uint8Array | null = null;
  const t1: Tier1 = { tmp: new Int32Array(4096), flags: new Uint16Array(1026 * 6) };
  const pool = new Pool();
  const shift = 1 << 7;
  const put = (v: number, irr: boolean): number => {
    const s = irr ? (v > 2147483647 ? 255 : v < -2147483648 ? 0 : rintEven(v) + shift) : v + shift;
    return s < 0 ? 0 : s > 255 ? 255 : s;
  };
  let transform: string | null = null;
  let steps = 0;
  const spend = (n: number): void => {
    steps += n;
    if (steps > ORDER_STEPS_MAX) throw corrupt("packet-orders-repeat");
  };
  for (const [no, t] of cs.tiles) {
    if (no >= nTiles) throw corrupt("tile");
    const { tile, cod, tc } = decodeTile(cs, t, no, spend);
    out ??= new Uint8Array(W * H * nc);
    const irreversible = tc.map((x) => x.sp.qmfbid === 0);
    transform ??= irreversible[0] ? "9/7" : "5/3";
    const mct = cod.mct && nc >= 3;
    if (mct && (irreversible[0] !== irreversible[1] || irreversible[1] !== irreversible[2]))
      throw corrupt("colour-transform-over-mixed");
    pool.i = 0;
    const src = tc.map((x, c) => componentRows(x, irreversible[c]!, t1, pool));
    const w = tile.x1 - tile.x0,
      h = tile.y1 - tile.y0;

    const ro: number[] = new Array(nc).fill(0);
    for (let j = 0; j < h; j++) {
      for (let c = 0; c < nc; c++) ro[c] = src[c]!.next();
      let o = ((tile.y0 - siz.YO + j) * W + (tile.x0 - siz.XO)) * nc;
      if (mct && irreversible[0]) {
        const [a, b, c] = src.map((s) => s.buf) as [Buf, Buf, Buf];
        const [ao, bo, co] = ro as [number, number, number];
        for (let i = 0; i < w; i++, o += 3) {
          const y = a[ao + i]!;
          const u = b[bo + i]!;
          const v = c[co + i]!;
          out[o] = put(f32(y + f32(v * f32(1.402))), true);
          out[o + 1] = put(f32(f32(y - f32(u * f32(0.34413))) - f32(v * f32(0.71414))), true);
          out[o + 2] = put(f32(y + f32(u * f32(1.772))), true);
        }
      } else if (mct) {
        const [a, b, c] = src.map((s) => s.buf) as [Buf, Buf, Buf];
        const [ao, bo, co] = ro as [number, number, number];
        for (let i = 0; i < w; i++, o += 3) {
          const y = a[ao + i]!;
          const u = b[bo + i]!;
          const v = c[co + i]!;
          const g = y - Math.floor((u + v) / 4);
          out[o] = put((v + g) | 0, false);
          out[o + 1] = put(g | 0, false);
          out[o + 2] = put((u + g) | 0, false);
        }
      } else {
        for (let c = 0; c < nc; c++) {
          const row = src[c]!.buf;
          const rc = ro[c]!;
          const irr = irreversible[c]!;
          for (let i = 0; i < w; i++) out[o + i * nc + c] = put(row[rc + i]!, irr);
        }
      }
    }
  }
  const cod = cs.main.cod;
  return {
    ok: true,
    width: W,
    height: H,
    comps: nc,
    samples: out ?? new Uint8Array(W * H * nc),
    facts: {
      container: box.jp2 ? "jp2" : "codestream",
      colour: box.colour,
      tiles: nTiles,
      layers: cod.layers,
      levels: cod.sp.nl,
      transform,
      progression: ["LRCP", "RLCP", "RPCL", "PCRL", "CPRL"][cod.prog] ?? cod.prog,
      colour_transform: !!cod.mct,
    },
  };
}

/** The contract's `decodeJpx`. */
export function decodeJpx(bytes: Uint8Array): DecodedSamples | JpxRefusal {
  if (!(bytes instanceof Uint8Array)) return { ok: false, code: "corrupt", detail: "not-bytes" };
  return catching<DecodedSamples, JpxRefusal>(() => decodeJpxWhole(bytes));
}
