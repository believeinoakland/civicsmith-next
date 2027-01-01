// A PDF's copy: its latest revision rewritten whole, or a refusal. The objects reachable from the latest trailer's
// `/Root` are read through the PDF reader the caller gives, walked from the catalog with the document's own metadata
// taken out on the way, every image stripped or refused, and written afresh: one object per number from 1 in the
// order of their old numbers, generation 0, object streams expanded, a classic cross-reference table and a trailer of
// `/Size` and `/Root` alone. What no page shows goes with that metadata (`pdf-unseen.ts`), and the copy written is read
// once more for both. An object the walk no longer reaches (an earlier revision's, `/Info`, an XMP stream) is
// not written.
//
// No object is held but the one in hand, since a small file may hold more of them than a Worker's memory. The walk
// rewrites each, looks at it, measures what it comes to and lets it go; the writer reads each that is kept once more
// and rewrites it in the same way, into one array of the size measured.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PdfOpener, PdfRevision, PdfStream, PdfValue } from "../../contract.ts";
import { compress, latin1 } from "../bytes.ts";
import { bareProfile } from "../cover/profile.ts";
import { utf8 } from "../platform.ts";
import { type Refused, refusedAt } from "../refusal.ts";
import { cleanImage, imageKind, jbig2WithoutComments } from "./images.ts";
import { type Aims, type At, aimsOf, seenOf, withoutUnseen } from "./pdf-unseen.ts";

/** The most a copy may come to: twice the largest document cleaned, a fourth of a Worker's memory. One whose objects
 *  were packed tighter than any program packs them comes to more. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const COPY_MOST = 2 * boundOf("document", "clean_bytes");

type Dict = Readonly<Record<string, PdfValue>>;

/** Keys removed from every dictionary: document and object metadata, applications' private data, edit dates. */
const DROP_EVERYWHERE = new Set(["Metadata", "PieceInfo", "LastModified"]);
/** Keys removed from an annotation: when it was made. Who made it, and what it is called by, is `seenOf`'s. */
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

/** What the walk knows of an object by its number: an annotation, a content whose inline images are read, a
 *  JBIG2 picture's globals; one that the copy keeps, and one whose stream is not kept as it is. */
const ANNOT = 1;
const CONTENT = 2;
const GLOBALS = 8;
const KEPT = 16;
const REMADE = 32;
/** One defined where the file's own definitions are gone through. */
const DEFINED = 64;
/** A list, or a dictionary, that was gone through as such: by all that name it once, however many do. */
const ANNOTS = 128;
const CONTENTS = 256;
const PARMS = 512;
const PROCS = 1024;
const LOOKS = 2048;
const STATES = 4096;
/** A page, or a part of the tree of pages, that is among the pages; and a page that no longer is. */
const LISTED = 8192;
const GONE = 16384;
/** A comment or a field's box that a page among them lists and doesn't hide. */
const SHOWN = 32768;

/** Marks on the objects of a file, two bytes each. */
class Marks {
  readonly numbers: readonly number[];
  private readonly bits: Uint16Array;

  /** Of the objects of these numbers, in ascending order. */
  constructor(numbers: readonly number[]) {
    this.numbers = numbers;
    this.bits = new Uint16Array(numbers.length);
  }

  /** Its place among them, or -1. */
  placeOf(n: number): number {
    let [lo, hi] = [0, this.numbers.length - 1];
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      const at = this.numbers[m]!;
      if (at === n) return m;
      if (at < n) lo = m + 1;
      else hi = m - 1;
    }
    return -1;
  }

  has(n: number, mark: number): boolean {
    return this.isAt(this.placeOf(n), mark);
  }

  isAt(place: number, mark: number): boolean {
    return place >= 0 && (this.bits[place]! & mark) !== 0;
  }

  /** Marks the object `n`, where there is one: whether it was not yet marked so. */
  add(n: number, mark: number): boolean {
    const place = this.placeOf(n);
    if (place < 0 || this.isAt(place, mark)) return false;
    this.bits[place]! |= mark;
    return true;
  }
}

/** Why something of the file was not read: it costs more than a file of its length may, or what `other` says. */
const unread = (file: PdfRevision, other: Refused): Refused =>
  file.isSpent() ? refusedAt("document-too-large", "pdf-work") : other;

