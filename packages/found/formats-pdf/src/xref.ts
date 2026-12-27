// A file read through its cross-reference sections from the last `startxref`: classic tables, `/Prev` links, streams and
// a hybrid `/XRefStm`. The open uses it to name each object's current definition; a title read uses it alone, so it
// reads the few objects it asks for and not the file.

import type { PdfDictMap, PdfStream } from "../contract.ts";
import { getBound, INDEX_RUNS_MAX, REF_HOPS_MAX, WEIGHT_MOST, XREF_CHAIN_MAX } from "./bounds.ts";
import { binaryString, firstAscii, lastAscii, numbersIn, skipWsBytes, startsAscii } from "./bytes.ts";
import { isFlate, undoAscii, unpredict } from "./filters.ts";
import { inflateSync } from "./inflate.ts";
import { isArr, isRef, isStream, mapOf, nameIn, type Obj, parseValueSafe } from "./values.ts";

/** The first look at an object; grown only while its dictionary is unfinished. */
export const OBJ_WINDOW = 4096;
export { XREF_CHAIN_MAX } from "./bounds.ts";

/** One cross-reference entry: free, at an offset, or the `idx`th object of object stream `stm`. */
export type XrefEntry =
  | { readonly type: 0 }
  | { readonly type: 1; readonly off: number }
  | { readonly type: 2; readonly stm: number; readonly idx: number };

/** One section: its trailer, its links, an entry by number, and every entry. */
export interface Section {
  readonly trailer: PdfDictMap;
  readonly prev: number | null;
  readonly xrefStm: number | null;
  find(n: number): XrefEntry | null;
  each?(fn: (n: number, e: XrefEntry) => void): void;
}

/** Whether two entries name the same definition. */
export const sameEntry = (a: XrefEntry | null, b: XrefEntry | null): boolean =>
  !!a &&
  !!b &&
  a.type === b.type &&
  (a.type !== 1 || (b.type === 1 && a.off === b.off)) &&
  (a.type !== 2 || (b.type === 2 && a.stm === b.stm && a.idx === b.idx));

const entryOf = (t: number, a: number, c: number): XrefEntry =>
  t === 1 && a > 0 ? { type: 1, off: a } : t === 2 ? { type: 2, stm: a, idx: c } : { type: 0 };

const TABLE_ROW = /^(\d{10}) (\d{5}) ([nf])/;
// An in-use entry at offset 0 is a free slot written carelessly: nothing opens there but the header.
const tableEntry = (m: RegExpExecArray): XrefEntry =>
  m[3] === "n" && Number(m[1]) > 0 ? { type: 1, off: Number(m[1]) } : { type: 0 };

/** Runs of numbers up to this many are looked through one by one; more, as long as none overlaps another, by halves. */
const RUNS_FEW = 32;

/** What finds the run that has a number, the first that does; null where so many overlap that they are no index. */
function runFinder<R extends { readonly start: number; readonly count: number }>(
  runs: readonly R[],
): ((n: number) => R | undefined) | null {
  if (runs.length <= RUNS_FEW) return (n) => runs.find(({ start, count }) => n >= start && n < start + count);
  const sorted = runs.filter(({ count }) => count > 0).sort((a, b) => a.start - b.start);
  for (let i = 1; i < sorted.length; i++)
    if (sorted[i - 1]!.start + sorted[i - 1]!.count > sorted[i]!.start) return null;
  return (n) => {
    let [lo, hi] = [0, sorted.length];
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (sorted[m]!.start + sorted[m]!.count <= n) lo = m + 1;
      else hi = m;
    }
    const run = sorted[lo];
    return run !== undefined && n >= run.start ? run : undefined;
  };
}

/** Decoded stream data: the bytes, and whether they ended within the cap. */
export interface StreamData {
  readonly data: Uint8Array;
  readonly full: boolean;
}

/** The predictor parameters of a stream's (last) `/DecodeParms`, through `deref`; `tiff` for predictor 2. */
export function predictorOf(
  deref: (v: Obj | undefined) => Obj,
  dict: PdfDictMap,
):
  | { readonly predictor: number; readonly colors: number; readonly columns: number; readonly bpc: number }
  | "tiff"
  | null {
  let parms = deref(dict.DecodeParms) || deref(dict.DP);
  if (isArr(parms)) parms = deref(parms.items[parms.items.length - 1]);
  const map = parms !== null && typeof parms === "object" && parms.t === "dict" ? parms.map : null;
  if (!map) return null;
  const num = (x: Obj | undefined): number | undefined => {
    const v = deref(x);
    return typeof v === "number" ? v : undefined;
  };
  const predictor = num(map.Predictor);
  if (predictor === 2) return "tiff";
  if (!predictor || predictor < 2) return null;
  return {
    predictor,
    colors: num(map.Colors) ?? 1,
    columns: num(map.Columns) ?? 1,
    bpc: num(map.BitsPerComponent) ?? 8,
  };
}

