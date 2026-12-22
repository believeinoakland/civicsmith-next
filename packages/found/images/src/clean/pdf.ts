// A PDF's copy: its latest revision rewritten whole, or a refusal. The objects reachable from the latest trailer's
// `/Root` are read through the PDF reader the caller gives, walked from the catalog with the document's own metadata
// taken out on the way, every image stripped or refused, and written afresh: one object per number from 1 in the
// order of their old numbers, generation 0, object streams expanded, a classic cross-reference table and a trailer of
// `/Size` and `/Root` alone. An object the walk no longer reaches (an earlier revision's, `/Info`, an XMP stream) is
// not written.

import type { PdfDocument, PdfOpener, PdfStream, PdfValue } from "../../contract.ts";
import { latin1 } from "../bytes.ts";
import { utf8 } from "../platform.ts";
import { refusedAt } from "../refusal.ts";
import { cleanImage, imageKind, jbig2WithoutComments } from "./images.ts";

type Dict = Readonly<Record<string, PdfValue>>;

/** Keys removed from every dictionary: document and object metadata, applications' private data, edit dates. */
const DROP_EVERYWHERE = new Set(["Metadata", "PieceInfo", "LastModified"]);
/** Keys removed from an annotation: who made it and when; a widget's `/T` names its form field and stays. */
const DROP_FROM_ANNOT = ["M", "CreationDate"];
/** Keys removed from a signature dictionary: the signer, the signature and its certificates, where, why and when. A
 *  signature field loses its `/V`, so it stays unsigned; the catalog loses `/Perms` and `/DSS`, which hold
 *  signatures and certificates too. The rewrite voids any signature in any case. */
const DROP_FROM_SIG = new Set([
  "Name",
  "Contents",
  "Location",
  "Reason",
  "ContactInfo",
  "M",
  "ByteRange",
  "Cert",
  "Prop_Build",
  "Prop_AuthTime",
  "Prop_AuthType",
]);

/** What makes a dictionary embedded media: a RichMedia, 3D, movie, sound or screen annotation, a media clip, a sound
 *  object, a 3D stream. */
const MEDIA_SUBTYPES = new Set(["RichMedia", "3D", "Movie", "Sound", "Screen", "U3D", "PRC"]);
const MEDIA_TYPES = new Set(["MediaClip", "Sound", "RichMediaContent", "3DRef"]);

const nameOf = (v: PdfValue | undefined): string | null =>
  v !== null && typeof v === "object" && v.t === "name" ? v.v : null;
const filtersOf = (dict: Dict): (string | null)[] => {
  const f = dict.Filter;
  if (!f) return [];
  return typeof f === "object" && f.t === "arr" ? f.items.map(nameOf) : [nameOf(f)];
};
const isStream = (v: PdfValue | PdfStream | undefined): v is PdfStream =>
  v !== null && typeof v === "object" && v.t === "stream";
const isDict = (v: PdfValue | PdfStream | undefined): v is { t: "dict"; map: Dict } =>
  v !== null && typeof v === "object" && v.t === "dict";
const refNum = (v: PdfValue | undefined): number | null =>
  v !== null && typeof v === "object" && v.t === "ref" ? v.n : null;

type Out = { value: PdfValue } | { dict: Dict; bytes: Uint8Array };

/** A PDF cleaned: its copy and the images stripped and unchanged, or null when it is one revision carrying nothing to
 *  remove. Throws a refusal. */