/** The same of a stream, which may come to more than its ceiling. */
const undecoded = (file: PdfRevision, other: Refused): Refused =>
  file.isOver() ? refusedAt("document-too-large", "pdf-stream") : unread(file, other);

/** An object that was there when the file was looked through; never taken for nothing where it can't be read now. */
function objectOf(file: PdfRevision, num: number): PdfValue | PdfStream {
  const value = file.object(num);
  if (value === null) throw unread(file, refusedAt("document-unreadable", "pdf-object-unreadable", { num }));
  return value;
}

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
  const file = doc.revision();
  if (!file) throw refusedAt("document-unreadable", "pdf-no-trailer");
  const { trailer } = file;
  if (trailer.Encrypt) throw refusedAt("encrypted", "pdf-trailer-encrypt");
  const reached = file.reached({ t: "dict", map: trailer });
  if (!reached) throw unread(file, refusedAt("document-unreadable", "pdf-object-unreadable"));
  const { lost } = reached;
  if (lost) throw refusedAt("document-unreadable", "pdf-object-unreadable", { num: lost.n, gen: lost.g });
  const rootNum = refNum(trailer.Root);
  if (rootNum === null || !isDict(objectOf(file, rootNum)))
    throw refusedAt("document-unreadable", "pdf-root-not-catalog");

  const marks = marked(file, reached.numbers, rootNum);
  const at = atOf(file);
  const root = (objectOf(file, rootNum) as { map: Dict }).map;
  const form = at(root.AcroForm);
  // Its pages say only that another program is to draw it, from what the copy would leave out.
  if (at(root.NeedsRendering) === true && isDict(form) && form.map.XFA)
    throw refusedAt("document-unreadable", "pdf-form-drawn-elsewhere");
  const aims = aimsOf(root, at);
  const images = { stripped: 0, unchanged: 0 };
  let removed = Boolean(trailer.Info || trailer.ID);
  const queue = [rootNum];
  marks.add(rootNum, KEPT);
  const enqueue = (n: number): void => {
    if (marks.add(n, KEPT)) queue.push(n);
  };
  // What the copy comes to, each number one more than it was in the file: none is higher in the copy,
  // where they begin from 1 and an object 0 is one too.
  const measure = new Sink(null);
  for (let next = 0; next < queue.length; next++) {
    const num = queue[next]!;
    const value = objectOf(file, num);
    const ed: Edit = {
      removed: false,
      marks,
      isWhole: true,
      refs: enqueue,
      num,
      at,
      aims,
      isRoot: num === rootNum,
      names: 0,
    };
    if (isStream(value)) {
      const dict = rewriteDict(value.dict, ed, false);
      const type = nameOf(value.dict.Type);
      if (type === "ObjStm" || type === "XRef")
        throw refusedAt("document-unreadable", "pdf-structural-stream-reached", { num, type });
      if (type === "EmbeddedFile") throw refusedAt("embedded-file", "pdf-embedded-file", { num });
      const raw = rawOf(file, value, num);
      const plain = isContent(marks, num, value) ? await contentOf(file, value, num) : null;
      if (plain) noInlineJpeg(plain, num);
      const made = plain
        ? await seenContent(plain, raw)
        : await strippedStream(file, value, raw, num, marks, maxInflated);
      if (made.image) images[made.image]++;
      if (made.bytes !== raw) marks.add(num, REMADE);
      if (ed.removed || made.bytes !== raw) removed = true;
      writeStream(measure, num, dict, made, NEXT);
    } else {
      const v = rewrite(value, ed, marks.has(num, ANNOT));
      if (ed.removed) removed = true;
      writeValue(measure, num, v, NEXT);
    }
    if (measure.at > COPY_MOST)
      throw refusedAt("document-too-large", "pdf-copy", { size: measure.at, bound: COPY_MOST });
  }

  if (!removed && (await isSingleRevision(file, d, marks))) return null;
  file.release();
  const room = measure.at + ENTRY * queue.length + FRAME;
  const bytes = await write(d, file, marks, rootNum, aims, room, maxInflated);
  file.release();
  await provePdf(bytes, openPdf);
  return { bytes, images };
}

