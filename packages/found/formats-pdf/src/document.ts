// The one PDF object and stream reader. Opening reads every top-level `N G obj` (a later definition winning), then the
// cross-reference chain from the last `startxref`, whose named definitions replace the scan's where it validates, then
// every object stream, then the page tree from the catalog the newest trailer names. A chain that does not validate is
// not used at all and the scan stands, noted. Streams are held to their kind's ceiling before they are held.

import type { PdfDictMap, PdfDocument, PdfObjects, PdfStream, PdfValue, Sha256Hex } from "../contract.ts";
import {
  getBound,
  INDEX_RUNS_MAX,
  imagePixelsMax,
  imageRowStrideMax,
  keyOf,
  REF_HOPS_MAX,
  type StreamKind,
  WEIGHT_MOST,
} from "./bounds.ts";
import {
  binaryString,
  firstAscii,
  isJsSpaceByte,
  isWhitespace,
  isWordByte,
  numbersIn,
  skipWsBytes,
  startsAscii,
} from "./bytes.ts";
import { TOKENIZE_COST } from "./content.ts";
import { type FilesWithin, joinedIn } from "./files.ts";
import { startOf } from "./filling.ts";
import { inflate, isFlate, streamInflated, undoAscii, unpredict } from "./filters.ts";
import { inflateChecked, inflateProved } from "./inflate.ts";
import { Marks, marksIn } from "./marks.ts";
import { ObjectTable, replacedStream, WORK_SPENT, weightOf } from "./object-table.ts";
import { Sha256 } from "./sha256.ts";
import type { Slicer } from "./text.ts";
import {
  isArr,
  isDict,
  isRef,
  isStream,
  mapOf,
  nameIn,
  type Obj,
  type Over,
  parseWindow,
  skipWhite,
  type WindowParse,
} from "./values.ts";
import { filterNames, predictorOf, sameEntry, XrefReader } from "./xref.ts";

/** The most one step of an opening does before it gives the thread back: objects placed, bytes scanned, or object
 *  streams loaded. A count, never a time. */
export const SLICE_OBJECTS = 2000;
const SLICE_BYTES = 1 << 20;
const SLICE_STREAMS = 16;
/** The decoded object streams kept, in bytes; one decoded twice is compared up to this size. */
const INNER_CACHE_BYTES = 16 * 1024 * 1024;
const INNER_CHECK_BYTES = 2 * 1024 * 1024;
/** A Flate stream of at least this many compressed bytes is proved by its own checksum first. */
const LARGE_RAW_BYTES = 128 * 1024;
// An embedded file is hashed this many bytes at a time, a block of 64 bytes being one unit of a slice.
const HASH_STEP = 64 * 1024;
const HASHED_A_UNIT = 64;
// What a file may cost beside its length, in bytes: those of its object streams that are inflated in all, those read a
// second time, past the header that an object seemed to end at, and the marks of a file that are told apart. Each is
// far past what programs write.
const INFLATED_BYTES = 64 * 1024 * 1024;
const INFLATED_A_BYTE = 16;
const AGAIN_BYTES = 1024 * 1024;
const AGAIN_A_BYTE = 2;
const MARKS_MAX = 200_000;
/** Inflating a byte costs about a fourth of what parsing one does. */
const INFLATE_COST = 1 / 4;
/** What the decoding of one stream costs beside its bytes. */
const DECODE_COST = 512;
/** What a reading may cost for each byte of the file, beside `limit.pdf.work_bytes`. */
const WORK_A_BYTE = 128;
/** How often a page as large as one may be is inflated and gone through: for its text, whether it shows any, and its
 *  pictures. No file is too small to hold one. */
const PAGE_LOOKS = 3;
/** The ceiling that a value was over. */
const OVER = { size: "direct_object", weight: "object_weight", depth: "tree_depth" } as const;
/** The longest comment in an object's header that is read. */
const HEADER_COMMENT_MAX = 64;

/** A decode's answer: its bytes, or why it has none (over its kind's ceiling with the size and bound). */
export type Decode =
  | { readonly data: Uint8Array }
  | {
      readonly data: null;
      readonly over?: { readonly kind: StreamKind; readonly size: number; readonly bound: number };
    };

/** A tick that never fails: a `yieldNow` that throws or rejects is ignored. */
export const tickOf = (yieldNow: () => unknown) => async (): Promise<void> => {
  try {
    await yieldNow();
  } catch {
    // The answer does not depend on it.
  }
};

/** The PDF's `%PDF-x.y` signature in the first 1,024 bytes: its version, or null. */
export function pdfVersion(bytes: Uint8Array): string | null {
  return signatureIn(bytes)?.[1] ?? null;
}
const signatureIn = (bytes: Uint8Array): RegExpExecArray | null =>
  /%PDF-(\d+\.\d+)/.exec(binaryString(bytes.subarray(0, 1024)));

/** The `N G obj` that opens at `off` of `b`, white space first allowed, and a short comment wherever that may stand. */
export function objHeaderAt(b: Uint8Array, off: number): { num: number; gen: number; bodyStart: number } | null {
  let p = off;
  if (!Number.isInteger(p) || p < 0 || p >= b.length) return null;
  let comment = HEADER_COMMENT_MAX;
  const skipSpace = (): boolean => {
    const from = p;
    for (; p < b.length; p++) {
      if (b[p] === 0x25) while (p < b.length && b[p] !== 0x0a && b[p] !== 0x0d && comment-- > 0) p++;
      else if (!isJsSpaceByte(b[p]) && !isWhitespace(b[p])) break;
    }
    return p > from;
  };
  skipSpace();
  const digits = (): number | null => {
    const at = p;
    let v = 0;
    while (p < b.length && b[p]! >= 0x30 && b[p]! <= 0x39) {
      v = v * 10 + b[p]! - 0x30;
      p++;
    }
    return p === at ? null : v;
  };
  const num = digits();
  if (num === null || !skipSpace()) return null;
  const gen = digits();
  if (gen === null || !skipSpace()) return null;
  if (!(b[p] === 0x6f && b[p + 1] === 0x62 && b[p + 2] === 0x6a) || isWordByte(b[p + 3])) return null;
  return { num, gen, bodyStart: p + 3 };
}

/** The header `N G obj` whose keyword's last byte is at `j`: where its number and generation lie, or null. */
export function headerEndingAt(
  b: Uint8Array,
  j: number,
): { numStart: number; numEnd: number; genStart: number; genEnd: number } | null {
  if (j < 2 || b[j] !== 0x6a || b[j - 1] !== 0x62 || b[j - 2] !== 0x6f || isWordByte(b[j + 1])) return null;
  let p = j - 3;
  if (!(p >= 0 && isJsSpaceByte(b[p]))) return null;
  while (p >= 0 && isJsSpaceByte(b[p])) p--;
  const genEnd = p + 1;
  while (p >= 0 && b[p]! >= 0x30 && b[p]! <= 0x39) p--;
  const genStart = p + 1;
  if (genStart === genEnd || !(p >= 0 && isJsSpaceByte(b[p]))) return null;
  while (p >= 0 && isJsSpaceByte(b[p])) p--;
  const numEnd = p + 1;
  while (p >= 0 && b[p]! >= 0x30 && b[p]! <= 0x39) p--;
  const numStart = p + 1;
  if (numStart === numEnd) return null;
  return { numStart, numEnd, genStart, genEnd };
}

