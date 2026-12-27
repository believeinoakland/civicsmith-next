// Object number to where its winning definition is, parsed on demand. A document of 56,000 objects held as parsed
// values was over 100 MB, so each object is a row of typed arrays: its offset in the file (`stm` -1) or in an object
// stream's decoded bytes, the length its first parse found, its generation, and the facts the open asks of every
// object (dictionary, stream or neither; its direct `/Type`; whether it could be the standard security handler). The
// value is parsed again from its own bytes when asked for, and the recent ones kept. A definition that another took the
// place of is kept too, as a row of its own.

import { getBound } from "./bounds.ts";
import { Kept } from "./kept.ts";
import { isRef, isStream, mapOf, nameIn, type Obj, parseWindow, WEIGHT, type WindowParse } from "./values.ts";

/** What the parse of one object costs beside its bytes. */
const OBJECT_COST = 64;
/** What following one value costs, in bytes read, so that no list is gone through without end for each that names it. */
const RESOLVE_COST = 8;
/** What the parsed objects kept for reuse weigh together at most: the small, and those that came from more bytes than
 *  the last figure says, beside which stands one that is itself heavier. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const SMALL_KEPT_BYTES = 4 * 1024 * 1024;
export const LARGE_KEPT_BYTES = 16 * 1024 * 1024;
const LARGE_BYTES = 8 * 1024;

/** The name an object stream that was itself replaced goes by, where its objects' rows name a stream: below -1, since
 *  its number is another's now. `i` is its place among the replaced; the same gives `i` back. */
export const replacedStream = (i: number): number => -2 - i;

/** Where an object's bytes are read from: the file, or an object stream's decoded bytes. */
export interface ObjectSource {
  fileBytes(): Uint8Array;
  innerBytes(stm: number): Uint8Array | null;
}

/** Thrown where a reading, or a bounded walk of the objects, has read as much as it may. */
export const WORK_SPENT = new Error("the bound on the work is spent");

/** The names that the open asks for: no other is kept, so no number of made-up ones takes the room of these. */
const TYPES = ["Catalog", "Page", "XRef", "ObjStm"] as const;
type TypeName = (typeof TYPES)[number];

/** One definition of an object, where it stands and its value: undefined where that can't be read again, and null, too,
 *  where a walk finds nothing in it. */
export interface Definition {
  readonly num: number;
  readonly p: number;
  readonly w: number;
  readonly stm: number;
  /** Its place among the replaced; -1 for one that stands. */
  readonly old: number;
  readonly v: Obj | undefined;
}

/** Whether a stream may be an object stream: it says so, says so in another object, or has what one alone has. */
function mayBeObjectStream(v: Obj): boolean {
  if (!isStream(v)) return false;
  const { Type, N, First } = v.dict;
  return nameIn(Type) === "ObjStm" || isRef(Type) || (N !== undefined && First !== undefined);
}

/** What a walk through the objects looks for: what may name a file or be one, or what may act. */
export type Sought = "files" | "acts";
const MAY_NAME_FILE = 32;
const MAY_ACT = 64;
const BIT: Readonly<Record<Sought, number>> = { files: MAY_NAME_FILE, acts: MAY_ACT };

/** What one key of a dictionary may hold of what the walks look for. A name that stands in another object may be any, and
 *  a list of names may be that of the files. */
function soughtAt(key: string, v: Obj): number {
  switch (key) {
    case "EF":
    case "RF":
      return MAY_NAME_FILE;
    case "OpenAction":
    case "AA":
    case "JS":
    case "JavaScript":
    case "OnInstantiate":
    case "XFA":
    case "RichMediaContent":
    case "Names":
      return MAY_ACT;
    case "S":
      return isRef(v) || nameIn(v) === "JavaScript" || nameIn(v) === "Launch" ? MAY_ACT : 0;
    case "Filter":
      return nameIn(v) === "Standard" ? MAY_ACT : 0;
    case "Subtype":
      if (isRef(v) || nameIn(v) === "FileAttachment") return MAY_NAME_FILE | MAY_ACT;
      return nameIn(v) === "RichMedia" ? MAY_ACT : 0;
    default:
      return 0;
  }
}