/** Whether a stream is what a page paints, or a drawing in one. */
const isContent = (marks: Marks, num: number, { dict }: PdfStream): boolean =>
  marks.has(num, CONTENT) || nameOf(dict.Subtype) === "Form" || dict.PatternType === 1;

const atOf =
  (file: PdfRevision): At =>
  (v) => {
    const n = refNum(v);
    return n === null ? v : objectOf(file, n);
  };

/** Refuses a copy in which anything can still be read that it is to be without: the bytes written are opened as any
 *  file's are, and every object of theirs asked again. What its pictures hold was taken out by their own bytes. */
async function provePdf(bytes: Uint8Array, openPdf: PdfOpener): Promise<void> {
  const unclean = (): Refused => refusedAt("document-unreadable", "pdf-copy-not-clean");
  const file = (await openPdf(bytes))?.revision();
  const reached = file?.reached({ t: "dict", map: file.trailer });
  const rootNum = refNum(file?.trailer.Root);
  if (!file || !reached || reached.lost || rootNum === null) throw unclean();
  const root = objectOf(file, rootNum);
  if (!isDict(root) || file.trailer.Info || file.trailer.ID) throw unclean();
  const marks = marked(file, reached.numbers, rootNum);
  const at = atOf(file);
  const aims = aimsOf(root.map, at);
  for (const num of reached.numbers) {
    const value = objectOf(file, num);
    const ed: Edit = {
      removed: false,
      marks,
      isWhole: true,
      refs: () => {},
      num,
      at,
      aims,
      isRoot: num === rootNum,
      names: 0,
    };
    if (isStream(value)) {
      rewriteDict(value.dict, ed, false);
      if (isContent(marks, num, value)) {
        const plain = await file.streamDecoded(value);
        if (!plain || withoutUnseen(plain)) throw unclean();
      }
    } else rewrite(value, ed, marks.has(num, ANNOT));
    if (ed.removed) throw unclean();
  }
  file.release();
}

function rawOf(file: PdfRevision, value: PdfStream, num: number): Uint8Array {
  const raw = file.streamRawBytes(value);
  if (!raw) throw unread(file, refusedAt("document-unreadable", "pdf-stream-unreadable", { num }));
  return raw;
}

/** A stream's bytes for the copy, whether they are no longer under its filters, and what became of a picture. */
interface Made {
  readonly bytes: Uint8Array;
  readonly isPlain: boolean;
  /** Whether it is packed here, under that filter alone. */
  readonly isPacked?: true;
  readonly image: "stripped" | "unchanged" | null;
}

/** Whether a stream is a colour profile: nothing else states a number of colours and no kind of its own. */
const isProfile = (dict: Dict): boolean =>
  typeof dict.N === "number" && !dict.Type && !dict.Subtype && dict.FunctionType === undefined;
const isSame = (a: Uint8Array, b: Uint8Array): boolean => a.length === b.length && a.every((c, i) => c === b[i]);

// A stream with its picture's own metadata taken out, or a picture's globals without their comments; the bytes `raw`
// themselves where nothing of them goes. The same each time it is asked.
async function strippedStream(
  file: PdfRevision,
  value: PdfStream,
  raw: Uint8Array,
  num: number,
  marks: Marks,
  maxInflated: number,
): Promise<Made> {
  const filters = filtersOf(value.dict);
  const isImage =
    nameOf(value.dict.Subtype) === "Image" ||
    filters.includes("DCTDecode") ||
    filters.includes("DCT") ||
    filters.includes("JPXDecode");
  let bytes = raw;
  let image: Made["image"] = null;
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
      if (filters.length > 1) throw refusedAt("image-not-cleanable", "pdf-image-under-filter", { num, filter: coded });
      const kind = imageKind(bytes);
      if (!kind) throw refusedAt("image-data-corrupt", "pdf-image-not-image-file", { num, filter: coded });
      const r = await cleanImage(bytes, kind, `object-${num}`, maxInflated);
      if (r.changed) {
        bytes = r.bytes;
        changed = true;
      }
    }
    image = changed ? "stripped" : "unchanged";
  }
  if (isProfile(value.dict)) {
    // A screen's own profile often bears its owner's name.
    const plain = filters.length ? await file.streamDecoded(value) : raw;
    const bare = plain === null ? null : bareProfile(plain);
    if (plain !== null && bare !== null && !isSame(bare, plain))
      return { bytes: await compress(bare, "deflate"), isPlain: true, isPacked: true, image };
  }
  if (marks.has(num, GLOBALS)) {
    const plain = filters.length ? await file.streamDecoded(value) : raw;
    if (!plain) throw undecoded(file, refusedAt("image-not-cleanable", "pdf-jbig2-globals-undecodable", { num }));
    const r = jbig2WithoutComments(plain, `object-${num}`);
    if (r.changed) return { bytes: r.bytes, isPlain: true, image };
  }
  return { bytes, isPlain: false, image };
}

