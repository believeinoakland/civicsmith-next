// A PDF's objects held for editing, and the file they are written into: every object reached from the newest catalog
// and properties, once, renumbered, under one fresh index, so that nothing of an earlier revision and no object left
// out is in it.

import {
  openPdf,
  type PdfDictMap,
  type PdfDocument,
  type PdfObjects,
  type PdfStream,
  type PdfValue,
} from "@civicsmith/found-formats-pdf";
import { bytesOf, concat, decodeAs, deflate, latin1, utf8 } from "../platform.ts";
import { unreadable } from "../refusal.ts";

export type { PdfValue };
export type Dict = Record<string, PdfValue>;

/** A stream held for editing: its dictionary, its bytes as stored, and, once known, those through its filters. */
export interface Stream {
  readonly t: "stream";
  readonly dict: Dict;
  raw: Uint8Array;
  plain?: Uint8Array | null;
  readonly from: PdfStream | null;
}

/** An object of the file. */
export type Obj = PdfValue | Stream;

export const isStream = (v: Obj | undefined): v is Stream => v != null && typeof v === "object" && v.t === "stream";
export const nameOf = (v: Obj | undefined): string | null =>
  v != null && typeof v === "object" && v.t === "name" ? v.v : null;
export const refOf = (v: Obj | undefined): number | null =>
  v != null && typeof v === "object" && v.t === "ref" ? v.n : null;
export const name = (v: string): PdfValue => ({ t: "name", v });
export const ref = (n: number): PdfValue => ({ t: "ref", n, g: 0 });
export const list = (items: readonly PdfValue[]): PdfValue => ({ t: "arr", items });
export const dict = (map: Dict): PdfValue => ({ t: "dict", map });
export const text = (raw: Uint8Array): PdfValue => ({ t: "str", raw, v: "" });

/** A string's text: by its mark, else a byte a letter; `null` for what is no string. */
export function textOf(v: Obj | undefined): string | null {
  if (v == null || typeof v !== "object" || v.t !== "str") return null;
  const { raw } = v;
  if (raw[0] === 0xfe && raw[1] === 0xff) return decodeAs(raw.subarray(2), "utf-16be");
  if (raw[0] === 0xff && raw[1] === 0xfe) return decodeAs(raw.subarray(2), "utf-16le");
  if (raw[0] === 0xef && raw[1] === 0xbb) return decodeAs(raw.subarray(3), "utf-8");
  return latin1(raw);
}

/** A dictionary with no inherited key, so that `constructor` is an ordinary one. */
export const copyOf = (d: Readonly<Record<string, PdfValue>>): Dict => Object.assign(Object.create(null) as Dict, d);

/** A PDF's objects. */
export class Graph {
  readonly objects = new Map<number, Obj>();
  readonly version: string;
  readonly pages: readonly number[];
  root = 0;
  info: Dict | null = null;
  private readonly doc: PdfDocument;
  private next: number;

  private constructor(doc: PdfDocument, bytes: Uint8Array) {
    this.doc = doc;
    const read = objectsOf(doc, bytes);
    if (!read) throw unreadable("damaged");
    this.version = /%PDF-(\d\.\d)/.exec(latin1(bytes, 0, Math.min(1024, bytes.length)))?.[1] ?? "1.7";
    let most = 0;
    for (const { num, value } of read.objects) {
      most = Math.max(most, num);
      if (value !== null && typeof value === "object" && value.t === "stream") {
        const raw = doc.streamRawBytes(value);
        if (!raw) throw unreadable("damaged");
        this.objects.set(num, { t: "stream", dict: copyOf(value.dict), raw, from: value });
      } else this.objects.set(num, value);
    }
    this.next = most + 1;
    const root = refOf(read.trailer.Root);
    if (root === null || !this.dict(read.trailer.Root)) throw unreadable("damaged");
    this.root = root;
    const info = this.dict(read.trailer.Info);
    this.info = info ? copyOf(info) : null;
    this.pages = this.pagesOf();
    if (this.pages.length !== doc.pageCount) throw unreadable("damaged");
  }

  /** The PDF in `bytes`, or a refusal. */
  static async open(bytes: Uint8Array): Promise<Graph> {
    const doc = await openPdf(bytes);
    if (!doc) throw unreadable("damaged");
    if (doc.isEncrypted()) throw unreadable("encrypted");
    return new Graph(doc, bytes);
  }

  // The pages' numbers in order. A page that is no object of its own cannot be told from another.
  private pagesOf(): number[] {
    const out: number[] = [];
    const seen = new Set<number>();
    const walk = (v: PdfValue | undefined): void => {
      const n = refOf(v);
      const d = this.dict(v);
      if (n === null || !d || seen.has(n)) return;
      seen.add(n);
      const kids = this.array(d.Kids);
      if (kids) for (const k of kids) walk(k);
      else out.push(n);
    };
    walk(this.dict(ref(this.root))?.Pages);
    return out;
  }

