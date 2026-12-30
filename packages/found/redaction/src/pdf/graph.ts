// A PDF's objects for editing, and the file they are written into: every object reached from the newest catalog
// and properties, once, renumbered, under one fresh index, so that nothing of an earlier revision and no object left
// out is in it. An object is read as it is asked for (`found/formats-pdf`'s `PdfRevision`), so that a small file of
// heavy ones doesn't fill the memory. One that was changed or added is held for good, and never read again; all of these
// together, and what a file costs to read, have a bound, past which the file is too large.

import { openPdf, type PdfDocument, type PdfRevision, type PdfValue, pdfWeight } from "@civicsmith/found-formats-pdf";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { bytesOf, concat, decodeAs, deflate, inflate, isWholeZlib, latin1, utf8 } from "../platform.ts";
import { Room, unreadable } from "../refusal.ts";

export type { PdfValue };
export type Dict = Record<string, PdfValue>;

/** A stream for editing: its dictionary, its bytes as stored, the number of the file's stream whose bytes they are, or
 *  `null` for bytes made here, and whether such a one was compressed here, so that it can be read again. */
export interface Stream {
  readonly t: "stream";
  readonly dict: Dict;
  readonly raw: Uint8Array;
  readonly isPacked?: true;
  readonly from: number | null;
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
  return latin1(raw).replace(/[\x18-\x1f\x80-\xa0]/g, (c) => APART[c.charCodeAt(0)] ?? c);
}

/** The letters and signs that the format's own encoding of a text has where ISO Latin 1 has none. */
const APART: Readonly<Record<number, string>> = Object.fromEntries([
  ..."˘ˇˆ˙˝˛˚˜".split("").map((c, i) => [0x18 + i, c]),
  ..."•†‡…—–ƒ⁄‹›−‰„“”‘’‚™ﬁﬂŁŒŠŸŽıłœšž".split("").map((c, i) => [0x80 + i, c]),
  [0xa0, "€"],
]);

/** A dictionary with no inherited key, so that `constructor` is an ordinary one. */
export const copyOf = (d: Readonly<Record<string, PdfValue>>): Dict => Object.assign(Object.create(null) as Dict, d);

/** What the objects changed and added may weigh together: a fourth of a Worker's memory. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const CHANGED_MOST = 2 * boundOf("pdf", "object_weight");
/** The same of the bytes of the streams made for the copy. */
const MADE_MOST = 32 * 1024 * 1024;
/** The streams of the file kept as they are through their filters, in bytes; one that is longer is inflated each time. */
const PLAIN_MOST = 16 * 1024 * 1024;

/** What the streams of a file may come to that are gone through for their end, none of it held: it bounds the time that a
 *  small file can take. */
const PASSED_MOST = 2 * 1024 * 1024 * 1024;

/** Tells `take` of each object that a value names. */
export function eachRef(v: Obj, take: (n: number) => void): void {
  if (v === null || typeof v !== "object") return;
  if (v.t === "ref") take(v.n);
  else if (v.t === "arr") for (const x of v.items) eachRef(x, take);
  else if (v.t === "dict" || v.t === "stream")
    for (const x of Object.values(v.t === "dict" ? v.map : v.dict)) eachRef(x, take);
}

/** How many bytes made for the copy an object holds. */
const madeIn = (v: Obj): number => (isStream(v) && v.from === null ? v.raw.length : 0);

/** The objects by number: the file's in their order, then those added in theirs. */
export class Objects {
  private readonly read: (n: number) => Obj;
  private readonly file: readonly number[];
  /** Of the file's, by their place among them: 1 for one that went. */
  private readonly gone: Uint8Array;
  private readonly changed = new Map<number, { readonly value: Obj; readonly weight: number }>();
  private readonly room = new Room(CHANGED_MOST);
  private readonly made = new Room(MADE_MOST);

  /** The file's objects of the numbers `file`, in ascending order, each read by `read`. */
  constructor(file: readonly number[], read: (n: number) => Obj) {
    this.file = file;
    this.read = read;
    this.gone = new Uint8Array(file.length);
  }

  // Its place among the file's, or -1.
  private placeOf(n: number): number {
    let [lo, hi] = [0, this.file.length - 1];
    while (lo <= hi) {
      const m = (lo + hi) >> 1;
      const at = this.file[m]!;
      if (at === n) return m;
      if (at < n) lo = m + 1;
      else hi = m - 1;
    }
    return -1;
  }

  has(n: number): boolean {
    if (this.changed.has(n)) return true;
    const place = this.placeOf(n);
    return place >= 0 && this.gone[place] === 0;
  }

  /** The object `n` as it was last set, else as the file has it: a value to be known by its number alone. */
  get(n: number): Obj | undefined {
    const own = this.changed.get(n);
    if (own) return own.value;
    return this.has(n) ? this.read(n) : undefined;
  }

