// The edits to one XML part, made in one pass over its bytes: a part is never held as a string, and the copy is never
// larger than the part. Every byte outside an edited tag or a removed content is copied as it was.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { ScanCounts } from "../../contract.ts";
import { latin1 } from "../bytes.ts";
import { decoder, utf8 } from "../platform.ts";
import { refusedAt } from "../refusal.ts";

const OOXML = (s: string): string[] => [`http://schemas.openxmlformats.org/${s}`];
/** The namespaces the edits name, each by every URI that means it; a prefix is resolved through the part's own
 *  declarations, never assumed. */
const NS = {
  dc: ["http://purl.org/dc/elements/1.1/"],
  dcterms: ["http://purl.org/dc/terms/"],
  cp: ["http://schemas.openxmlformats.org/package/2006/metadata/core-properties"],
  ep: [
    ...OOXML("officeDocument/2006/extended-properties"),
    "http://purl.oclc.org/ooxml/officeDocument/extendedProperties",
  ],
  w: [...OOXML("wordprocessingml/2006/main"), "http://purl.oclc.org/ooxml/wordprocessingml/main"],
  w15: ["http://schemas.microsoft.com/office/word/2012/wordml"],
  w16cex: ["http://schemas.microsoft.com/office/word/2018/wordml/cex"],
  w16du: ["http://schemas.microsoft.com/office/word/2023/wordml/word16du"],
  p: [...OOXML("presentationml/2006/main"), "http://purl.oclc.org/ooxml/presentationml/main"],
  p15: ["http://schemas.microsoft.com/office/powerpoint/2012/main"],
  p188: ["http://schemas.microsoft.com/office/powerpoint/2018/8/main"],
  p1912: ["http://schemas.microsoft.com/office/powerpoint/2019/12/main"],
  p223: ["http://schemas.microsoft.com/office/powerpoint/2022/03/main"],
  p228: ["http://schemas.microsoft.com/office/powerpoint/2022/08/main"],
  cr: ["http://schemas.microsoft.com/office/comments/2020/reactions"],
  tasks: ["http://schemas.microsoft.com/office/tasks/2019/documenttasks"],
  x: [...OOXML("spreadsheetml/2006/main"), "http://purl.oclc.org/ooxml/spreadsheetml/main"],
  xtc: ["http://schemas.microsoft.com/office/spreadsheetml/2018/threadedcomments"],
  x15: ["http://schemas.microsoft.com/office/spreadsheetml/2010/11/main"],
  x15ac: ["http://schemas.microsoft.com/office/spreadsheetml/2010/11/ac"],
  rel: ["http://schemas.openxmlformats.org/package/2006/relationships"],
  ct: ["http://schemas.openxmlformats.org/package/2006/content-types"],
  w14: ["http://schemas.microsoft.com/office/word/2010/wordml"],
  wp: [...OOXML("drawingml/2006/wordprocessingDrawing"), "http://purl.oclc.org/ooxml/drawingml/wordprocessingDrawing"],
  pic: [...OOXML("drawingml/2006/picture"), "http://purl.oclc.org/ooxml/drawingml/picture"],
  xdr: [...OOXML("drawingml/2006/spreadsheetDrawing"), "http://purl.oclc.org/ooxml/drawingml/spreadsheetDrawing"],
  v: ["urn:schemas-microsoft-com:vml"],
  o: ["urn:schemas-microsoft-com:office:office"],
  xlink: ["http://www.w3.org/1999/xlink"],
  text: ["urn:oasis:names:tc:opendocument:xmlns:text:1.0"],
  table: ["urn:oasis:names:tc:opendocument:xmlns:table:1.0"],
  style: ["urn:oasis:names:tc:opendocument:xmlns:style:1.0"],
  calcext: ["urn:org:documentfoundation:names:experimental:calc:xmlns:calcext:1.0"],
  officeooo: ["http://openoffice.org/2009/office"],
  meta: ["urn:oasis:names:tc:opendocument:xmlns:meta:1.0"],
  loext: ["urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0"],
  r: [...OOXML("officeDocument/2006/relationships"), "http://purl.oclc.org/ooxml/officeDocument/relationships"],
  editor: [
    "http://www.inkscape.org/namespaces/inkscape",
    "http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd",
    ...[
      "AdobeIllustrator/10.0",
      "AdobeSVGViewerExtensions/3.0",
      "Extensibility/1.0",
      "Graphs/1.0",
      "Variables/1.0",
      "SaveForWeb/1.0",
      "ImageReplacement/1.0",
      "Flows/1.0",
      "GenericCustomNamespace/1.0",
      "XPath/1.0",
    ].map((n) => `http://ns.adobe.com/${n}/`),
  ],
  manifest: ["urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"],
  config: ["urn:oasis:names:tc:opendocument:xmlns:config:1.0"],
};
/** A namespace's key. */
export type Ns = keyof typeof NS;
const URI_NS = new Map<string, string>(
  Object.entries(NS).flatMap(([k, uris]) => uris.map((u): [string, string] => [u, k])),
);