  /** What a value leads to, through any references; `null` where it leads nowhere. */
  get(v: Obj | undefined): Obj {
    let at: Obj = v ?? null;
    for (let i = 0; i < 64; i++) {
      const n = refOf(at);
      if (n === null) return at;
      at = this.objects.get(n) ?? null;
    }
    return null;
  }

  /** The dictionary a value leads to, a stream's included. */
  dict(v: Obj | undefined): Readonly<Record<string, PdfValue>> | null {
    const o = this.get(v);
    if (isStream(o)) return o.dict;
    return o !== null && typeof o === "object" && o.t === "dict" ? o.map : null;
  }

  /** The items of the array a value leads to. */
  array(v: Obj | undefined): readonly PdfValue[] | null {
    const o = this.get(v);
    return o !== null && typeof o === "object" && o.t === "arr" ? o.items : null;
  }

  /** The numbers of an array, or null where it is not all numbers. */
  numbers(v: Obj | undefined): number[] | null {
    const items = this.array(v)?.map((x) => this.get(x));
    return items?.every((x): x is number => typeof x === "number") ? items : null;
  }

  number(v: Obj | undefined): number | null {
    const o = this.get(v);
    return typeof o === "number" ? o : null;
  }

  name(v: Obj | undefined): string | null {
    return nameOf(this.get(v));
  }

  /** A key of a page, its own or the nearest its tree gives it. */
  inherited(page: number, key: string): PdfValue | undefined {
    let d = this.dict(ref(page));
    for (let i = 0; d && i < 64; i++) {
      if (d[key] !== undefined && this.get(d[key]) !== null) return d[key];
      d = this.dict(d.Parent);
    }
    return undefined;
  }

  /** A stream's bytes through its filters, or null where one is not read. */
  async plain(s: Stream): Promise<Uint8Array | null> {
    if (s.plain === undefined) s.plain = s.from ? await this.doc.streamDecoded(s.from) : null;
    return s.plain;
  }

  /** A stream's bytes through every filter but its last, a picture's own coding; null where one is not read. */
  async coded(s: Stream): Promise<Uint8Array | null> {
    const filters = this.array(s.dict.Filter);
    if (!filters || filters.length < 2) return s.raw;
    if (!s.from) return null;
    const parms = this.array(s.dict.DecodeParms);
    const outer: PdfDictMap = {
      ...s.from.dict,
      Filter: list(filters.slice(0, -1)),
      DecodeParms: parms ? list(parms.slice(0, -1)) : null,
    };
    return this.doc.streamDecoded({ ...s.from, dict: outer });
  }

  /** Forgets every object that nothing the file is written from leads to any longer. */
  forget(): void {
    const reached = new Set<number>();
    const queue: Obj[] = [ref(this.root), ...Object.values(this.info ?? {})];
    for (let v = queue.pop(); v !== undefined; v = queue.pop()) {
      if (v === null || typeof v !== "object") continue;
      if (v.t === "arr") for (const x of v.items) queue.push(x);
      else if (v.t === "dict" || v.t === "stream")
        for (const x of Object.values(v.t === "dict" ? v.map : v.dict)) queue.push(x);
      else if (v.t === "ref" && !reached.has(v.n)) {
        reached.add(v.n);
        queue.push(this.objects.get(v.n) ?? null);
      }
    }
    for (const n of [...this.objects.keys()]) if (!reached.has(n)) this.objects.delete(n);
  }

  /** Adds an object, and answers its number. */
  add(o: Obj): number {
    const n = this.next++;
    this.objects.set(n, o);
    return n;
  }

  /** Adds a stream of `plain` bytes, compressed. */
  async addStream(d: Dict, plain: Uint8Array): Promise<number> {
    return this.add(await compressed(d, plain));
  }
}

// The objects reached from the newest index. A file laid out for the web ends in the index of its later pages, which
// may leave its catalog to the one its first page opens with: that one is then sought by name.
function objectsOf(doc: PdfDocument, bytes: Uint8Array): PdfObjects | null {
  const read = doc.objects();
  if (!read || read.trailer.Root) return read;
  const file = latin1(bytes);
  const stated = (key: string): PdfValue => {
    const n = [...file.matchAll(new RegExp(`/${key}\\s+(\\d{1,8})\\s+\\d+\\s+R`, "g"))].at(-1)?.[1];
    return n === undefined ? null : ref(Number(n));
  };
  const trailer = { ...read.trailer, Root: stated("Root"), Info: stated("Info") };
  const objects: { num: number; gen: number; value: PdfValue | PdfStream }[] = [];
  const seen = new Set<number>();
  const queue: (PdfValue | PdfStream)[] = [trailer.Root, trailer.Info];
  for (let v = queue.pop(); v !== undefined; v = queue.pop()) {
    if (v === null || typeof v !== "object") continue;
    if (v.t === "arr") queue.push(...v.items);
    else if (v.t === "dict" || v.t === "stream") queue.push(...Object.values(v.t === "dict" ? v.map : v.dict));
    else if (v.t === "ref" && !seen.has(v.n)) {
      seen.add(v.n);
      const value = doc.resolve(v);
      objects.push({ num: v.n, gen: v.g, value });
      queue.push(value);
    }
  }
  return { trailer, objects, unresolved: [] };
}