// What the walk needs to know of an object before it reaches it: which numbers are annotations, content streams
// (whose inline images are read) and JBIG2 globals; which pages are among the pages, and which fields they show.
function marked(file: PdfRevision, numbers: readonly number[], rootNum: number): Marks {
  const marks = new Marks(numbers);
  const refsIn = (v: PdfValue | PdfStream | undefined, mark: number): void => {
    if (v === null || v === undefined || typeof v !== "object") return;
    if (v.t === "ref") marks.add(v.n, mark);
    else if (v.t === "arr") for (const x of v.items) refsIn(x, mark);
  };
  const deref = (v: PdfValue | undefined): PdfValue | PdfStream | undefined => {
    const n = refNum(v);
    return n === null ? v : objectOf(file, n);
  };
  // Whether what `v` leads to wasn't gone through so before. What stands in the object itself is new each time.
  const isNew = (v: PdfValue | undefined, mark: number): boolean => {
    const n = refNum(v);
    return n === null ? Boolean(v) : marks.add(n, mark);
  };
  const root = objectOf(file, rootNum);
  const waiting: (PdfValue | undefined)[] = [isDict(root) ? root.map.Pages : undefined];
  let pages = 0;
  while (waiting.length > 0) {
    const next = waiting.pop();
    const n = refNum(next);
    if (n !== null && !marks.add(n, LISTED)) continue;
    const node = deref(next);
    if (!isDict(node)) continue;
    const kids = deref(node.map.Kids);
    if (kids !== null && typeof kids === "object" && kids.t === "arr") for (const kid of kids.items) waiting.push(kid);
    else pages++;
    const listed = deref(node.map.Annots);
    if (listed !== null && typeof listed === "object" && listed.t === "arr")
      for (const one of listed.items) {
        const box = refNum(one) === null ? null : deref(one);
        if (isDict(box) && !isHiddenBy(box.map)) marks.add(refNum(one)!, SHOWN);
      }
  }
  for (const num of numbers) {
    const v = objectOf(file, num);
    const map = isDict(v) ? v.map : isStream(v) ? v.dict : null;
    if (!map) continue;
    // A page that was taken out of the file is often still in it, whole, where something else names it.
    if (pages > 0 && nameOf(map.Type) === "Page" && !marks.has(num, LISTED)) marks.add(num, GONE);
    if (isNew(map.Annots, ANNOTS)) refsIn(deref(map.Annots), ANNOT);
    if (nameOf(map.Type) === "Page" && isNew(map.Contents, CONTENTS)) {
      const c = deref(map.Contents);
      refsIn(c !== null && typeof c === "object" && c.t === "arr" ? c : map.Contents, CONTENT);
    }
    // An answer to a comment, and the window it opens in, need stand in no page's list.
    refsIn(map.IRT, ANNOT);
    refsIn(map.Popup, ANNOT);
    const parms = isNew(map.DecodeParms, PARMS) ? deref(map.DecodeParms) : null;
    const list = parms !== null && typeof parms === "object" && parms.t === "arr" ? parms.items : [parms];
    for (const x of list) {
      const p = isStream(x) ? null : deref(x);
      if (isDict(p)) refsIn(p.map.JBIG2Globals, GLOBALS);
    }
    const procs = isNew(map.CharProcs, PROCS) ? deref(map.CharProcs) : null;
    if (isDict(procs)) for (const p of Object.values(procs.map)) refsIn(p, CONTENT);
    const ap = isNew(map.AP, LOOKS) ? deref(map.AP) : null;
    if (isDict(ap))
      for (const k of ["N", "R", "D"]) {
        const entry = ap.map[k];
        if (!isNew(entry, STATES)) continue;
        const a = deref(entry);
        const n = refNum(entry);
        if (n !== null && isStream(a)) marks.add(n, CONTENT);
        else if (isDict(a)) for (const x of Object.values(a.map)) refsIn(x, CONTENT);
      }
  }
  return marks;
}

