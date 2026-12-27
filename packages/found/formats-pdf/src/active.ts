// Every place the file can act when opened, found by the keys and names that say so and never run: a script's text is
// not read, only that a key holds one. Every object the open reached is examined in object-number order, each walked
// through its direct dictionaries and arrays, so an action off the page tree is found. Names are compared decoded, so
// `#xx` escapes cannot hide a key. One item per dictionary per kind, at the first key that shows it; an embedded file
// is one item per file, wherever it is named. A part that could not be examined is stated, so a short list is never
// read as a clean one.

import type { ActiveItem, PdfDictMap, PdfDocument } from "../contract.ts";
import { boundedSteps, own, type PdfDoc, SLICE_OBJECTS } from "./document.ts";
import { embeddedName, type FilesWithin, type FileWithin, filesWithinSteps, textIn, WALK_DEPTH } from "./files.ts";
import { nameOfIn } from "./fonts.ts";
import { WORK_SPENT } from "./object-table.ts";
import type { Slicer } from "./text.ts";
import { isArr, isRef, isStr, isStream, mapOf, type Obj } from "./values.ts";

/** What an item told costs, in bytes read: many of one list that many name are many items. */
const ITEM_COST = 256;

type Emit = (kind: ActiveItem["kind"], key: string, detail: unknown) => void;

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

function walkActive(doc: PdfDoc, v: Obj | undefined, files: FilesWithin, depth: number, emit: Emit): void {
  if (v === null || v === undefined || typeof v !== "object" || depth > WALK_DEPTH) return;
  if (v.t === "arr") {
    for (const it of v.items) walkActive(doc, it, files, depth + 1, emit);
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
        doc.objs.spend(aa ? ITEM_COST * Object.keys(aa).length : 0);
        once("additional-actions", key, aa ? Object.keys(aa).map((k) => `/${k}`) : []);
        break;
      }
      case "JS":
      case "JavaScript":
        once("javascript", key, null);
        break;
      case "OnInstantiate":
        // A 3D model's script, a stream that no action holds.
        if (isStream(doc.resolve(val))) once("javascript", key, null);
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
        if (attachment) emit("embedded-file", key, embeddedName(doc, doc.dictOf(val), textIn(doc, map.Contents)));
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
        if (!files.listNodes.has(map)) break;
        const pairs = doc.resolve(val);
        if (!isArr(pairs)) break;
        for (let i = 0; i + 1 < pairs.items.length; i += 2) {
          const label = textIn(doc, pairs.items[i]);
          emit("embedded-file", key, embeddedName(doc, doc.dictOf(pairs.items[i + 1]), label));
        }
        break;
      }
      default:
        break;
    }
    walkActive(doc, val, files, depth + 1, emit);
  }
  // An attachment with no `/FS` is still an embedded file's record.
  if (attachment && !("FS" in map)) emit("embedded-file", "FS", embeddedName(doc, null, textIn(doc, map.Contents)));
}

/** Every active-content finding of an opened document, as steps of SLICE_OBJECTS pages or objects. */
function* activeSteps(whole: PdfDoc): Generator<void, ActiveItem[]> {
  const doc = whole.within();
  const pageOf = new Map<number, number>();
  let isShort = false;
  for (let idx = 0; idx < doc.pageCount; idx++) {
    const num = doc.pageOrder[idx]!;
    if (!pageOf.has(num)) pageOf.set(num, idx);
  }
  for (let idx = 0; idx < doc.pageCount; idx++) {
    if (idx && idx % SLICE_OBJECTS === 0) yield;
    try {
      const pm = doc.pageDict(idx);
      const annots = pm ? doc.resolve(pm.Annots) : null;
      if (!isArr(annots)) continue;
      for (const a of annots.items) {
        doc.objs.spendStep();
        if (isRef(a) && !pageOf.has(a.n)) pageOf.set(a.n, idx);
      }
    } catch (e) {
      // What follows is told without its page, and that the document wasn't looked through.
      if (e !== WORK_SPENT) throw e;
      isShort = true;
      break;
    }
  }
  const files = yield* filesWithinSteps(whole);
  // The list of files and the attachment annotations tell the first stream of each file they name; any other is told
  // with the object that names it first, after what else that holds; the object may be one that none stands for now.
  const due = new Map<number | null, FileWithin[]>();
  for (const [at, file] of files.all)
    if (!files.listed.has(at) && !files.annotated.has(at)) {
      const same = due.get(file.object);
      if (same) same.push(file);
      else due.set(file.object, [file]);
    }
  // The objects are read in the order their bytes stand in, and told in that of their numbers.
  const byObject = new Map<number, ActiveItem[]>();
  const emitOf =
    (object: number | null, to: () => ActiveItem[]): Emit =>
    (kind, key, detail) => {
      doc.objs.spend(ITEM_COST);
      const page = object === null ? null : (pageOf.get(object) ?? null);
      to().push({ kind, where: { object, page, key }, detail } as ActiveItem);
    };
  const itemsOf = (num: number) => (): ActiveItem[] => {
    const had = byObject.get(num);
    if (had) return had;
    const none: ActiveItem[] = [];
    byObject.set(num, none);
    return none;
  };
  let walked = 0;
  const walk = function* (): Generator<void, void> {
    for (const { num, old, v } of doc.objs.definitions("acts")) {
      if (++walked % SLICE_OBJECTS === 0) yield;
      if (old < 0) walkActive(doc, v, files, 0, emitOf(num, itemsOf(num)));
    }
  };
  // What follows is held to no bound of its own: it tells each file once.
  yield* boundedSteps(doc, walk(), () => {
    doc.unseen.add("over-bound");
  });
  doc.objs.left = Number.POSITIVE_INFINITY;
  for (const [object, told] of due)
    if (object !== null) for (const { key, name } of told) emitOf(object, itemsOf(object))("embedded-file", key, name);
  const items = [...byObject].sort(([a], [b]) => a - b).flatMap(([, told]) => told);
  for (const { key, name } of due.get(null) ?? []) emitOf(null, () => items)("embedded-file", key, name);
  const joined = (key: string): void => {
    items.push({ kind: "joined-bytes", where: { object: null, page: null, key }, detail: null });
  };
  if (doc.joined.before) joined("%PDF-");
  if (doc.joined.after) joined("%%EOF");
  if (doc.notes.includes("objstm-undecodable"))
    items.push({ kind: "unread", where: null, detail: "objstm-undecodable" });
  // An object past the direct-object or object ceiling was never placed, and a value nested past the depth walked was
  // never reached, so neither was examined: said, never read as clean.
  if (
    isShort ||
    doc.unseen.has("over-bound") ||
    doc.notes.some((n) => n.startsWith("over-bound:direct_object") || n.startsWith("over-bound:objects"))
  )
    items.push({ kind: "unread", where: null, detail: "over-bound" });
  if (doc.unseen.has("unaccounted")) items.push({ kind: "unread", where: null, detail: "unaccounted" });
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