/** A stream of `plain` bytes, compressed. */
export async function compressed(d: Readonly<Dict>, plain: Uint8Array): Promise<Stream> {
  const { Filter: _f, DecodeParms: _p, F: _x, FFilter: _y, FDecodeParms: _z, DL: _l, ...rest } = d;
  return {
    t: "stream",
    dict: copyOf({ ...rest, Filter: name("FlateDecode") }),
    raw: await deflate(plain, "deflate"),
    plain,
    from: null,
  };
}

// ---- writing ----

const HEX = "0123456789ABCDEF";
const DELIMITERS = new Set("()<>[]{}/%#");

/** A number as a PDF writes one. */
export function numberText(n: number): string {
  const s = String(Math.abs(n) < 1e-9 ? 0 : n);
  return /e/i.test(s) ? n.toFixed(10).replace(/\.?0+$/, "") : s;
}

/** A name as a PDF writes one. */
export function nameText(v: string): string {
  let s = "/";
  for (const ch of v) {
    const c = ch.codePointAt(0)!;
    if (c > 0xff) for (const b of utf8(ch)) s += `#${HEX[b >> 4]}${HEX[b & 15]}`;
    else s += c < 0x21 || c > 0x7e || DELIMITERS.has(ch) ? `#${HEX[c >> 4]}${HEX[c & 15]}` : ch;
  }
  return s;
}

/** Bytes as a PDF writes a string of them. */
export function stringText(raw: Uint8Array): string {
  let s = "<";
  for (const b of raw) s += HEX[b >> 4]! + HEX[b & 15]!;
  return `${s}>`;
}

/** A value as a PDF writes one, its references by the numbers `renumber` gives; one it gives none is `null`. */
export function valueText(v: PdfValue | undefined, renumber: (n: number) => number | null): string {
  if (v === null || v === undefined) return "null";
  if (typeof v === "boolean") return String(v);
  if (typeof v === "number") return numberText(v);
  switch (v.t) {
    case "name":
      return nameText(v.v);
    case "str":
      return stringText(v.raw);
    case "ref": {
      const n = renumber(v.n);
      return n === null ? "null" : `${n} 0 R`;
    }
    case "arr":
      return `[${v.items.map((x) => valueText(x, renumber)).join(" ")}]`;
    case "dict":
      return `<<${Object.entries(v.map)
        .map(([k, x]) => `${nameText(k)} ${valueText(x, renumber)}`)
        .join(" ")}>>`;
  }
}

/** The file of `g`'s objects. */
export function writePdf(g: Graph): Uint8Array {
  const info = g.info && Object.keys(g.info).length > 0 ? g.add(dict(g.info)) : null;
  const numbers = new Map<number, number>();
  const order: number[] = [];
  const reach = (n: number): number | null => {
    if (!g.objects.has(n)) return null;
    let to = numbers.get(n);
    if (to === undefined) {
      order.push(n);
      to = order.length;
      numbers.set(n, to);
    }
    return to;
  };
  reach(g.root);
  if (info !== null) reach(info);
  const pieces: Uint8Array[] = [bytesOf(`%PDF-${g.version}\n%\xe2\xe3\xcf\xd3\n`)];
  const offsets: number[] = [];
  let at = pieces[0]!.length;
  const put = (b: Uint8Array): void => {
    pieces.push(b);
    at += b.length;
  };
  // An object is numbered as it is first named, so the list grows as it is written.
  for (let i = 0; i < order.length; i++) {
    const o = g.objects.get(order[i]!)!;
    offsets.push(at);
    if (isStream(o)) {
      const d = valueText(dict({ ...o.dict, Length: o.raw.length }), reach);
      put(bytesOf(`${i + 1} 0 obj\n${d}\nstream\n`));
      put(o.raw);
      put(bytesOf("\nendstream\nendobj\n"));
    } else put(bytesOf(`${i + 1} 0 obj\n${valueText(o, reach)}\nendobj\n`));
  }
  const index = offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n\r\n`).join("");
  const infoText = info === null ? "" : ` /Info ${numbers.get(info)} 0 R`;
  put(
    bytesOf(
      `xref\n0 ${order.length + 1}\n0000000000 65535 f\r\n${index}trailer\n<</Size ${order.length + 1} /Root 1 0 R${infoText}>>\nstartxref\n${at}\n%%EOF\n`,
    ),
  );
  if (info !== null) g.objects.delete(info);
  return concat(pieces);
}
