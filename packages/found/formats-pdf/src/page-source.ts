// One page cut from a range source as a PDF of its own. The trailer, the cross-reference chain and the page tree are
// read through `readRange` alone, then the page's dictionary (its inherited keys written into it) and every object it
// references, renumbered. Nothing is scanned (a scan reads the file), so anything the chain does not name, or names
// wrongly, is a fallback with the reason and the caller reads the whole file.

import type {
  PageSourceOptions,
  PageSourceWhy,
  PdfDictMap,
  PdfRangeSource,
  PdfRef,
  PdfStream,
  Producer,
} from "../contract.ts";
import {
  ANNOTATIONS_MAX,
  getBound,
  INDEX_RUNS_MAX,
  INFO_STRING_MAX,
  REF_HOPS_MAX,
  WEIGHT_MOST,
  XREF_CHAIN_MAX,
} from "./bounds.ts";
import { binaryString, bytesOfBinary, numbersIn } from "./bytes.ts";
import { pdfVersion } from "./document.ts";
import { isFlate, undoAscii, unpredict } from "./filters.ts";
import { inflateSync } from "./inflate.ts";
import { classifyProducer } from "./producer.ts";
import {
  isArr,
  isPictureOrAttachment,
  isRef,
  isStr,
  isStream,
  type MutableDict,
  mapOf,
  nameIn,
  newDict,
  type Obj,
  parseValueSafe,
} from "./values.ts";
import { writeDict, writeValue } from "./write.ts";
import { OBJ_WINDOW, type StreamData, shortFilter, type XrefEntry } from "./xref.ts";

export class PageFallback {
  readonly why: PageSourceWhy;
  constructor(why: PageSourceWhy) {
    this.why = why;
  }
}

function need(cond: unknown, why: PageSourceWhy): asserts cond {
  if (!cond) throw new PageFallback(why);
}

/** The most of a stream one read asks the source for. */
const STREAM_PIECE = 4 * 1024 * 1024;

/** The page keys not carried: its place in the tree, and what points away from the page. */
const PAGE_DROPPED_KEYS = new Set([
  "Parent",
  "Annots",
  "B",
  "Thumb",
  "AA",
  "StructParents",
  "PieceInfo",
  "Metadata",
  "Tabs",
  "ID",
  "PZ",
]);
const PAGE_INHERITED_KEYS = ["MediaBox", "CropBox", "Rotate", "Resources"] as const;

interface RangeSection {
  readonly trailer: PdfDictMap;
  readonly prev: number | null;
  readonly xrefStm: number | null;
  find(n: number): Promise<XrefEntry | null>;
}

/** What of the file one reader holds: a stream's raw bytes, and the decoded bytes of its index and of its object
 *  streams, each of the two totals held to `decoded`. */
export interface RangeCeilings {
  readonly raw: number;
  readonly decoded: number;
}

export class RangeXref {
  private readonly objs = new Map<number, Obj | undefined>();
  private readonly inner = new Map<number, { text: string; first: number; pairs: number[] }>();
  private secs: RangeSection[] | null = null;
  // The decoded bytes the chain's stream sections and the object streams hold together, each total held to the
  // object-stream ceiling.
  private sectionBytes = 0;
  private innerBytes = 0;
  // What is being read now: a file whose index, or an object, can only be read through itself would never end.
  private isReadingChain = false;
  private readonly unpacking = new Set<number>();
  // What the values read may still weigh, all of which are kept: a page's, and those on the way to it.
  private readonly room = { left: 4 * WEIGHT_MOST };
  readonly size: number;

  private readonly source: PdfRangeSource;
  private readonly most: RangeCeilings;
  constructor(
    source: PdfRangeSource,
    most: RangeCeilings = { raw: getBound("worker_bytes"), decoded: getBound("object_stream") },
  ) {
    this.source = source;
    this.size = source.size;
    this.most = most;
  }

  async read(offset: number, length: number): Promise<Uint8Array> {
    need(
      Number.isInteger(offset) && offset >= 0 && offset < this.size && Number.isInteger(length) && length > 0,
      "range-outside-source",
    );
    const len = Math.min(length, this.size - offset);
    let got: unknown;
    try {
      got = await this.source.readRange(offset, len);
    } catch {
      got = null;
    }
    need(got instanceof Uint8Array, "range-unreadable");
    return got;
  }

