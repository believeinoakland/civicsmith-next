// The files a document holds in it, wherever they are named: each stream that a file specification embeds, whatever
// object the specification stands in, each stream that calls itself an embedded file, and those of an earlier saving
// that a later one replaced. Only dictionaries are read; none of those streams is decoded. And whether bytes that are
// no part of the PDF stand after an end of it.

import type { LinkWhy, PdfDictMap, PdfStream } from "../contract.ts";
import { getBound, REF_HOPS_MAX } from "./bounds.ts";
import { firstAscii, isWhitespace, skipWsBytes, startsAscii } from "./bytes.ts";
import { type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { isArr, isDict, isRef, isStr, isStream, mapOf, type Obj, parseWindow } from "./values.ts";

/** How deep the direct values of an object are walked. */
export const WALK_DEPTH = getBound("tree_depth");

/** The entries of `/EF`, in the order in which one is taken for the file. */
const EF_KEYS = ["F", "UF", "DOS", "Mac", "Unix"] as const;

/** A file in the document: the object that names it and by which key, its label, the number `at` that tells its stream
 *  from any other, and the stream, or why it can't be given. */
export interface FileWithin {
  readonly object: number;
  readonly key: "EF" | "RF" | "Type";
  readonly name: string | null;
  readonly at: number;
  readonly stream: PdfStream | Extract<LinkWhy, "embedded-stream-absent" | "embedded-filespec-unresolved">;
}

/** What the document holds: every file once, by `at`; the nodes of the catalog's list of files; the first stream of each
 *  file that list names, and of each that an attachment annotation does; and whether some values were nested too deep
 *  to be walked. */
export interface FilesWithin {
  readonly all: ReadonlyMap<number, FileWithin>;
  readonly listNodes: ReadonlySet<PdfDictMap>;
  readonly listed: ReadonlySet<number>;
  readonly annotated: ReadonlySet<number>;
  readonly isCut: boolean;
}

const textIn = (doc: PdfDoc, v: Obj | undefined): string | null => {
  const x = doc.resolve(v);
  return isStr(x) ? x.v : null;
};

/** An embedded file's filing label: the given one (an annotation's `/Contents`, a tree's key), else the
 *  specification's `/UF` or `/F`, else null. */
export const embeddedName = (doc: PdfDoc, spec: PdfDictMap | null, given: string | null): string | null =>
  given || (spec && (textIn(doc, spec.UF) || textIn(doc, spec.F))) || null;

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

// The catalog's `/Names /EmbeddedFiles` tree's nodes, by the identity of their dictionaries; the objects on it are
// pinned so every parse of one is the same value a walk meets.
function* listSteps(doc: PdfDoc): Generator<void, Set<PdfDictMap>> {
  const nodes = new Set<PdfDictMap>();
  const pinned = (v: Obj | undefined): Obj => {
    let x = v;
    for (let hops = 0; isRef(x) && hops < REF_HOPS_MAX; hops++) {
      doc.objs.pin(x.n);
      x = doc.objs.get(x.n);
    }
    return x === undefined || isRef(x) ? null : x;
  };
  const names = doc.root ? mapOf(pinned(doc.root.Names)) : null;
  let visited = 0;
  const visit = function* (v: Obj | undefined, depth: number): Generator<void> {
    if (++visited % SLICE_OBJECTS === 0) yield;
    const map = plainDict(pinned(v));
    if (map === null || depth > WALK_DEPTH || nodes.has(map)) return;
    nodes.add(map);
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
  private visited = 0;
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
  }

  add(at: number, stream: FileWithin["stream"], { object, key, name }: Namer): void {
    if (!this.all.has(at)) this.all.set(at, { object, key, name: name(), at, stream });
  }

  /** Follows both entries of a specification of object `object`. */
  *specification(object: number, map: PdfDictMap, stands: boolean): Generator<void> {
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
    if (++this.visited % SLICE_OBJECTS === 0) yield;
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
        if (++this.visited % SLICE_OBJECTS === 0) yield;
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
      if (++this.visited % SLICE_OBJECTS === 0) yield;
      const was = doc.objs.replacedAt(i)?.v;
      if (role === "file" && isStream(was)) this.add(replacedAs(was), was, namer);
      else if (isRef(was)) yield* this.follow(role, was, namer, false, hops + 1);
      else yield* this.into(role, was, namer, false);
    }
  }

  // Follows what a value holds itself.
  private *into(role: Role, v: Obj | undefined, namer: Namer, stands: boolean): Generator<void> {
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

/** What the document holds, found once, as steps of SLICE_OBJECTS objects. */
export function* filesWithinSteps(doc: PdfDoc): Generator<void, FilesWithin> {
  if (doc.filesWithin !== null) return doc.filesWithin;
  const listNodes = yield* listSteps(doc);
  const [listed, annotated] = [new Set<number>(), new Set<number>()];
  let visited = 0;
  for (const { Names } of listNodes) {
    const pairs = doc.resolve(Names);
    for (let i = 1; isArr(pairs) && i < pairs.items.length; i += 2) {
      if (++visited % SLICE_OBJECTS === 0) yield;
      const first = firstOf(doc, doc.dictOf(pairs.items[i]));
      if (first !== null) listed.add(first.at);
    }
  }
  const files = new Follower(doc);
  let isCut = doc.objs.isReplacedShort;
  const typed: { readonly num: number; readonly at: number; readonly v: PdfStream }[] = [];
  const seeValue = function* (num: number, v: Obj | undefined, stands: boolean): Generator<void> {
    if (isEmbedded(doc, v)) typed.push({ num, at: stands ? num : replacedAs(v), v });
    const specs: PdfDictMap[] = [];
    const isWhole = walkDicts(v, (map) => {
      if ("EF" in map || "RF" in map) specs.push(map);
      const at = stands ? attachedBy(doc, map) : null;
      if (at !== null) annotated.add(at);
    });
    if (!isWhole) isCut = true;
    for (const map of specs) yield* files.specification(num, map, stands);
  };
  for (const num of [...doc.objs.keys()].sort((a, b) => a - b)) {
    if (++visited % SLICE_OBJECTS === 0) yield;
    yield* seeValue(num, doc.objs.peek(num), true);
  }
  yield* files.earlier();
  for (let i = 0; i < doc.objs.replacedCount; i++) {
    if (++visited % SLICE_OBJECTS === 0) yield;
    const was = doc.objs.replacedAt(i);
    if (was !== null) yield* seeValue(was.num, was.v, false);
  }
  // One that a specification names has its label there.
  for (const { num, at, v } of typed) files.add(at, v, { object: num, key: "Type", name: () => null });
  doc.filesWithin = { all: files.all, listNodes, listed, annotated, isCut };
  return doc.filesWithin;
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

/** Whether bytes that are no part of the PDF follow an end of it in `between`, all that stands between two of its
 *  objects or after the last. An end is `startxref` or `%%EOF`, the first there is; every byte after it is read once. */
export function hasJoined(between: Uint8Array): boolean {
  const ends = [firstAscii(between, "startxref"), firstAscii(between, "%%EOF")].filter((at) => at !== -1);
  if (ends.length === 0) return false;
  for (let at = Math.min(...ends); at < between.length; at = skipWsBytes(between, at)) {
    const next = wordEnd(between, at);
    if (next === at) {
      if (between[at] !== 0x25 || startsAscii(between, at, "%PDF-")) return true;
      const from = at;
      while (at < between.length && between[at] !== 0x0a && between[at] !== 0x0d) at++;
      if (at - from > COMMENT_MAX) return true;
    } else at = next;
  }
  return false;
}