  /** Whether `n` was set, and isn't as the file has it. */
  isSet(n: number): boolean {
    return this.changed.has(n);
  }

  /** The object `n` as the file has it, whatever it was set to. */
  asRead(n: number): Obj {
    return this.read(n);
  }

  /** Holds `value` as the object `n` from here on. */
  set(n: number, value: Obj): void {
    const weight = isStream(value) ? pdfWeight(dict(value.dict)) : pdfWeight(value);
    this.letGo(n);
    this.room.take(weight);
    this.made.take(madeIn(value));
    this.changed.set(n, { value, weight });
  }

  private letGo(n: number): void {
    const was = this.changed.get(n);
    if (!was) return;
    this.room.give(was.weight);
    this.made.give(madeIn(was.value));
    this.changed.delete(n);
  }

  delete(n: number): void {
    this.letGo(n);
    const place = this.placeOf(n);
    if (place >= 0) this.gone[place] = 1;
  }

  /** The numbers of the objects there are now. */
  numbers(): number[] {
    const added = [...this.changed.keys()].filter((n) => this.placeOf(n) < 0);
    return [...this.file.filter((n) => this.has(n)), ...added];
  }

  /** Every object there is as this is asked for, less those that go meanwhile. */
  *[Symbol.iterator](): Generator<[number, Obj]> {
    for (const n of this.numbers()) {
      const value = this.get(n);
      if (value !== undefined) yield [n, value];
    }
  }
}

/** A PDF's objects. */
export class Graph {
  readonly objects: Objects;
  readonly version: string;
  readonly pages: readonly number[];
  root = 0;
  info: Dict | null = null;
  private readonly file: PdfRevision;
  private readonly plains = new Map<number, Uint8Array | null>();
  private plainsHeld = 0;
  private readonly passed = new Room(PASSED_MOST);
  private next: number;

