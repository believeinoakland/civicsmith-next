// The files a document holds in it, wherever they are named: each stream that a file specification embeds, whatever
// object the specification stands in, each stream that calls itself an embedded file, and those of an earlier saving
// that a later one replaced. Only dictionaries are read; no stream is decoded. And whether bytes that are no part of
// the PDF stand after an end of it.

import type { LinkWhy, PdfDictMap, PdfStream } from "../contract.ts";
import { getBound, REF_HOPS_MAX } from "./bounds.ts";
import { binaryString, firstAscii, skipWsBytes, startsAscii } from "./bytes.ts";
import { type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { isArr, isRef, isStr, isStream, mapOf, nameIn, type Obj } from "./values.ts";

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

type Named = Pick<FileWithin, "name" | "at" | "stream">;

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

/** The files a specification embeds by `key`, `/EF` its own and `/RF` those that go with it, in their order. */
export function filesOf(doc: PdfDoc, spec: PdfDictMap, key: "EF" | "RF"): readonly Named[] {
  const found: Named[] = [];
  const held = plainDict(doc.resolve(spec[key]));
  const add = (v: Obj | undefined, name: string | null): void => {
    const one = streamAt(doc, v);
    if (one !== null) found.push({ ...one, name });
  };
  if (held === null) {
    if (doc.dangles(spec[key])) add(spec[key], embeddedName(doc, spec, null));
    return found;
  }
  for (const k of EF_KEYS) {
    if (key === "EF") add(held[k], embeddedName(doc, spec, null));
    else {
      const pairs = doc.resolve(held[k]);
      if (isArr(pairs))
        for (let i = 0; i + 1 < pairs.items.length; i += 2) add(pairs.items[i + 1], textIn(doc, pairs.items[i]));
    }
  }
  return found;
}

/** The stream by which the list of files, or an annotation, tells the file of a specification: its first. */
const firstOf = (doc: PdfDoc, spec: Obj | undefined): number | null => {
  const map = doc.dictOf(spec);
  return (map && filesOf(doc, map, "EF")[0]?.at) ?? null;
};

/** The first stream of the file that an annotation attaches; null where it is of another kind, or names none. */
export const attachedBy = (doc: PdfDoc, annotation: PdfDictMap): number | null =>
  nameOfIn(doc, annotation.Subtype) === "FileAttachment" ? firstOf(doc, annotation.FS) : null;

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

const isEmbedded = (v: Obj | undefined): v is PdfStream => isStream(v) && nameIn(v.dict.Type) === "EmbeddedFile";

/** Whether a value is an embedded file, or names one, by its keys alone. */
export function tellsFile(v: Obj): boolean {
  let tells = isEmbedded(v);
  walkDicts(v, (map) => {
    if ("EF" in map || "RF" in map) tells = true;
  });
  return tells;
}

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
      const at = firstOf(doc, pairs.items[i]);
      if (at !== null) listed.add(at);
    }
  }
  const all = new Map<number, FileWithin>();
  const add = (file: FileWithin): void => {
    if (!all.has(file.at)) all.set(file.at, file);
  };
  const seeSpecs = (object: number, v: Obj | undefined, see: (file: FileWithin) => void): boolean =>
    walkDicts(v, (map) => {
      for (const key of ["EF", "RF"] as const)
        if (key in map) for (const one of filesOf(doc, map, key)) see({ object, key, ...one });
    });
  let isCut = false;
  for (const num of [...doc.objs.keys()].sort((a, b) => a - b)) {
    if (++visited % SLICE_OBJECTS === 0) yield;
    const v = doc.objs.peek(num);
    if (!seeSpecs(num, v, add)) isCut = true;
    walkDicts(v, (map) => {
      const at = attachedBy(doc, map);
      if (at !== null) annotated.add(at);
    });
  }
  for (const num of doc.objs.nums(2, "EmbeddedFile")) {
    if (++visited % SLICE_OBJECTS === 0) yield;
    const v = doc.objs.peek(num);
    if (isStream(v)) add({ object: num, key: "Type", name: null, at: num, stream: v });
  }
  for (const { num, p, w, stm } of doc.objs.replaced) {
    if (++visited % SLICE_OBJECTS === 0) yield;
    // The file's index may have put it back.
    if (doc.objs.isAt(num, p, stm)) continue;
    const v = doc.objs.parseAt(p, w, stm);
    if (isEmbedded(v)) add({ object: num, key: "Type", name: null, at: -1 - v.start, stream: v });
    // Where the stream it names was replaced too, which of the two is the specification's can't be told.
    // canon:8ghvb1 — Undetermined is a first-class answer
    seeSpecs(num, v, (file) =>
      add(doc.objs.hadStream(file.at) ? { ...file, stream: "embedded-filespec-unresolved" } : file),
    );
  }
  doc.filesWithin = { all, listNodes, listed, annotated, isCut };
  return doc.filesWithin;
}

// ---- bytes that are no part of the PDF ----

/** A comment longer than any program writes is not taken for one. */
const COMMENT_MAX = 255;
/** What of a PDF may follow an end of it, before the next: a later saving's index, or the rest of a stream whose data
 *  is a PDF. An object after one bounds the bytes looked through. */
const GOES_ON = ["xref", "trailer", "startxref", "endstream", "endobj"];

/** Where the first end of a saving in `b` from `from` on is over: `startxref` with its figure, or `%%EOF`; -1 for none. */
function endAfter(b: Uint8Array, from: number): number {
  const eof = firstAscii(b, "%%EOF", from);
  const index = firstAscii(b, "startxref", from);
  if (index !== -1 && (eof === -1 || index < eof)) {
    const m = /^startxref\s+\d+/.exec(binaryString(b.subarray(index, index + 40)));
    if (m) return index + m[0].length;
  }
  return eof === -1 ? -1 : eof + 5;
}

/** Whether bytes that are no part of the PDF follow an end of it in `between`, all that stands between two of its
 *  objects or after the last. */
export function hasJoined(between: Uint8Array): boolean {
  for (let at = endAfter(between, 0); at !== -1; ) {
    at = skipWsBytes(between, at);
    if (at >= between.length) return false;
    if (startsAscii(between, at, "%%EOF")) at += 5;
    else if (between[at] === 0x25 && !startsAscii(between, at, "%PDF-")) {
      const from = at;
      while (at < between.length && between[at] !== 0x0a && between[at] !== 0x0d) at++;
      if (at - from > COMMENT_MAX) return true;
    } else if (GOES_ON.some((word) => startsAscii(between, at, word))) at = endAfter(between, at);
    else return true;
  }
  return false;
}