/** The bits of an object, told as it is first read, so that no walk parses again one that holds nothing for it. */
function soughtIn(v: Obj): number {
  let bits = 0;
  if (isStream(v)) {
    const { Type } = v.dict;
    if (isRef(Type) || nameIn(Type) === "EmbeddedFile") bits = MAY_NAME_FILE;
  }
  const most = getBound("tree_depth");
  const look = (one: Obj, depth: number): void => {
    if (one === null || typeof one !== "object") return;
    if (one.t === "arr") {
      // Past this depth no walk goes, and the one for files says so.
      if (depth > most) bits |= MAY_NAME_FILE;
      else for (const item of one.items) look(item, depth + 1);
    } else if (one.t === "dict" || one.t === "stream") {
      if (depth > most) bits |= MAY_NAME_FILE;
      else {
        const map = one.t === "dict" ? one.map : one.dict;
        for (const key in map) {
          bits |= soughtAt(key, map[key]!);
          look(map[key]!, depth + 1);
        }
      }
    }
  };
  look(v, 0);
  return bits;
}

/** Whether a value can hold another, or lead to one. */
const leadsOn = (v: Obj): boolean => v !== null && typeof v === "object" && v.t !== "name" && v.t !== "str";

/** What a parsed value weighs in memory, in bytes about, as its parse counts it. */
export function weightOf(v: Obj): number {
  let weight = 0;
  for (const stack: Obj[] = [v]; stack.length > 0; ) {
    const one = stack.pop()!;
    if (one === null || typeof one !== "object") continue;
    if (one.t === "arr") {
      weight += WEIGHT.list + WEIGHT.item * one.items.length;
      for (const item of one.items) if (typeof item === "object" && item !== null) stack.push(item);
    } else if (one.t === "dict" || one.t === "stream") {
      weight += WEIGHT.dict;
      const map = one.t === "dict" ? one.map : one.dict;
      for (const key in map) {
        weight += WEIGHT.key + key.length;
        stack.push(map[key]!);
      }
    } else if (one.t === "str") weight += WEIGHT.str + WEIGHT.strByte * one.raw.length;
    else weight += one.t === "name" ? WEIGHT.name + one.v.length : WEIGHT.ref;
  }
  return weight;
}

type Whole = Extract<WindowParse, { value: Obj }>;

export class ObjectTable {
  private readonly kept = new Kept<number, Obj>(SMALL_KEPT_BYTES, LARGE_KEPT_BYTES);
  private readonly pins = new Map<number, Obj>();
  private n = 0;
  num = new Float64Array(256);
  p = new Uint32Array(256);
  private w = new Int32Array(256);
  stm = new Float64Array(256);
  private g = new Float64Array(256);
  // Bits 0-1 the kind, bit 2 a standard-handler candidate, bit 3 a value that can hold or lead to another,
  // bit 4 a stream that may be an object stream, bits 5 and 6 what the walks look for.
  private fl = new Uint8Array(256);
  // The place in TYPES and one; 0 for none of them.
  private ty = new Uint8Array(256);
  /** What a reading or a walk may still read, in bytes about; no bound outside one. */
  left = Number.POSITIVE_INFINITY;
  /** The same of what streams hold, as they are inflated and gone through. */
  streamsLeft = Number.POSITIVE_INFINITY;
  // Row + 1; 0 empty.
  private slots = new Int32Array(512);

  // The definitions that another took the place of, in the order in which they lost it, but for plain figures, strings
  // and names. They count with the others toward the ceiling of objects.
  private old = {
    num: new Float64Array(16),
    p: new Uint32Array(16),
    w: new Int32Array(16),
    stm: new Float64Array(16),
    fl: new Uint8Array(16),
  };
  private oldN = 0;
  private oldByNum: Int32Array | null = null;
  private readonly objectsMax = getBound("objects");
  /** Whether some replaced definitions were past that ceiling, and not kept. */
  isReplacedShort = false;
  /** Which of the replaced are object streams, by their place among them. */
  readonly replacedObjectStreams: number[] = [];

  private readonly src: ObjectSource;
  constructor(src: ObjectSource) {
    this.src = src;
  }

  /** The same table, all that is kept in it shared, held to bounds of its own, and reading from `src`. */
  within(left: number, streamsLeft: number, src: ObjectSource): ObjectTable {
    return Object.assign(Object.create(this) as ObjectTable, { left, streamsLeft, src });
  }