  async parseAt(off: number, n: number | null): Promise<{ num: number; value: Obj }> {
    for (let size = 512; ; size *= 8) {
      const b = await this.read(off, size);
      const s = binaryString(b);
      const m = /^\s*(\d+)\s+(\d+)\s+obj\b/.exec(s);
      need(m && (n === null || Number(m[1]) === n), "object-not-at-offset");
      const { left } = this.room;
      const r = parseValueSafe(s, m[0].length, this.room);
      need(this.room.left >= 0, "object-over-bound");
      need(r, "object-unparseable");
      if (r.pos >= s.length - 16 && off + b.length < this.size) {
        need(size < getBound("direct_object"), "object-over-bound");
        this.room.left = left;
        continue;
      }
      const value: Obj = isStream(r.value) ? { ...r.value, start: off + r.value.start } : r.value;
      return { num: Number(m[1]), value };
    }
  }

  async sections(): Promise<RangeSection[]> {
    if (this.secs) return this.secs;
    need(!this.isReadingChain, "xref-chain");
    this.isReadingChain = true;
    try {
      this.secs = await this.readChain();
    } finally {
      this.isReadingChain = false;
    }
    return this.secs;
  }

  private async readChain(): Promise<RangeSection[]> {
    const tail = await this.read(Math.max(0, this.size - 2048), 2048);
    const ts = binaryString(tail);
    const at = ts.lastIndexOf("startxref");
    const m = at < 0 ? null : /^startxref\s+(\d+)/.exec(ts.slice(at, at + 40));
    need(m && Number(m[1]) < this.size, "no-startxref");
    const secs: RangeSection[] = [];
    const seen = new Set<number>();
    let off: number | null = Number(m[1]);
    while (off !== null) {
      need(!seen.has(off) && secs.length < XREF_CHAIN_MAX, "xref-chain");
      seen.add(off);
      const sec = await this.readSection(off);
      secs.push(sec);
      if (sec.xrefStm !== null && Number.isInteger(sec.xrefStm)) {
        need(!seen.has(sec.xrefStm), "xref-chain");
        seen.add(sec.xrefStm);
        secs.push(await this.readSection(sec.xrefStm));
      }
      off = sec.prev !== null && Number.isInteger(sec.prev) ? sec.prev : null;
    }
    return secs;
  }

  private async readSection(off: number): Promise<RangeSection> {
    const head = binaryString(await this.read(off, 64));
    const lead = head.length - head.trimStart().length;
    return head.slice(lead, lead + 4) === "xref" ? this.readTable(off + lead) : this.readXrefStream(off + lead);
  }

  // A classic table: its subsection headers read in turn, an entry only when asked for.
  private async readTable(p: number): Promise<RangeSection> {
    const subs: { start: number; count: number; at: number }[] = [];
    p += 4;
    for (;;) {
      const s = binaryString(await this.read(p, 64));
      const lead = s.length - s.trimStart().length;
      const m = /^(\d+)\s+(\d+)[ \t]*(?:\r\n|\r|\n)?/.exec(s.slice(lead));
      if (!m) {
        p += lead;
        break;
      }
      const start = Number(m[1]);
      const count = Number(m[2]);
      const at = p + lead + m[0].length;
      need(at + count * 20 <= this.size && subs.length < INDEX_RUNS_MAX, "xref-table");
      subs.push({ start, count, at });
      p = at + count * 20;
    }
    const tb = binaryString(await this.read(p, OBJ_WINDOW));
    const ti = tb.indexOf("trailer");
    need(ti >= 0 && tb.slice(0, ti).trim() === "", "xref-trailer");
    const r = parseValueSafe(tb, ti + 7, this.room);
    need(r && r.value !== null && typeof r.value === "object" && r.value.t === "dict", "xref-trailer");
    const trailer = r.value.map;
    return {
      trailer,
      prev: typeof trailer.Prev === "number" ? trailer.Prev : null,
      xrefStm: typeof trailer.XRefStm === "number" ? trailer.XRefStm : null,
      find: async (n) => {
        for (const s of subs) {
          if (n < s.start || n >= s.start + s.count) continue;
          const e = /^(\d{10}) (\d{5}) ([nf])/.exec(binaryString(await this.read(s.at + (n - s.start) * 20, 20)));
          need(e, "xref-entry");
          return e[3] === "n" && Number(e[1]) > 0 ? { type: 1, off: Number(e[1]) } : { type: 0 };
        }
        return null;
      },
    };
  }