export async function cleanPdf(
  d: Uint8Array,
  maxInflated: number,
  openPdf: PdfOpener,
): Promise<{ bytes: Uint8Array; images: { stripped: number; unchanged: number } } | null> {
  const doc = await openPdf(d);
  if (!doc) throw refusedAt("document-unreadable", "pdf-not-opened");
  if (doc.isEncrypted()) throw refusedAt("encrypted", "pdf-security-handler");
  const read = doc.objects();
  if (!read) throw refusedAt("document-unreadable", "pdf-no-trailer");
  if (read.trailer.Encrypt) throw refusedAt("encrypted", "pdf-trailer-encrypt");
  const u = read.unresolved[0];
  if (u) throw refusedAt("document-unreadable", "pdf-object-unreadable", { num: u.num, gen: u.gen });
  const table = new Map(read.objects.map((o) => [o.num, o.value]));
  const rootNum = refNum(read.trailer.Root);
  if (rootNum === null || !isDict(table.get(rootNum))) throw refusedAt("document-unreadable", "pdf-root-not-catalog");

  const ctx = context(table);
  const out = new Map<number, Out>();
  const images = { stripped: 0, unchanged: 0 };
  let removed = Boolean(read.trailer.Info || read.trailer.ID);
  const queue = [rootNum];
  const seen = new Set(queue);
  const enqueue = (n: number): void => {
    if (!seen.has(n)) {
      seen.add(n);
      queue.push(n);
    }
  };

  for (let next = 0; next < queue.length; next++) {
    const num = queue[next]!;
    if (!table.has(num)) throw refusedAt("document-unreadable", "pdf-object-unreadable", { num });
    const value = table.get(num);
    const ed: Edit = { removed: false, refs: enqueue, num };
    if (isStream(value)) {
      const dict = rewriteDict(value.dict, ed, false);
      const type = nameOf(value.dict.Type);
      if (type === "ObjStm" || type === "XRef")
        throw refusedAt("document-unreadable", "pdf-structural-stream-reached", { num, type });
      if (type === "EmbeddedFile") throw refusedAt("embedded-file", "pdf-embedded-file", { num });
      const raw = doc.streamRawBytes(value);
      if (!raw) throw refusedAt("document-unreadable", "pdf-stream-unreadable", { num });
      let bytes = raw;
      if (ctx.content.has(num) || nameOf(value.dict.Subtype) === "Form" || value.dict.PatternType === 1)
        await inlineImages(doc, value, num);
      const filters = filtersOf(value.dict);
      const isImage =
        nameOf(value.dict.Subtype) === "Image" ||
        ctx.thumbs.has(num) ||
        filters.includes("DCTDecode") ||
        filters.includes("DCT") ||
        filters.includes("JPXDecode");
      if (isImage) {
        let changed = Boolean(value.dict.Metadata);
        const coded = filters.at(-1);
        if (coded === "JBIG2Decode") {
          if (filters.length > 1) throw refusedAt("image-not-cleanable", "pdf-jbig2-under-filter", { num });
          const r = jbig2WithoutComments(bytes, `object-${num}`);
          if (r.changed) {
            bytes = r.bytes;
            changed = true;
          }
        }
        if (coded === "DCTDecode" || coded === "DCT" || coded === "JPXDecode") {
          if (filters.length > 1)
            throw refusedAt("image-not-cleanable", "pdf-image-under-filter", { num, filter: coded });
          const kind = imageKind(bytes);
          if (!kind) throw refusedAt("image-data-corrupt", "pdf-image-not-image-file", { num, filter: coded });
          const r = await cleanImage(bytes, kind, `object-${num}`, maxInflated);
          if (r.changed) {
            bytes = r.bytes;
            changed = true;
          }
        }
        if (changed) images.stripped++;
        else images.unchanged++;
      }
      let streamDict = dict;
      if (ctx.globals.has(num)) {
        const plain = filters.length ? await doc.streamDecoded(value) : raw;
        if (!plain) throw refusedAt("image-not-cleanable", "pdf-jbig2-globals-undecodable", { num });
        const r = jbig2WithoutComments(plain, `object-${num}`);
        if (r.changed) {
          bytes = r.bytes;
          const { Filter: _f, DecodeParms: _p, ...rest } = dict;
          streamDict = rest;
        }
      }
      if (ed.removed || bytes !== raw) removed = true;
      out.set(num, { dict: streamDict, bytes });
    } else {
      const v = rewrite(value ?? null, ed, ctx.annots.has(num));
      if (ed.removed) removed = true;
      out.set(num, { value: v });
    }
  }

  if (!removed && (await singleRevision(doc, d, seen))) return null;
  return { bytes: write(d, out, rootNum), images };
}