  private constructor(doc: PdfDocument, bytes: Uint8Array) {
    const file = doc.revision();
    if (!file) throw unreadable("damaged");
    this.file = file;
    const trailer = file.trailer.Root ? file.trailer : statedIn(bytes);
    const reached = file.reached(dict(trailer));
    if (!reached) throw unreadable("too_large");
    if (!reached.isWhole) throw unreadable("damaged");
    this.objects = new Objects(reached.numbers, (n) => this.fromFile(n));
    this.version = /%PDF-(\d\.\d)/.exec(latin1(bytes, 0, Math.min(1024, bytes.length)))?.[1] ?? "1.7";
    this.next = reached.highest + 1;
    const root = refOf(trailer.Root);
    if (root === null || !this.dict(trailer.Root)) throw unreadable("damaged");
    this.root = root;
    const info = this.dict(trailer.Info);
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

  // An object as the file has it. One that was there and can't be read now is never taken for nothing.
  private fromFile(n: number): Obj {
    const value = this.file.object(n);
    if (value === null) throw unreadable(this.file.isSpent() ? "too_large" : "damaged");
    if (typeof value !== "object" || value.t !== "stream") return value;
    const raw = this.file.streamRawBytes(value);
    if (!raw) throw unreadable(this.file.isSpent() ? "too_large" : "damaged");
    return { t: "stream", dict: value.dict, raw, from: n };
  }

  /** Lets go of what is kept to be asked for again, before the file or its copy is read whole. */
  release(): void {
    this.file.release();
    this.plains.clear();
    this.plainsHeld = 0;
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
    if (s.from === null) return s.isPacked ? inflate(s.raw) : null;
    const had = this.plains.get(s.from);
    if (had !== undefined) {
      this.plains.delete(s.from);
      this.plains.set(s.from, had);
      return had;
    }
    const plain = await this.decoded(s.from, null);
    if (plain && plain.length > PLAIN_MOST) return plain;
    this.plains.set(s.from, plain);
    this.plainsHeld += plain?.length ?? 0;
    for (const [n, one] of this.plains) {
      if (this.plainsHeld <= PLAIN_MOST || n === s.from) break;
      this.plains.delete(n);
      this.plainsHeld -= one?.length ?? 0;
    }
    return plain;
  }

  /** A stream's bytes through every filter but its last, a picture's own coding; null where one is not read. */
  async coded(s: Stream): Promise<Uint8Array | null> {
    const filters = this.array(s.dict.Filter);
    if (!filters || filters.length < 2) return s.raw;
    if (s.from === null) return null;
    const parms = this.array(s.dict.DecodeParms);
    return this.decoded(s.from, {
      Filter: list(filters.slice(0, -1)),
      DecodeParms: parms ? list(parms.slice(0, -1)) : null,
    });
  }

  /** A stream of the file with nothing in it beside what its filters give: the same where that is so, else made anew; past
   *  `most` bytes, where a picture has no more, what follows goes too. Null where it isn't read. */
  async bare(s: Stream, most = Number.POSITIVE_INFINITY): Promise<Stream | null> {
    if (s.from === null) return s;
    const filters = this.array(s.dict.Filter) ?? (s.dict.Filter === undefined ? [] : [s.dict.Filter]);
    if (filters.length === 0 && s.raw.length <= most) return s;
    const flate = /^Fl(?:ateDecode)?$/.test(this.name(filters.at(-1)) ?? "");
    if (filters.length === 1 && flate) {
      const parms = this.dict(this.array(s.dict.DecodeParms)?.[0] ?? s.dict.DecodeParms);
      const predictor = this.number(parms?.Predictor) ?? 1;
      const row = Math.ceil(
        ((this.number(parms?.Columns) ?? 1) *
          (this.number(parms?.Colors) ?? 1) *
          (this.number(parms?.BitsPerComponent) ?? 8)) /
          8,
      );
      // Before a row that is told by the one above it stands a byte that says so.
      const stored = predictor >= 10 ? Math.ceil(most / row) * (row + 1) : most;
      if (await isWholeZlib(s.raw, stored, (n) => this.passed.take(n))) return s;
    }
    const plain = await this.plain(s);
    return plain && compressed(s.dict, plain.length > most ? plain.subarray(0, most) : plain);
  }

  // The bytes of the file's stream `n` through its filters, what `instead` states taking the place of its own.
  private async decoded(n: number, instead: Dict | null): Promise<Uint8Array | null> {
    const from = this.file.object(n);
    const isThere = from !== null && typeof from === "object" && from.t === "stream";
    const plain = isThere
      ? await this.file.streamDecoded(instead ? { ...from, dict: { ...from.dict, ...instead } } : from)
      : null;
    if (plain === null && this.file.isSpent()) throw unreadable("too_large");
    return plain;
  }

  /** Forgets every object that nothing the file is written from leads to any longer. */
  forget(): void {
    const reached = new Set<number>();
    const queue: number[] = [];
    const reach = (n: number): void => {
      if (reached.has(n) || !this.objects.has(n)) return;
      reached.add(n);
      queue.push(n);
    };
    reach(this.root);
    eachRef(dict(this.info ?? {}), reach);
    for (let n = queue.pop(); n !== undefined; n = queue.pop()) eachRef(this.objects.get(n) ?? null, reach);
    for (const n of this.objects.numbers()) if (!reached.has(n)) this.objects.delete(n);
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

// A file laid out for the web ends in the index of its later pages, which may leave its catalog to the one its first page
// opens with: that one is then sought by name.
function statedIn(bytes: Uint8Array): Dict {
  const file = latin1(bytes);
  const stated = (key: string): PdfValue => {
    const n = [...file.matchAll(new RegExp(`/${key}\\s+(\\d{1,8})\\s+\\d+\\s+R`, "g"))].at(-1)?.[1];
    return n === undefined ? null : ref(Number(n));
  };
  return { Root: stated("Root"), Info: stated("Info") };
}

/** A stream of `plain` bytes, compressed. */
export async function compressed(d: Readonly<Dict>, plain: Uint8Array): Promise<Stream> {
  const { Filter: _f, DecodeParms: _p, F: _x, FFilter: _y, FDecodeParms: _z, DL: _l, ...rest } = d;
  return {
    t: "stream",
    dict: copyOf({ ...rest, Filter: name("FlateDecode") }),
    raw: await deflate(plain),
    from: null,
    isPacked: true,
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

/** A number that was reckoned with others, some of them taken off again, without the rest that leaves in its last figures.
 *  Each is so before it is rounded any further, or 60.125 would go up to 60.13, and 60.12499999999999 down to 60.12. */
export const steady = (n: number): number => Number(n.toPrecision(11));
export const steadyText = (n: number): string => numberText(Number(steady(n).toPrecision(9)));
/** How far to the side and up letters or what they are clipped to stand, in a space that `by` leads from to the page, to a
 *  hundredth of a point there: a program that writes each by the one before, in rounded steps, leaves a rest that differs
 *  with the widths of words that went. */
export function placeText(at: readonly number[], [a, b, c, d]: readonly number[] = [1, 0, 0, 1]): string {
  const unit = Math.max(Math.hypot(a!, b!), Math.hypot(c!, d!), 1e-9);
  const least = 10 ** -Math.floor(Math.log10(0.02 / unit));
  return at.map((n) => numberText(Number((Math.round(steady(steady(n) * least)) / least).toPrecision(12)))).join(" ");
}
/** The matrix of a text as a PDF writes one, on a page that `by` leads to. */
export const matrixText = (m: readonly number[], by: readonly number[]): string =>
  `${m.slice(0, 4).map(steadyText).join(" ")} ${placeText(m.slice(4), by)}`;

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