/** What a stream's `/F` states as its filter: common readers take it so where there is no `/Filter`. A file that lies
 *  elsewhere, which it is by the standard, is no name and no list. */
export const shortFilter = (v: Obj): Obj => (nameIn(v) !== null || isArr(v) ? v : null);

/** A stream's filter names through `deref`: one name, an array of them (null for a member that is not a name), or a
 *  lone null for a `/Filter` that is neither. */
export function filterNames(deref: (v: Obj | undefined) => Obj, dict: PdfDictMap): (string | null)[] {
  const f = deref(dict.Filter) ?? shortFilter(deref(dict.F));
  if (f === null || f === undefined) return [];
  if (typeof f === "object" && f.t === "name") return [f.v];
  if (isArr(f))
    return f.items.map((x) => {
      const d = deref(x);
      return d !== null && typeof d === "object" && d.t === "name" ? d.v : null;
    });
  return [null];
}

/** Synchronous decode of a raw stream (ASCII stages, Flate, PNG predictor) cut at `max`; null for any other chain. */
export function decodeSync(
  raw: Uint8Array,
  names: readonly (string | null)[],
  pred: ReturnType<typeof predictorOf>,
  max: number,
): StreamData | null {
  const un = undoAscii(names, raw);
  if (!un || !un.rest.every(isFlate)) return null;
  let data = un.data;
  let full = true;
  if (!un.rest.length && data.length > max) {
    data = data.subarray(0, max);
    full = false;
  }
  for (let i = 0; i < un.rest.length; i++) {
    const r = inflateSync(data, max);
    if (!r?.data) return null;
    data = r.data;
    full = full && r.full;
  }
  if (pred === "tiff") return null;
  if (pred) {
    // It is undone in place, and what is under no filter stands in the file itself.
    const un = unpredict(data.buffer === raw.buffer ? data.slice() : data, pred);
    if (!un) return null;
    data = un;
  }
  return { data, full };
}

/** One file read through its cross-reference sections. */
export class XrefReader {
  private readonly objs = new Map<number, Obj>();
  private readonly packs = new Map<number, { inner: string | null; first: number; pairs: number[] }>();
  private readonly busy = new Set<number>();
  private secs: Section[] | null = null;
  // The decoded bytes the chain's stream sections hold together, and the object streams' held for title reads: each
  // total is held to the object-stream ceiling, so a chain of many large sections cannot hold one ceiling apiece.
  private sectionBytes = 0;
  private packBytes = 0;
  private readonly packSize = new Map<number, number>();
  /** The chain from `startxref` ended at a section with no `/Prev`, every link read. */
  complete = false;
  /** How many of `sections()`, from the first, the chain led to; one after them was only found lying in the file. */
  chained = 0;

  /** What the values read may still weigh, all of which are kept. */
  private readonly room = { left: 2 * WEIGHT_MOST };

  private readonly b: Uint8Array;
  private readonly place: (offset: number) => number;
  private readonly tailBytes: number;
  /** Reads `b`; `place` says where in it an offset the file states now lies, for a copy that lost some of the file, and
   *  `startxref` is looked for in the last `tailBytes`. */
  constructor(b: Uint8Array, place: (offset: number) => number = (offset) => offset, tailBytes = 2048) {
    this.b = b;
    this.place = place;
    this.tailBytes = tailBytes;
  }

  /** The offset `startxref` states, or null. */
  startxref(): number | null {
    const b = this.b;
    const tail = b.subarray(Math.max(0, b.length - this.tailBytes));
    const i = lastAscii(tail, "startxref");
    const m = i < 0 ? null : /^startxref\s+(\d+)/.exec(binaryString(tail.subarray(i, i + 40)));
    const off = m ? Number(m[1]) : null;
    return off !== null && this.place(off) < b.length ? off : null;
  }

