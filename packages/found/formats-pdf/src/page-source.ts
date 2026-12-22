// One page cut from a range source as a PDF of its own. The trailer, the cross-reference chain and the page tree are
// read through `readRange` alone, then the page's dictionary (its inherited keys written into it) and every object it
// references, renumbered. Nothing is scanned (a scan reads the file), so anything the chain does not name, or names
// wrongly, is a fallback with the reason and the caller reads the whole file.

import type { PageSourceWhy, PdfDictMap, PdfRangeSource, PdfStream, PdfValue } from "../contract.ts";
import { getBound, REF_HOPS_MAX, XREF_CHAIN_MAX } from "./bounds.ts";
import { binaryString, bytesOfBinary, concat, isDelimiter, toHex } from "./bytes.ts";
import { pdfVersion } from "./document.ts";
import { isFlate, undoAscii, unpredict } from "./filters.ts";
import { inflateSync } from "./inflate.ts";
import {
  isArr,
  isRef,
  isStream,
  type MutableDict,
  mapOf,
  nameIn,
  newDict,
  type Obj,
  parseValueSafe,
} from "./values.ts";
import { OBJ_WINDOW, type StreamData, type XrefEntry } from "./xref.ts";

class PageFallback {
  readonly why: PageSourceWhy;
  constructor(why: PageSourceWhy) {
    this.why = why;
  }
}

function need(cond: unknown, why: PageSourceWhy): asserts cond {
  if (!cond) throw new PageFallback(why);
}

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

class RangeXref {
  private readonly objs = new Map<number, Obj | undefined>();
  private readonly inner = new Map<number, { text: string; first: number; pairs: number[] }>();
  private secs: RangeSection[] | null = null;
  // The decoded bytes the chain's stream sections and the object streams hold together, each total held to the
  // object-stream ceiling.
  private sectionBytes = 0;
  private innerBytes = 0;
  readonly size: number;

  private readonly source: PdfRangeSource;
  constructor(source: PdfRangeSource) {
    this.source = source;
    this.size = source.size;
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
      const r = parseValueSafe(s, m[0].length);
      need(r && r.value !== null, "object-unparseable");
      if (r.pos >= s.length - 16 && off + b.length < this.size) {
        need(size < getBound("direct_object"), "object-over-bound");
        continue;
      }
      const value: Obj = isStream(r.value) ? { ...r.value, start: off + r.value.start } : r.value;
      return { num: Number(m[1]), value };
    }
  }

  async sections(): Promise<RangeSection[]> {
    if (this.secs) return this.secs;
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
    this.secs = secs;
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
      need(at + count * 20 <= this.size && subs.length < getBound("objects"), "xref-table");
      subs.push({ start, count, at });
      p = at + count * 20;
    }
    const tb = binaryString(await this.read(p, OBJ_WINDOW));
    const ti = tb.indexOf("trailer");
    need(ti >= 0 && tb.slice(0, ti).trim() === "", "xref-trailer");
    const r = parseValueSafe(tb, ti + 7);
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
        ranges.push([a, c]);
      }
    } else {
      need(size !== null && Number.isInteger(size), "xref-stream");
      ranges.push([0, size]);
    }
    const room = getBound("object_stream") - this.sectionBytes;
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
    let pack = this.inner.get(stm);
    if (!pack) {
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
      const got = await this.streamData(so, getBound("object_stream"));
      need(got.full, "object-stream-undecodable");
      const text = binaryString(got.data);
      pack = { text, first, pairs: text.slice(0, first).trim().split(/\s+/).map(Number) };
      // The oldest held are let go to make room; an object already read stays read.
      for (const [k, old] of this.inner) {
        if (this.innerBytes + text.length <= getBound("object_stream")) break;
        this.inner.delete(k);
        this.innerBytes -= old.text.length;
      }
      this.inner.set(stm, pack);
      this.innerBytes += text.length;
    }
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
    const r = parseValueSafe(pack.text, pack.first + off);
    need(r, "object-stream-entry");
    return r.value;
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

  /** A stream's raw bytes by its `/Length`, checked to be followed by `endstream`; never scanned for. */
  async rawStream(st: PdfStream): Promise<Uint8Array> {
    const len = await this.num(st.dict.Length);
    need(
      len !== null && Number.isInteger(len) && len >= 0 && st.start >= 0 && st.start + len <= this.size,
      "stream-length",
    );
    need(len <= getBound("worker_bytes"), "stream-over-bound");
    const raw = len ? await this.read(st.start, len) : new Uint8Array(0);
    need(raw.length === len, "stream-length");
    const rest = this.size - st.start - len;
    need(rest > 0, "stream-length");
    const after = binaryString(await this.read(st.start + len, Math.min(24, rest)));
    need(/^\s*endstream/.test(after), "stream-length");
    return raw;
  }

  async streamData(st: PdfStream, max: number): Promise<StreamData> {
    const raw = await this.rawStream(st);
    const f = await this.deref(st.dict.Filter);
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

function writeName(s: string): string {
  let out = "/";
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    out +=
      c <= 0x20 || c >= 0x7f || c === 0x23 || isDelimiter(c) ? `#${(c & 0xff).toString(16).padStart(2, "0")}` : s[i];
  }
  return out;
}

