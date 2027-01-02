// A document's outbound links, in the partitions a captured page's links take: a URI action is deferred or refused by
// its scheme, a go-to or destination is an anchor on the page it resolves to, an embedded file is addressed by its
// content. A link that cannot be resolved is undetermined with the step that failed, never dropped or invented.

import type { AnchorText, LinkSource, LinkWhy, PdfDictMap, PdfLink, PdfStream, Rect, Sha256Hex } from "../contract.ts";
import { DEST_HOPS_MAX, getBound, RANGE_LINKS_MAX, WEIGHT_MOST } from "./bounds.ts";
import type { PdfDoc } from "./document.ts";
import { attachedBy, embeddedName, type FileWithin, filesWithinSteps, firstOf, textIn } from "./files.ts";
import { nameOfIn } from "./fonts.ts";
import { WORK_SPENT, weightOf } from "./object-table.ts";
import { sha256Hex } from "./sha256.ts";
import type { Placed, Slicer } from "./text.ts";
import { isArr, isRef, type Obj, WEIGHT } from "./values.ts";

type Unanchored<L> = L extends PdfLink ? Omit<L, "anchor"> : never;
/** A link before its anchor text is read. */
export type RawLink = Unanchored<PdfLink>;

type FileDigest = { readonly sha256: Sha256Hex; readonly bytes: number };

/** What one reading of links keeps: the thread's slices, null where nobody asked for any; the digest of each file it has
 *  met, null for one that cannot be decoded, so that a file many links name is hashed once; and the document's named
 *  destinations, read when a link first names one. */
export interface LinkReading {
  readonly sl: Slicer | null;
  readonly digests: Map<number, FileDigest | null>;
  named: ReadonlyMap<string, Obj> | null;
  /** How many more bytes of files are hashed. */
  left: number;
}

/** The bytes of files that one reading hashes, beside what a file of its length may hold: past them a file is told
 *  without its hash. */
const HASHED_BYTES = 128 * 1024 * 1024;
const HASHED_A_BYTE = 8;
/** The most places of a tree of names that are gone through, however often one list of it is named. */
const TREE_STEPS_MAX = 1 << 19;

/** Notes that links of the file may be missing which no link tells of. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const noteLinksUnread = (doc: PdfDoc): void => doc.noteOnce("links-unread", false);

export const linkReading = (doc: PdfDoc, sl: Slicer | null): LinkReading => ({
  sl,
  digests: new Map(),
  named: null,
  left: HASHED_BYTES + HASHED_A_BYTE * doc.b.length,
});

/** `http` and `https` are addresses the record may hold elsewhere, and so is a reference with no scheme; any other
 *  scheme (`mailto`, `javascript`, `tel`, `file`) is not carried. */
// canon:2c79mb — Every link is put in one of four partitions
function classifyUri(uri: string): "deferred" | "refused" {
  // The scheme is read as a browser reads it (the URL standard's basic parser): leading and trailing C0 controls and
  // spaces stripped and every tab and line break removed first, so `java\tscript:` is the scheme it opens as.
  const seen = uri.replace(/^[\u0000-\u0020]+|[\u0000-\u0020]+$/g, "").replace(/[\t\n\r]/g, "");
  const m = /^([a-zA-Z][a-zA-Z0-9+.-]*):/.exec(seen);
  const scheme = m ? m[1]!.toLowerCase() : null;
  if (scheme === "http" || scheme === "https") return "deferred";
  if (!scheme && seen) return "deferred";
  return "refused";
}

/** An annotation's `/Rect`, or null when absent or malformed. */
export function rectOf(doc: PdfDoc, map: PdfDictMap): Rect | null {
  const r = doc.resolve(map.Rect);
  if (isArr(r) && r.items.length === 4) {
    const nums = r.items.map((x) => doc.resolve(x));
    if (nums.every((n): n is number => typeof n === "number")) return nums as unknown as Rect;
  }
  return null;
}