  /** Every section, newest first. */
  sections(): Section[] {
    if (this.secs) return this.secs;
    const secs: Section[] = [];
    this.secs = secs;
    const seen = new Set<number>();
    let off = this.startxref();
    this.complete = false;
    while (off !== null && secs.length < XREF_CHAIN_MAX && !seen.has(off)) {
      seen.add(off);
      const sec = this.tryRead(off);
      if (!sec) break;
      secs.push(sec);
      if (sec.xrefStm !== null && Number.isInteger(sec.xrefStm) && !seen.has(sec.xrefStm)) {
        seen.add(sec.xrefStm);
        const hy = this.tryRead(sec.xrefStm);
        if (hy) secs.push(hy);
      }
      off = sec.prev !== null && Number.isInteger(sec.prev) ? sec.prev : null;
      if (off === null) this.complete = true;
    }
    this.chained = secs.length;
    if (!secs.some((s) => s.trailer.Root)) this.lenient(secs);
    return secs;
  }

  private tryRead(off: number): Section | null {
    try {
      return this.readSection(this.place(off));
    } catch {
      return null;
    }
  }

  /** `fn(n, entry, i)` for every entry of every section, the newest (index 0) first. */
  eachEntry(fn: (n: number, e: XrefEntry, i: number) => void): void {
    this.sections().forEach((sec, i) => {
      sec.each?.((n, e) => fn(n, e, i));
    });
  }

  // With no usable chain: the last `trailer`, and the last cross-reference stream's own dictionary.
  private lenient(secs: Section[]): void {
    const b = this.b;
    const t = lastAscii(b, "trailer");
    if (t >= 0) {
      const r = parseValueSafe(binaryString(b.subarray(t + 7, t + 7 + OBJ_WINDOW)), 0, this.room);
      const map = r ? mapOf(r.value) : null;
      if (r && map && typeof r.value === "object" && r.value?.t === "dict")
        secs.push({ trailer: map, prev: null, xrefStm: null, find: () => null });
    }
    const x = lastAscii(b, "/XRef");
    if (x >= 0) {
      const start = this.objectStartBefore(x);
      let sec: Section | null = null;
      try {
        sec = start === null ? null : this.readXrefStream(start);
      } catch {
        sec = null;
      }
      if (sec) secs.push(sec);
    }
  }

  private objectStartBefore(pos: number): number | null {
    const b = this.b;
    for (let at = lastAscii(b, "obj", pos); at >= 0 && at > pos - 8192; at = lastAscii(b, "obj", at - 1)) {
      const s = binaryString(b.subarray(Math.max(0, at - 24), at + 3));
      const m = /(\d+)\s+(\d+)\s+obj$/.exec(s);
      if (m && b[at - 1] !== 0x64) return at + 3 - m[0].length;
    }
    return null;
  }

  private readSection(off: number): Section | null {
    const p = skipWsBytes(this.b, off);
    if (startsAscii(this.b, p, "xref")) return this.readTable(p);
    return this.readXrefStream(p);
  }

  private readTable(p: number): Section | null {
    const b = this.b;
    const subs: { start: number; count: number; at: number }[] = [];
    p = skipWsBytes(b, p + 4);
    for (let guard = 0, subsMax = INDEX_RUNS_MAX; guard < subsMax; guard++) {
      const m = /^(\d+)\s+(\d+)[ \t]*(?:\r\n|\r|\n)?/.exec(binaryString(b.subarray(p, p + 48)));
      if (!m) break;
      const start = Number(m[1]);
      const count = Number(m[2]);
      const at = p + m[0].length;
      if (count > (b.length - at) / 19) return null;
      subs.push({ start, count, at });
      p = skipWsBytes(b, at + count * 20);
    }
    if (!startsAscii(b, p, "trailer")) {
      const t = firstAscii(b, "trailer", p);
      if (t < 0 || t - p > 64) return null;
      p = t;
    }
    const r = parseValueSafe(binaryString(b.subarray(p + 7, p + 7 + OBJ_WINDOW)), 0, this.room);
    if (!r || r.value === null || typeof r.value !== "object" || r.value.t !== "dict") return null;
    const trailer = r.value.map;
    const row = (at: number): RegExpExecArray | null => TABLE_ROW.exec(binaryString(b.subarray(at, at + 20)));
    const runOf = runFinder(subs);
    if (runOf === null) return null;
    return {
      trailer,
      prev: typeof trailer.Prev === "number" ? trailer.Prev : null,
      xrefStm: typeof trailer.XRefStm === "number" ? trailer.XRefStm : null,
      find: (n) => {
        const run = runOf(n);
        const e = run ? row(run.at + (n - run.start) * 20) : null;
        return e && tableEntry(e);
      },
      each: (fn) => {
        for (const sub of subs) {
          for (let i = 0; i < sub.count; i++) {
            const e = row(sub.at + i * 20);
            if (e) fn(sub.start + i, tableEntry(e));
          }
        }
      },
    };
  }