// A value written as PDF syntax, references renumbered (a reference to nothing the page keeps is null), a string by
// its raw bytes in hexadecimal so no byte changes.
function writeValue(v: PdfValue | undefined, renum: ReadonlyMap<number, number>): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number")
    return !Number.isFinite(v) ? "0" : Number.isInteger(v) ? String(v) : String(Number(v.toFixed(6)));
  switch (v.t) {
    case "name":
      return writeName(v.v);
    case "str":
      return `<${toHex(v.raw)}>`;
    case "ref": {
      const n = renum.get(v.n);
      return n === undefined ? "null" : `${n} 0 R`;
    }
    case "arr":
      return `[${v.items.map((x) => writeValue(x, renum)).join(" ")}]`;
    case "dict":
      return writeDict(v.map, renum);
  }
}

function writeDict(
  map: PdfDictMap,
  renum: ReadonlyMap<number, number>,
  skip: ReadonlySet<string> | null = null,
  extra = "",
): string {
  let out = "<<";
  for (const k in map) if (!skip?.has(k)) out += ` ${writeName(k)} ${writeValue(map[k], renum)}`;
  return `${out}${extra} >>`;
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

async function pageOf(
  source: PdfRangeSource,
  pageIndex: number,
): Promise<{ ok: true; pages: number; bytes: Uint8Array }> {
  const x = new RangeXref(source);
  const ver = pdfVersion(await x.read(0, Math.min(1024, source.size)));
  need(ver, "not-a-pdf");
  need((await x.trailerValue("Encrypt")) === undefined, "encrypted");
  const root = mapOf(await x.deref(await x.trailerValue("Root")));
  need(root, "no-catalog");
  const top = await x.deref(root.Pages);
  need(top !== null && typeof top === "object" && top.t === "dict", "no-page-tree");
  const total = await x.num(top.map.Count);
  need(total !== null && Number.isInteger(total) && total >= 0, "no-page-count");
  need(pageIndex < total, "page-out-of-range");

  // The walk: a subtree whose `/Count` lies wholly before the page is skipped unread.
  const inherited: MutableDict = newDict();
  let node: PdfDictMap = top.map;
  let rest = pageIndex;
  let page: PdfDictMap | null = null;
  const onPath = new Set<number>();
  const isNode = (m: PdfDictMap): boolean => m.Kids !== undefined || nameIn(m.Type) === "Pages";
  for (let depth = 0; page === null; depth++) {
    need(depth <= getBound("tree_depth"), "tree-depth-over-bound");
    for (const k of PAGE_INHERITED_KEYS) if (node[k] !== undefined) inherited[k] = node[k];
    const kids = await x.deref(node.Kids);
    need(isArr(kids), "page-tree-damaged");
    // A node whose `/Count` is the number of its kids holds only leaves: the page is the kid at `rest`, and the kids
    // before it are not read; a kid that is not a leaf after all is an irregularity.
    if ((await x.num(node.Count)) === kids.items.length) {
      need(rest < kids.items.length, "page-tree-damaged");
      const kidRef = kids.items[rest];
      need(isRef(kidRef), "page-tree-damaged");
      const kid = await x.deref(kidRef);
      need(kid !== null && typeof kid === "object" && kid.t === "dict" && !isNode(kid.map), "page-tree-count");
      page = kid.map;
      break;
    }
    let next: PdfDictMap | null = null;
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
        continue;
      }
      const count = await x.num(kid.map.Count);
      need(count !== null && Number.isInteger(count) && count >= 0, "page-tree-damaged");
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
  need(pageMap.MediaBox !== undefined, "no-media-box");
  need(pageMap.Contents !== undefined || pageMap.Resources !== undefined, "page-without-content");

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

  const parts: Uint8Array[] = [];
  const offsets: number[] = [];
  let pos = 0;
  let kept = 0;
  const add = (b: Uint8Array): void => {
    parts.push(b);
    pos += b.length;
  };
  const object = (num: number, body: string): void => {
    offsets[num] = pos;
    add(bytesOfBinary(`${num} 0 obj\n${body}\nendobj\n`));
  };
  add(bytesOfBinary(`%PDF-${ver}\n%\xe2\xe3\xcf\xd3\n`));
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  object(3, writeDict(pageMap, renum, new Set(["Type"]), " /Type /Page /Parent 2 0 R"));
  for (const n of order) {
    const v = values.get(n);
    const num = renum.get(n)!;
    if (isStream(v)) {
      const raw = await x.rawStream(v);
      kept += raw.length;
      need(kept <= getBound("worker_bytes"), "page-over-bound");
      offsets[num] = pos;
      add(
        bytesOfBinary(
          `${num} 0 obj\n${writeDict(v.dict, renum, new Set(["Length"]), ` /Length ${raw.length}`)}\nstream\n`,
        ),
      );
      add(raw);
      add(bytesOfBinary("\nendstream\nendobj\n"));
    } else object(num, writeValue(v ?? null, renum));
  }
  const count = 4 + order.length;
  const xrefAt = pos;
  let table = `xref\n0 ${count}\n0000000000 65535 f \n`;
  for (let n = 1; n < count; n++) table += `${String(offsets[n]).padStart(10, "0")} 00000 n \n`;
  add(bytesOfBinary(`${table}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`));
  return { ok: true, pages: total, bytes: concat(parts, pos) };
}

export async function pageSource(
  source: PdfRangeSource,
  pageIndex: number,
): Promise<
  | { readonly ok: true; readonly pages: number; readonly bytes: Uint8Array }
  | { readonly ok: false; readonly fallback: true; readonly why: PageSourceWhy }
> {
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
    return await pageOf(source, pageIndex);
  } catch (e) {
    return { ok: false, fallback: true, why: e instanceof PageFallback ? e.why : "unreadable" };
  }
}