// What the walk needs to know of an object before it reaches it: which numbers are annotations, content streams
// (whose inline images are read), page thumbnails and JBIG2 globals.
function context(table: ReadonlyMap<number, PdfValue | PdfStream>) {
  const annots = new Set<number>();
  const content = new Set<number>();
  const thumbs = new Set<number>();
  const globals = new Set<number>();
  const refsIn = (v: PdfValue | PdfStream | undefined, into: Set<number>): void => {
    if (v === null || v === undefined || typeof v !== "object") return;
    if (v.t === "ref") into.add(v.n);
    else if (v.t === "arr") for (const x of v.items) refsIn(x, into);
  };
  const deref = (v: PdfValue | undefined): PdfValue | PdfStream | undefined => {
    const n = refNum(v);
    return n === null ? v : table.get(n);
  };
  for (const v of table.values()) {
    const map = isDict(v) ? v.map : isStream(v) ? v.dict : null;
    if (!map) continue;
    if (map.Annots) refsIn(deref(map.Annots), annots);
    if (nameOf(map.Type) === "Page") {
      const c = deref(map.Contents);
      refsIn(c !== null && typeof c === "object" && c.t === "arr" ? c : map.Contents, content);
    }
    if (map.Thumb) refsIn(map.Thumb, thumbs);
    const parms = deref(map.DecodeParms);
    const list = parms !== null && typeof parms === "object" && parms.t === "arr" ? parms.items.map(deref) : [parms];
    for (const p of list) if (isDict(p)) refsIn(p.map.JBIG2Globals, globals);
    const procs = deref(map.CharProcs);
    if (isDict(procs)) for (const p of Object.values(procs.map)) refsIn(p, content);
    const ap = deref(map.AP);
    if (isDict(ap))
      for (const k of ["N", "R", "D"]) {
        const entry = ap.map[k];
        const a = deref(entry);
        const n = refNum(entry);
        if (n !== null && isStream(a)) content.add(n);
        else if (isDict(a)) for (const x of Object.values(a.map)) refsIn(x, content);
      }
  }
  return { annots, content, thumbs, globals };
}

interface Edit {
  removed: boolean;
  readonly refs: (n: number) => void;
  readonly num: number;
}

function rewriteDict(map: Dict, ed: Edit, annot: boolean): Dict {
  const v = rewrite({ t: "dict", map }, ed, annot);
  return isDict(v) ? v.map : map;
}

// `v` with the metadata keys taken out, sharing every part that does not change (the reader's own values are never
// changed); every reference it keeps is handed to `ed.refs`. A dictionary is an annotation by number (`annot`), by
// its `/Type /Annot`, or as a direct entry of an `/Annots` array.
function rewrite(v: PdfValue, ed: Edit, annot = false): PdfValue {
  if (v === null || typeof v !== "object") return v;
  switch (v.t) {
    case "ref":
      ed.refs(v.n);
      return v;
    case "name":
    case "str":
      return v;
    case "arr": {
      let items: PdfValue[] | null = null;
      v.items.forEach((x, i) => {
        const y = rewrite(x, ed, annot && isDict(x));
        if (y !== x) (items ??= v.items.slice())[i] = y;
      });
      return items ? { t: "arr", items } : v;
    }
    case "dict": {
      const type = nameOf(v.map.Type);
      const sub = nameOf(v.map.Subtype);
      if (
        (sub !== null && MEDIA_SUBTYPES.has(sub)) ||
        (type !== null && MEDIA_TYPES.has(type)) ||
        v.map.RichMediaContent
      )
        throw refusedAt("embedded-media", "pdf-media-object", { num: ed.num, subtype: sub, type });
      if (v.map.EF) throw refusedAt("embedded-file", "pdf-file-specification", { num: ed.num });
      const isAnnot = annot || type === "Annot";
      const isSig = type === "Sig" || type === "DocTimeStamp";
      const keys = Object.keys(v.map);
      let map: Record<string, PdfValue> | null = null;
      keys.forEach((k, i) => {
        const x = v.map[k] ?? null;
        const drop =
          DROP_EVERYWHERE.has(k) ||
          (isSig && DROP_FROM_SIG.has(k)) ||
          (k === "V" && nameOf(v.map.FT) === "Sig") ||
          (type === "Catalog" && (k === "Perms" || k === "DSS")) ||
          (isAnnot && (DROP_FROM_ANNOT.includes(k) || (k === "T" && sub !== "Widget")));
        const y = drop
          ? undefined
          : rewrite(x, ed, k === "Annots" && x !== null && typeof x === "object" && x.t === "arr");
        if ((drop || y !== x) && !map) {
          map = {};
          for (const p of keys.slice(0, i)) map[p] = v.map[p] ?? null;
        }
        if (drop) ed.removed = true;
        else if (map) map[k] = y ?? null;
      });
      return map ? { t: "dict", map } : v;
    }
  }
}