type DestResult = { ok: true; page: number } | { ok: false; why: LinkWhy; dest?: string };

// A destination to a page index: a name or string looked up first, then an array whose first element is a page (a
// reference, or for a remote go-to a page number from zero).
async function resolveDestination(
  doc: PdfDoc,
  destIn: Obj | undefined,
  using: LinkReading,
  depth = 0,
): Promise<DestResult> {
  const dest = doc.resolve(destIn);
  if (dest === null || dest === undefined) return { ok: false, why: "dest-absent" };
  if (typeof dest === "object" && (dest.t === "name" || dest.t === "str")) {
    const found = await lookupNamedDest(doc, dest.v, using);
    if (found === null || depth >= DEST_HOPS_MAX) return { ok: false, why: "named-dest-unresolved", dest: dest.v };
    return resolveDestination(doc, found, using, depth + 1);
  }
  if (isArr(dest)) {
    const first = dest.items[0];
    if (first !== null && typeof first === "object" && first.t === "ref") {
      const page = doc.pageIndexByObj.get(first.n);
      return page !== undefined ? { ok: true, page } : { ok: false, why: "dest-page-not-in-tree" };
    }
    if (typeof first === "number") {
      return first >= 0 && first < doc.pageCount
        ? { ok: true, page: first }
        : { ok: false, why: "dest-page-out-of-range" };
    }
    return { ok: false, why: "dest-first-not-page" };
  }
  return { ok: false, why: "dest-shape-unknown" };
}

// A name in the catalog's `/Dests` dictionary or its `/Names /Dests` tree; a named destination is often `<< /D [ … ] >>`.
async function lookupNamedDest(doc: PdfDoc, name: string, using: LinkReading): Promise<Obj | null> {
  const root = doc.root;
  if (!root) return null;
  const unwrap = (v: Obj | undefined): Obj => {
    const d = doc.dictOf(v);
    return d?.D !== undefined && d.D !== null ? d.D : (v ?? null);
  };
  const dests = doc.dictOf(root.Dests);
  if (dests && name in dests) return unwrap(dests[name]);
  const names = doc.dictOf(root.Names);
  if (names) {
    if (using.named === null) {
      // The first of a name's values is the one it leads to.
      const named = new Map<string, Obj>();
      for (const [key, value] of await nameTreePairs(doc, names.Dests, using.sl))
        if (key !== null && value !== null && !named.has(key)) named.set(key, value);
      using.named = named;
    }
    const hit = using.named.get(name);
    if (hit !== undefined) return unwrap(hit);
  }
  return null;
}

const undetermined = (
  source: LinkSource,
  why: LinkWhy,
  extra: { dest?: string; name?: string | null; action?: string } = {},
): RawLink => ({
  partition: "undetermined",
  target: { why, ...extra },
  source,
});

// An embedded file resolved to bytes is addressed by its SHA-256, hashed as it streams where the stream allows it
// (unfiltered, or one Flate stage with no predictor) and decoded whole to the same ceiling otherwise.
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
async function embeddedFileRecord(
  doc: PdfDoc,
  filespec: Obj | undefined,
  source: LinkSource,
  name: string | null,
  using: LinkReading,
): Promise<RawLink> {
  const fs = doc.dictOf(filespec);
  if (!fs) return undetermined(source, "embedded-filespec-unresolved", { name });
  const label = embeddedName(doc, fs, name);
  const first = firstOf(doc, fs);
  return first === null
    ? undetermined(source, "embedded-stream-absent", { name: label })
    : streamRecord(doc, { ...first, name: label }, source, using);
}

async function streamRecord(
  doc: PdfDoc,
  { at, name, stream }: Pick<FileWithin, "at" | "name" | "stream">,
  source: LinkSource,
  using: LinkReading,
): Promise<RawLink> {
  if (typeof stream === "string") return undetermined(source, stream, { name });
  const digest = await digestOf(doc, stream, at, using);
  if (digest === null) return undetermined(source, "embedded-stream-undecodable", { name });
  return { partition: "intra", target: { sha256: digest.sha256, name, bytes: digest.bytes }, source };
}