/** Whether an annotation's own flags hide it, on paper too. */
const isHiddenBy = ({ F }: Dict): boolean =>
  typeof F === "number" && ((F & 2) !== 0 || ((F & 32) !== 0 && (F & 4) === 0));
/** The deepest that a field's parts are gone through. */
const PARTS_DEEP = 16;
/** Whether any page shows a box of a field, whose own number is `num` where it is an object itself. */
function isFieldShown(map: Dict, num: number | null, marks: Marks, at: At, deep = 0): boolean {
  const kids = at(map.Kids);
  if (kids !== null && typeof kids === "object" && kids.t === "arr" && kids.items.length > 0)
    return (
      deep >= PARTS_DEEP ||
      kids.items.some((kid) => {
        const part = at(kid);
        return isDict(part) && isFieldShown(part.map, refNum(kid), marks, at, deep + 1);
      })
    );
  // One that stands in a page's list itself has no number.
  return num === null ? !isHiddenBy(map) : marks.has(num, SHOWN);
}

interface Edit {
  removed: boolean;
  readonly marks: Marks;
  /** Whether nothing of the object was rewritten yet, so that what comes is the object itself. */
  isWhole: boolean;
  readonly refs: (n: number) => void;
  readonly num: number;
  readonly at: At;
  readonly aims: Aims;
  /** Whether it is the catalog, and nothing of it was rewritten yet. */
  isRoot: boolean;
  /** How many names in the object have a number in their place. */
  names: number;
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
      if (ed.marks.has(v.n, GONE)) {
        ed.removed = true;
        return null;
      }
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
      const isAnnot = annot || type === "Annot" || sub === "Widget";
      const isSig = type === "Sig" || type === "DocTimeStamp";
      // What stands in the catalog is none itself.
      const { isRoot, isWhole } = ed;
      ed.isRoot = false;
      ed.isWhole = false;
      const isField = sub === "Widget" || v.map.FT !== undefined;
      const number = isWhole ? ed.num : null;
      let hidden: boolean | null = null;
      const holder = {
        map: v.map,
        isRoot,
        isAnnot,
        isHidden: () =>
          (hidden ??= isField ? !isFieldShown(v.map, number, ed.marks, ed.at) : isAnnot && isHiddenBy(v.map)),
        at: ed.at,
        aims: ed.aims,
        number: () => `${ed.num}-${++ed.names}`,
      };
      const keys = Object.keys(v.map);
      let map: Record<string, PdfValue> | null = null;
      keys.forEach((k, i) => {
        const x = v.map[k] ?? null;
        const drop =
          DROP_EVERYWHERE.has(k) ||
          ed.marks.has(refNum(x) ?? -1, GONE) ||
          (isSig && DROP_FROM_SIG.has(k)) ||
          (k === "V" && nameOf(v.map.FT) === "Sig") ||
          (type === "Catalog" && (k === "Perms" || k === "DSS")) ||
          (isAnnot && DROP_FROM_ANNOT.includes(k));
        const seen = drop ? undefined : seenOf(holder, k, x);
        if (seen !== x) ed.removed = true;
        const y =
          seen === undefined
            ? undefined
            : rewrite(seen, ed, k === "Annots" && seen !== null && typeof seen === "object" && seen.t === "arr");
        if (y !== x && !map) {
          map = {};
          for (const p of keys.slice(0, i)) map[p] = v.map[p] ?? null;
        }
        if (map && y !== undefined) map[k] = y;
      });
      return map ? { t: "dict", map } : v;
    }
  }
}

const isSpace = (c: number | undefined): boolean =>
  c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0x0b || c === 0xa0;
const isWord = (c: number | undefined): boolean =>
  c !== undefined && ((c >= 0x30 && c <= 0x39) || (c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a) || c === 0x5f);