// A content stream that paints a JPEG inline is refused, as is one that cannot be decoded and so read for them.
async function inlineImages(doc: PdfDocument, stream: PdfStream, num: number): Promise<void> {
  const d = await doc.streamDecoded(stream);
  if (!d) throw refusedAt("document-unreadable", "pdf-content-undecodable", { num });
  const ws = (c: number | undefined): boolean =>
    c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0;
  const delim = (c: number | undefined): boolean => ws(c) || c === 0x5d || c === 0x29 || c === 0x3e || c === 0x7d;
  for (let i = 0; i + 2 < d.length; i++) {
    if (d[i] !== 0x42 || d[i + 1] !== 0x49 || !ws(d[i + 2]) || (i > 0 && !delim(d[i - 1]))) continue;
    let j = i + 2;
    while (j + 2 < d.length && !(ws(d[j - 1]) && d[j] === 0x49 && d[j + 1] === 0x44 && ws(d[j + 2]))) j++;
    const head = latin1(d, i + 2, j - i - 2);
    if (/\/(?:F|Filter)\s*(?:\[[^\]]*)?\/(?:DCT|DCTDecode)\b/.test(head))
      throw refusedAt("image-not-cleanable", "pdf-inline-jpeg", { num });
    i = j + 2;
  }
}

// Whether the original is one revision whose every object the copy keeps: one `startxref`, each object number defined
// once, and every object (an object stream's included) reached. Any doubt answers false.
async function singleRevision(doc: PdfDocument, d: Uint8Array, kept: ReadonlySet<number>): Promise<boolean> {
  const s = latin1(d);
  if ((s.match(/startxref/g) ?? []).length !== 1) return false;
  const nums = new Set<number>();
  for (const m of s.matchAll(/(?:^|[^\d])(\d+)\s+(\d+)\s+obj\b/g)) {
    const n = Number(m[1]);
    if (nums.has(n)) return false;
    nums.add(n);
  }
  for (const n of nums) {
    if (kept.has(n)) continue;
    const v = doc.resolve({ t: "ref", n, g: 0 });
    const type = isStream(v) ? nameOf(v.dict.Type) : null;
    if (type === "XRef") continue;
    if (type !== "ObjStm" || !isStream(v)) return false;
    const body = await doc.streamDecoded(v);
    if (!body) return false;
    const first = Number(v.dict.First);
    const head = latin1(body, 0, Number.isInteger(first) ? first : 0)
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map(Number);
    for (let k = 0; k + 1 < head.length; k += 2) if (!kept.has(head[k]!)) return false;
  }
  return true;
}

// ---- the writer ----

const HEX = "0123456789ABCDEF";
const DELIM = new Set("()<>[]{}/%#".split(""));