async function digestOf(doc: PdfDoc, stream: PdfStream, key: number, using: LinkReading): Promise<FileDigest | null> {
  const { sl, digests } = using;
  const known = digests.get(key);
  if (known !== undefined) return known;
  if (using.left < 0) {
    doc.overBound("embedded_file");
    return null;
  }
  let digest: FileDigest | null = null;
  const streamed = await doc.streamDigest(stream, sl);
  if (streamed === undefined) {
    const bytes = await doc.streamDecoded(stream, "embedded_file");
    if (sl) await sl.go();
    if (bytes) digest = { sha256: await sha256Hex(bytes), bytes: bytes.length };
  } else if ("sha" in streamed) digest = { sha256: streamed.sha, bytes: streamed.bytes };
  // One that doesn't decode may have cost as much as one that does.
  using.left -= digest?.bytes ?? getBound("embedded_file") / 16;
  digests.set(key, digest);
  return digest;
}

const destNameOf = (doc: PdfDoc, dest: Obj | undefined): string | null => {
  const d = doc.resolve(dest);
  return d !== null && typeof d === "object" && (d.t === "name" || d.t === "str") ? d.v : null;
};

interface Tree {
  readonly pairs: [string | null, Obj][];
  readonly seen: Set<number>;
  left: number;
  /** What the pairs, and the nodes that lead to the one gone through, may still weigh: they are held together. */
  room: number;
}

// Every pair of a name tree, in order, as far as the steps it has `left`. A node is entered once: a kid named twice, or a node that names itself, is not
// walked again. `onLost` is told where a part of the tree could not be reached.
async function nameTreePairs(
  doc: PdfDoc,
  nodeIn: Obj | undefined,
  sl: Slicer | null,
  onLost: () => void = () => {},
  depth = 0,
  tree: Tree = { pairs: [], seen: new Set(), left: TREE_STEPS_MAX, room: 2 * WEIGHT_MOST },
): Promise<[string | null, Obj][]> {
  const { pairs: acc, seen } = tree;
  if (isRef(nodeIn)) {
    if (seen.has(nodeIn.n)) return acc;
    seen.add(nodeIn.n);
  }
  const node = doc.resolve(nodeIn);
  const map = node !== null && typeof node === "object" && node.t === "dict" ? node.map : null;
  if (!map || depth > getBound("tree_depth")) {
    if (map || doc.isLost(nodeIn, node)) onLost();
    return acc;
  }
  let held = 0;
  const holds = (weight: number): boolean => {
    tree.room -= weight;
    if (tree.room >= 0) return true;
    doc.noteHeavy();
    onLost();
    return false;
  };
  const holdsNode = (v: Obj): boolean => {
    const weight = weightOf(v);
    held += weight;
    return holds(weight);
  };
  if (!holdsNode(node)) return acc;
  const names = doc.resolve(map.Names);
  if (isArr(names)) {
    if (isRef(map.Names) && !holdsNode(names)) return acc;
    for (let i = 0; i + 1 < names.items.length; i += 2) {
      if (sl) await sl.add(1);
      if (--tree.left < 0) {
        onLost();
        return acc;
      }
      const [key, value] = [textIn(doc, names.items[i]), names.items[i + 1] ?? null];
      if (!holds(WEIGHT.name + (key?.length ?? 0) + weightOf(value))) return acc;
      acc.push([key, value]);
    }
  } else if (doc.isLost(map.Names, names)) onLost();
  const kids = doc.resolve(map.Kids);
  if (isArr(kids)) {
    if (isRef(map.Kids) && !holdsNode(kids)) return acc;
    for (const kid of kids.items) {
      if (sl) await sl.add(1);
      if (--tree.left < 0) {
        onLost();
        return acc;
      }
      if (tree.room < 0) return acc;
      await nameTreePairs(doc, kid, sl, onLost, depth + 1, tree);
    }
  } else if (doc.isLost(map.Kids, kids)) onLost();
  tree.room += held;
  return acc;
}