const LT = 0x3c;
const GT = 0x3e;
const SLASH = 0x2f;
const EQ = 0x3d;
const Q1 = 0x22;
const Q2 = 0x27;
const LBRACKET = 0x5b;
const isWs = (c: number | undefined): boolean => c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09;
const str = (d: Uint8Array, a: number, b: number): string => latin1(d, a, b - a);

/** The longest a tag may be. */
const TAG_MAX = boundOf("xml", "tag");

/** The pass yields after this many tags. */
const YIELD_TOKENS = 1 << 16;

/** The counters of one clean, and what the pass awaits every YIELD_TOKENS tags. */
export interface Scan extends ScanCounts {
  readonly yieldNow: () => Promise<void>;
}

/** Fresh counters; by default a yield is a turn of the microtask queue. */
export const newScan = (yieldNow: () => Promise<void> = () => Promise.resolve()): Scan => ({
  scanned: 0,
  tokens: 0,
  yields: 0,
  yieldNow,
});

const tooLong = (where: string) => refusedAt("document-unreadable", "tag-past-limit", { part: where, limit: TAG_MAX });

interface Attr {
  readonly ns: number;
  readonly name: string;
  readonly q: number;
  readonly vs: number;
  readonly ve: number;
}

// A start tag at `lt`: its name, attributes (where each starts, its name, quote, and where its value starts and ends),
// where it ends, whether it closes itself; null when it does not end. Past `stop` it is too long, when the part goes on.
function startTag(
  d: Uint8Array,
  lt: number,
  stop: number,
  over: () => Error,
): { name: string; attrs: Attr[]; end: number; self: boolean } | null {
  const cap = stop < d.length ? over : null;
  const end = Math.min(d.length, stop);
  const fail = () => {
    if (cap) throw cap();
    return null;
  };
  let i = lt + 1;
  while (i < end && !isWs(d[i]) && d[i] !== GT && d[i] !== SLASH) i++;
  const name = str(d, lt + 1, i);
  const attrs: Attr[] = [];
  for (;;) {
    while (i < end && isWs(d[i])) i++;
    if (i >= end) return fail();
    if (d[i] === GT) return { name, attrs, end: i + 1, self: false };
    if (d[i] === SLASH && i + 1 < end && d[i + 1] === GT) return { name, attrs, end: i + 2, self: true };
    const ns = i;
    while (i < end && d[i] !== EQ && !isWs(d[i]) && d[i] !== GT) i++;
    const an = str(d, ns, i);
    while (i < end && isWs(d[i])) i++;
    if (i >= end) return fail();
    if (d[i] !== EQ) return null;
    i++;
    while (i < end && isWs(d[i])) i++;
    if (i >= end) return fail();
    const q = d[i]!;
    if (q !== Q1 && q !== Q2) return null;
    const ve = d.subarray(0, end).indexOf(q, i + 1);
    if (ve < 0) return fail();
    attrs.push({ ns, name: an, q, vs: i + 1, ve });
    i = ve + 1;
  }
}

/** The attributes of the start tag at `lt`, by their local names; null when it is none that can be read. Throws for one
 *  past the tag limit. */
export function attributesAt(
  d: Uint8Array,
  lt: number,
  where: string,
): { readonly by: ReadonlyMap<string, string>; readonly end: number } | null {
  const tag = startTag(d, lt, lt + TAG_MAX, () => tooLong(where));
  return tag && { by: new Map(tag.attrs.map((a) => [split(a.name)[1], str(d, a.vs, a.ve)])), end: tag.end };
}