/** Where the name `word` that begins at `at` ends, any letter of it by its number too (`/D#43T`), or 0 for another. */
const endOf = (d: Uint8Array, at: number, word: string): number => {
  for (let i = 0; i < word.length; i++) {
    let c = d[at++];
    if (i > 0 && c === 0x23) {
      c = Number.parseInt(String.fromCharCode(d[at] ?? 0, d[at + 1] ?? 0), 16);
      at += 2;
    }
    if (c !== word.charCodeAt(i)) return 0;
  }
  return isWord(d[at]) || d[at] === 0x23 ? 0 : at;
};
const endOfJpegName = (d: Uint8Array, at: number): number => endOf(d, at, "/DCT") || endOf(d, at, "/DCTDecode");
/** Past the blanks and the comments that stand from `at`. */
const pastBlanks = (d: Uint8Array, at: number, to: number): number => {
  for (; at < to; at++) {
    if (d[at] === 0x25) while (at < to && d[at] !== 0x0a && d[at] !== 0x0d) at++;
    else if (!isSpace(d[at]) && d[at] !== 0) break;
  }
  return Math.min(at, to);
};

// Whether an inline picture's entries, which stand from `from` to `to`, name JPEG as its filter or as one of a list of
// them. Read by the byte, since what stands there may be as long as a page's whole content.
function namesJpeg(d: Uint8Array, from: number, to: number): boolean {
  let isInList = false;
  for (let i = from; i < to; i++) {
    if (d[i] === 0x5d) isInList = false;
    if (d[i] !== 0x2f) continue;
    if (isInList && endOfJpegName(d, i)) return true;
    const end = endOf(d, i, "/Filter") || endOf(d, i, "/F");
    if (end === 0) continue;
    const at = pastBlanks(d, end, to);
    if (endOfJpegName(d, at)) return true;
    isInList ||= d[at] === 0x5b;
    i = at - 1;
  }
  return false;
}

/** A content as it reads; one that can't be decoded is refused. */
async function contentOf(file: PdfRevision, stream: PdfStream, num: number): Promise<Uint8Array> {
  const d = await file.streamDecoded(stream);
  if (!d) throw undecoded(file, refusedAt("document-unreadable", "pdf-content-undecodable", { num }));
  return d;
}

/** A content without what it states and doesn't paint, or as the file has it where it states nothing so. */
async function seenContent(plain: Uint8Array, raw: Uint8Array): Promise<Made> {
  const seen = withoutUnseen(plain);
  return seen === null
    ? { bytes: raw, isPlain: false, image: null }
    : { bytes: await compress(seen, "deflate"), isPlain: true, isPacked: true, image: null };
}

// Refuses a content that paints a JPEG inline.
function noInlineJpeg(d: Uint8Array, num: number): void {
  const ws = (c: number | undefined): boolean =>
    c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0;
  const delim = (c: number | undefined): boolean => ws(c) || c === 0x5d || c === 0x29 || c === 0x3e || c === 0x7d;
  const isDataAt = (at: number): boolean => ws(d[at - 1]) && d[at] === 0x49 && d[at + 1] === 0x44 && ws(d[at + 2]);
  // A page's content may be parted between any two words, so a picture's entries may have begun in a stream before, and
  // go on in one after. There a filter's name stands before another entry, a list's end or the data; one that content
  // itself names stands before what is done with it.
  let isBegun = false;
  for (let i = 0; i + 2 < d.length; i++) {
    const end = !isBegun && d[i] === 0x2f ? endOfJpegName(d, i) : 0;
    if (end > 0) {
      const next = pastBlanks(d, end, d.length);
      if (next === d.length || d[next] === 0x2f || d[next] === 0x5d || (d[next] === 0x49 && d[next + 1] === 0x44))
        throw refusedAt("image-not-cleanable", "pdf-inline-jpeg", { num });
      i = next - 1;
      continue;
    }
    if (d[i] !== 0x42 || d[i + 1] !== 0x49 || !ws(d[i + 2]) || (i > 0 && !delim(d[i - 1]))) continue;
    isBegun = true;
    let j = i + 2;
    while (j + 2 < d.length && !isDataAt(j)) j++;
    if (namesJpeg(d, i + 2, j)) throw refusedAt("image-not-cleanable", "pdf-inline-jpeg", { num });
    i = j + 2;
  }
}