/** A page's link and file-attachment annotations, in its own order; `onLost` is told where one, or all of them, could not
 *  be reached. */
async function* linkAnnotations(
  doc: PdfDoc,
  pageIdx: number,
  sl: Slicer | null,
  onLost: () => void = () => {},
): AsyncGenerator<{ subtype: string; map: PdfDictMap }> {
  const page = doc.pageDict(pageIdx);
  const annots = doc.resolve(page?.Annots);
  if (!isArr(annots)) {
    if (!page || doc.isLost(page.Annots, annots)) onLost();
    return;
  }
  for (const annotRef of annots.items) {
    if (sl) await sl.add(1);
    const map = doc.dictOf(annotRef);
    if (!map) {
      if (doc.isLost(annotRef, doc.resolve(annotRef))) onLost();
      continue;
    }
    const subtype = nameOfIn(doc, map.Subtype);
    if (subtype === null && doc.isLost(map.Subtype, doc.resolve(map.Subtype))) onLost();
    if (subtype === "Link" || subtype === "FileAttachment") yield { subtype, map };
  }
}

/** How many links a page makes, and whether it may make more that could not be reached, or that the bound on the work
 *  kept from being looked for. */
export async function linkCount(
  doc: PdfDoc,
  pageIdx: number,
  sl: Slicer | null,
): Promise<{ readonly linked: number; readonly isShort: boolean }> {
  let linked = 0;
  let isShort = false;
  const onLost = (): void => {
    isShort = true;
  };
  try {
    for await (const _ of linkAnnotations(doc, pageIdx, sl, onLost)) linked++;
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    onLost();
  }
  return { linked, isShort };
}

/** The links a page makes; where the bound on the work ends them, those before it, and a note. */
export async function pageLinks(doc: PdfDoc, pageIdx: number, using: LinkReading): Promise<RawLink[]> {
  const links: RawLink[] = [];
  try {
    await addPageLinks(doc, pageIdx, using, links);
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    noteLinksUnread(doc);
  }
  return links;
}

async function addPageLinks(doc: PdfDoc, pageIdx: number, using: LinkReading, links: RawLink[]): Promise<void> {
  for await (const { subtype, map } of linkAnnotations(doc, pageIdx, using.sl)) {
    const source = { page: pageIdx, rect: rectOf(doc, map) };
    if (subtype === "FileAttachment") {
      links.push(await embeddedFileRecord(doc, map.FS, source, textIn(doc, map.Contents), using));
      continue;
    }
    const action = doc.dictOf(map.A);
    const sName = action ? nameOfIn(doc, action.S) : null;
    if (sName === "URI" && action) {
      const uri = textIn(doc, action.URI);
      if (uri === null) links.push(undetermined(source, "uri-action-without-uri"));
      else {
        doc.objs.spend(uri.length);
        const partition = classifyUri(uri);
        links.push({ partition, target: { url: uri }, source });
      }
      continue;
    }
    if ((sName === "GoTo" && action) || map.Dest) {
      const dest = sName === "GoTo" && action ? action.D : map.Dest;
      const res = await resolveDestination(doc, dest, using);
      if (res.ok) {
        links.push({
          partition: "anchor",
          target: { page: res.page, fragment: `#page=${res.page + 1}`, dest: destNameOf(doc, dest) },
          source,
        });
      } else links.push(undetermined(source, res.why, res.dest !== undefined ? { dest: res.dest } : {}));
      continue;
    }
    links.push(
      sName
        ? undetermined(source, "unsupported-action", { action: sName })
        : undetermined(source, "link-without-action-or-dest"),
    );
  }
}

