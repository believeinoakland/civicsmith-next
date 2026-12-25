// Every place the file can act when opened, found by the keys and names that say so and never run: a script's text is
// not read, only that a key holds one. Every object the open reached is examined in object-number order, each walked
// through its direct dictionaries and arrays, so an action off the page tree is found. Names are compared decoded, so
// `#xx` escapes cannot hide a key. One item per dictionary per kind, at the first key that shows it; an embedded file
// is one item per file. A part that could not be examined is stated, so a short list is never read as a clean one.

import type { ActiveItem, PdfDictMap, PdfDocument } from "../contract.ts";
import { getBound, REF_HOPS_MAX } from "./bounds.ts";
import { own, type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { nameOfIn } from "./fonts.ts";
import { embeddedName } from "./links.ts";
import type { Slicer } from "./text.ts";
import { isArr, isRef, isStr, mapOf, type Obj } from "./values.ts";

const ACTIVE_WALK_DEPTH = getBound("tree_depth");

// The catalog's `/Names /EmbeddedFiles` tree's nodes, by the identity of their dictionaries; the objects on it are
// pinned so every parse of one is the same value the walk meets.
function* embeddedTreeNodes(doc: PdfDoc): Generator<void, Set<PdfDictMap>> {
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
    const node = pinned(v);
    if (
      node === null ||
      typeof node !== "object" ||
      node.t !== "dict" ||
      depth > ACTIVE_WALK_DEPTH ||
      nodes.has(node.map)
    )
      return;
    nodes.add(node.map);
    const kids = doc.resolve(node.map.Kids);
    if (isArr(kids)) for (const kid of kids.items) yield* visit(kid, depth + 1);
  };
  if (names) yield* visit(names.EmbeddedFiles, 0);
  return nodes;
}

type Emit = (kind: ActiveItem["kind"], key: string, detail: unknown) => void;

const strOf = (doc: PdfDoc, v: Obj | undefined): string | null => {
  const x = doc.resolve(v);
  return isStr(x) ? x.v : null;
};

// `/OpenAction`'s detail: its action's `/S`, `destination` for a bare destination, or null.
function openActionDetail(doc: PdfDoc, val: Obj | undefined): string | null {
  const r = doc.resolve(val);
  if (r === null || typeof r !== "object") return null;
  if (r.t === "arr" || r.t === "name" || r.t === "str") return "destination";
  if (r.t === "dict") return nameOfIn(doc, r.map.S);
  return null;
}

// A Launch action's target as the file states it: `/F` (a string, or a specification's `/UF` or `/F`), or under `/Win`.
function launchTarget(doc: PdfDoc, action: PdfDictMap): string | null {
  for (const holder of [action, doc.dictOf(action.Win)]) {
    if (!holder) continue;
    const f = doc.resolve(holder.F);
    if (isStr(f)) return f.v;
    const name = f !== null && typeof f === "object" && f.t === "dict" ? embeddedName(doc, f.map, null) : null;
    if (name) return name;
  }
  return null;
}

function walkActive(doc: PdfDoc, v: Obj | undefined, efNodes: Set<PdfDictMap>, depth: number, emit: Emit): void {
  if (v === null || v === undefined || typeof v !== "object" || depth > ACTIVE_WALK_DEPTH) return;
  if (v.t === "arr") {
    for (const it of v.items) walkActive(doc, it, efNodes, depth + 1, emit);
    return;
  }
  const map = mapOf(v);
  if (!map) return;
  const found = new Set<string>();
  const once: Emit = (kind, key, detail) => {
    if (!found.has(kind)) {
      found.add(kind);
      emit(kind, key, detail);
    }
  };
  const attachment = nameOfIn(doc, map.Subtype) === "FileAttachment";
  for (const key of Object.keys(map)) {
    const val = map[key];
    switch (key) {
      case "OpenAction":
        once("open-action", key, openActionDetail(doc, val));
        break;
      case "AA": {
        const aa = doc.dictOf(val);
        once("additional-actions", key, aa ? Object.keys(aa).map((k) => `/${k}`) : []);
        break;
      }
      case "JS":
      case "JavaScript":
        once("javascript", key, null);
        break;
      case "S": {
        const s = nameOfIn(doc, val);
        if (s === "JavaScript") once("javascript", key, null);
        else if (s === "Launch") once("launch", key, launchTarget(doc, map));
        break;
      }
      case "XFA":
        once("xfa", key, null);
        break;
      case "RichMediaContent":
        once("rich-media", key, null);
        break;
      case "Subtype":
        if (nameOfIn(doc, val) === "RichMedia") once("rich-media", key, null);
        break;
      case "FS":
        if (attachment) emit("embedded-file", key, embeddedName(doc, doc.dictOf(val), strOf(doc, map.Contents)));
        break;
      case "Filter": {
        // The standard security handler's dictionary: a bare name and a numeric `/R`.
        const r = doc.resolve(map.R);
        if (
          val !== null &&
          typeof val === "object" &&
          val.t === "name" &&
          val.v === "Standard" &&
          typeof r === "number"
        )
          once("encryption", key, r);
        break;
      }
      case "Names": {
        if (!efNodes.has(map)) break;
        const pairs = doc.resolve(val);
        if (!isArr(pairs)) break;
        for (let i = 0; i + 1 < pairs.items.length; i += 2) {
          const k = doc.resolve(pairs.items[i]);
          emit("embedded-file", key, embeddedName(doc, doc.dictOf(pairs.items[i + 1]), isStr(k) ? k.v : null));
        }
        break;
      }
      default:
        break;
    }
    walkActive(doc, val, efNodes, depth + 1, emit);
  }
  // An attachment with no `/FS` is still an embedded file's record.
  if (attachment && !("FS" in map)) emit("embedded-file", "FS", embeddedName(doc, null, strOf(doc, map.Contents)));
}