function num(n: number): string {
  if (!Number.isFinite(n) || Math.abs(n) >= 1e21) throw refusedAt("document-unreadable", "pdf-number-unwritable");
  const s = String(n);
  return /e/i.test(s) ? n.toFixed(20).replace(/\.?0+$/, "") : s;
}
function name(v: string): string {
  let s = "/";
  for (const ch of v) {
    const c = ch.charCodeAt(0);
    if (c > 0xff) {
      for (const b of utf8(ch)) s += `#${HEX[b >> 4]}${HEX[b & 15]}`;
      continue;
    }
    s += c < 0x21 || c > 0x7e || DELIM.has(ch) ? `#${HEX[c >> 4]}${HEX[c & 15]}` : ch;
  }
  return s;
}
// A string written as a hex string of its exact bytes, never rebuilt from its text: a binary string, or a UTF-16
// string of odd length, is read back byte for byte.
function str(raw: Uint8Array): string {
  if (!(raw instanceof Uint8Array)) throw refusedAt("document-unreadable", "pdf-string-without-bytes");
  let s = "<";
  for (const b of raw) s += HEX[b >> 4]! + HEX[b & 15]!;
  return `${s}>`;
}
function ser(v: PdfValue | undefined, renum: ReadonlyMap<number, number>): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "number") return num(v);
  switch (v.t) {
    case "name":
      return name(v.v);
    case "str":
      return str(v.raw);
    case "ref":
      return `${renum.get(v.n)} 0 R`;
    case "arr":
      return `[${v.items.map((x) => ser(x, renum)).join(" ")}]`;
    case "dict":
      return `<<${Object.entries(v.map)
        .map(([k, x]) => `${name(k)} ${ser(x, renum)}`)
        .join(" ")}>>`;
  }
}

// The copy: header, the kept objects renumbered from 1 in the order of their old numbers, the table, the trailer,
// written into one buffer that grows as it must.
function write(d: Uint8Array, out: ReadonlyMap<number, Out>, rootNum: number): Uint8Array {
  const version = /%PDF-(\d\.\d)/.exec(latin1(d, 0, Math.min(d.length, 1024)))?.[1] ?? "1.7";
  const order = [...out.keys()].sort((a, b) => a - b);
  const renum = new Map(order.map((n, i) => [n, i + 1]));
  let buf = new Uint8Array(d.length + (d.length >> 3) + (1 << 12));
  let at = 0;
  const need = (k: number): void => {
    if (at + k > buf.length) {
      const b = new Uint8Array(Math.max(Math.ceil(buf.length * 1.5), at + k));
      b.set(buf.subarray(0, at));
      buf = b;
    }
  };
  const put = (s: string): void => {
    need(s.length);
    for (let i = 0; i < s.length; i++) buf[at++] = s.charCodeAt(i);
  };
  put(`%PDF-${version}\n%\xe2\xe3\xcf\xd3\n`);
  const offsets: number[] = [];
  for (const n of order) {
    offsets.push(at);
    const o = out.get(n)!;
    if ("bytes" in o) {
      const entries = Object.entries(o.dict)
        .filter(([k]) => k !== "Length")
        .map(([k, x]) => `${name(k)} ${ser(x, renum)}`);
      put(`${renum.get(n)} 0 obj\n<<${[...entries, `/Length ${o.bytes.length}`].join(" ")}>>\nstream\n`);
      need(o.bytes.length);
      buf.set(o.bytes, at);
      at += o.bytes.length;
      put("\nendstream\nendobj\n");
    } else put(`${renum.get(n)} 0 obj\n${ser(o.value, renum)}\nendobj\n`);
  }
  const start = at;
  put(`xref\n0 ${order.length + 1}\n0000000000 65535 f\r\n`);
  for (const o of offsets) put(`${String(o).padStart(10, "0")} 00000 n\r\n`);
  put(`trailer\n<</Size ${order.length + 1} /Root ${renum.get(rootNum)} 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  return buf.length - at > at >> 2 ? buf.slice(0, at) : buf.subarray(0, at);
}
