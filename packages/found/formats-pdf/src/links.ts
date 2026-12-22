// A document's outbound links, in the partitions a captured page's links take: a URI action is deferred or refused by
// its scheme, a go-to or destination is an anchor on the page it resolves to, an embedded file is addressed by its
// content. A link that cannot be resolved is undetermined with the step that failed, never dropped or invented.

import type { AnchorText, LinkSource, LinkWhy, PdfDictMap, PdfLink, Rect, Sha256Hex } from "../contract.ts";
import { DEST_HOPS_MAX, getBound } from "./bounds.ts";
import type { PdfDoc } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { sha256Hex } from "./sha256.ts";
import type { Placed } from "./text.ts";
import { isArr, isRef, isStr, isStream, type Obj } from "./values.ts";

type Unanchored<L> = L extends PdfLink ? Omit<L, "anchor"> : never;
/** A link before its anchor text is read. */
export type RawLink = Unanchored<PdfLink>;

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

const strOf = (doc: PdfDoc, v: Obj | undefined): string | null => {
  const x = doc.resolve(v);
  return isStr(x) ? x.v : null;
};

type DestResult = { ok: true; page: number } | { ok: false; why: LinkWhy; dest?: string };

// A destination to a page index: a name or string looked up first, then an array whose first element is a page (a
// reference, or for a remote go-to a page number from zero).
function resolveDestination(doc: PdfDoc, destIn: Obj | undefined, depth = 0): DestResult {
  const dest = doc.resolve(destIn);
  if (dest === null || dest === undefined) return { ok: false, why: "dest-absent" };
  if (typeof dest === "object" && (dest.t === "name" || dest.t === "str")) {
    const found = lookupNamedDest(doc, dest.v);
    if (found === null || depth >= DEST_HOPS_MAX) return { ok: false, why: "named-dest-unresolved", dest: dest.v };
    return resolveDestination(doc, found, depth + 1);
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
function lookupNamedDest(doc: PdfDoc, name: string): Obj | null {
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
    const hit = searchNameTree(doc, names.Dests, name, 0, new Set());
    if (hit !== null) return unwrap(hit);
  }
  return null;
}

// A node is entered once: a kid named twice, or a node that names itself, is not walked again.
function searchNameTree(
  doc: PdfDoc,
  nodeIn: Obj | undefined,
  name: string,
  depth: number,
  seen: Set<number>,
): Obj | null {
  if (isRef(nodeIn)) {
    if (seen.has(nodeIn.n)) return null;
    seen.add(nodeIn.n);
  }
  const node = doc.resolve(nodeIn);
  const map = node !== null && typeof node === "object" && node.t === "dict" ? node.map : null;
  if (!map || depth > getBound("tree_depth")) return null;
  const names = doc.resolve(map.Names);
  if (isArr(names)) {
    for (let i = 0; i + 1 < names.items.length; i += 2) {
      const key = doc.resolve(names.items[i]);
      if (isStr(key) && key.v === name) return names.items[i + 1] ?? null;
    }
  }
  const kids = doc.resolve(map.Kids);
  if (isArr(kids)) {
    for (const kid of kids.items) {
      const hit = searchNameTree(doc, kid, name, depth + 1, seen);
      if (hit !== null) return hit;
    }
  }
  return null;
}

/** An embedded file's filing label: the given one (an annotation's `/Contents`, a tree's key), else the
 *  specification's `/UF` or `/F`, else null. */
export function embeddedName(doc: PdfDoc, fs: PdfDictMap | null, given: string | null): string | null {
  return given || (fs && (strOf(doc, fs.UF) || strOf(doc, fs.F))) || null;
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
): Promise<RawLink> {
  const fs = doc.dictOf(filespec);
  if (!fs) return undetermined(source, "embedded-filespec-unresolved", { name });
  const ef = doc.dictOf(fs.EF);
  const streamRef = ef ? (ef.F ?? ef.UF ?? ef.DOS ?? ef.Mac ?? ef.Unix) : undefined;
  const stream = doc.resolve(streamRef);
  const label = embeddedName(doc, fs, name);
  if (!isStream(stream)) return undetermined(source, "embedded-stream-absent", { name: label });
  let sha: Sha256Hex;
  let size: number;
  const streamed = await doc.streamDigest(stream);
  if (streamed && "sha" in streamed) {
    sha = streamed.sha;
    size = streamed.bytes;
  } else if (streamed) return undetermined(source, "embedded-stream-undecodable", { name: label });
  else {
    const bytes = await doc.streamDecoded(stream, "embedded_file");
    if (!bytes) return undetermined(source, "embedded-stream-undecodable", { name: label });
    sha = await sha256Hex(bytes);
    size = bytes.length;
  }
  return { partition: "intra", target: { sha256: sha, name: label, bytes: size }, source };
}

const destNameOf = (doc: PdfDoc, dest: Obj | undefined): string | null => {
  const d = doc.resolve(dest);
  return d !== null && typeof d === "object" && (d.t === "name" || d.t === "str") ? d.v : null;
};

// Every pair of a name tree, in order, each node entered once.
function nameTreePairs(
  doc: PdfDoc,
  nodeIn: Obj | undefined,
  depth = 0,
  acc: [string | null, Obj][] = [],
  seen: Set<number> = new Set(),
): [string | null, Obj][] {
  if (isRef(nodeIn)) {
    if (seen.has(nodeIn.n)) return acc;
    seen.add(nodeIn.n);
  }
  const node = doc.resolve(nodeIn);
  const map = node !== null && typeof node === "object" && node.t === "dict" ? node.map : null;
  if (!map || depth > getBound("tree_depth")) return acc;
  const names = doc.resolve(map.Names);
  if (isArr(names)) {
    for (let i = 0; i + 1 < names.items.length; i += 2) {
      const key = doc.resolve(names.items[i]);
      acc.push([isStr(key) ? key.v : null, names.items[i + 1] ?? null]);
    }
  }
  const kids = doc.resolve(map.Kids);
  if (isArr(kids)) for (const kid of kids.items) nameTreePairs(doc, kid, depth + 1, acc, seen);
  return acc;
}

/** A page's link and file-attachment annotations, in its own order. */
function* linkAnnotations(doc: PdfDoc, pageIdx: number): Generator<{ subtype: string; map: PdfDictMap }> {
  const annots = doc.resolve(doc.pageDict(pageIdx)?.Annots);
  if (!isArr(annots)) return;
  for (const annotRef of annots.items) {
    const map = doc.dictOf(annotRef);
    const subtype = map?.Subtype;
    if (!map || subtype === null || typeof subtype !== "object" || subtype.t !== "name") continue;
    if (subtype.v === "Link" || subtype.v === "FileAttachment") yield { subtype: subtype.v, map };
  }
}

/** How many links a page makes. */
export function linkCount(doc: PdfDoc, pageIdx: number): number {
  let n = 0;
  for (const _ of linkAnnotations(doc, pageIdx)) n++;
  return n;
}

/** The links a page makes. */
export async function pageLinks(doc: PdfDoc, pageIdx: number): Promise<RawLink[]> {
  const links: RawLink[] = [];
  for (const { subtype, map } of linkAnnotations(doc, pageIdx)) {
    const source = { page: pageIdx, rect: rectOf(doc, map) };
    if (subtype === "FileAttachment") {
      links.push(await embeddedFileRecord(doc, map.FS, source, strOf(doc, map.Contents)));
      continue;
    }
    const action = doc.dictOf(map.A);
    const sName = action ? nameOfIn(doc, action.S) : null;
    if (sName === "URI" && action) {
      const uri = strOf(doc, action.URI);
      if (uri === null) links.push(undetermined(source, "uri-action-without-uri"));
      else {
        const partition = classifyUri(uri);
        links.push({ partition, target: { url: uri }, source });
      }
      continue;
    }
    if ((sName === "GoTo" && action) || map.Dest) {
      const dest = sName === "GoTo" && action ? action.D : map.Dest;
      const res = resolveDestination(doc, dest);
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
  return links;
}

/** The files the catalog attaches to the document as a whole, which have no element (their source is null, stated rather
 *  than invented). */
export async function documentFiles(doc: PdfDoc): Promise<RawLink[]> {
  const links: RawLink[] = [];
  const names = doc.root ? doc.dictOf(doc.root.Names) : null;
  if (names) {
    for (const [name, filespec] of nameTreePairs(doc, names.EmbeddedFiles)) {
      links.push(await embeddedFileRecord(doc, filespec, null, name));
    }
  }
  return links;
}

/** Every link of the document: each page's, then the files attached to the whole. */
export async function readLinks(doc: PdfDoc): Promise<RawLink[]> {
  const links: RawLink[] = [];
  for (let pageIdx = 0; pageIdx < doc.pageCount; pageIdx++)
    for (const l of await pageLinks(doc, pageIdx)) links.push(l);
  for (const l of await documentFiles(doc)) links.push(l);
  return links;
}

/** A link with the text under it, `placed` being its page's glyphs. */
export const anchored = (link: RawLink, placed: Placed | null): PdfLink =>
  ({ ...link, anchor: anchorOf(link.source ? placed : null, link.source) }) as PdfLink;

/** The text tier 1 shows under a link: each glyph whose ink point lies in the rectangle, in showing order, anything
 *  between two such glyphs one space, trimmed; `why` names what keeps the reading from being complete. */
function anchorOf(placed: Placed | null, source: LinkSource): AnchorText {
  if (!source?.rect) return { text: null, why: "no-rect", tier: 1 };
  if (!placed) return { text: null, why: "text-not-read", tier: 1 };
  const [a, b, c, d] = source.rect;
  const x0 = Math.min(a, c);
  const x1 = Math.max(a, c);
  const y0 = Math.min(b, d);
  const y1 = Math.max(b, d);
  const inside = (pt: readonly [number, number]): boolean => pt[0] >= x0 && pt[0] <= x1 && pt[1] >= y0 && pt[1] <= y1;
  let out = "";
  let gap = false;
  for (let i = 0; i < placed.pieces.length; i++) {
    const p = placed.pieces[i]!;
    const bx = placed.boxes[i];
    if (bx && !/^\s*$/.test(p) && inside(bx.c)) {
      if (gap && out.length) out += " ";
      out += p;
      gap = false;
    } else gap = true;
  }
  out = out.replace(/\s+/g, " ").trim();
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