  // A cross-reference stream, held whole: its rows are a few bytes an object.
  private async readXrefStream(p: number): Promise<RangeSection> {
    const o = await this.parseAt(p, null);
    need(isStream(o.value), "xref-stream");
    const dict = o.value.dict;
    need(nameIn(dict.Type) === "XRef", "xref-stream");
    const w = await this.deref(dict.W);
    need(isArr(w) && w.items.length === 3, "xref-stream");
    const widths = w.items.map((x) => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= 8 ? x : -1));
    need(
      widths.every((x) => x >= 0),
      "xref-stream",
    );
    const [w0, w1, w2] = widths as [number, number, number];
    const cols = w0 + w1 + w2;
    need(cols > 0, "xref-stream");
    const size = await this.num(dict.Size);
    const idx = await this.deref(dict.Index);
    const ranges: [number, number][] = [];
    if (isArr(idx)) {
      for (let i = 0; i + 1 < idx.items.length; i += 2) {
        const a = idx.items[i];
        const c = idx.items[i + 1];
        need(
          typeof a === "number" && typeof c === "number" && Number.isInteger(a) && Number.isInteger(c) && c >= 0,
          "xref-stream",
        );
        need(ranges.length < INDEX_RUNS_MAX, "xref-stream");
        ranges.push([a, c]);
      }
    } else {
      need(size !== null && Number.isInteger(size), "xref-stream");
      ranges.push([0, size]);
    }
    const room = this.most.decoded - this.sectionBytes;
    need(room > 0, "stream-over-bound");
    const got = await this.streamData(o.value, room);
    need(got.full, "xref-stream-undecodable");
    const data = got.data;
    this.sectionBytes += data.length;
    const field = (at: number, n: number): number => {
      let v = 0;
      for (let k = 0; k < n; k++) v = v * 256 + data[at + k]!;
      return v;
    };
    return {
      trailer: dict,
      prev: await this.num(dict.Prev),
      xrefStm: null,
      find: async (n) => {
        let row = 0;
        for (const [start, count] of ranges) {
          if (n >= start && n < start + count) {
            const at = (row + (n - start)) * cols;
            need(at + cols <= data.length, "xref-entry");
            const t = w0 ? field(at, w0) : 1;
            const a = field(at + w0, w1);
            const c = field(at + w0 + w1, w2);
            return t === 1 && a > 0 ? { type: 1, off: a } : t === 2 ? { type: 2, stm: a, idx: c } : { type: 0 };
          }
          row += count;
        }
        return null;
      },
    };
  }

  private async lookup(n: number): Promise<XrefEntry | null> {
    for (const sec of await this.sections()) {
      const e = await sec.find(n);
      if (e) return e;
    }
    return null;
  }

  async trailerValue(key: string): Promise<Obj | undefined> {
    for (const sec of await this.sections()) if (sec.trailer[key] !== undefined) return sec.trailer[key];
    return undefined;
  }

  /** Object `n` through the chain: undefined when the chain holds none (a reference to nothing, read as null). */
  async get(n: number): Promise<Obj | undefined> {
    if (!Number.isInteger(n) || n < 0) return undefined;
    if (this.objs.has(n)) return this.objs.get(n);
    need(this.objs.size < getBound("objects"), "objects-over-bound");
    const e = await this.lookup(n);
    let v: Obj | undefined;
    if (!e || e.type === 0) v = undefined;
    else if (e.type === 1) v = (await this.parseAt(e.off, n)).value;
    else v = await this.packed(e.stm, e.idx, n);
    this.objs.set(n, v);
    return v;
  }

  private async packed(stm: number, idx: number, n: number): Promise<Obj> {
    const pack = this.inner.get(stm) ?? (await this.unpacked(stm));
    let at = -1;
    if (pack.pairs[idx * 2] === n) at = idx * 2;
    else
      for (let i = 0; i + 1 < pack.pairs.length; i += 2)
        if (pack.pairs[i] === n) {
          at = i;
          break;
        }
    const off = pack.pairs[at + 1];
    need(at >= 0 && off !== undefined && Number.isFinite(off), "object-stream-entry");
    const r = parseValueSafe(pack.text, pack.first + off, this.room);
    need(this.room.left >= 0, "object-over-bound");
    need(r, "object-stream-entry");
    return r.value;
  }

  private async unpacked(stm: number): Promise<{ text: string; first: number; pairs: number[] }> {
    need(!this.unpacking.has(stm), "reference-chain");
    this.unpacking.add(stm);
    try {
      const so = await this.get(stm);
      need(isStream(so), "object-stream-missing");
      const first = await this.num(so.dict.First);
      const count = await this.num(so.dict.N);
      need(
        first !== null &&
          count !== null &&
          Number.isInteger(first) &&
          Number.isInteger(count) &&
          first >= 0 &&
          count >= 0 &&
          count <= getBound("objects"),
        "object-stream-header",
      );
      const got = await this.streamData(so, this.most.decoded);
      need(got.full, "object-stream-undecodable");
      const text = binaryString(got.data);
      const pack = {
        text,
        first,
        pairs: numbersIn((i) => text.charCodeAt(i), Math.min(first, text.length), 2 * getBound("objects")),
      };
      // The oldest held are let go to make room; an object already read stays read.
      for (const [k, old] of this.inner) {
        if (this.innerBytes + text.length <= this.most.decoded) break;
        this.inner.delete(k);
        this.innerBytes -= old.text.length;
      }
      this.inner.set(stm, pack);
      this.innerBytes += text.length;
      return pack;
    } finally {
      this.unpacking.delete(stm);
    }
  }

  async deref(v: Obj | undefined): Promise<Obj> {
    let x = v;
    for (let hops = 0; isRef(x); hops++) {
      need(hops < REF_HOPS_MAX, "reference-chain");
      x = await this.get(x.n);
    }
    return x ?? null;
  }

  async num(v: Obj | undefined): Promise<number | null> {
    const d = await this.deref(v);
    return typeof d === "number" ? d : null;
  }

  /** The length of a stream's raw bytes by its `/Length`, held to the ceiling. */
  async rawLength(st: PdfStream): Promise<number> {
    const len = await this.num(st.dict.Length);
    need(
      len !== null && Number.isInteger(len) && len >= 0 && st.start >= 0 && st.start + len < this.size,
      "stream-length",
    );
    need(len <= this.most.raw, "stream-over-bound");
    return len;
  }

  /** Reads the `len` raw bytes of a stream into `out` at `at`, a piece at a time so that no second copy of a long one
   *  is held; `endstream` must follow them, and is never scanned for. */
  async rawInto(out: Uint8Array, at: number, st: PdfStream, len: number): Promise<void> {
    for (let done = 0; done < len; done += STREAM_PIECE) {
      const want = Math.min(STREAM_PIECE, len - done);
      const piece = await this.read(st.start + done, want);
      need(piece.length === want, "stream-length");
      out.set(piece, at + done);
    }
    const after = binaryString(await this.read(st.start + len, 24));
    need(/^\s*endstream/.test(after), "stream-length");
  }

  /** A stream's raw bytes by its `/Length`. */
  async rawStream(st: PdfStream): Promise<Uint8Array> {
    const raw = new Uint8Array(await this.rawLength(st));
    await this.rawInto(raw, 0, st, raw.length);
    return raw;
  }

  async streamData(st: PdfStream, max: number): Promise<StreamData> {
    const raw = await this.rawStream(st);
    const f = (await this.deref(st.dict.Filter)) ?? shortFilter(await this.deref(st.dict.F));
    const names: (string | null)[] =
      f === null
        ? []
        : typeof f === "object" && f.t === "name"
          ? [f.v]
          : isArr(f)
            ? f.items.map((x) => nameIn(x))
            : [null];
    const un = undoAscii(names, raw);
    need(un !== null && un.rest.every(isFlate), "stream-filter");
    let data = un.data;
    let full = true;
    if (!un.rest.length && data.length > max) {
      data = data.subarray(0, max);
      full = false;
    }
    for (let i = 0; i < un.rest.length; i++) {
      const r = inflateSync(data, max);
      need(r?.data, "stream-undecodable");
      data = r.data;
      full = full && r.full;
    }
    let parms = (await this.deref(st.dict.DecodeParms)) || (await this.deref(st.dict.DP));
    if (isArr(parms)) parms = await this.deref(parms.items[parms.items.length - 1]);
    const pm = mapOf(parms);
    if (pm) {
      const predictor = await this.num(pm.Predictor);
      need(predictor !== 2, "stream-predictor");
      if (predictor && predictor >= 2) {
        const un = unpredict(data, {
          predictor,
          colors: (await this.num(pm.Colors)) ?? 1,
          columns: (await this.num(pm.Columns)) ?? 1,
          bpc: (await this.num(pm.BitsPerComponent)) ?? 8,
        });
        need(un, "stream-predictor");
        data = un;
      }
    }
    return { data, full };
  }
}

