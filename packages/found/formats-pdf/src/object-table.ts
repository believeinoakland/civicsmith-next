// Object number to where its winning definition is, parsed on demand. A document of 56,000 objects held as parsed
// values was over 100 MB, so each object is a row of typed arrays: its offset in the file (`stm` -1) or in an object
// stream's decoded bytes, the window its first parse needed, its generation, and the facts the open asks of every
// object (dictionary, stream or neither; its direct `/Type`; whether it could be the standard security handler). The
// value is parsed again from its window when asked for, and the recent ones kept.

import { tellsFile } from "./files.ts";
import { mapOf, nameIn, type Obj, parseWindow } from "./values.ts";

/** Parsed objects kept for reuse, counted by the bytes they came from, times three. */
const OBJ_CACHE_COST = 1_200_000;

/** Where an object's bytes are read from: the file, or an object stream's decoded bytes. */
export interface ObjectSource {
  fileBytes(): Uint8Array;
  innerBytes(stm: number): Uint8Array | null;
}

export class ObjectTable {
  private readonly hot = new Map<number, { v: Obj; c: number }>();
  private readonly pins = new Map<number, Obj>();
  private cost = 0;
  private n = 0;
  num = new Float64Array(256);
  p = new Uint32Array(256);
  private w = new Int32Array(256);
  stm = new Float64Array(256);
  private g = new Float64Array(256);
  // Bits 0-1 the kind, bit 2 a standard-handler candidate, bit 3 an embedded file or what names one, bit 4
  // that a stream of this number was replaced.
  private fl = new Uint8Array(256);
  // An index into `types`; 0 none.
  private ty = new Uint16Array(256);
  private readonly types: (string | null)[] = [null];
  private readonly typeIx = new Map<string, number>();
  // Row + 1; 0 empty.
  private slots = new Int32Array(512);

  /** The definitions that another took the place of and that are an embedded file, or name one: where each is parsed. */
  readonly replaced: { readonly num: number; readonly p: number; readonly w: number; readonly stm: number }[] = [];

  private readonly src: ObjectSource;
  constructor(src: ObjectSource) {
    this.src = src;
  }

  get size(): number {
    return this.n;
  }

  private static hash(n: number): number {
    return Math.imul((n % 4294967296) | 0, 0x9e3779b1) >>> 0;
  }

  /** The row of object `n`, or -1. */
  row(n: number): number {
    const mask = this.slots.length - 1;
    for (let i = ObjectTable.hash(n) & mask, s = this.slots[i]!; s; i = (i + 1) & mask, s = this.slots[i]!) {
      if (this.num[s - 1] === n) return s - 1;
    }
    return -1;
  }

  has(n: number): boolean {
    return this.row(n) >= 0;
  }

  *keys(): Generator<number> {
    for (let i = 0; i < this.n; i++) yield this.num[i]!;
  }

  gen(n: number): number | undefined {
    const r = this.row(n);
    return r < 0 ? undefined : this.g[r];
  }

  private grow(): void {
    const cap = this.num.length * 2;
    const grown = <T extends Float64Array | Uint32Array | Int32Array | Uint8Array | Uint16Array>(
      a: T,
      make: (n: number) => T,
    ): T => {
      const b = make(cap);
      b.set(a);
      return b;
    };
    this.num = grown(this.num, (k) => new Float64Array(k));
    this.p = grown(this.p, (k) => new Uint32Array(k));
    this.w = grown(this.w, (k) => new Int32Array(k));
    this.stm = grown(this.stm, (k) => new Float64Array(k));
    this.g = grown(this.g, (k) => new Float64Array(k));
    this.fl = grown(this.fl, (k) => new Uint8Array(k));
    this.ty = grown(this.ty, (k) => new Uint16Array(k));
  }

  private rehash(): void {
    this.slots = new Int32Array(this.slots.length * 2);
    const mask = this.slots.length - 1;
    for (let r = 0; r < this.n; r++) {
      let i = ObjectTable.hash(this.num[r]!) & mask;
      while (this.slots[i]) i = (i + 1) & mask;
      this.slots[i] = r + 1;
    }
  }

