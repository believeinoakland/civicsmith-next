// The MQ arithmetic decoder JBIG2 and JPEG 2000 share (T.88 Annex E, T.800 Annex C), in the software-conventions
// form both standards give: C held as a 32-bit register, bytes fed through BYTEIN with its 0xFF stuffing rule.

// Past the data, BYTEIN feeds 0xFF bytes as the standards direct; more than this many marker feeds in one decode mean
// the data has run out rather than reached its end.
const MARKER_FEEDS = 4;

// The probability estimation table: Qe, NMPS, NLPS, SWITCH.
const QE: readonly (readonly [number, number, number, number])[] = [
  [0x5601, 1, 1, 1],
  [0x3401, 2, 6, 0],
  [0x1801, 3, 9, 0],
  [0x0ac1, 4, 12, 0],
  [0x0521, 5, 29, 0],
  [0x0221, 38, 33, 0],
  [0x5601, 7, 6, 1],
  [0x5401, 8, 14, 0],
  [0x4801, 9, 14, 0],
  [0x3801, 10, 14, 0],
  [0x3001, 11, 17, 0],
  [0x2401, 12, 18, 0],
  [0x1c01, 13, 20, 0],
  [0x1601, 29, 21, 0],
  [0x5601, 15, 14, 1],
  [0x5401, 16, 14, 0],
  [0x5101, 17, 15, 0],
  [0x4801, 18, 16, 0],
  [0x3801, 19, 17, 0],
  [0x3401, 20, 18, 0],
  [0x3001, 21, 19, 0],
  [0x2801, 22, 19, 0],
  [0x2401, 23, 20, 0],
  [0x2201, 24, 21, 0],
  [0x1c01, 25, 22, 0],
  [0x1801, 26, 23, 0],
  [0x1601, 27, 24, 0],
  [0x1401, 28, 25, 0],
  [0x1201, 29, 26, 0],
  [0x1101, 30, 27, 0],
  [0x0ac1, 31, 28, 0],
  [0x09c1, 32, 29, 0],
  [0x08a1, 33, 30, 0],
  [0x0521, 34, 31, 0],
  [0x0441, 35, 32, 0],
  [0x02a1, 36, 33, 0],
  [0x0221, 37, 34, 0],
  [0x0141, 38, 35, 0],
  [0x0111, 39, 36, 0],
  [0x0085, 40, 37, 0],
  [0x0049, 41, 38, 0],
  [0x0025, 42, 39, 0],
  [0x0015, 43, 40, 0],
  [0x0009, 44, 41, 0],
  [0x0005, 45, 42, 0],
  [0x0001, 45, 43, 0],
  [0x5601, 46, 46, 0],
];
const Q_E = Int32Array.from(QE, (r) => r[0]);
const Q_NMPS = Uint8Array.from(QE, (r) => r[1]);
const Q_NLPS = Uint8Array.from(QE, (r) => r[2]);
const Q_SWITCH = Uint8Array.from(QE, (r) => r[3]);

/** `n` fresh decision contexts, each its state index and MPS packed in one byte. */
export const mqContexts = (n: number): Uint8Array => new Uint8Array(n);

/** What an MQ decoder is told when its data is found short. */
export type OnShort = (decoder: MqDecoder) => void;

/** One MQ decoder over `data[start, end)`. */
export class MqDecoder {
  private readonly d: Uint8Array;
  private bp: number;
  private readonly end: number;
  /** How many times the data was found short. */
  overrun = 0;
  private fed = 0;
  private readonly onShort: OnShort | null;
  private C: number;
  private ct = 0;
  private A: number;
  constructor(data: Uint8Array, start = 0, end = data.length, options: { readonly onShort?: OnShort | null } = {}) {
    this.d = data;
    this.bp = start;
    this.end = end;
    this.onShort = options.onShort ?? null;
    this.C = (start < end ? data[start]! : 255) * 65536;
    this.byteIn();
    this.C = (this.C << 7) >>> 0;
    this.ct -= 7;
    this.A = 32768;
  }
  private byteIn(): void {
    const d = this.d;
    const bp = this.bp;
    const b = bp < this.end ? d[bp]! : 255;
    if (b === 255) {
      const b1 = bp + 1 < this.end ? d[bp + 1]! : 255;
      if (b1 > 143) {
        this.C += 65280;
        this.ct = 8;
        if (bp + 1 >= this.end || ++this.fed > MARKER_FEEDS) this.short();
      } else {
        this.bp = bp + 1;
        this.C += b1 << 9;
        this.ct = 7;
      }
    } else {
      this.bp = bp + 1;
      if (bp + 1 < this.end) this.C += d[bp + 1]! << 8;
      else {
        this.C += 65280;
        this.short();
      }
      this.ct = 8;
    }
  }
  private short(): void {
    this.overrun++;
    if (this.onShort) this.onShort(this);
  }
  /** One binary decision in context `cx` of `ctx` (a `mqContexts` array). */
  decode(ctx: Uint8Array, cx: number): number {
    const s = ctx[cx]!;
    let i = s >> 1;
    let mps = s & 1;
    const qe = Q_E[i]!;
    let a = this.A - qe;
    let d: number;
    if (this.C / 65536 < qe) {
      if (a < qe) {
        a = qe;
        d = mps;
        i = Q_NMPS[i]!;
      } else {
        a = qe;
        d = 1 - mps;
        if (Q_SWITCH[i]) mps = d;
        i = Q_NLPS[i]!;
      }
    } else {
      this.C -= qe * 65536;
      if (a & 32768) {
        this.A = a;
        return mps;
      }
      if (a < qe) {
        d = 1 - mps;
        if (Q_SWITCH[i]) mps = d;
        i = Q_NLPS[i]!;
      } else {
        d = mps;
        i = Q_NMPS[i]!;
      }
    }
    do {
      if (this.ct === 0) this.byteIn();
      a <<= 1;
      this.C = (this.C << 1) >>> 0;
      this.ct--;
    } while ((a & 32768) === 0);
    this.A = a;
    ctx[cx] = (i << 1) | mps;
    return d;
  }
}