function refsIn(v: Obj | undefined, into: number[]): number[] {
  if (v === null || v === undefined || typeof v !== "object") return into;
  if (v.t === "ref") into.push(v.n);
  else if (v.t === "arr") for (const x of v.items) refsIn(x, into);
  else if (v.t === "dict" || v.t === "stream") {
    const m = v.t === "dict" ? v.map : v.dict;
    for (const k in m) refsIn(m[k], into);
  }
  return into;
}

/** The root of the document's page tree, and the pages it counts. */
async function pageTreeOf(x: RangeXref): Promise<{ readonly top: PdfDictMap; readonly total: number }> {
  const root = mapOf(await x.deref(await x.trailerValue("Root")));
  need(root, "no-catalog");
  const top = await x.deref(root.Pages);
  need(top !== null && typeof top === "object" && top.t === "dict", "no-page-tree");
  const total = await x.num(top.map.Count);
  need(total !== null && Number.isInteger(total) && total >= 0, "no-page-count");
  return { top: top.map, total };
}

/** Whether anything but links is laid over a page, or may be: what can't be read, or stands past as many as are looked at. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function isLaidOn(x: RangeXref, named: Obj | undefined): Promise<boolean> {
  try {
    const annots = await x.deref(named);
    if (!isArr(annots)) return annots !== null || (isRef(named) && (await x.get(named.n)) === undefined);
    if (annots.items.length > ANNOTATIONS_MAX) return true;
    for (const one of annots.items) {
      const found = await x.deref(one);
      // An object that is there and is `null` says that nothing stands there.
      if (found === null && isRef(one) && (await x.get(one.n)) !== undefined) continue;
      const subtype = nameIn(await x.deref(mapOf(found)?.Subtype));
      if (subtype !== "Link" && subtype !== "Popup") return true;
    }
    return false;
  } catch (e) {
    if (e instanceof PageFallback && e.why !== "range-unreadable") return true;
    throw e;
  }
}

/** Who made the document's text layer, as `readProducer` classifies it of an opened document: by the newest `/Info` that
 *  is a dictionary. One that the chain does not lead to is unreadable, and no older one is taken for it, since a reader
 *  that scans the file may find it. It costs no page; only a source that gives nothing does. */