  private readXrefStream(p: number): Section | null {
    const o = this.parseAt(p, null);
    if (!o || !isStream(o.value)) return null;
    const dict = o.value.dict;
    const type = dict.Type;
    if (!type || typeof type !== "object" || type.t !== "name" || type.v !== "XRef") return null;
    const w = this.deref(dict.W);
    if (!isArr(w) || w.items.length !== 3) return null;
    const widths = w.items.map((x) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 8 ? x : -1));
    if (widths.some((x) => x < 0)) return null;
    const [w0, w1, w2] = widths as [number, number, number];
    const cols = w0 + w1 + w2;
    if (!cols) return null;
    const size = this.num(dict.Size);
    const idx = this.deref(dict.Index);
    const ranges: [number, number][] = [];
    if (isArr(idx)) {
      for (let i = 0; i + 1 < idx.items.length; i += 2) {
        const a = idx.items[i];
        const c = idx.items[i + 1];
        if (typeof a !== "number" || typeof c !== "number" || !Number.isInteger(a) || !Number.isInteger(c) || c < 0)
          return null;
        if (ranges.length >= INDEX_RUNS_MAX) return null;
        ranges.push([a, c]);
      }
    } else if (size !== null && Number.isInteger(size)) ranges.push([0, size]);
    else return null;
    const room = getBound("object_stream") - this.sectionBytes;
    const got = room > 0 ? this.streamData(o.value, room) : null;
    if (!got?.full) return null;
    const data = got.data;
    this.sectionBytes += data.length;
    const field = (at: number, n: number): number => {
      let v = 0;
      for (let k = 0; k < n; k++) v = v * 256 + data[at + k]!;
      return v;
    };
    const rowAt = (at: number): XrefEntry =>
      entryOf(w0 ? field(at, w0) : 1, field(at + w0, w1), field(at + w0 + w1, w2));
    let rows = 0;
    const runs = ranges.map(([start, count]) => {
      rows += count;
      return { start, count, row: rows - count };
    });
    const runOf = runFinder(runs);
    if (runOf === null) return null;
    return {
      trailer: dict,
      prev: this.num(dict.Prev),
      xrefStm: null,
      find: (n) => {
        const run = runOf(n);
        const at = run ? (run.row + (n - run.start)) * cols : data.length;
        return at + cols > data.length ? null : rowAt(at);
      },
      each: (fn) => {
        let row = 0;
        for (const [start, count] of ranges) {
          for (let i = 0; i < count; i++, row++) {
            const at = row * cols;
            if (at + cols > data.length) return;
            fn(start + i, rowAt(at));
          }
        }
      },
    };
  }

  /** The newest section's entry for object `n`, or null when no section names it. */
  lookup(n: number): XrefEntry | null {
    for (const sec of this.sections()) {
      const e = sec.find(n);
      if (e) return e;
    }
    return null;
  }

  /** The object at `off` (which must open `N G obj`, N being `n` when given), a stream's `start` absolute. */
  parseAt(off: number, n: number | null): { readonly num: number; readonly value: Obj } | null {
    const b = this.b;
    if (!Number.isInteger(off) || off < 0 || off >= b.length) return null;
    for (let size = OBJ_WINDOW; ; size *= 8) {
      const end = Math.min(b.length, off + size);
      const s = binaryString(b.subarray(off, end));
      const m = /^\s*(\d+)\s+(\d+)\s+obj\b/.exec(s);
      if (!m || (n !== null && Number(m[1]) !== n)) return null;
      const { left } = this.room;
      const r = parseValueSafe(s, m[0].length, this.room);
      if (!r || r.value === null) return null;
      if (r.pos >= s.length && end < b.length && size < getBound("direct_object")) {
        this.room.left = left;
        continue;
      }
      const value: Obj = isStream(r.value) ? { ...r.value, start: off + r.value.start } : r.value;
      return { num: Number(m[1]), value };
    }
  }

  // The last top-level `N G obj` of object `n` anywhere in the file, or null.
  private scanTop(n: number): Obj {
    const b = this.b;
    for (let j = b.lastIndexOf(0x6a); j >= 2; j = j > 0 ? b.lastIndexOf(0x6a, j - 1) : -1) {
      if (b[j - 1] !== 0x62 || b[j - 2] !== 0x6f) continue;
      const s = binaryString(b.subarray(Math.max(0, j - 30), j + 1));
      const m = /(?:^|\s)(\d+)\s+(\d+)\s+obj$/.exec(s);
      if (!m || Number(m[1]) !== n) continue;
      const at = j + 1 - (m[0].length - (/^\s/.test(m[0]) ? 1 : 0));
      const o = this.parseAt(at, n);
      if (o) return o.value;
    }
    return null;
  }

  /** Object `n`'s value through the chain, falling to a scan for one the chain cannot place; null for none. */
  get(n: number): Obj {
    if (!Number.isInteger(n)) return null;
    const had = this.objs.get(n);
    if (had !== undefined) return had;
    if (this.busy.has(n)) return null;
    this.busy.add(n);
    let v: Obj = null;
    try {
      const e = this.lookup(n);
      if (e?.type === 1) v = this.parseAt(this.place(e.off), n)?.value ?? this.scanTop(n);
      else if (e?.type === 2) v = this.packed(e.stm, e.idx, n);
      else if (!e) v = this.scanTop(n);
    } catch {
      v = null;
    }
    this.busy.delete(n);
    this.objs.set(n, v);
    return v;
  }

  private packed(stm: number, idx: number, n: number): Obj {
    let pack = this.packs.get(stm);
    if (!pack) {
      pack = { inner: null, pairs: [], first: 0 };
      const so = this.get(stm);
      if (isStream(so)) {
        const got = this.streamData(so, getBound("object_stream"));
        const first = this.num(so.dict.First);
        const count = this.num(so.dict.N);
        if (got && first !== null && count !== null && Number.isInteger(first) && Number.isInteger(count)) {
          if (got.full && first >= 0 && count >= 0 && count <= getBound("objects")) {
            const inner = binaryString(got.data);
            pack = {
              inner,
              first,
              pairs: numbersIn((i) => inner.charCodeAt(i), Math.min(first, inner.length), 2 * getBound("objects")),
            };
            this.holdPack(stm, inner.length);
          }
        }
      }
      this.packs.set(stm, pack);
    }
    if (pack.inner === null) return null;
    let at = -1;
    if (pack.pairs[idx * 2] === n) at = idx * 2;
    else
      for (let i = 0; i + 1 < pack.pairs.length; i += 2)
        if (pack.pairs[i] === n) {
          at = i;
          break;
        }
    const off = pack.pairs[at + 1];
    if (at < 0 || off === undefined || !Number.isFinite(off)) return null;
    return parseValueSafe(pack.inner, pack.first + off, this.room)?.value ?? null;
  }

  // Room made for a new object stream's text: the oldest held are let go (an object already read stays read).
  private holdPack(stm: number, size: number): void {
    const bound = getBound("object_stream");
    for (const [k, n] of this.packSize) {
      if (this.packBytes + size <= bound) break;
      this.packSize.delete(k);
      this.packs.delete(k);
      this.packBytes -= n;
    }
    this.packSize.set(stm, size);
    this.packBytes += size;
  }

  /** `v` with references followed (REF_HOPS_MAX hops), or null. */
  deref(v: Obj | undefined): Obj {
    for (let hops = 0; isRef(v); hops++) {
      if (hops >= REF_HOPS_MAX) return null;
      v = this.get(v.n);
    }
    return v ?? null;
  }

  dict(v: Obj | undefined): PdfDictMap | null {
    return mapOf(this.deref(v));
  }

  num(v: Obj | undefined): number | null {
    const d = this.deref(v);
    return typeof d === "number" ? d : null;
  }

  /** A stream's raw bytes: by `/Length` when `endstream` follows it, else to the next `endstream`. */
  rawStream(st: PdfStream): Uint8Array | null {
    const b = this.b;
    const start = st.start;
    if (!Number.isInteger(start) || start < 0 || start > b.length) return null;
    const len = this.num(st.dict.Length);
    if (len !== null && Number.isInteger(len) && len >= 0 && start + len <= b.length) {
      if (startsAscii(b, skipWsBytes(b, start + len), "endstream")) return b.subarray(start, start + len);
    }
    const e = firstAscii(b, "endstream", start);
    if (e < 0) return null;
    let end = e;
    if (b[end - 1] === 0x0a) end--;
    if (b[end - 1] === 0x0d) end--;
    return b.subarray(start, Math.max(start, end));
  }

  /** A stream's decoded bytes cut at `max`, or null. */
  streamData(st: PdfStream, max: number): StreamData | null {
    const raw = this.rawStream(st);
    if (!raw) return null;
    const deref = (v: Obj | undefined): Obj => this.deref(v);
    return decodeSync(raw, filterNames(deref, st.dict), predictorOf(deref, st.dict), max);
  }

  /** The first trailer entry named `key`, newest section first. */
  trailerValue(key: string): Obj | undefined {
    for (const sec of this.sections()) if (sec.trailer[key] !== undefined) return sec.trailer[key];
    return undefined;
  }
}