// Whether the original is one revision whose every object the copy keeps: nothing before its signature or after its end,
// one `startxref`, each object number defined once, in the file or in an object stream, and every object reached. Any
// doubt answers false.
async function isSingleRevision(file: PdfRevision, d: Uint8Array, marks: Marks): Promise<boolean> {
  const s = latin1(d);
  const end = s.indexOf("startxref");
  if (end === -1 || s.includes("startxref", end + 1)) return false;
  if (!s.startsWith("%PDF-") || s.slice(s.lastIndexOf("%%EOF") + 5).trim() !== "") return false;
  const others = new Set<number>();
  const isFirst = (n: number): boolean => {
    if (marks.placeOf(n) >= 0) return marks.add(n, DEFINED);
    const before = others.size;
    return others.add(n).size > before;
  };
  for (const m of s.matchAll(/(?:^|[^\d])(\d+)\s+(\d+)\s+obj\b/g)) {
    const n = Number(m[1]);
    if (!isFirst(n)) return false;
    if (marks.has(n, KEPT)) continue;
    const v = file.object(n);
    const type = isStream(v) ? nameOf(v.dict.Type) : null;
    if (type === "XRef") continue;
    if (type !== "ObjStm" || !isStream(v)) return false;
    const body = await file.streamDecoded(v);
    if (!body || typeof v.dict.First !== "number" || !holdsOnlyKept(body, v.dict.First, marks, isFirst)) return false;
  }
  return true;
}

// Whether every object that an object stream's header names, before `first`, is one that the copy keeps, and is defined
// nowhere else.
function holdsOnlyKept(body: Uint8Array, first: number, marks: Marks, isFirst: (n: number) => boolean): boolean {
  let num: number | null = null;
  for (let i = 0; i < first && i < body.length; ) {
    if (isSpace(body[i])) {
      i++;
      continue;
    }
    let v = 0;
    const from = i;
    for (; i < first && body[i]! >= 0x30 && body[i]! <= 0x39; i++) v = v * 10 + body[i]! - 0x30;
    if (i === from) return false;
    if (num === null) num = v;
    else {
      if (!marks.has(num, KEPT) || !isFirst(num)) return false;
      num = null;
    }
  }
  return true;
}

// ---- the writer ----

const HEX = "0123456789ABCDEF";
const DELIM = new Set("()<>[]{}/%#".split(""));
/** What the table takes for one object, and more than what stands around the objects takes besides. */
const ENTRY = 20;
const FRAME = 256;

/** Where the copy is written, or, with no array, where what it comes to is counted. */
class Sink {
  at = 0;
  readonly to: Uint8Array | null;
  constructor(to: Uint8Array | null) {
    this.to = to;
  }

  text(s: string): void {
    if (this.to) for (let i = 0; i < s.length; i++) this.to[this.at + i] = s.charCodeAt(i);
    this.at += s.length;
  }

  bytes(b: Uint8Array): void {
    this.to?.set(b, this.at);
    this.at += b.length;
  }

  // A string written as a hex string of its exact bytes, never rebuilt from its text: a binary string, or a UTF-16
  // string of odd length, is read back byte for byte.
  hex(b: Uint8Array): void {
    this.text("<");
    if (this.to)
      for (let i = 0; i < b.length; i++) {
        this.to[this.at + 2 * i] = HEX.charCodeAt(b[i]! >> 4);
        this.to[this.at + 2 * i + 1] = HEX.charCodeAt(b[i]! & 15);
      }
    this.at += 2 * b.length;
    this.text(">");
  }
}

/** The number an object goes by in the copy, by its number in the file. */
type Renumber = (n: number) => number;
const NEXT: Renumber = (n) => n + 1;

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
function put(to: Sink, v: PdfValue | undefined, renumber: Renumber): void {
  if (v === null || v === undefined) return to.text("null");
  if (typeof v === "boolean") return to.text(String(v));
  if (typeof v === "number") return to.text(num(v));
  switch (v.t) {
    case "name":
      return to.text(name(v.v));
    case "str":
      if (!(v.raw instanceof Uint8Array)) throw refusedAt("document-unreadable", "pdf-string-without-bytes");
      return to.hex(v.raw);
    case "ref":
      return to.text(`${renumber(v.n)} 0 R`);
    case "arr":
      to.text("[");
      v.items.forEach((x, i) => {
        if (i) to.text(" ");
        put(to, x, renumber);
      });
      return to.text("]");
    case "dict":
      return putDict(to, v.map, renumber, null);
  }
}