async function producerOf(x: RangeXref): Promise<Producer> {
  const unread = () => classifyProducer({ unreadable: "info-unreadable" });
  try {
    let isLost = false;
    for (const { trailer } of await x.sections()) {
      if (trailer.Info === undefined || trailer.Info === null) continue;
      const value = await x.deref(trailer.Info);
      const info = isRef(trailer.Info) ? mapOf(value) : null;
      if (info === null) {
        isLost ||= value !== null;
        continue;
      }
      const [producer, creator] = [await x.deref(info.Producer), await x.deref(info.Creator)];
      if ([producer, creator].some((one) => isStr(one) && one.raw.length > INFO_STRING_MAX)) return unread();
      return classifyProducer({
        producer: isStr(producer) ? producer.v : null,
        creator: isStr(creator) ? creator.v : null,
      });
    }
    return isLost ? unread() : classifyProducer({});
  } catch (e) {
    if (e instanceof PageFallback && e.why === "range-unreadable") throw e;
    return unread();
  }
}

async function pageOf(
  source: PdfRangeSource,
  pageIndex: number,
  { withoutPictures = false }: PageSourceOptions,
  tellPages: (pages: number) => void,
): Promise<{ ok: true; pages: number; bytes: Uint8Array; producer: Producer }> {
  const x = new RangeXref(source);
  const ver = pdfVersion(await x.read(0, Math.min(1024, source.size)));
  need(ver, "not-a-pdf");
  if ((await x.trailerValue("Encrypt")) !== undefined) {
    // Only strings and streams are encrypted, so the count can be read but where an object stream holds it.
    const count = await pageTreeOf(x).then(
      ({ total }) => total,
      () => null,
    );
    if (count !== null) tellPages(count);
    throw new PageFallback("encrypted");
  }
  const { top, total } = await pageTreeOf(x);
  tellPages(total);
  need(pageIndex < total, "page-out-of-range");

  // The walk: a subtree whose `/Count` lies wholly before the page is skipped unread.
  const inherited: MutableDict = newDict();
  let node: PdfDictMap = top;
  let rest = pageIndex;
  let page: PdfDictMap | null = null;
  const onPath = new Set<number>();
  const isNode = (m: PdfDictMap): boolean => m.Kids !== undefined || nameIn(m.Type) === "Pages";
  for (let depth = 0; page === null; depth++) {
    need(depth <= getBound("tree_depth"), "tree-depth-over-bound");
    for (const k of PAGE_INHERITED_KEYS) if (node[k] !== undefined) inherited[k] = node[k];
    const kids = await x.deref(node.Kids);
    need(isArr(kids), "page-tree-damaged");
    // A node whose `/Count` is the number of its kids holds only leaves, nearly always: the page is then the kid at
    // `rest`, and the kids before it are not read. Where that kid is a node the kids are walked by their counts, which
    // may not come to more than the node's own.
    const isOnePageEach = (await x.num(node.Count)) === kids.items.length;
    if (isOnePageEach) {
      need(rest < kids.items.length, "page-tree-damaged");
      const kidRef = kids.items[rest];
      need(isRef(kidRef), "page-tree-damaged");
      const kid = await x.deref(kidRef);
      need(kid !== null && typeof kid === "object" && kid.t === "dict", "page-tree-damaged");
      if (!isNode(kid.map)) {
        page = kid.map;
        break;
      }
    }
    let next: PdfDictMap | null = null;
    let left = isOnePageEach ? kids.items.length : Number.POSITIVE_INFINITY;
    for (const kidRef of kids.items) {
      need(isRef(kidRef) && !onPath.has(kidRef.n), "page-tree-damaged");
      const kid = await x.deref(kidRef);
      need(kid !== null && typeof kid === "object" && kid.t === "dict", "page-tree-damaged");
      if (!isNode(kid.map)) {
        if (rest === 0) {
          page = kid.map;
          break;
        }
        rest--;
        left--;
        continue;
      }
      const count = await x.num(kid.map.Count);
      need(count !== null && Number.isInteger(count) && count >= 0, "page-tree-damaged");
      need(count <= left, "page-tree-count");
      left -= count;
      if (rest < count) {
        next = kid.map;
        onPath.add(kidRef.n);
        break;
      }
      rest -= count;
    }
    if (page === null) {
      need(next, "page-tree-damaged");
      node = next;
    }
  }

  const pageMap: MutableDict = newDict();
  for (const k in page) if (!PAGE_DROPPED_KEYS.has(k)) pageMap[k] = page[k]!;
  for (const k of PAGE_INHERITED_KEYS)
    if (pageMap[k] === undefined && inherited[k] !== undefined) pageMap[k] = inherited[k]!;
  // Neither keeps a page from being read for its text: a reader supplies a box, and a page with nothing on it is blank.
  need(withoutPictures || pageMap.MediaBox !== undefined, "no-media-box");
  need(withoutPictures || pageMap.Contents !== undefined || pageMap.Resources !== undefined, "page-without-content");

  const order: number[] = [];
  const renum = new Map<number, number>();
  const values = new Map<number, Obj>();
  const queue = refsIn({ t: "dict", map: pageMap }, []);
  for (let qi = 0; qi < queue.length; qi++) {
    const n = queue[qi]!;
    if (renum.has(n)) continue;
    const v = await x.get(n);
    if (v === undefined) continue;
    const type = nameIn(mapOf(v)?.Type);
    if (type === "Page" || type === "Pages" || type === "Catalog") continue;
    need(order.length < getBound("objects"), "objects-over-bound");
    renum.set(n, 4 + order.length);
    order.push(n);
    values.set(n, v);
    for (const m of refsIn(v, [])) queue.push(m);
  }

  const producer = await producerOf(x);
  // That something may be laid over the page is told to whoever reads what is on it, and not what. It is looked for last,
  // so that what it costs is taken from nothing the page needs.
  if (withoutPictures && (await isLaidOn(x, page.Annots))) pageMap.Annots = { t: "arr", items: [null] };

  // The file is laid out first, each stream by its length alone, and then made once at its size.
  const parts: { readonly at: number; readonly body: Uint8Array | { readonly st: PdfStream; readonly len: number } }[] =
    [];
  const offsets: number[] = [];
  let pos = 0;
  let kept = 0;
  const add = (text: string): void => {
    parts.push({ at: pos, body: bytesOfBinary(text) });
    pos += text.length;
  };
  const refOf = (ref: PdfRef): string => {
    const n = renum.get(ref.n);
    return n === undefined ? "null" : `${n} 0 R`;
  };
  const object = (num: number, body: string): void => {
    offsets[num] = pos;
    add(`${num} 0 obj\n${body}\nendobj\n`);
  };
  add(`%PDF-${ver}\n%\xe2\xe3\xcf\xd3\n`);
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, writeDict(pageMap, refOf, new Set(["Type"]), " /Type /Page /Parent 2 0 R"));
  for (const n of order) {
    const v = values.get(n);
    const num = renum.get(n)!;
    if (isStream(v)) {
      const len = withoutPictures && isPictureOrAttachment(v.dict) ? 0 : await x.rawLength(v);
      kept += len;
      need(kept <= getBound("worker_bytes"), "page-over-bound");
      offsets[num] = pos;
      add(`${num} 0 obj\n${writeDict(v.dict, refOf, new Set(["Length"]), ` /Length ${len}`)}\nstream\n`);
      if (len > 0) parts.push({ at: pos, body: { st: v, len } });
      pos += len;
      add("\nendstream\nendobj\n");
    } else object(num, writeValue(v ?? null, refOf));
  }
  const count = 4 + order.length;
  const xrefAt = pos;
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let n = 1; n < count; n++) table += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  add(`${table}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`);
  const bytes = new Uint8Array(pos);
  for (const { at, body } of parts) {
    if (body instanceof Uint8Array) bytes.set(body, at);
    else await x.rawInto(bytes, at, body.st, body.len);
  }
  return { ok: true, pages: total, bytes, producer };
}

export async function pageSource(
  source: PdfRangeSource,
  pageIndex: number,
  options: PageSourceOptions = {},
): Promise<
  | { readonly ok: true; readonly pages: number; readonly bytes: Uint8Array; readonly producer: Producer }
  | { readonly ok: false; readonly fallback: true; readonly why: PageSourceWhy; readonly pages: number | null }
> {
  let pages: number | null = null;
  try {
    need(
      source !== null &&
        typeof source === "object" &&
        typeof source.readRange === "function" &&
        Number.isInteger(source.size) &&
        source.size > 0,
      "no-source",
    );
    need(Number.isInteger(pageIndex) && pageIndex >= 0, "page-out-of-range");
    return await pageOf(source, pageIndex, options, (total) => {
      pages = total;
    });
  } catch (e) {
    return { ok: false, fallback: true, why: e instanceof PageFallback ? e.why : "unreadable", pages };
  }
}