/** Where the first object header after `from` begins (its number's first digit), or the file's length: the fence an
 *  object's parse stops at. */
export function nextHeaderStart(b: Uint8Array, from: number): number {
  for (let k = b.indexOf(0x6a, from); k !== -1; k = b.indexOf(0x6a, k + 1)) {
    const h = headerEndingAt(b, k);
    if (h && h.numStart >= from) return h.numStart;
  }
  return b.length;
}

// A 64-bit fingerprint (two FNV-1a runs) a second decode of an object stream is compared with, so the first need not
// be held while it is made.
function fingerprint(a: Uint8Array): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (const x of a) {
    h1 = Math.imul(h1 ^ x, 0x01000193);
    h2 = (Math.imul(h2 ^ x, 0x85ebca6b) + 0x9e3779b9) | 0;
  }
  return `${a.length}:${(h1 >>> 0).toString(16)}:${(h2 >>> 0).toString(16)}`;
}

const STREAM_KINDS: readonly StreamKind[] = ["page_content", "object_stream", "cmap", "embedded_file"];

/** An opened PDF. Its contract is `PdfDocument`; the rest is the reader's own. */
export class PdfDoc implements PdfDocument {
  readonly b: Uint8Array;
  readonly objs: ObjectTable;
  private readonly inners = new Map<number, Uint8Array>();
  private readonly sticky = new Map<number, Uint8Array>();
  private readonly innerLen = new Map<number, number>();
  private readonly undecodedStreams = new Set<number>();
  private xr: XrefReader | null = null;
  /** What is found out once, or counted, for this document and every one made `within` it. */
  private readonly known: {
    innerBytesHeld: number;
    encrypted?: boolean;
    info?: PdfDictMap | null;
    infoLost: boolean;
    filesWithin: FilesWithin | null;
  } = { innerBytesHeld: 0, infoLost: false, filesWithin: null };
  /** Page object number to its index from zero. */
  readonly pageIndexByObj = new Map<number, number>();
  /** Page object numbers in page order. */
  pageOrder: number[] = [];
  pageCount = 0;
  root: PdfDictMap | null = null;
  /** Recovery notes, as codes with their figures. */
  notes: string[] = [];
  /** Those of them that say text may be missing where no marker of a page says so. */
  readonly losing = new Set<string>();
  /** Where each stream already noted for trailing bytes starts. */
  trailingNoted = new Set<number>();
  /** Whether bytes that are no part of the PDF stand before its signature, and after an end of it. */
  joined = { before: false, after: false };
  /** The marks of a file in the bytes of the file (-1) and of each object stream opened, where there are any. */
  readonly marks = new Map<number, Marks>();
  /** Why some of the file could not be looked through, where that is so. */
  readonly unseen = new Set<"over-bound" | "unaccounted">();
  /** The texts that references led to, by the object, each read once however many name it. */
  readonly texts = new Map<number, string | null>();
  // How many of those bytes are left.
  private readonly budget: { again: number; inflated: number; marks: number };
  /** All that the object streams opened hold. */
  private inflated = 0;
  // Object streams that the file's index names, and objects that it places where none begins.
  private readonly named = new Set<number>();
  private readonly misplaced: number[] = [];
  private readonly opened = new Set<number>();
  // Where `endstream` was last looked for, and found: -1 for nowhere after.
  private end = { from: Number.POSITIVE_INFINITY, at: -1 };

  constructor(bytes: Uint8Array) {
    this.b = bytes;
    this.budget = {
      again: AGAIN_BYTES + AGAIN_A_BYTE * bytes.length,
      inflated: INFLATED_BYTES + INFLATED_A_BYTE * bytes.length,
      marks: MARKS_MAX,
    };
    this.objs = new ObjectTable({ fileBytes: () => this.b, innerBytes: (stm) => this.innerBytes(stm) });
  }

  /** The files in the document, once they were looked for. */
  get filesWithin(): FilesWithin | null {
    return this.known.filesWithin;
  }

  set filesWithin(found: FilesWithin) {
    this.known.filesWithin = found;
  }

  /** What one part of a reading may cost, in bytes read about. */
  get readingMost(): number {
    return getBound("work_bytes") + WORK_A_BYTE * this.b.length;
  }

  /** The same for what streams hold. */
  get streamsMost(): number {
    return PAGE_LOOKS * (INFLATE_COST + TOKENIZE_COST) * getBound("page_content") + WORK_A_BYTE * this.b.length;
  }

  /** The same document, with all that is known and kept of it, for one part of a reading: what that reads, and reads
   *  again, is held to those bounds, past which it throws `WORK_SPENT`. Others that use the document meanwhile aren't. */
  within(): PdfDoc {
    const doc = Object.create(this) as PdfDoc;
    const src = { fileBytes: () => this.b, innerBytes: (stm: number) => doc.innerBytes(stm) };
    return Object.assign(doc, { objs: this.objs.within(this.readingMost, this.streamsMost, src) });
  }

  /** Notes that this part of a reading ended at its bound, where it did. */
  noteSpent(textLost: boolean): void {
    if (!this.objs.isSpent) return;
    const most = this.objs.left < 0 ? this.readingMost : this.streamsMost;
    this.noteOnce(`over-bound:work_bytes:${most + 1}:${most}`, textLost, "over-bound:work_bytes");
  }

  /** Notes `msg`. `textLost` is whether text may be missing for it that no marker of a page tells of. */
  note(msg: string, textLost: boolean): void {
    this.notes.push(msg);
    if (textLost) this.losing.add(msg);
  }

  /** Notes `msg` unless a note already starts with `prefix`. */
  noteOnce(msg: string, textLost: boolean, prefix = msg): void {
    if (!this.notes.some((n) => n.startsWith(prefix))) this.note(msg, textLost);
  }

  /** What a walk through the objects may cost, in bytes read: a few times all that there is, of which what the object
   *  streams open into counts only as far as programs pack them. */
  get workMost(): number {
    const { length } = this.b;
    return AGAIN_BYTES * 16 + 3 * (length + Math.min(this.inflated, INFLATED_A_BYTE * length));
  }

  // Looks for the marks of a file in what was opened.
  private lookFor(stm: number, bytes: Uint8Array): void {
    if (this.marks.has(stm) || this.budget.marks < 0) return;
    const found = marksIn(bytes, this.budget.marks);
    if (found === null) return;
    this.budget.marks -= found.length;
    if (this.budget.marks < 0) this.unseen.add("over-bound");
    this.marks.set(stm, new Marks(found));
  }

  /** Notes that what a part of a reading would have held together weighs too much, where a marker tells what is missing. */
  noteHeavy(): void {
    this.noteOnce(`over-bound:object_weight:${WEIGHT_MOST + 1}:${WEIGHT_MOST}`, false, "over-bound:object_weight");
  }