/** A file the catalog attaches to the document as a whole: its name there, and its specification. */
export type AttachedFile = readonly [string | null, Obj];

/** The files the catalog attaches to the document as a whole. Where they, or some, could not be looked for, it notes so. */
export async function attachedFiles(doc: PdfDoc, sl: Slicer | null): Promise<readonly AttachedFile[]> {
  const onLost = (): void => noteLinksUnread(doc);
  const tree: Tree = { pairs: [], seen: new Set(), left: RANGE_LINKS_MAX, room: WEIGHT_MOST };
  try {
    const names = doc.root ? doc.dictOf(doc.root.Names) : null;
    if (names) await nameTreePairs(doc, names.EmbeddedFiles, sl, onLost, 0, tree);
    else if (!doc.root || doc.isLost(doc.root.Names, doc.resolve(doc.root.Names))) onLost();
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    onLost();
  }
  return tree.pairs;
}

/** The files in the document that neither that list nor a page's annotation tells: named elsewhere, or by nothing. An
 *  encrypted file's aren't looked for. Where some could not be, it notes so. */
export async function otherFiles(doc: PdfDoc, sl: Slicer | null): Promise<readonly FileWithin[]> {
  if (doc.isEncrypted()) return [];
  const steps = filesWithinSteps(doc);
  let step = steps.next();
  for (; !step.done; step = steps.next()) if (sl) await sl.go();
  const { all, listed, annotated } = step.value;
  if (doc.unseen.size > 0 || doc.notes.includes("objstm-undecodable")) noteLinksUnread(doc);
  const others = [...all.values()].filter(({ at }) => !listed.has(at));
  if (!others.some(({ at }) => annotated.has(at))) return others;
  // An annotation that stands on no page makes no link of its own.
  const onPages = new Set<number>();
  try {
    for (let page = 0; page < doc.pageCount; page++)
      for await (const { map } of linkAnnotations(doc, page, sl)) {
        const at = attachedBy(doc, map);
        if (at !== null) onPages.add(at);
      }
  } catch (e) {
    // One on a page not looked at is told here too, rather than by nothing.
    if (e !== WORK_SPENT) throw e;
  }
  return others.filter(({ at }) => !onPages.has(at));
}

/** The links of those files, and of the listed ones before them, which have no element (their source is null, stated
 *  rather than invented). */
export async function fileLinks(
  doc: PdfDoc,
  files: readonly AttachedFile[],
  others: readonly FileWithin[],
  using: LinkReading,
): Promise<RawLink[]> {
  const links: RawLink[] = [];
  try {
    for (const [name, filespec] of files) {
      if (using.sl) await using.sl.add(1);
      links.push(await embeddedFileRecord(doc, filespec, null, name, using));
    }
    for (const file of others) {
      if (using.sl) await using.sl.add(1);
      links.push(await streamRecord(doc, file, null, using));
    }
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    noteLinksUnread(doc);
  }
  return links;
}

/** Every link of the document: each page's, then the files attached to the whole, then any other file in it; none of an
 *  encrypted one. It notes where some may be missing. `onPage` is told of each page once its annotations were gone
 *  through, with the part of the reading that did. */
export async function readLinks(
  whole: PdfDoc,
  onPage: (page: number, part: PdfDoc) => Promise<void>,
): Promise<RawLink[]> {
  const doc = whole.within();
  const using = linkReading(doc, null);
  const links: RawLink[] = [];
  // Its addresses are locked text, and a file's hash would be that of its locked bytes.
  if (doc.isEncrypted()) return links;
  for (let pageIdx = 0; pageIdx < doc.pageCount; pageIdx++) {
    const { linked, isShort } = await linkCount(doc, pageIdx, null);
    if (isShort) noteLinksUnread(doc);
    if (linked > 0) for (const l of await pageLinks(doc, pageIdx, using)) links.push(l);
    await onPage(pageIdx, doc);
  }
  const within = whole.within();
  const files = await attachedFiles(within, null);
  for (const l of await fileLinks(within, files, await otherFiles(within, null), using)) links.push(l);
  for (const part of [doc, within]) part.noteSpent(false);
  return links;
}