// A dictionary; for a stream's, its length in place of the one it states, and no filter where it is under none now.
function putDict(to: Sink, map: Dict, renumber: Renumber, stream: Made | null): void {
  to.text("<<");
  let isFirst = true;
  const entry = (k: string, x: PdfValue | undefined): void => {
    to.text(`${isFirst ? "" : " "}${name(k)} `);
    isFirst = false;
    put(to, x, renumber);
  };
  for (const k of Object.keys(map)) {
    if (stream && (k === "Length" || (stream.isPlain && (k === "Filter" || k === "DecodeParms")))) continue;
    entry(k, map[k]);
  }
  if (stream?.isPacked) entry("Filter", { t: "name", v: "FlateDecode" });
  if (stream) entry("Length", stream.bytes.length);
  to.text(">>");
}

function writeValue(to: Sink, n: number, v: PdfValue, renumber: Renumber): void {
  to.text(`${renumber(n)} 0 obj\n`);
  put(to, v, renumber);
  to.text("\nendobj\n");
}

function writeStream(to: Sink, n: number, dict: Dict, made: Made, renumber: Renumber): void {
  to.text(`${renumber(n)} 0 obj\n`);
  putDict(to, dict, renumber, made);
  to.text("\nstream\n");
  to.bytes(made.bytes);
  to.text("\nendstream\nendobj\n");
}

// The copy: header, the kept objects renumbered from 1 in the order of their old numbers, the table, the trailer,
// written into one array of `room` bytes, which they fill but for a few.
async function write(
  d: Uint8Array,
  file: PdfRevision,
  marks: Marks,
  rootNum: number,
  aims: Aims,
  room: number,
  maxInflated: number,
): Promise<Uint8Array> {
  const version = /%PDF-(\d\.\d)/.exec(latin1(d, 0, Math.min(d.length, 1024)))?.[1] ?? "1.7";
  const { numbers } = marks;
  const renumbered = new Uint32Array(numbers.length);
  let count = 0;
  for (let i = 0; i < numbers.length; i++) if (marks.isAt(i, KEPT)) renumbered[i] = ++count;
  const renumber: Renumber = (n) => renumbered[marks.placeOf(n)]!;
  const to = new Sink(new Uint8Array(room));
  to.text(`%PDF-${version}\n%\xe2\xe3\xcf\xd3\n`);
  const offsets = new Uint32Array(count);
  const at = atOf(file);
  for (const [i, n] of numbers.entries()) {
    if (!marks.isAt(i, KEPT)) continue;
    offsets[renumbered[i]! - 1] = to.at;
    const value = objectOf(file, n);
    const ed: Edit = {
      removed: false,
      marks,
      isWhole: true,
      refs: () => {},
      num: n,
      at,
      aims,
      isRoot: n === rootNum,
      names: 0,
    };
    if (isStream(value)) {
      const raw = rawOf(file, value, n);
      const made = !marks.isAt(i, REMADE)
        ? { bytes: raw, isPlain: false, image: null }
        : isContent(marks, n, value)
          ? await seenContent(await contentOf(file, value, n), raw)
          : await strippedStream(file, value, raw, n, marks, maxInflated);
      writeStream(to, n, rewriteDict(value.dict, ed, false), made, renumber);
    } else writeValue(to, n, rewrite(value, ed, marks.isAt(i, ANNOT)), renumber);
  }
  const start = to.at;
  to.text(`xref\n0 ${count + 1}\n0000000000 65535 f\r\n`);
  for (const o of offsets) to.text(`${String(o).padStart(10, "0")} 00000 n\r\n`);
  to.text(`trailer\n<</Size ${count + 1} /Root ${renumber(rootNum)} 0 R>>\nstartxref\n${start}\n%%EOF\n`);
  return to.to!.subarray(0, to.at);
}