const split = (qn: string): [string, string] => {
  const c = qn.indexOf(":");
  return c < 0 ? ["", qn] : [qn.slice(0, c), qn.slice(c + 1)];
};
const key = ([ns, local]: readonly [string | null, string]): string => `${ns} ${local}`;

/** A qualified name: a namespace key, or "" for an unqualified attribute, and a local name. */
export type QName = readonly [string, string];

/** The date written where a format requires one, so that the copy opens and tells no time. It is as short as a date and
 *  time can be, so it never outgrows what it replaces. */
export const FIXED_DATE = "1980-01-01T00:00:00";
/** What stands for an address where a format requires one: it leads nowhere. */
export const NOWHERE = "x";
/** What stands for a field's instruction in Word, so that the field goes on showing what it showed: Word and others never
 *  draw a field of this kind anew. */
export const AS_SHOWN = "ADDIN";
type Written = "" | typeof FIXED_DATE | typeof NOWHERE | typeof AS_SHOWN;

/** The edits to one part: elements removed whole; elements emptied; elements whose tags alone go, so that
 *  what they show stands as plain text; attributes set to "" or to the fixed date (to "" where
 *  it would not fit, what stood there being no date) or, value null, removed, on one element or any, when their value passes `when`; elements dropped when their attributes pass `when`; and
 *  namespaces whose every element and attribute is removed. */
export interface XmlRules {
  readonly remove?: readonly QName[];
  readonly empty?: readonly QName[];
  readonly unwrap?: readonly QName[];
  readonly attrs?: readonly {
    readonly el?: QName;
    readonly attr: QName;
    /** What stands in its place, or is made of it, which is no longer than it. */
    readonly value: Written | null | ((v: string) => string);
    /** Of its value, and of all that its element's tag states. */
    readonly when?: (v: string, attrs: () => Readonly<Record<string, string>>) => boolean;
  }[];
  /** Elements whose text, up to the next tag, gives way to `to` where it passes; to nothing where that is longer. */
  readonly textWhen?: readonly { readonly el: QName; readonly when: (text: string) => boolean; readonly to: Written }[];
  /** The element, and its attribute, that says where a field begins and ends: between the two, what follows a text that
   *  gave way is more of the same instruction, and is emptied. A field inside another is judged by itself. */
  readonly fieldMark?: { readonly el: QName; readonly attr: string };
  readonly drop?: readonly {
    readonly el: QName;
    readonly when: (attrs: Readonly<Record<string, string>>) => boolean;
  }[];
  readonly removeNs?: readonly string[];
  readonly authorRuns?: boolean;
}

/** A part's bytes with the rules applied in one pass, or the same bytes when nothing changed. The pass is linear:
 *  every search is bounded by the tag limit or runs forward from where the last ended, the bytes scanned are counted,
 *  and every 65,536 tags it awaits `scan.yieldNow()`. A part in UTF-16 is edited as UTF-8 and written back as UTF-16.
 *  Edits only shorten, so with `inPlace` the part is edited in its own buffer. */
export async function editXml(
  bytes: Uint8Array,
  rules: XmlRules,
  opts: { readonly inPlace?: boolean; readonly where?: string; readonly scan?: Scan } = {},
): Promise<Uint8Array> {
  const inPlace = opts.inPlace ?? false;
  const where = opts.where ?? "?";
  const scan = opts.scan ?? newScan();
  const le = bytes[0] === 0xff && bytes[1] === 0xfe,
    be = bytes[0] === 0xfe && bytes[1] === 0xff;
  if (le || be) {
    const text = utf8(decoder(le ? "utf-16le" : "utf-16be").decode(bytes.subarray(2)));
    const out = await edit(text, rules, true, where, scan);
    if (out === text) return bytes;
    const s = decoder("utf-8").decode(out);
    const w = new Uint8Array(2 + 2 * s.length);
    w.set(bytes.subarray(0, 2));
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      w[2 + 2 * i + (le ? 0 : 1)] = c & 255;
      w[2 + 2 * i + (le ? 1 : 0)] = c >> 8;
    }
    return w;
  }
  return edit(bytes, rules, inPlace, where, scan);
}