  /** A definition of `n` whose value, parsed at `p` of the file (`stm` -1) or object stream `stm`, is `v`: a later one
   *  replaces an earlier one's, keeping the number's place in the order. */
  put(n: number, p: number, w: number, stm: number, g: number, v: Obj): void {
    let r = this.row(n);
    if (r < 0) {
      if (this.n === this.num.length) this.grow();
      if ((this.n + 1) * 2 > this.slots.length) this.rehash();
      r = this.n++;
      this.num[r] = n;
      const mask = this.slots.length - 1;
      let i = ObjectTable.hash(n) & mask;
      while (this.slots[i]) i = (i + 1) & mask;
      this.slots[i] = r + 1;
      this.fl[r] = 0;
    } else if (!this.isAt(n, p, stm)) {
      if (this.fl[r]! & 8) this.replaced.push({ num: n, p: this.p[r]!, w: this.w[r]!, stm: this.stm[r]! });
      if ((this.fl[r]! & 3) === 2) this.fl[r]! |= 16;
    }
    this.p[r] = p;
    this.w[r] = w;
    this.stm[r] = stm;
    this.g[r] = g;
    const map = mapOf(v);
    const ty = map ? nameIn(map.Type) : null;
    let t = 0;
    if (ty !== null) {
      const had = this.typeIx.get(ty);
      if (had !== undefined) t = had;
      else if (this.types.length <= 0xffff) {
        t = this.types.length;
        this.types.push(ty);
        this.typeIx.set(ty, t);
      }
    }
    this.ty[r] = t;
    const sd = map !== null && nameIn(map.Filter) === "Standard" && map.R !== undefined && map.R !== null;
    const kind = v !== null && typeof v === "object" ? (v.t === "dict" ? 1 : v.t === "stream" ? 2 : 0) : 0;
    this.fl[r] = kind | (sd ? 4 : 0) | (tellsFile(v) ? 8 : 0) | (this.fl[r]! & 16);
    this.pins.delete(n);
    const h = this.hot.get(n);
    if (h) {
      this.cost -= h.c;
      this.hot.delete(n);
    }
  }

  /** Object `n`'s parsed value, or undefined; recent ones are reused. */
  get(n: number): Obj | undefined {
    const r = this.row(n);
    if (r < 0) return undefined;
    if (this.pins.has(n)) return this.pins.get(n);
    const h = this.hot.get(n);
    if (h) {
      this.hot.delete(n);
      this.hot.set(n, h);
      return h.v;
    }
    const got = this.parse(r);
    if (!got) return undefined;
    const c = 1 + got.len * 3;
    this.hot.set(n, { v: got.value, c });
    this.cost += c;
    for (const [k, old] of this.hot) {
      if (this.cost <= OBJ_CACHE_COST || this.hot.size <= 1) break;
      this.hot.delete(k);
      this.cost -= old.c;
    }
    return got.value;
  }

  /** Object `n`'s parsed value without keeping it. */
  peek(n: number): Obj | undefined {
    const r = this.row(n);
    if (r < 0) return undefined;
    if (this.pins.has(n)) return this.pins.get(n);
    const h = this.hot.get(n);
    if (h) return h.v;
    return this.parse(r)?.value;
  }

  /** Keeps object `n`'s parsed value for good, for a caller that compares the identity of what it resolved. */
  pin(n: number): void {
    const v = this.get(n);
    if (v === undefined) return;
    const h = this.hot.get(n);
    if (h) {
      this.cost -= h.c;
      this.hot.delete(n);
    }
    this.pins.set(n, v);
  }

  /** Says of a definition of `n` that never stood, since another does, what `put` says of one replaced. */
  lose(n: number, p: number, w: number, stm: number, v: Obj): void {
    if (tellsFile(v)) this.replaced.push({ num: n, p, w, stm });
  }

  /** Whether object `n`'s definition is the one at `p` of the file (`stm` -1) or of object stream `stm`. */
  isAt(n: number, p: number, stm: number): boolean {
    const r = this.row(n);
    return r >= 0 && this.p[r] === p && this.stm[r] === stm;
  }

  /** Whether a stream was defined as object `n` before the definition that stands. */
  hadStream(n: number): boolean {
    return (this.fl[this.row(n)] ?? 0) >= 16;
  }

  /** The value at `p` of the file (`stm` -1) or of object stream `stm`, in a window of `w` first. */
  parseAt(p: number, w: number, stm: number): Obj {
    return this.parsed(p, w, stm)?.value ?? null;
  }

  private parse(r: number): { value: Obj; len: number } | null {
    return this.parsed(this.p[r]!, this.w[r]!, this.stm[r]!);
  }

  private parsed(p: number, w: number, stm: number): { value: Obj; len: number } | null {
    const src = stm < 0 ? this.src.fileBytes() : this.src.innerBytes(stm);
    if (!src) return null;
    const got = parseWindow(src, p, w);
    return got && "value" in got ? got : null;
  }

  /** Object numbers in order whose definition is of `kind` (1 dictionary, 2 stream, 3 either) and, when given, has
   *  the `/Type` name `type`. */
  nums(kind: 1 | 2 | 3, type?: string): number[] {
    const out: number[] = [];
    const t = type === undefined ? -1 : this.typeIx.get(type);
    if (t === undefined) return out;
    for (let r = 0; r < this.n; r++) {
      const k = this.fl[r]! & 3;
      if (!(kind === 3 ? k > 0 : k === kind) || (t >= 0 && this.ty[r] !== t)) continue;
      out.push(this.num[r]!);
    }
    return out;
  }

  /** Object numbers that could be the standard security handler. */
  standard(): number[] {
    const out: number[] = [];
    for (let r = 0; r < this.n; r++) if (this.fl[r]! & 4) out.push(this.num[r]!);
    return out;
  }
}