/** A link with the text under it, `placed` being its page's glyphs. */
export async function anchored(doc: PdfDoc, link: RawLink, placed: Placed | null, sl: Slicer | null): Promise<PdfLink> {
  let anchor: AnchorText;
  try {
    anchor = await anchorOf(doc, link.source ? placed : null, link.source, sl);
  } catch (e) {
    if (e !== WORK_SPENT) throw e;
    anchor = { text: null, why: "text-not-read", tier: 1 };
  }
  return { ...link, anchor } as PdfLink;
}

// The ink points of a page's glyphs, two figures each, none for a separator or a glyph of no ink: every link of the page
// goes through them.
const inks = new WeakMap<Placed, Float64Array>();
function inkOf(placed: Placed): Float64Array {
  let ink = inks.get(placed);
  if (ink === undefined) {
    ink = new Float64Array(2 * placed.pieces.length).fill(Number.NaN);
    for (let i = 0; i < placed.pieces.length; i++) {
      const box = placed.boxes[i];
      if (box && !/^\s*$/.test(placed.pieces[i]!)) ink.set(box.c, 2 * i);
    }
    inks.set(placed, ink);
  }
  return ink;
}

// A glyph met by a link's rectangle is a sixteenth of a slice's unit, told this many at a time.
const GLYPHS_STEP = 1024;
const GLYPHS_A_UNIT = 16;
// How many are compared at the cost of one byte read.
const GLYPHS_A_BYTE = 32;

/** The text tier 1 shows under a link: each glyph whose ink point lies in the rectangle, in showing order, anything
 *  between two such glyphs one space, trimmed; `why` names what keeps the reading from being complete. */
async function anchorOf(
  doc: PdfDoc,
  placed: Placed | null,
  source: LinkSource,
  sl: Slicer | null,
): Promise<AnchorText> {
  if (!source?.rect) return { text: null, why: "no-rect", tier: 1 };
  if (!placed) return { text: null, why: "text-not-read", tier: 1 };
  const [a, b, c, d] = source.rect;
  const x0 = Math.min(a, c);
  const x1 = Math.max(a, c);
  const y0 = Math.min(b, d);
  const y1 = Math.max(b, d);
  const inside = (pt: readonly [number, number]): boolean => pt[0] >= x0 && pt[0] <= x1 && pt[1] >= y0 && pt[1] <= y1;
  doc.objs.spend((placed.pieces.length + placed.undecodedCenters.length) / GLYPHS_A_BYTE);
  const ink = inkOf(placed);
  let out = "";
  let gap = false;
  for (let i = 0; i < placed.pieces.length; i++) {
    if (sl && i > 0 && i % GLYPHS_STEP === 0) await sl.add(GLYPHS_STEP / GLYPHS_A_UNIT);
    const x = ink[2 * i]!;
    const y = ink[2 * i + 1]!;
    if (x >= x0 && x <= x1 && y >= y0 && y <= y1) {
      if (gap && out.length) out += " ";
      out += placed.pieces[i]!;
      gap = false;
    } else gap = true;
  }
  out = out.replace(/\s+/g, " ").trim();
  if (sl) await sl.add(((placed.pieces.length % GLYPHS_STEP) + placed.undecodedCenters.length) / GLYPHS_A_UNIT);
  const undecodable = placed.undecodedCenters.some(inside);
  if (!out.length)
    return {
      text: null,
      why: placed.unpositioned ? "positions-unknown" : undecodable ? "undecodable" : "no-text-in-rect",
      tier: 1,
    };
  return {
    text: out,
    why: undecodable ? "partly-undecodable" : placed.unpositioned ? "partly-unplaced" : null,
    tier: 1,
  };
}