  /** Whether what may be read is spent. */
  get isSpent(): boolean {
    return this.left < 0 || this.streamsLeft < 0;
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
    const grown = <T extends Float64Array | Uint32Array | Int32Array | Uint8Array>(a: T, make: (n: number) => T): T => {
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
    this.ty = grown(this.ty, (k) => new Uint8Array(k));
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

  /** A definition of `n` whose value, parsed at `p` of the file (`stm` -1) or object stream `stm` and `w` bytes long, is
   *  `v`: a later one replaces an earlier one's, keeping the number's place in the order. */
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
      if (this.fl[r]! & 8) {
        if (this.stm[r] === -1 && this.fl[r]! & 16) this.replacedObjectStreams.push(this.oldN);
        this.keep(n, this.p[r]!, this.w[r]!, this.stm[r]!, this.fl[r]!);
      }
    }
    this.p[r] = p;
    this.w[r] = w;
    this.stm[r] = stm;
    this.g[r] = g;
    const map = mapOf(v);
    const ty = map ? nameIn(map.Type) : null;
    this.ty[r] = ty === null ? 0 : TYPES.indexOf(ty as TypeName) + 1;
    const sd = map !== null && nameIn(map.Filter) === "Standard" && map.R !== undefined && map.R !== null;
    const kind = v !== null && typeof v === "object" ? (v.t === "dict" ? 1 : v.t === "stream" ? 2 : 0) : 0;
    this.fl[r] = kind | (sd ? 4 : 0) | (leadsOn(v) ? 8 : 0) | (mayBeObjectStream(v) ? 16 : 0) | soughtIn(v);
    this.pins.delete(n);
    this.kept.delete(n);
  }

  /** Object `n`'s parsed value, or undefined; recent ones are reused. */
  get(n: number): Obj | undefined {
    const r = this.row(n);
    if (r < 0) return undefined;
    if (this.pins.has(n)) return this.pins.get(n);
    const had = this.kept.get(n);
    if (had !== undefined) return had;
    const got = this.parse(r);
    if (!got) return undefined;
    if (got.len > LARGE_BYTES) this.kept.keepLarge(n, got.value, got.weight);
    else this.kept.keep(n, got.value, got.weight);
    return got.value;
  }

  /** Object `n`'s parsed value without keeping it. */
  peek(n: number): Obj | undefined {
    const r = this.row(n);
    if (r < 0) return undefined;
    if (this.pins.has(n)) return this.pins.get(n);
    return this.kept.peek(n) ?? this.parse(r)?.value;
  }

  /** Lets go of the parsed values kept to be asked for again, but for those kept for good. */
  release(): void {
    this.kept.clear();
  }

  /** Keeps object `n`'s parsed value for good, for a caller that compares the identity of what it resolved. */
  pin(n: number): void {
    const v = this.get(n);
    if (v === undefined) return;
    this.kept.delete(n);
    this.pins.set(n, v);
  }

  private keep(num: number, p: number, w: number, stm: number, fl: number): void {
    if (this.n + this.oldN >= this.objectsMax) {
      this.isReplacedShort = true;
      return;
    }
    const at = this.oldN++;
    if (at === this.old.num.length) {
      const grown = <T extends Float64Array | Uint32Array | Int32Array | Uint8Array>(a: T, b: T): T => {
        b.set(a);
        return b;
      };
      const { num, p, w, stm, fl } = this.old;
      this.old = {
        num: grown(num, new Float64Array(at * 2)),
        p: grown(p, new Uint32Array(at * 2)),
        w: grown(w, new Int32Array(at * 2)),
        stm: grown(stm, new Float64Array(at * 2)),
        fl: grown(fl, new Uint8Array(at * 2)),
      };
    }
    this.old.num[at] = num;
    this.old.p[at] = p;
    this.old.w[at] = w;
    this.old.stm[at] = stm;
    this.old.fl[at] = fl;
    this.oldByNum = null;
  }

  /** Keeps a definition of `n` that never stood, since another does, as `put` keeps one replaced; whether it did. */
  lose(n: number, p: number, w: number, stm: number, v: Obj): boolean {
    if (!leadsOn(v)) return false;
    this.keep(n, p, w, stm, soughtIn(v));
    return true;
  }

  /** How many replaced definitions there are. */
  get replacedCount(): number {
    return this.oldN;
  }

  /** The replaced definition `i`, its value null where it `isRead` no more; null for one that the file's index put back. */
  replacedAt(i: number, isRead: unknown = true): Definition | null {
    const [num, p, w, stm] = [this.old.num[i]!, this.old.p[i]!, this.old.w[i]!, this.old.stm[i]!];
    if (this.isAt(num, p, stm)) return null;
    return { num, p, w, stm, old: i, v: isRead ? this.parsed(p, w, stm)?.value : null };
  }