/** Every active-content finding of an opened document, as steps of SLICE_OBJECTS pages or objects. */
function* activeSteps(doc: PdfDoc): Generator<void, ActiveItem[]> {
  const pageOf = new Map<number, number>();
  for (let idx = 0; idx < doc.pageCount; idx++) {
    const num = doc.pageOrder[idx]!;
    if (!pageOf.has(num)) pageOf.set(num, idx);
  }
  for (let idx = 0; idx < doc.pageCount; idx++) {
    if (idx && idx % SLICE_OBJECTS === 0) yield;
    const pm = doc.pageDict(idx);
    const annots = pm ? doc.resolve(pm.Annots) : null;
    if (!isArr(annots)) continue;
    for (const a of annots.items) if (isRef(a) && !pageOf.has(a.n)) pageOf.set(a.n, idx);
  }
  const efNodes = yield* embeddedTreeNodes(doc);
  const items: ActiveItem[] = [];
  let walked = 0;
  for (const num of [...doc.objs.keys()].sort((a, b) => a - b)) {
    if (++walked % SLICE_OBJECTS === 0) yield;
    const page = pageOf.get(num) ?? null;
    walkActive(doc, doc.objs.peek(num), efNodes, 0, (kind, key, detail) =>
      items.push({ kind, where: { object: num, page, key }, detail } as ActiveItem),
    );
  }
  if (doc.notes.includes("objstm-undecodable"))
    items.push({ kind: "unread", where: null, detail: "objstm-undecodable" });
  // An object past the direct-object or object ceiling was never placed, so never examined: said, never read as clean.
  if (doc.notes.some((n) => n.startsWith("over-bound:direct_object") || n.startsWith("over-bound:objects")))
    items.push({ kind: "unread", where: null, detail: "over-bound" });
  if (doc.isEncrypted()) items.push({ kind: "unread", where: null, detail: "encrypted" });
  return items;
}

/** Every active-content finding. It never throws: an examination that fails is stated as unread, never an empty list. */
function* activeCheckedSteps(doc: PdfDoc): Generator<void, ActiveItem[]> {
  try {
    return yield* activeSteps(doc);
  } catch {
    return [{ kind: "unread", where: null, detail: "examination-failed" }];
  }
}

/** Those findings, read in one go. */
export function activeChecked(doc: PdfDoc): ActiveItem[] {
  const steps = activeCheckedSteps(doc);
  for (let r = steps.next(); ; r = steps.next()) if (r.done) return r.value;
}

/** Those findings, the thread given back between their steps. */
export async function activeSliced(doc: PdfDoc, sl: Slicer | null): Promise<ActiveItem[]> {
  if (sl === null) return activeChecked(doc);
  const steps = activeCheckedSteps(doc);
  for (let r = steps.next(); ; r = steps.next()) {
    if (r.done) return r.value;
    await sl.go();
  }
}

export function readActive(doc: PdfDocument): readonly ActiveItem[] {
  const d = own(doc);
  if (!d) return [{ kind: "unread", where: null, detail: "examination-failed" }];
  return activeChecked(d);
}