  // Says that a value was over a ceiling, and not read.
  private overValue(over: Over, textLost: boolean): void {
    const name = OVER[over];
    const max = getBound(name);
    const note = `over-bound:${name}:${max + 1}:${max}`;
    this.noteOnce(note, textLost, `over-bound:${name}`);
    if (textLost) this.losing.add(note);
    this.unseen.add("over-bound");
  }

  // The value at `at` of the file, `fence` being where the next object seems to begin. A header in a string or a comment
  // of the value is none: it is read on past that where it then ends as an object does.
  private valueAt(at: number, fence: number): WindowParse {
    const { b } = this;
    const r = parseWindow(b, at, 512, fence);
    if (r === null || "over" in r || r.open !== "text" || fence >= b.length) return r;
    if (this.budget.again < 0) {
      this.unseen.add("over-bound");
      return r;
    }
    const whole = parseWindow(b, at);
    const isRead = whole !== null && "value" in whole;
    this.budget.again -= isRead ? whole.len : Math.min(b.length - at, getBound("direct_object"));
    if (!isRead || whole.open) return r;
    if (isStream(whole.value)) return whole;
    const after = binaryString(b.subarray(at + whole.len, at + whole.len + 512));
    return after.startsWith("endobj", skipWhite(after, 0)) ? whole : r;
  }

