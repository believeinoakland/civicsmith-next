// The files a document holds in it, wherever they are named: each stream that a file specification embeds, whatever
// object the specification stands in, each stream that calls itself an embedded file, and those of an earlier saving
// that a later one replaced. Only dictionaries are read; none of those streams is decoded. What could not be looked
// through is said: that a document holds no file is earned, where every mark of one that its bytes have stands in an
// object that was read. And whether bytes that are no part of the PDF stand after an end of it.

import type { LinkWhy, PdfDictMap, PdfStream } from "../contract.ts";
import { getBound, INFO_STRING_MAX, REF_HOPS_MAX } from "./bounds.ts";
import { firstAscii, isWhitespace, skipWsBytes, startsAscii } from "./bytes.ts";
import { boundedSteps, type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { isFilling } from "./filling.ts";
import { nameOfIn } from "./fonts.ts";
import { type Definition, LARGE_KEPT_BYTES, weightOf } from "./object-table.ts";
import { isArr, isDict, isRef, isStr, isStream, keptOf, mapOf, type Obj, parseWindow } from "./values.ts";

/** How deep the direct values of an object are walked. */
export const WALK_DEPTH = getBound("tree_depth");

/** How many specifications are held at once to be followed, and the longest value that is read a second time for its
 *  marks: far past what programs write. What is past either isn't looked through, and said so. */
const SPECS_MAX = 20_000;
/** What the nodes of the list of files, which are kept for good, may weigh together. */
const LIST_BYTES = LARGE_KEPT_BYTES;
const MARKED_MAX = 256 * 1024;

/** The entries of `/EF`, in the order in which one is taken for the file. */
const EF_KEYS = ["F", "UF", "DOS", "Mac", "Unix"] as const;

/** A file in the document: the object that names it, null for a trailer, and by which key, its label, the number `at`
 *  that tells its stream from any other, and the stream, or why it can't be given. */
export interface FileWithin {
  readonly object: number | null;
  readonly key: "EF" | "RF" | "Type";
  readonly name: string | null;
  readonly at: number;
  readonly stream: PdfStream | Extract<LinkWhy, "embedded-stream-absent" | "embedded-filespec-unresolved">;
}

/** What the document holds: every file once, by `at`; the nodes of the catalog's list of files; the first stream of each
 *  file that list names, and of each that an attachment annotation does. */
export interface FilesWithin {
  readonly all: ReadonlyMap<number, FileWithin>;
  readonly listNodes: ReadonlySet<PdfDictMap>;
  readonly listed: ReadonlySet<number>;
  readonly annotated: ReadonlySet<number>;
}

/** The text of a string; null for any other value. One that many name is read once. */
export function textIn(doc: PdfDoc, v: Obj | undefined): string | null {
  if (!isRef(v)) return isStr(v) ? v.v : null;
  let text = doc.texts.get(v.n);
  if (text === undefined) {
    const x = doc.resolve(v);
    text = isStr(x) ? x.v : null;
    doc.texts.set(v.n, text);
  }
  return text;
}

/** An embedded file's filing label: the given one (an annotation's `/Contents`, a tree's key), else the
 *  specification's `/UF` or `/F`, else null. One longer than an information string that is read is none. */
export function embeddedName(doc: PdfDoc, spec: PdfDictMap | null, given: string | null): string | null {
  const label = (text: string | null): string | null => (text !== null && text.length <= INFO_STRING_MAX ? text : null);
  return label(given) || (spec && (label(textIn(doc, spec.UF)) || label(textIn(doc, spec.F)))) || null;
}

/** The stream a reference leads to, or the object it names that isn't there; null for a value that names neither. */
function streamAt(doc: PdfDoc, v: Obj | undefined): Pick<FileWithin, "at" | "stream"> | null {
  let x = v;
  let at: number | null = null;
  for (let hops = 0; isRef(x) && hops < REF_HOPS_MAX; hops++) {
    at = x.n;
    x = doc.objs.get(at);
  }
  if (at === null) return null;
  return isStream(x) ? { at, stream: x } : doc.dangles(v) ? { at, stream: "embedded-stream-absent" } : null;
}

const plainDict = (v: Obj): PdfDictMap | null => (v !== null && typeof v === "object" && v.t === "dict" ? v.map : null);

/** The stream by which the list of files, or an annotation, tells the file of a specification: the first of its
 *  `/EF`. */
export function firstOf(doc: PdfDoc, spec: PdfDictMap | null): Pick<FileWithin, "at" | "stream"> | null {
  const held = plainDict(doc.resolve(spec?.EF));
  if (held === null) return streamAt(doc, spec?.EF);
  for (const key of EF_KEYS) {
    const one = streamAt(doc, held[key]);
    if (one !== null) return one;
  }
  return null;
}

/** The first stream of the file that an annotation attaches; null where it is of another kind, or names none. */
export const attachedBy = (doc: PdfDoc, annotation: PdfDictMap): number | null =>
  nameOfIn(doc, annotation.Subtype) === "FileAttachment" ? (firstOf(doc, doc.dictOf(annotation.FS))?.at ?? null) : null;

/** What a step of a walk costs beside the bytes that it reads, so that one list which many name is not gone through for
 *  each of them without end. */
const STEP_COST = 16;
/** Counts the steps of a walk against its bound; whether the thread is to be given back. */
function stepper(doc: PdfDoc): () => boolean {
  let n = 0;
  return () => {
    doc.objs.spend(STEP_COST);
    return ++n % SLICE_OBJECTS === 0;
  };
}

// The catalog's `/Names /EmbeddedFiles` tree's nodes, by the identity of their dictionaries; the objects on it are
// pinned so every parse of one is the same value a walk meets.
function* listSteps(doc: PdfDoc): Generator<void, Set<PdfDictMap>> {
  const nodes = new Set<PdfDictMap>();
  let left = LIST_BYTES;
  const pinned = (v: Obj | undefined): Obj => {
    let x = v;
    for (let hops = 0; isRef(x) && hops < REF_HOPS_MAX; hops++) {
      doc.objs.pin(x.n);
      x = doc.objs.get(x.n);
    }
    return x === undefined || isRef(x) ? null : x;
  };
  const names = doc.root ? mapOf(pinned(doc.root.Names)) : null;
  const step = stepper(doc);
  const visit = function* (v: Obj | undefined, depth: number): Generator<void> {
    if (step()) yield;
    const map = plainDict(pinned(v));
    if (map !== null && depth > WALK_DEPTH) doc.unseen.add("over-bound");
    if (map === null || depth > WALK_DEPTH || nodes.has(map)) return;
    nodes.add(map);
    left -= weightOf({ t: "dict", map });
    if (left < 0) {
      doc.unseen.add("over-bound");
      return;
    }
    const kids = doc.resolve(map.Kids);
    if (isArr(kids)) for (const kid of kids.items) yield* visit(kid, depth + 1);
  };
  if (names) yield* visit(names.EmbeddedFiles, 0);
  return nodes;
}

/** Calls `see` with every dictionary directly in a value, itself among them; false where some lie too deep. */
function walkDicts(v: Obj | undefined, see: (map: PdfDictMap) => void, depth = 0): boolean {
  if (v === null || v === undefined || typeof v !== "object") return true;
  const map = mapOf(v);
  if (map === null && !isArr(v)) return true;
  if (depth > WALK_DEPTH) return false;
  if (map) see(map);
  let isWhole = true;
  for (const one of map ? Object.values(map) : isArr(v) ? v.items : [])
    if (!walkDicts(one, see, depth + 1)) isWhole = false;
  return isWhole;
}

const isEmbedded = (doc: PdfDoc, v: Obj | undefined): v is PdfStream =>
  isStream(v) && nameOfIn(doc, v.dict.Type) === "EmbeddedFile";

/** What a value stands for where a specification leads to it: its `/EF`, its `/RF`, the names and streams of one entry
 *  of that, or a file. */
type Role = "EF" | "RF" | "pairs" | "file";
/** The specification's object and key, and the file's label, made only for a file not yet told. */
type Namer = Pick<FileWithin, "object" | "key"> & { readonly name: () => string | null };

/** Follows specifications to their streams. Each object is followed once in each role, however many name it, so the work
 *  grows with the file alone. What stands is followed first, and what a later saving replaced after it. */
class Follower {
  readonly all = new Map<number, FileWithin>();
  private readonly step: () => boolean;
  private readonly now = {
    EF: new Set<number>(),
    RF: new Set<number>(),
    pairs: new Set<number>(),
    file: new Set<number>(),
  };
  private readonly old = {
    EF: new Set<number>(),
    RF: new Set<number>(),
    pairs: new Set<number>(),
    file: new Set<number>(),
  };
  private readonly later: (readonly [Role, Obj, Namer])[] = [];
  private readonly doc: PdfDoc;
  constructor(doc: PdfDoc) {
    this.doc = doc;
    this.step = stepper(doc);
  }

  add(at: number, stream: FileWithin["stream"], { object, key, name }: Namer): void {
    if (!this.all.has(at)) this.all.set(at, { object, key, name: name(), at, stream });
  }

  /** Follows both entries of a specification of object `object`. */
  *specification(object: number | null, map: PdfDictMap, stands: boolean): Generator<void> {
    for (const key of ["EF", "RF"] as const)
      if (key in map)
        yield* this.follow(key, map[key], { object, key, name: () => embeddedName(this.doc, map, null) }, stands);
  }

  /** Follows what standing specifications name to the earlier definitions of the same objects. */
  *earlier(): Generator<void> {
    for (const [role, v, namer] of this.later) yield* this.follow(role, v, namer, false);
  }

  private *follow(role: Role, v: Obj | undefined, namer: Namer, stands: boolean, hops = 0): Generator<void> {
    const { doc } = this;
    if (this.step()) yield;
    if (!isRef(v)) return yield* this.into(role, v, namer, stands);
    const seen = (stands ? this.now : this.old)[role];
    if (seen.has(v.n) || hops >= REF_HOPS_MAX) return;
    seen.add(v.n);
    const replaced = doc.objs.replacedOf(v.n);
    const value = doc.objs.get(v.n);
    if (isStream(value) && role === "file") {
      // Where a stream of this number was replaced, and what names it too, which of the two was meant can't be told, but
      // where the one that stands calls itself a file.
      // canon:8ghvb1 — Undetermined is a first-class answer
      const isNamed = stands || isEmbedded(doc, value);
      let isKnown = true;
      for (let i = 0; !isNamed && isKnown && i < replaced.length; i++) {
        if (this.step()) yield;
        isKnown = !isStream(doc.objs.replacedAt(replaced[i]!)?.v);
      }
      this.add(v.n, isKnown ? value : "embedded-filespec-unresolved", namer);
    } else if (hops === 0 && doc.dangles(v)) {
      const gone = streamAt(doc, v);
      if (gone !== null) this.add(gone.at, gone.stream, namer);
    } else if (isRef(value)) yield* this.follow(role, value, namer, stands, hops + 1);
    else yield* this.into(role, value, namer, stands);
    if (replaced.length === 0) return;
    if (stands) {
      this.later.push([role, v, namer]);
      return;
    }
    for (const i of replaced) {
      if (this.step()) yield;
      const was = doc.objs.replacedAt(i)?.v;
      if (role === "file" && isStream(was)) this.add(replacedAs(was), was, namer);
      else if (isRef(was)) yield* this.follow(role, was, namer, false, hops + 1);
      else yield* this.into(role, was, namer, false);
    }
  }

  // Follows what a value holds itself.
  private *into(role: Role, v: Obj | undefined, namer: Namer, stands: boolean): Generator<void> {
    // One that leads to nothing of its kind names a file all the same, and which can't be told. A signature's list of
    // what it permits is named `/EF` too, and holds names alone.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const isKind = role === "pairs" ? isArr(v) : role !== "file" && (isDict(v) || (isArr(v) && !v.items.some(isRef)));
    if (!isKind && v !== undefined && v !== null) this.doc.unseen.add("unaccounted");
    if (role === "pairs") {
      if (!isArr(v)) return;
      for (let i = 0; i + 1 < v.items.length; i += 2) {
        const label = v.items[i];
        yield* this.follow("file", v.items[i + 1], { ...namer, name: () => textIn(this.doc, label) }, stands);
      }
      return;
    }
    const held = role === "file" || v === undefined ? null : plainDict(v);
    if (held !== null)
      for (const key of EF_KEYS) yield* this.follow(role === "EF" ? "file" : "pairs", held[key], namer, stands);
  }
}

/** The `at` of a stream that was replaced, which no object's number is. */
const replacedAs = (stream: PdfStream): number => -1 - stream.start;

/** What the document holds, found once, as steps of SLICE_OBJECTS objects, and held to a bound on the work. What could
 *  not be looked through is said in the document's `unseen`. */
export function* filesWithinSteps(doc: PdfDoc): Generator<void, FilesWithin> {
  if (doc.filesWithin !== null) return doc.filesWithin;
  const look = new Look(doc);
  doc.filesWithin = yield* boundedSteps(doc, look.steps(), () => {
    doc.unseen.add("over-bound");
    return look.found();
  });
  return doc.filesWithin;
}

/** What one value of an object names files by. */
interface Named {
  readonly num: number;
  readonly old: number;
  readonly specs: readonly PdfDictMap[];
  /** Itself, where it calls itself a file. */
  readonly stream: PdfStream | null;
}

/** One look through a document for the files in it. */
class Look {
  private readonly doc: PdfDoc;
  private readonly files: Follower;
  private readonly step: () => boolean;
  private listNodes: ReadonlySet<PdfDictMap> = new Set();
  private readonly listed = new Set<number>();
  private readonly annotated = new Set<number>();
  constructor(doc: PdfDoc) {
    this.doc = doc;
    this.files = new Follower(doc);
    this.step = stepper(doc);
  }

  found(): FilesWithin {
    const { files, listNodes, listed, annotated } = this;
    return { all: files.all, listNodes, listed, annotated };
  }

  *steps(): Generator<void, FilesWithin> {
    const { doc, files, step } = this;
    this.listNodes = yield* listSteps(doc);
    for (const { Names } of this.listNodes) {
      const pairs = doc.resolve(Names);
      for (let i = 1; isArr(pairs) && i < pairs.items.length; i += 2) {
        if (step()) yield;
        const first = firstOf(doc, doc.dictOf(pairs.items[i]));
        if (first !== null) this.listed.add(first.at);
      }
    }
    if (doc.objs.isReplacedShort) doc.unseen.add("over-bound");
    const [standing, replaced]: [Named[], Named[]] = [[], []];
    let held = 0;
    for (const one of doc.objs.definitions("files")) {
      if (step()) yield;
      const named = this.namedBy(one);
      if (named === null) continue;
      held += 1 + named.specs.length;
      if (held > SPECS_MAX) doc.unseen.add("over-bound");
      else (one.old < 0 ? standing : replaced).push(named);
    }
    // They are followed by their numbers, and those replaced in the order in which they were.
    standing.sort((a, b) => a.num - b.num);
    replaced.sort((a, b) => a.old - b.old);
    for (const { num, specs } of standing) for (const map of specs) yield* files.specification(num, map, true);
    for (const { map } of doc.classicTrailers())
      for (const spec of this.specsIn({ t: "dict", map }, true)) yield* files.specification(null, spec, true);
    yield* files.earlier();
    for (const { num, specs } of replaced) for (const map of specs) yield* files.specification(num, map, false);
    // One that a specification names has its label there.
    for (const { num, old, stream } of [...standing, ...replaced])
      if (stream) files.add(old < 0 ? num : replacedAs(stream), stream, { object: num, key: "Type", name: () => null });
    this.account();
    return this.found();
  }

  private namedBy({ num, p, w, stm, old, v }: Definition): Named | null {
    const { doc } = this;
    // It was read as the document was opened, and can't be now.
    if (v === undefined) {
      doc.unseen.add("over-bound");
      return null;
    }
    this.know(stm, p, w);
    const specs = this.specsIn(v, old < 0);
    const stream = isEmbedded(doc, v) ? v : null;
    return specs.length > 0 || stream !== null ? { num, old, specs, stream } : null;
  }

  private specsIn(v: Obj, stands: boolean): PdfDictMap[] {
    const { doc } = this;
    const specs: PdfDictMap[] = [];
    const isWhole = walkDicts(v, (map) => {
      if ("EF" in map || "RF" in map) specs.push(map);
      const at = stands ? attachedBy(doc, map) : null;
      if (at !== null) this.annotated.add(at);
    });
    if (!isWhole) doc.unseen.add("over-bound");
    return specs;
  }

  // Accounts for the marks of a file in the `w` bytes at `p` that the value read there has kept: none, where it was left
  // open, and none of a value whose key was stated again.
  private know(stm: number, p: number, w: number): void {
    const { doc } = this;
    const marks = doc.marks.get(stm);
    const bytes = marks?.isIn(p, p + w) ? (stm === -1 ? doc.b : doc.innerBytes(stm)) : null;
    if (!marks || bytes === null || w > MARKED_MAX) return;
    doc.objs.spend(w);
    const kept = keptOf(bytes, p, w);
    if (kept === null) return;
    marks.know(kept.spans);
    for (let i = 0; i < kept.dropped.length; i += 2) marks.know(kept.dropped.slice(i, i + 2), false);
  }

  // Whether every mark of a file that the bytes have was accounted for. What a stream holds is its data, and no object of
  // the document, but where an object begins in it that wasn't read; and what a file told holds is told with it.
  // canon:8ghvb1 — Undetermined is a first-class answer
  private account(): void {
    const { doc } = this;
    for (const { at, len } of doc.classicTrailers()) this.know(-1, at, len);
    const own = doc.marks.get(-1);
    if (own) {
      for (const { stream } of this.files.all.values()) if (typeof stream !== "string") own.know(doc.dataOf(stream));
      let end = 0;
      for (const place of own.unknown()) {
        if (place < end) continue;
        const [start = 0, stop = 0] = doc.dataBefore(place);
        const word = firstAscii(doc.b.subarray(0, stop), "obj", start);
        const data = [start, word === -1 ? stop : word];
        own.know(data);
        end = Math.max(end, data[1]!);
        if (place >= end) break;
      }
    }
    for (const marks of doc.marks.values()) if (marks.unknown().length > 0) doc.unseen.add("unaccounted");
  }
}

// ---- bytes that are no part of the PDF ----

/** A comment longer than any program writes is not taken for one. */
const COMMENT_MAX = 255;

/** Where what a PDF may hold after an end of it is over, at `at` of `b`: another end, a later saving's index, or what
 *  closes a stream whose data is a PDF; `at` itself for anything else. */
function wordEnd(b: Uint8Array, at: number): number {
  const past = (from: number, isIn: (c: number) => boolean): number => {
    let p = from;
    while (p < b.length && isIn(b[p]!)) p++;
    return p;
  };
  const isDigit = (c: number): boolean => c >= 0x30 && c <= 0x39;
  for (const word of ["%%EOF", "endstream", "endobj"]) if (startsAscii(b, at, word)) return at + word.length;
  if (startsAscii(b, at, "startxref")) return past(skipWsBytes(b, at + 9), isDigit);
  // The rows of a table are figures, each with `n` or `f`.
  if (startsAscii(b, at, "xref")) return past(at + 4, (c) => isDigit(c) || isWhitespace(c) || c === 0x6e || c === 0x66);
  if (startsAscii(b, at, "trailer")) {
    const r = parseWindow(b, at + 7);
    if (r !== null && "value" in r && isDict(r.value) && startsAscii(b, at + 7 + r.len - 2, ">>"))
      return at + 7 + r.len;
  }
  return at;
}

/** Fewer bytes than these, where a file breaks off, are what is left of its index. */
const CUT_SHORT = 16;

/** What stands in `between`, all the bytes between two objects of a file, or after the last (`isLast`): `joined` where
 *  bytes that are no part of the PDF follow an end of it, which is `startxref` or `%%EOF`, the first there is; and
 *  `unplaced` where some stand after the last object that are neither an object nor of an index, or where that object was
 *  left open (`isOpen`) and nothing says where it ends. Every byte is read once. */
export function joinedIn(between: Uint8Array, isLast: boolean, isOpen: boolean): "joined" | "unplaced" | null {
  const ends = [firstAscii(between, "startxref"), firstAscii(between, "%%EOF")].filter((at) => at !== -1);
  const end = ends.length > 0 ? Math.min(...ends) : between.length;
  if (!isLast && ends.length === 0) return null;
  let isPlaced = !(isLast && isOpen && ends.length === 0);
  for (let at = isLast && !isOpen ? skipWsBytes(between, 0) : end; at < between.length; at = skipWsBytes(between, at)) {
    const next = wordEnd(between, at);
    if (next !== at) {
      at = next;
      continue;
    }
    const from = at;
    if (between[at] === 0x25 && !startsAscii(between, at, "%PDF-"))
      while (at < between.length && between[at] !== 0x0a && between[at] !== 0x0d) at++;
    if (at > from && at - from <= COMMENT_MAX) continue;
    if (from >= end) {
      if (!isLast || !isFilling(between.subarray(from))) return "joined";
      break;
    }
    if (ends.length > 0 || between.length - from >= CUT_SHORT) isPlaced = false;
    at = end;
  }
  return isPlaced ? null : "unplaced";
}