async function edit(d: Uint8Array, rules: XmlRules, inPlace: boolean, where: string, scan: Scan): Promise<Uint8Array> {
  const {
    remove = [],
    empty = [],
    attrs = [],
    drop = [],
    removeNs = [],
    textWhen = [],
    unwrap = [],
    fieldMark,
  } = rules;
  const wholeNs = new Set<string | null>(removeNs);
  const removeSet = new Set(remove.map(key)),
    emptySet = new Set(empty.map(key)),
    unwrapSet = new Set(unwrap.map(key));
  const dropBy = new Map(drop.map((r) => [key(r.el), r.when]));
  const textBy = new Map(textWhen.map((r) => [key(r.el), r]));
  const locals = new Set(
    [
      ...remove,
      ...empty,
      ...unwrap,
      ...(fieldMark ? [fieldMark.el] : []),
      ...[...drop, ...textWhen].map((r) => r.el),
      ...attrs.flatMap((r) => (r.el ? [r.el] : [])),
    ].map((x) => x[1]),
  );
  const markEl = fieldMark ? key(fieldMark.el) : null;
  // The fields that stand open, the innermost last: whether the instruction of each gave way.
  const open: boolean[] = [];
  const attrLocals = new Set(attrs.map((r) => r.attr[1]));
  const prefixes = new Map<string, string>();
  const nsOf = (prefix: string): string | null => URI_NS.get(prefixes.get(prefix) ?? "") ?? null;
  const out = inPlace ? d : new Uint8Array(d.length);
  let w = 0;
  let i = 0;
  let changed = false;
  let skip: { name: string; depth: number; keepEnd: boolean } | null = null;
  const over = () => tooLong(where);
  const copy = (a: number, b: number): void => {
    if (skip || b <= a) return;
    if (inPlace) {
      if (w !== a) d.copyWithin(w, a, b);
    } else out.set(d.subarray(a, b), w);
    w += b - a;
  };
  const put = (s: string): void => {
    for (let k = 0; k < s.length; k++) out[w++] = s.charCodeAt(k);
  };

  const idx = (byte: number, from: number, to = d.length): number => {
    const at = d.subarray(from, to).indexOf(byte);
    scan.scanned += at < 0 ? to - from : at + 1;
    return at < 0 ? -1 : from + at;
  };

  const until = (pat: string, from: number): number => {
    const first = pat.charCodeAt(0);
    for (let at = idx(first, from); at >= 0; at = idx(first, at + 1)) {
      let k = 1;
      while (k < pat.length && d[at + k] === pat.charCodeAt(k)) k++;
      if (k === pat.length) return at + pat.length;
    }
    return -1;
  };
  while (i < d.length) {
    const lt = idx(LT, i);
    if (lt < 0) {
      copy(i, d.length);
      break;
    }
    copy(i, lt);
    if (++scan.tokens % YIELD_TOKENS === 0) {
      scan.yields++;
      await scan.yieldNow();
    }
    const stop = lt + TAG_MAX;
    const c1 = d[lt + 1];
    let end = 0;
    if (c1 === 0x21 && d[lt + 2] === 0x2d && d[lt + 3] === 0x2d) end = until("-->", lt + 4);
    else if (c1 === 0x21 && d[lt + 2] === LBRACKET) end = until("]]>", lt + 3);
    else if (c1 === 0x3f) end = until("?>", lt + 2);
    else if (c1 === 0x21) {
      const room = Math.min(d.length, stop);
      const gt = idx(GT, lt, room);
      const sub = idx(LBRACKET, lt, gt >= 0 ? gt : room);
      if (sub >= 0) end = until("]>", sub);
      else if (gt >= 0) end = gt + 1;
      else if (room < d.length) throw over();
      else end = -1;
    } else if (c1 === SLASH) {
      const room = Math.min(d.length, stop);
      const gt = idx(GT, lt, room);
      if (gt < 0 && room < d.length) throw over();
      end = gt < 0 ? -1 : gt + 1;
      if (end > 0 && skip && str(d, lt + 2, gt).trim() === skip.name && --skip.depth === 0) {
        const keep = skip.keepEnd;
        skip = null;
        if (!keep) {
          i = end;
          continue;
        }
      }
      if (end > 0 && !skip && unwrapSet.size) {
        const [prefix, local] = split(str(d, lt + 2, gt).trim());
        if (unwrapSet.has(key([nsOf(prefix), local]))) {
          i = end;
          continue;
        }
      }
    } else {
      const t = startTag(d, lt, stop, over);
      if (!t) {
        copy(lt, d.length);
        break;
      }
      scan.scanned += t.end - lt;
      i = t.end;
      if (skip) {
        if (t.name === skip.name && !t.self) skip.depth++;
        continue;
      }
      for (const a of t.attrs)
        if (a.name === "xmlns" || a.name.startsWith("xmlns:"))
          prefixes.set(a.name === "xmlns" ? "" : a.name.slice(6), str(d, a.vs, a.ve));
      const [prefix, local] = split(t.name);
      const el = locals.has(local) ? key([nsOf(prefix), local]) : null;
      const stated = () => Object.fromEntries(t.attrs.map((a) => [a.name, str(d, a.vs, a.ve)]));
      if ((wholeNs.size && wholeNs.has(nsOf(prefix))) || (el && (removeSet.has(el) || dropBy.get(el)?.(stated())))) {
        changed = true;
        if (!t.self) skip = { name: t.name, depth: 1, keepEnd: false };
        continue;
      }
      if (el && unwrapSet.has(el)) {
        changed = true;
        continue;
      }
      let edits: Map<Attr, string | null> | null = null;
      if (wholeNs.size)
        for (const a of t.attrs) {
          const ap = split(a.name)[0];
          if (ap && ap !== "xmlns" && wholeNs.has(nsOf(ap))) (edits ??= new Map()).set(a, null);
        }
      if (attrLocals.size)
        for (const a of t.attrs) {
          const [ap, al] = split(a.name);
          if (!attrLocals.has(al)) continue;
          const ans = ap ? nsOf(ap) : "";
          const rule = attrs.find(
            (r) =>
              r.attr[1] === al &&
              r.attr[0] === ans &&
              (!r.el || (r.el[1] === local && r.el[0] === nsOf(prefix))) &&
              (!r.when || r.when(str(d, a.vs, a.ve), stated)),
          );
          if (!rule) continue;
          const made = typeof rule.value === "function" ? rule.value(str(d, a.vs, a.ve)) : rule.value;
          const value = made !== null && made.length > a.ve - a.vs ? "" : made;
          if (value === null || str(d, a.vs, a.ve) !== value) (edits ??= new Map()).set(a, value);
        }
      if (!edits) copy(lt, t.end);
      else {
        changed = true;
        put(`<${t.name}`);
        for (const a of t.attrs) {
          const value = edits.get(a);
          const quote = String.fromCharCode(a.q);
          if (value === undefined) {
            put(" ");
            copy(a.ns, a.ve + 1);
          } else if (value !== null) put(` ${a.name}=${quote}${value}${quote}`);
        }
        put(t.self ? "/>" : ">");
      }
      if (el && el === markEl) {
        const mark = t.attrs.find((a) => split(a.name)[1] === fieldMark?.attr);
        const said = mark && str(d, mark.vs, mark.ve);
        if (said === "begin") open.push(false);
        else if (said === "end") open.pop();
      }
      const told = el ? textBy.get(el) : undefined;
      if (el && (emptySet.has(el) || told) && !t.self) {
        const next = idx(LT, t.end);
        const text = told ? str(d, t.end, next < 0 ? d.length : next) : "";
        const isMore = told !== undefined && open.at(-1) === true;
        if (told && !isMore) {
          if (text === told.to || !told.when(text)) continue;
          if (open.length > 0) open[open.length - 1] = true;
        }
        const room = next < 0 ? 0 : Math.min(d.length, next + TAG_MAX);
        const gt = next < 0 ? -1 : idx(GT, next, room);
        if (next !== t.end || d[next + 1] !== SLASH || gt < 0 || str(d, next + 2, gt).trim() !== t.name) {
          changed = true;
          if (told && !isMore && told.to.length <= text.length) put(told.to);
          skip = { name: t.name, depth: 1, keepEnd: true };
        }
      }
      continue;
    }
    if (end < 0) {
      copy(lt, d.length);
      break;
    }
    copy(lt, end);
    i = end;
  }
  return changed ? out.subarray(0, w) : d;
}