  pageDict(pageIndex: number): PdfDictMap | null {
    if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex >= this.pageCount) return null;
    return this.dictOf({ t: "ref", n: this.pageOrder[pageIndex]!, g: 0 });
  }

  /** Every top-level `N G obj` placed, then the chain: as steps, each about SLICE_OBJECTS objects or SLICE_BYTES bytes.
   *  Each object is parsed no further than the next object's header, and the scan resumes after what it parsed, so no
   *  byte is parsed twice however many headers a file repeats. */
  *scanSteps(): Generator<void> {
    const b = this.b;
    let sliceAt = 0;
    let objects = 0;
    const objectsMax = getBound("objects");
    let fence = -1;
    // Where the object last read ends; what stands from there to the next is no object's.
    const signature = signatureIn(b);
    let done = signature?.index ?? 0;
    this.joined.before = startOf(b) < done;
    done += signature?.[0].length ?? 0;
    // Whether the object last read was left open, so that what follows may be its own.
    let isOpen = false;
    const lookBetween = (to: number, isLast = false): void => {
      // Nothing shorter than `%%EOF` and a byte can hold an end of a file with something after it.
      if (this.joined.after || to - done <= 5) return;
      const found = joinedIn(b.subarray(done, to), isLast, isOpen);
      if (found === "joined") this.joined.after = true;
      else if (found === "unplaced") this.unseen.add("unaccounted");
    };
    this.lookFor(-1, b);
    for (let j = b.indexOf(0x6a); j !== -1; j = b.indexOf(0x6a, j + 1)) {
      if (j - sliceAt >= SLICE_BYTES || objects >= SLICE_OBJECTS) {
        sliceAt = j;
        objects = 0;
        yield;
      }
      const h = headerEndingAt(b, j);
      if (!h) continue;
      const num = Number.parseInt(binaryString(b.subarray(h.numStart, h.numEnd)), 10);
      const bodyStart = j + 1;
      lookBetween(h.numStart);
      done = bodyStart;
      if (this.objs.size >= objectsMax && !this.objs.has(num)) {
        this.note(`over-bound:objects:${objectsMax + 1}:${objectsMax}`, true);
        done = b.length;
        break;
      }
      if (fence <= j) fence = nextHeaderStart(b, bodyStart);
      const r = this.valueAt(bodyStart, fence);
      isOpen = false;
      if (r && "over" in r) this.overValue(r.over, true);
      else if (r) {
        this.objs.put(
          num,
          bodyStart,
          r.len,
          -1,
          Number.parseInt(binaryString(b.subarray(h.genStart, h.genEnd)), 10),
          r.value,
        );
        // What a stream holds is its data, not objects: the scan resumes after it, and after any other value.
        const end = isStream(r.value) ? this.streamBodyEnd(r.value) : bodyStart + r.len;
        if (end > j) j = end - 1;
        // Of a stream with no end, or a value left open, where it stops can't be told, so an end of the file is looked
        // for in it too.
        isOpen = end === -1 || r.open !== undefined;
        done = !isOpen ? Math.max(end, bodyStart) : isStream(r.value) ? r.value.start : bodyStart;
      }
      objects++;
    }
    lookBetween(b.length, true);
    yield* this.xrefSteps();
  }

  private streamBodyEnd(st: PdfStream): number {
    const b = this.b;
    const len = st.dict.Length;
    if (typeof len === "number" && len >= 0 && st.start + len <= b.length) {
      if (startsAscii(b, skipWsBytes(b, st.start + len), "endstream")) return st.start + len;
    }
    return this.endstreamFrom(st.start);
  }

  // The first `endstream` at or after `start`, or -1: what one search went through isn't searched again.
  private endstreamFrom(start: number): number {
    const { from, at } = this.end;
    if (start >= from && (at === -1 || start <= at)) return at;
    this.end = { from: start, at: firstAscii(this.b, "endstream", start) };
    return this.end.at;
  }

  // Where the chain names an object's definition at an offset the scan did not keep, the chain's is used; a chain that
  // does not validate (no `startxref`, a link that does not read, an object not where it is named) is not used.
  private *xrefSteps(): Generator<void> {
    const b = this.b;
    const xr = new XrefReader(b);
    let secs: ReturnType<XrefReader["sections"]>;
    try {
      secs = xr.sections();
    } catch {
      secs = [];
    }
    const isWhole = xr.complete && secs.some((sec) => sec.trailer.Root);
    const fixes: [number, { gen: number; bodyStart: number }, { value: Obj; len: number }][] = [];
    let bad = false;
    let count = 0;
    // What the values read again weigh, all held until the index is known to be whole.
    let held = 0;
    try {
      const entries: [number, { gen: number; bodyStart: number }][] = [];
      xr.eachEntry((n, e, si) => {
        if (e.type === 0 || (si > 0 && !sameEntry(xr.lookup(n), e))) return;
        if (e.type === 2) {
          if (this.named.size < INDEX_RUNS_MAX) this.named.add(e.stm);
          else bad = true;
          return;
        }
        const h = objHeaderAt(b, e.off);
        if (!h || h.num !== n) {
          bad = true;
          this.misplaced.push(n);
          return;
        }
        // One where the scan passed over it, as in another's data, is read where the index places it.
        const row = this.objs.row(n);
        if (row < 0 || this.objs.stm[row] !== -1 || this.objs.p[row] !== h.bodyStart) entries.push([n, h]);
      });
      if (!isWhole) bad = true;
      entries.sort((a, b) => a[1].bodyStart - b[1].bodyStart);
      let fence = -1;
      for (const [n, h] of bad ? [] : entries) {
        if (++count % SLICE_OBJECTS === 0) yield;
        if (fence <= h.bodyStart) fence = nextHeaderStart(b, h.bodyStart);
        const r = this.valueAt(h.bodyStart, fence);
        if (r && "value" in r) {
          this.budget.again -= r.len;
          held += r.weight;
        }
        if (
          !r ||
          "over" in r ||
          this.budget.again < 0 ||
          held > WEIGHT_MOST ||
          this.objs.size + fixes.length >= getBound("objects")
        ) {
          bad = true;
          if (r) this.unseen.add("over-bound");
          break;
        }
        fixes.push([n, h, r]);
      }
    } catch {
      bad = true;
    }
    if (bad) {
      this.xrefLost();
      return;
    }
    for (const [n, h, r] of fixes) this.objs.put(n, h.bodyStart, r.len, -1, h.gen, r.value);
    this.xr = xr;
  }

  private xrefLost(): void {
    this.xr = null;
    if (!this.notes.includes("xref-reconstructed")) this.note("xref-reconstructed", false);
  }

  /** The newest trailer's entry `key`: through the chain when it validated, else the last trailer that has it. */
  trailerValue(key: string): Obj | undefined {
    if (this.xr) return this.xr.trailerValue(key);
    const ts = this.trailers();
    for (let i = ts.length - 1; i >= 0; i--) if (ts[i]![key] !== undefined) return ts[i]![key];
    return undefined;
  }

  resolve(v: unknown): Obj {
    this.objs.spendStep();
    let x = v as Obj | undefined;
    for (let seen = 0; isRef(x) && seen < REF_HOPS_MAX; seen++) x = this.objs.get(x.n);
    // A chain still a reference after REF_HOPS_MAX hops is a cycle: unresolvable.
    if (isRef(x)) return null;
    return x ?? null;
  }

  dictOf(v: unknown): PdfDictMap | null {
    return mapOf(this.resolve(v));
  }

  streamRawBytes(streamObj: PdfStream): Uint8Array | null {
    if (!isStream(streamObj) || !streamObj.dict || typeof streamObj.dict !== "object") return null;
    const b = this.b;
    const start = streamObj.start;
    if (!Number.isInteger(start) || start < 0 || start > b.length) return null;
    let end: number | null;
    const len = this.resolve(streamObj.dict.Length);
    if (typeof len === "number" && len >= 0 && start + len <= b.length) {
      end = start + len;
      let tail = Math.max(0, end - 2);
      while (tail <= end + 4 && !startsAscii(b, tail, "endstream")) tail++;
      if (tail > end + 4) end = this.scanEndstream(start);
    } else end = this.scanEndstream(start);
    if (end === null || end < start) return null;
    return b.subarray(start, end);
  }

  private scanEndstream(start: number): number | null {
    const idx = this.endstreamFrom(start);
    if (idx === -1) return null;
    let e = idx;
    if (this.b[e - 1] === 0x0a) e--;
    if (this.b[e - 1] === 0x0d) e--;
    return e;
  }

  async streamDecoded(streamObj: PdfStream, kind?: StreamKind): Promise<Uint8Array | null> {
    try {
      return (await this.decode(streamObj, kind)).data;
    } catch {
      return null;
    }
  }

  /** An embedded file's SHA-256 and length computed as it streams, never held, a slice at a time; `{ over }` past the embedded-file cap;
   *  undefined for a stream this does not take (an ASCII stage, a predictor, a filter other than one Flate, a decoder
   *  that refuses it), which the caller decodes whole. Never throws. */
  async streamDigest(
    streamObj: PdfStream,
    sl: Slicer | null,
  ): Promise<{ readonly sha: Sha256Hex; readonly bytes: number } | { readonly over: number } | undefined> {
    try {
      const raw = this.streamRawBytes(streamObj);
      if (!raw) return undefined;
      const bound = getBound("embedded_file");
      const deref = (v: Obj | undefined): Obj => this.resolve(v);
      const names = filterNames(deref, streamObj.dict);
      if (predictorOf(deref, streamObj.dict) !== null) return undefined;
      const hash = new Sha256();
      const hashed = async (bytes: Uint8Array): Promise<void> => {
        for (let at = 0; at < bytes.length; at += HASH_STEP) {
          const step = bytes.subarray(at, at + HASH_STEP);
          hash.update(step);
          if (sl) await sl.add(step.length / HASHED_A_UNIT);
        }
      };
      if (names.length === 0) {
        if (raw.length > bound) {
          this.overBound("embedded_file");
          return { over: raw.length };
        }
        await hashed(raw);
        return { sha: hash.hex(), bytes: raw.length };
      }
      if (names.length !== 1 || !isFlate(names[0]!)) return undefined;
      const got = await streamInflated(raw, bound, hashed);
      if (!got) return undefined;
      if ("over" in got) {
        this.overBound("embedded_file");
        return got;
      }
      return { sha: hash.hex(), bytes: got.total };
    } catch {
      return undefined;
    }
  }

  /** `streamDecoded` that says why it has no bytes; `cap` replaces the kind's ceiling (a page's streams share one).
   *  Never throws: a failure the reader did not foresee is a stream with no bytes. */
  async decode(streamObj: PdfStream, kind?: StreamKind, cap?: number): Promise<Decode> {
    try {
      return await this.decodeOrThrow(streamObj, kind, cap);
    } catch {
      return { data: null };
    }
  }

  private async decodeOrThrow(streamObj: PdfStream, kind?: StreamKind, cap?: number): Promise<Decode> {
    let raw = this.streamRawBytes(streamObj);
    if (!raw) return { data: null };
    this.objs.spend(DECODE_COST);
    const k = this.kindOf(streamObj, kind);
    if (k === "image") {
      const over = this.imageOverBound(streamObj);
      if (over) {
        // The page that shows it is marked.
        this.note(`stream-over-bound:${over}`, false);
        return { data: null };
      }
    }
    const sk: StreamKind = k === "image" ? "page_content" : k;
    const bound = cap ?? getBound(sk);
    // A stream is stopped the moment it passes the cap, so the size counted is at least the bound and one.
    const over = (size: number): Decode => {
      this.overBound(sk);
      return { data: null, over: { kind: sk, size: Math.max(size, bound + 1), bound } };
    };
    const names = filterNames((v) => this.resolve(v), streamObj.dict);
    // Bytes held as they stand are held to the same ceiling as bytes inflated.
    if (names.length === 0) return raw.length > bound ? over(raw.length) : { data: raw };
    this.objs.spendStream(raw.length * INFLATE_COST);
    const un = undoAscii(names, raw);
    if (!un || un.rest.length > 1 || !un.rest.every(isFlate)) return { data: null };
    raw = un.data;
    if (!un.rest.length) return raw.length > bound ? over(raw.length) : this.unpredictedGot(streamObj, raw);
    if (raw.length >= LARGE_RAW_BYTES) {
      const proved = inflateProved(raw, bound);
      if (proved) this.objs.spendStream(("over" in proved ? bound : proved.data.length) * INFLATE_COST);
      if (proved && "over" in proved) return over(proved.over);
      if (proved) return this.unpredictedGot(streamObj, proved.data);
    }
    // What is made of one that is then refused costs as much.
    const made = { bytes: 0 };
    const inflated = await inflate(raw, bound, made);
    this.objs.spendStream(made.bytes * INFLATE_COST);
    if (!inflated) return { data: null };
    if ("over" in inflated) return over(inflated.over);
    if (inflated.trailing > 0 && !this.trailingNoted.has(streamObj.start)) {
      this.trailingNoted.add(streamObj.start);
      this.note(`flate-trailing-bytes:${inflated.trailing}`, false);
    }
    return this.unpredictedGot(streamObj, inflated.data);
  }

  private unpredictedGot(streamObj: PdfStream, data: Uint8Array): Decode {
    const out = this.unpredicted(streamObj, data);
    return out ? { data: out } : { data: null };
  }

  // What a stream is for, which decides its cap: an image by its subtype, an object stream by its type; otherwise the
  // caller's kind, else a page's.
  private kindOf(streamObj: PdfStream, kind?: StreamKind): StreamKind | "image" {
    const d = streamObj.dict;
    if (nameIn(this.resolve(d.Subtype)) === "Image") return "image";
    const type = nameIn(this.resolve(d.Type));
    if (type === "ObjStm" || type === "XRef") return "object_stream";
    if (type === "EmbeddedFile") return "embedded_file";
    if (type === "CMap") return "cmap";
    return kind && STREAM_KINDS.includes(kind) ? kind : "page_content";
  }

  /** Notes that a stream of `kind` was over its ceiling, or over what all of them may take. */
  overBound(kind: StreamKind): void {
    const note = `stream-over-bound:${keyOf(kind)}`;
    // An object stream may have held a page. A page's own stream, or a font's map, leaves a marker on the page; an
    // attached file is no text of the document.
    if (!this.notes.includes(note)) this.note(note, kind === "object_stream");
  }

  // An image's declared size and row judged against the image ceilings before anything is allocated for it: the
  // ceiling's code when over one.
  private imageOverBound(streamObj: PdfStream): string | null {
    const d = streamObj.dict;
    const num = (v: Obj | undefined): number | null => {
      const x = this.resolve(v);
      return typeof x === "number" && Number.isFinite(x) ? x : null;
    };
    const w = num(d.Width);
    const h = num(d.Height);
    if (w === null || h === null || w < 0 || h < 0) return null;
    if (w * h > imagePixelsMax()) return "limit.image.pixels";
    const cs = this.resolve(d.ColorSpace);
    const cn = nameIn(cs);
    const comps =
      cn !== null
        ? (({ DeviceRGB: 3, RGB: 3, DeviceCMYK: 4, CMYK: 4 } as Record<string, number>)[cn] ?? 1)
        : isArr(cs)
          ? 4
          : 1;
    const bpc = num(d.BitsPerComponent) ?? 8;
    let columns = w;
    let colors = comps;
    let parms = this.resolve(d.DecodeParms) || this.resolve(d.DP);
    if (isArr(parms)) parms = this.resolve(parms.items[parms.items.length - 1]);
    const pm = parms !== null && typeof parms === "object" && parms.t === "dict" ? parms.map : null;
    if (pm) {
      columns = num(pm.Columns) ?? columns;
      colors = num(pm.Colors) ?? colors;
    }
    return Math.ceil((Math.max(columns, w) * Math.max(colors, comps) * bpc) / 8) > imageRowStrideMax()
      ? "limit.image.row_stride"
      : null;
  }

  // A PNG predictor undone; a TIFF predictor is not passed through as if un-predicted, so the stream is undecodable.
  private unpredicted(streamObj: PdfStream, data: Uint8Array): Uint8Array | null {
    const pred = predictorOf((v) => this.resolve(v), streamObj.dict);
    if (pred === "tiff") return null;
    return pred ? unpredict(data, pred) : data;
  }

  // A Flate or unfiltered stream decoded in one step and without notes, proved by its checksum; null for any other.
  private decodedSync(streamObj: PdfStream, expect?: number): Uint8Array | null {
    try {
      const raw = this.streamRawBytes(streamObj);
      if (!raw) return null;
      const names = filterNames((v) => this.resolve(v), streamObj.dict);
      const bound = getBound("object_stream");
      // An object stream held as it stands is held to its ceiling, as an inflated one is; past it, it is not read here
      // and the asynchronous decode states it.
      if (names.length === 0) return raw.length > bound ? null : raw;
      const un = undoAscii(names, raw);
      if (!un || un.rest.length > 1 || !un.rest.every(isFlate)) return null;
      if (!un.rest.length) return un.data.length > bound ? null : this.unpredicted(streamObj, un.data);
      const data = inflateChecked(un.data, bound, expect);
      return data ? this.unpredicted(streamObj, data) : null;
    } catch {
      return null;
    }
  }

  // Object stream `stm`'s decoded bytes, decoded again when it is not one of the few held.
  innerBytes(stm: number): Uint8Array | null {
    const held = this.inners.get(stm);
    if (held) {
      this.inners.delete(stm);
      this.inners.set(stm, held);
      return held;
    }
    let data = this.sticky.get(stm) ?? null;
    if (!data) {
      const st = stm < -1 ? this.objs.replacedAt(replacedStream(stm))?.v : this.objs.get(stm);
      data = isStream(st) ? this.decodedSync(st, this.innerLen.get(stm)) : null;
    }
    if (!data) return null;
    this.objs.spend(data.length * INFLATE_COST);
    // Room is made before the new one is held, so two large streams are never held at once.
    for (const [k, old] of this.inners) {
      if (this.known.innerBytesHeld + data.length <= INNER_CACHE_BYTES || !this.inners.size) break;
      this.inners.delete(k);
      this.known.innerBytesHeld -= old.length;
    }
    this.inners.set(stm, data);
    this.known.innerBytesHeld += data.length;
    return data;
  }

  /** Every object stream's objects placed. A top-level definition stands over a compressed one unless the chain names
   *  the compressed one; every compressed object the chain names must be in the stream it names, or the chain is not
   *  used and the missing objects are read the lenient way. */
  async loadObjectStreams(tick: (() => Promise<void>) | null = null): Promise<void> {
    await this.loadStreams(tick, null);
    await this.loadMissing(tick);
    // What the index names and none of it was found for: of an object stream, or of an object, nobody can say what.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const isKnown = (stm: number): boolean => this.opened.has(stm) || this.undecodedStreams.has(stm);
    if (![...this.named].every(isKnown) || !this.misplaced.every((n) => this.objs.has(n)))
      this.unseen.add("unaccounted");
  }

  private async loadMissing(tick: (() => Promise<void>) | null): Promise<void> {
    const xr = this.xr;
    if (!xr) return;
    const missing = new Set<number>();
    xr.eachEntry((n, e, si) => {
      if (e.type !== 2) return;
      if (si > 0 && !sameEntry(xr.lookup(n), e)) return;
      // An object in a stream that could not be decoded is lost to that, already noted, and says nothing of the chain.
      if (this.undecodedStreams.has(e.stm)) return;
      const row = this.objs.row(n);
      if (missing.size < getBound("objects") && (row < 0 || this.objs.stm[row] !== e.stm)) missing.add(n);
    });
    if (missing.size) {
      // Another object of its number, as an earlier saving's, is not the one that is named.
      this.unseen.add("unaccounted");
      this.xrefLost();
      await this.loadStreams(tick, missing);
      for (const n of missing) this.misplaced.push(n);
    }
  }

  private async loadStreams(tick: (() => Promise<void>) | null, only: Set<number> | null): Promise<void> {
    const streams = this.objs.objectStreams();
    const known = new Set(streams);
    for (const n of this.named) {
      const row = this.objs.row(n);
      if (row >= 0 && this.objs.stm[row] === -1 && !known.has(n)) streams.push(n);
    }
    const at = (n: number): number => this.objs.p[this.objs.row(n)]!;
    streams.sort((a, b) => at(a) - at(b));
    const xr = only ? null : this.xr;
    const objectsMax = getBound("objects");
    // A stream that was itself replaced places no object; what it held is kept as replaced.
    if (!only) for (const i of this.objs.replacedObjectStreams) streams.push(replacedStream(i));
    let sinceTick = 0;
    for (const stm of streams) {
      if (tick && ++sinceTick >= SLICE_STREAMS) {
        sinceTick = 0;
        await tick();
      }
      const st = this.unlessSpent(() => (stm < 0 ? this.objs.replacedAt(replacedStream(stm))?.v : this.objs.get(stm)));
      if (!isStream(st)) continue;
      // What only names its type elsewhere may be of another.
      const { Type, First } = st.dict;
      if (
        !this.named.has(stm) &&
        First === undefined &&
        this.unlessSpent(() => nameIn(this.resolve(Type))) !== "ObjStm"
      )
        continue;
      if (this.budget.inflated < 0) {
        this.lostStream(stm);
        continue;
      }
      let proof: { len: number; fp: string } | null = null;
      {
        // The decoded bytes live in this block alone, so a second decode is never held beside them.
        let data = this.decodedSync(st);
        const checked = data !== null;
        if (!checked) data = await this.streamDecoded(st);
        if (!data) {
          this.lostStream(stm);
          continue;
        }
        if (!only) {
          this.budget.inflated -= data.length;
          this.inflated += data.length;
        }
        const declared = this.unlessSpent(() => this.resolve(st.dict.N));
        const first = this.unlessSpent(() => this.resolve(st.dict.First));
        if (typeof declared !== "number" || typeof first !== "number") {
          this.lostStream(stm);
          continue;
        }
        this.opened.add(stm);
        this.lookFor(stm, data);
        // `/N` is the file's word; the pairs its header holds are what can be read, so a count past them costs nothing.
        const inner = data;
        const header = numbersIn(
          (i) => inner[i]!,
          Math.min(Math.trunc(first), data.length),
          2 * Math.min(declared, objectsMax),
        );
        const n = Math.max(0, Math.min(Math.floor(declared), Math.floor(header.length / 2)));
        const offs: number[] = [];
        for (let i = 0; i < n; i++) {
          const o = header[i * 2 + 1];
          if (Number.isFinite(header[i * 2]) && o !== undefined && Number.isFinite(o)) offs.push(first + o);
        }
        // What it counts and its header doesn't place is lost.
        if (!only && offs.length < Math.floor(declared)) this.lostStream(stm);
        offs.sort((a, b) => a - b);
        const bytes = data;
        // Each object is first read from a window that ends where the next begins.
        const nextAbove = (p: number): number => {
          let lo = 0;
          let hi = offs.length;
          while (lo < hi) {
            const m = (lo + hi) >> 1;
            if (offs[m]! <= p) lo = m + 1;
            else hi = m;
          }
          return lo < offs.length ? offs[lo]! : bytes.length;
        };
        let isRead = false;
        // Objects that share their bytes are read as often as they are named, up to this.
        let left = AGAIN_BYTES + 4 * bytes.length;
        for (let i = 0; i < n; i++) {
          if (tick && i && i % SLICE_OBJECTS === 0) await tick();
          const objNum = header[i * 2];
          const off = header[i * 2 + 1];
          if (objNum === undefined || off === undefined || !Number.isFinite(objNum) || !Number.isFinite(off)) continue;
          if (only && !only.has(objNum)) continue;
          const row = this.objs.row(objNum);
          const ent = xr ? xr.lookup(objNum) : null;
          // The chain places the object, or the file's own order decides: a top-level definition stands, and of two
          // object streams' the later one's.
          const isStanding =
            stm < 0 ? false : ent ? ent.type === 2 && ent.stm === stm : row < 0 || this.objs.stm[row]! >= 0;
          // Objects in streams are held to the same ceiling as top-level ones.
          if (isStanding && row < 0 && this.objs.size >= objectsMax) {
            this.noteOnce(`over-bound:objects:${objectsMax + 1}:${objectsMax}`, true, "over-bound:objects");
            break;
          }
          const p = first + off;
          const room = nextAbove(p) - p + 16;
          const r = parseWindow(bytes, p, room);
          left -= Math.max(Math.min(room, bytes.length - p), r && "value" in r ? r.len : 0);
          if (left < 0) {
            this.unseen.add("over-bound");
            this.lostStream(stm);
            break;
          }
          if (r === null) this.unseen.add("unaccounted");
          else if ("over" in r) this.overValue(r.over, isStanding);
          else if (isStanding) {
            this.objs.put(objNum, Math.trunc(p), r.len, stm, 0, r.value);
            isRead = true;
          } else if (this.objs.lose(objNum, Math.trunc(p), r.len, stm, r.value)) isRead = true;
        }
        // Any object of it may be asked for again.
        if (isRead) {
          this.innerLen.set(stm, bytes.length);
          // A stream the checksum proved is read again the same way; one the platform read is decoded again and
          // compared when small, and kept as first decoded when not.
          if (!checked) {
            if (bytes.length <= INNER_CHECK_BYTES) proof = { len: bytes.length, fp: fingerprint(bytes) };
            else this.sticky.set(stm, bytes);
          }
        }
      }
      if (proof) {
        const again = this.decodedSync(st, proof.len);
        if (!again || again.length !== proof.len || fingerprint(again) !== proof.fp) {
          const first = await this.streamDecoded(st);
          if (first) this.sticky.set(stm, first);
        }
      }
    }
  }

  // What `fn` gives, or null where the bound on the work ends it.
  private unlessSpent<T>(fn: () => T): T | null {
    try {
      return fn();
    } catch (e) {
      if (e !== WORK_SPENT) throw e;
      return null;
    }
  }

  /** Begins one part of the opening, held to what a part of a reading may cost. */
  beginPart(): void {
    this.objs.left = this.readingMost;
    this.objs.streamsLeft = this.streamsMost;
  }

  /** Ends it, and says so where it ended at that bound: objects, or pages, may be lost for it. */
  endPart(): void {
    if (this.objs.isSpent) {
      this.noteSpent(true);
      this.unseen.add("over-bound");
    }
    this.objs.left = Number.POSITIVE_INFINITY;
    this.objs.streamsLeft = Number.POSITIVE_INFINITY;
  }

  // Says that what an object stream holds is lost, or what one held that was replaced.
  private lostStream(stm: number): void {
    this.note("objstm-undecodable", stm >= 0);
    this.undecodedStreams.add(stm);
  }

  /** The catalog the newest trailer's `/Root` names (the first `/Type /Catalog` only when none is named), its page
   *  tree walked in order; every `/Type /Page` by object number when the walk finds none. As steps. */
  *pageIndexSteps(): Generator<void> {
    let root: PdfDictMap | null = null;
    const named = this.trailerValue("Root");
    if (isRef(named)) {
      this.objs.pin(named.n);
      root = mapOf(this.objs.get(named.n));
    }
    if (!root) {
      const cat = this.objs.nums(1, "Catalog")[0];
      if (cat !== undefined) {
        this.objs.pin(cat);
        root = mapOf(this.objs.get(cat));
      }
    }
    this.root = root;
    let visited = 0;
    // Whether the tree names a page, or pages, that were not found.
    let lost = false;
    const treeMax = getBound("tree_depth");
    const self = this;
    const walkRef = function* (num: number, seen: Set<number>, depth: number, above: number): Generator<void> {
      if (++visited % SLICE_OBJECTS === 0) yield;
      const map = self.dictOf({ t: "ref", n: num, g: 0 });
      if (!map) {
        lost = true;
        return;
      }
      const type = nameIn(map.Type);
      if (type === "Page") {
        self.registerPage(num);
        return;
      }
      const kids = self.resolve(map.Kids);
      if (isArr(kids)) {
        if (depth >= treeMax) {
          self.noteOnce(`over-bound:tree_depth:${depth + 1}:${treeMax}`, true, "over-bound:tree_depth");
          return;
        }
        // The nodes that lead to a page are held together.
        const held = above + weightOf({ t: "dict", map });
        if (held > WEIGHT_MOST) {
          self.overValue("weight", true);
          return;
        }
        for (const kid of kids.items) {
          self.objs.spendStep();
          if (!isRef(kid)) lost = true;
          else if (!seen.has(kid.n)) {
            seen.add(kid.n);
            yield* walkRef(kid.n, seen, depth + 1, held);
          }
        }
      } else if (type === "Pages") lost = true;
      else {
        // A `/Kids` entry with no `/Kids` of its own is a page, whether or not it states `/Type /Page`.
        self.registerPage(num);
      }
    };
    const pages = root?.Pages;
    if (isRef(pages))
      try {
        yield* walkRef(pages.n, new Set([pages.n]), 0, 0);
      } catch (e) {
        if (e !== WORK_SPENT) throw e;
        lost = true;
      }
    let fallback = false;
    if (this.pageIndexByObj.size === 0) {
      const all = this.objs.nums(3, "Page").sort((a, b) => a - b);
      all.forEach((num, i) => this.pageIndexByObj.set(num, i));
      this.pageCount = all.length;
      this.pageOrder = all;
      if (all.length) {
        this.note("page-order-by-object-number", false);
        fallback = true;
      }
    }
    const declared = this.unlessSpent(() => this.resolve(root ? this.dictOf(root.Pages)?.Count : null));
    const counted = typeof declared === "number" && Number.isInteger(declared) ? declared : null;
    const missing = Math.max(0, (counted ?? 0) - this.pageCount);
    if (missing > 0) {
      this.note("structure-reconstructed", true);
      this.note(`pages-missing:${missing}:${counted}`, true);
    } else if ((fallback && this.notes.includes("xref-reconstructed")) || (lost && counted === null))
      // Without a count nothing else tells of a page that was not found.
      this.note("structure-reconstructed", true);
  }

  private registerPage(num: number): void {
    if (this.pageIndexByObj.has(num)) return;
    this.pageIndexByObj.set(num, this.pageIndexByObj.size);
    this.pageCount = this.pageIndexByObj.size;
    this.pageOrder.push(num);
  }

  /** Whether the file carries the standard security handler's dictionary (a `/Filter /Standard` beside a numeric
   *  `/R`, which the standard keeps unencrypted), or the newest trailer an `/Encrypt` entry. */
  isEncrypted(): boolean {
    if (this.known.encrypted !== undefined) return this.known.encrypted;
    let enc = false;
    const doc = this.within();
    const isHandler = (num: number): boolean => {
      const map = mapOf(doc.objs.peek(num));
      return map !== null && typeof doc.resolve(map.R) === "number";
    };
    if (this.unlessSpent(() => (enc = this.objs.standard().some(isHandler))) === null) this.unseen.add("over-bound");
    if (!enc) {
      const e = this.trailerValue("Encrypt");
      if (e !== undefined && e !== null) enc = true;
    }
    this.known.encrypted = enc;
    return enc;
  }

  /** The document information dictionary: the last trailer's `/Info` that resolves, classic or a cross-reference
   *  stream's, an earlier one when the last dangles; null for none. */
  infoDict(): PdfDictMap | null {
    if (this.known.info !== undefined) return this.known.info;
    const cands = this.trailers()
      .map((map) => map.Info)
      .filter((v) => v !== undefined && v !== null);
    for (let i = cands.length - 1; i >= 0; i--) {
      const map = isRef(cands[i]) ? this.dictOf(cands[i]) : null;
      if (map) {
        this.known.info = map;
        return map;
      }
    }
    this.known.infoLost = cands.some((v) => this.resolve(v) !== null || this.unread(v));
    this.known.info = null;
    return null;
  }

  /** Whether a trailer names an `/Info` and none could be read: a value that is not a reference to a dictionary, or an
   *  object the reader lost. A reference to an object the file does not have is no `/Info`, as the standard reads it. */
  infoUnreadable(): boolean {
    return this.infoDict() === null && this.known.infoLost;
  }

  /** Whether a value is a reference to an object the reader did not place, in a file some of whose objects it could not
   *  place (past a ceiling, or in an object stream it could not decode): the object may be there, unread. */
  unread(v: Obj | undefined): boolean {
    return (
      isRef(v) &&
      !this.objs.has(v.n) &&
      this.notes.some(
        (n) =>
          n === "objstm-undecodable" ||
          ["direct_object", "object_weight", "objects"].some((name) => n.startsWith(`over-bound:${name}`)),
      )
    );
  }

  /** Whether a value names an object that is not there, or never ends in one: the file says that something stands there,
   *  and what is not known. An object that is there and is `null` says that nothing does. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  dangles(v: Obj | undefined): boolean {
    let x = v;
    for (let hops = 0; isRef(x) && hops < REF_HOPS_MAX; hops++) {
      if (!this.objs.has(x.n)) return true;
      x = this.objs.get(x.n);
    }
    return isRef(x);
  }

  /** Whether a value that was to be of one kind, and is `found`, is there and not of that kind: neither absent nor
   *  `null`. */
  isLost(v: Obj | undefined, found: Obj): boolean {
    return found !== null || this.dangles(v);
  }

  /** Every trailer dictionary in file order: each classic `trailer << … >>` and each `/Type /XRef` stream's own. */
  trailers(): PdfDictMap[] {
    const cands: [number, PdfDictMap][] = this.classicTrailers().map(({ at, map }) => [at, map]);
    let left = WEIGHT_MOST;
    for (const num of this.objs.nums(2, "XRef")) {
      const v = this.objs.peek(num);
      if (!isStream(v)) continue;
      left -= weightOf(v);
      if (left < 0) {
        this.overValue("weight", true);
        break;
      }
      cands.push([v.start, v.dict]);
    }
    return cands.sort((a, b) => a[0] - b[0]).map((c) => c[1]);
  }

  /** Each `trailer << … >>` in file order: where its dictionary's bytes stand, and what it is. */
  classicTrailers(): { readonly at: number; readonly len: number; readonly map: PdfDictMap }[] {
    const found: { at: number; len: number; map: PdfDictMap }[] = [];
    const b = this.b;
    // They are all held together.
    let left = WEIGHT_MOST;
    // Each is parsed no further than the next `trailer`, so a file of unclosed ones costs its length once.
    for (let t = firstAscii(b, "trailer", 0); t !== -1; ) {
      const next = firstAscii(b, "trailer", t + 1);
      if (isWordByte(b[t - 1]) || isWordByte(b[t + 7])) {
        t = next;
        continue;
      }
      const r = parseWindow(b, t + 7, 512, next === -1 ? b.length : next);
      // Another value that follows the word, in a text say, is let go, and takes no room of a trailer's.
      if (r && "value" in r && isDict(r.value)) left -= r.weight;
      const isDictionary = startsAscii(b, skipWsBytes(b, t + 7), "<<");
      if (r && isDictionary && ("over" in r || left < 0)) this.overValue("over" in r ? r.over : "weight", true);
      if (left < 0) break;
      if (r && "value" in r && isDict(r.value)) found.push({ at: t + 7, len: r.len, map: r.value.map });
      t = next;
    }
    return found;
  }

  /** Where the data of a stream begins and ends in the file; nowhere for one with no end. */
  dataOf(stream: PdfStream): readonly number[] {
    const raw = this.streamRawBytes(stream);
    return raw ? [stream.start, stream.start + raw.length] : [];
  }

  /** The same of the object whose header is the last one before `place`; nowhere where that is no stream, or no object
   *  that was read. */
  dataBefore(place: number): readonly number[] {
    const { b } = this;
    let j = place;
    let h: ReturnType<typeof headerEndingAt> = null;
    while (h === null && j > 0) {
      const at = b.lastIndexOf(0x6a, j - 1);
      this.objs.spend(j - at);
      j = at;
      h = headerEndingAt(b, j);
    }
    if (h === null) return [];
    const num = Number.parseInt(binaryString(b.subarray(h.numStart, h.numEnd)), 10);
    const r = this.objs.isPlaced(num, j + 1) ? parseWindow(b, j + 1) : null;
    return r && "value" in r && isStream(r.value) ? this.dataOf(r.value) : [];
  }

  /** The numbers of the objects there are that `from` leads to, in the order they are come to; `onLost` is told of each
   *  reference to one that isn't there or is nothing, and `onFound` of the others' values. No value is held. */
  reachedFrom(from: Obj, onFound: (num: number, value: Obj) => void, onLost: (num: number, gen: number) => void): void {
    const queue: number[] = [];
    const gens: number[] = [];
    const queued = new Uint8Array(this.objs.size);
    // Iterative, so a deep or cyclic file cannot exhaust the stack.
    const refsIn = (v: Obj | undefined): void => {
      for (const stack: (Obj | undefined)[] = [v]; stack.length; ) {
        const x = stack.pop();
        if (x === null || x === undefined || typeof x !== "object") continue;
        if (x.t === "ref") {
          const row = this.objs.row(x.n);
          if (row < 0) onLost(x.n, x.g);
          else if (!queued[row]) {
            queued[row] = 1;
            queue.push(x.n);
            gens.push(x.g);
          }
        } else if (x.t === "arr") for (const it of x.items) stack.push(it);
        else if (x.t === "dict" || x.t === "stream")
          for (const it of Object.values(x.t === "dict" ? x.map : x.dict)) stack.push(it);
      }
    };
    refsIn(from);
    for (let i = 0; i < queue.length; i++) {
      const n = queue[i]!;
      const value = this.resolve({ t: "ref", n, g: gens[i]! });
      if (value === null) onLost(n, gens[i]!);
      else onFound(n, value);
      // A cycle of bare references still names its members.
      refsIn(this.objs.get(n));
    }
  }

  /** Lets go of what was parsed and decoded and is kept to be asked for again: it is then read anew. */
  release(): void {
    this.objs.release();
    this.inners.clear();
    this.known.innerBytesHeld = 0;
  }

  objects(): PdfObjects | null {
    try {
      const trailers = this.trailers();
      const trailer = trailers[trailers.length - 1];
      if (!trailer) return null;
      const objects: { num: number; gen: number; value: PdfValue | PdfStream }[] = [];
      const missing = new Map<number, { num: number; gen: number }>();
      this.reachedFrom(
        { t: "dict", map: trailer },
        (num, value) => objects.push({ num, gen: this.objs.gen(num) ?? 0, value }),
        (num, gen) => missing.has(num) || missing.set(num, { num, gen }),
      );
      return {
        trailer,
        objects: objects.sort((a, b) => a.num - b.num),
        unresolved: [...missing.values()].sort((a, b) => a.num - b.num),
      };
    } catch {
      return null;
    }
  }
}