  /** Every definition, those replaced among them, in the order in which their bytes stand: the file's, then each object
   *  stream's, so that each stream is decoded once. The value of one that holds nothing of what is `sought` isn't read
   *  again, and is null. */
  *definitions(sought: Sought): Generator<Definition> {
    const bit = BIT[sought];
    const n = this.n;
    const stmOf = (i: number): number => (i < n ? this.stm[i]! : this.old.stm[i - n]!);
    const placeOf = (i: number): number => (i < n ? this.p[i]! : this.old.p[i - n]!);
    const order = Int32Array.from({ length: n + this.oldN }, (_, i) => i).sort(
      (a, b) => stmOf(a) - stmOf(b) || placeOf(a) - placeOf(b),
    );
    for (const i of order) {
      if (i >= n) {
        const one = this.replacedAt(i - n, this.old.fl[i - n]! & bit);
        if (one !== null) yield one;
        continue;
      }
      const num = this.num[i]!;
      const v = this.fl[i]! & bit ? this.peek(num) : null;
      yield { num, p: this.p[i]!, w: this.w[i]!, stm: this.stm[i]!, old: -1, v };
    }
  }

  /** Whether a definition of `n`, standing or replaced, is the one at `p` of the file. */
  isPlaced(n: number, p: number): boolean {
    return this.isAt(n, p, -1) || this.replacedOf(n).some((i) => this.old.p[i] === p && this.old.stm[i] === -1);
  }

  /** Counts `cost` bytes, about, against the bound of the reading or the walk that runs, if one does. */
  spend(cost: number): void {
    this.left -= cost;
    if (this.left < 0) throw WORK_SPENT;
  }

  /** Counts what inflating or going through a stream costs. */
  spendStream(cost: number): void {
    this.streamsLeft -= cost;
    if (this.streamsLeft < 0) throw WORK_SPENT;
  }

  /** Counts the following of one value. */
  spendStep(): void {
    this.spend(RESOLVE_COST);
  }

  /** Which replaced definitions are object `n`'s, in their order. */
  replacedOf(n: number): readonly number[] {
    if (this.oldN === 0) return [];
    const num = this.old.num;
    this.oldByNum ??= Int32Array.from({ length: this.oldN }, (_, i) => i).sort((a, b) => num[a]! - num[b]! || a - b);
    const by = this.oldByNum;
    let [lo, hi] = [0, by.length];
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (num[by[m]!]! < n) lo = m + 1;
      else hi = m;
    }
    const found: number[] = [];
    for (; lo < by.length && num[by[lo]!] === n; lo++) found.push(by[lo]!);
    return found;
  }

  /** Whether object `n`'s definition is the one at `p` of the file (`stm` -1) or of object stream `stm`. */
  private isAt(n: number, p: number, stm: number): boolean {
    const r = this.row(n);
    return r >= 0 && this.p[r] === p && this.stm[r] === stm;
  }

  private parse(r: number): Whole | null {
    return this.parsed(this.p[r]!, this.w[r]!, this.stm[r]!);
  }

  private parsed(p: number, w: number, stm: number): Whole | null {
    const src = stm === -1 ? this.src.fileBytes() : this.src.innerBytes(stm);
    if (!src) return null;
    this.spend(OBJECT_COST + w);
    // Read to its own end alone: one never closed would else run on into all that follows, at each asking.
    const got = parseWindow(src, p, w, p + w);
    return got && "value" in got ? got : null;
  }

  /** Object numbers in order whose definition is of `kind` (1 dictionary, 2 stream, 3 either) and has the
   *  `/Type` name `type`. */
  nums(kind: 1 | 2 | 3, type: TypeName): number[] {
    const out: number[] = [];
    const t = TYPES.indexOf(type) + 1;
    for (let r = 0; r < this.n; r++) {
      const k = this.fl[r]! & 3;
      if (!(kind === 3 ? k > 0 : k === kind) || this.ty[r] !== t) continue;
      out.push(this.num[r]!);
    }
    return out;
  }

  /** The numbers of the file's own streams that may be object streams. */
  objectStreams(): number[] {
    const out: number[] = [];
    for (let r = 0; r < this.n; r++) if (this.fl[r]! & 16 && this.stm[r] === -1) out.push(this.num[r]!);
    return out;
  }

  /** Object numbers that could be the standard security handler. */
  standard(): number[] {
    const out: number[] = [];
    for (let r = 0; r < this.n; r++) if (this.fl[r]! & 4) out.push(this.num[r]!);
    return out;
  }
}