/** The same steps, held to what a walk through every object may cost; what `onSpent` gives where that is spent. */
export function* boundedSteps<T>(doc: PdfDoc, steps: Generator<void, T>, onSpent: () => T): Generator<void, T> {
  let left = doc.workMost;
  for (;;) {
    const outer = doc.objs.left;
    doc.objs.left = left;
    let r: IteratorResult<void, T>;
    try {
      r = steps.next();
    } catch (e) {
      if (e !== WORK_SPENT) throw e;
      return onSpent();
    } finally {
      left = doc.objs.left;
      doc.objs.left = outer;
    }
    if (r.done) return r.value;
    yield;
  }
}

/** The whole open of `bytes`: the scan, the object streams and the page index. */
export async function loadPdf(bytes: Uint8Array): Promise<PdfDoc> {
  const doc = new PdfDoc(bytes);
  for (const _ of doc.scanSteps());
  doc.beginPart();
  await doc.loadObjectStreams();
  doc.endPart();
  doc.beginPart();
  for (const _ of doc.pageIndexSteps());
  doc.endPart();
  return doc;
}

/** The whole open, awaiting `yieldNow` between its phases and between the slices within each. */
export async function loadPdfYielding(bytes: Uint8Array, yieldNow: () => unknown): Promise<PdfDoc> {
  const tick = tickOf(yieldNow);
  const doc = new PdfDoc(bytes);
  for (const _ of doc.scanSteps()) await tick();
  await tick();
  doc.beginPart();
  await doc.loadObjectStreams(tick);
  doc.endPart();
  await tick();
  doc.beginPart();
  for (const _ of doc.pageIndexSteps()) await tick();
  doc.endPart();
  await tick();
  return doc;
}

/** Opens a PDF, or null for bytes that are not one. */
export async function openPdf(bytes: unknown): Promise<PdfDocument | null> {
  try {
    if (!(bytes instanceof Uint8Array) || pdfVersion(bytes) === null) return null;
    return await loadPdf(bytes);
  } catch {
    return null;
  }
}

/** The reader's own document behind a contract `PdfDocument`, or null for one it did not open. */
export const own = (doc: unknown): PdfDoc | null => (doc instanceof PdfDoc ? doc : null);
