// The documents the clean tests clean, written here, and the readers that stand in for other packages: a small ZIP
// writer, a PDF writer, and a PDF object reader in the shape `cleanDocument` is given (`PdfOpener`), which stands in
// for the PDF reader. Each image carries a known marker string in each place metadata can hide, so a test can say
// exactly that none of it is left.

import { crc32, deflateRawSync, deflateSync, inflateRawSync, inflateSync } from "node:zlib";
import type { Flavour } from "@civicsmith/found-formats-container";
import type { PdfDocument, PdfRevision, PdfStream, PdfValue } from "../contract.ts";

export const enc = (s: string): Uint8Array => new TextEncoder().encode(s);
export const latin = (b: Uint8Array): string => Buffer.from(b).toString("latin1");
export const has = (b: Uint8Array, s: string): boolean => Buffer.from(b).includes(Buffer.from(s, "latin1"));
const be16 = (v: number) => [v >> 8, v & 255];
const be32 = (v: number) => [v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255];

/** The strings metadata carries in these fixtures; none may survive in a copy. */
export const SECRETS = [
  "GPSSECRET",
  "XMPSECRET",
  "COMSECRET",
  "PNGSECRET",
  "AUTHORSECRET",
  "EDITORSECRET",
  "COMPANYSECRET",
  "MANAGERSECRET",
  "TEMPLATESECRET",
  "APPSECRET",
  "CUSTOMSECRET",
  "COMMENTERSECRET",
  "CHANGERSECRET",
  "SIGNERSECRET",
  "PRIVATESECRET",
  "JP2SECRET",
  "GIFSECRET",
  "PATHSECRET",
  "2019-03-04",
];
export const secretsIn = (b: Uint8Array): string[] => SECRETS.filter((s) => has(b, s));

/** The format registry's office rows, as `found/formats` holds them; the tests stand in for it. */
const opc = (flavour: string, mainContentType: string, conventionalMainPart: string, variant?: string): Flavour =>
  variant === undefined
    ? { partMap: "opc", flavour, mainContentType, conventionalMainPart }
    : { partMap: "opc", flavour, variant, mainContentType, conventionalMainPart };
const odfRow = (flavour: string, mimetype: string): Flavour => ({
  partMap: "odf",
  flavour,
  mimetype,
  conventionalMainPart: "content.xml",
});
export const FLAVOURS: readonly Flavour[] = [
  opc("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml", "word/document.xml"),
  opc("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml", "xl/workbook.xml"),
  opc(
    "pptx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml",
    "ppt/presentation.xml",
  ),
  opc("docx", "application/vnd.ms-word.document.macroEnabled.main+xml", "word/document.xml", "docm"),
  odfRow("odt", "application/vnd.oasis.opendocument.text"),
  odfRow("ods", "application/vnd.oasis.opendocument.spreadsheet"),
  odfRow("odp", "application/vnd.oasis.opendocument.presentation"),
];

// ---- ZIP ----

export type ZipEntry = {
  name: string;
  data: Uint8Array | string;
  method?: number;
  dosDate?: number;
  dosTime?: number;
  central?: { uncompressedSize?: number; compressedSize?: number; crc32?: number };
  local?: { crc32?: number };
};

/** A ZIP of the entries, deflated unless `method` 0, at 1980-01-01 00:00 unless stated; a field the entry overrides is
 *  written as stated. */
export function makeZip(entries: readonly ZipEntry[]): Uint8Array {
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let at = 0;
  for (const e of entries) {
    const data = typeof e.data === "string" ? enc(e.data) : e.data;
    const method = e.method ?? 8;
    const payload = method === 8 ? deflateRawSync(data) : Buffer.from(data);
    const name = Buffer.from(e.name, "utf8");
    const crc = crc32(data);
    const date = e.dosDate ?? 0x21;
    const time = e.dosTime ?? 0;
    const head = (c: number, size: number, csize = payload.length) => {
      const b = Buffer.alloc(26);
      b.writeUInt16LE(20, 0);
      b.writeUInt16LE(/^[\x20-\x7e]*$/.test(e.name) ? 0 : 0x800, 2);
      b.writeUInt16LE(method, 4);
      b.writeUInt16LE(time, 6);
      b.writeUInt16LE(date, 8);
      b.writeUInt32LE(c, 10);
      b.writeUInt32LE(csize, 14);
      b.writeUInt32LE(size, 18);
      b.writeUInt16LE(name.length, 22);
      b.writeUInt16LE(0, 24);
      return b;
    };
    local.push(Buffer.from([0x50, 0x4b, 3, 4]), head(e.local?.crc32 ?? crc, data.length), name, payload);
    const offset = Buffer.alloc(4);
    offset.writeUInt32LE(at, 0);
    // Central record: version made by, the fields the local header holds, comment length, disk, attributes, offset.
    central.push(
      Buffer.from([0x50, 0x4b, 1, 2, 20, 0]),
      head(
        e.central?.crc32 ?? crc,
        e.central?.uncompressedSize ?? data.length,
        e.central?.compressedSize ?? payload.length,
      ),
      Buffer.alloc(10),
      offset,
      name,
    );
    at += 30 + name.length + payload.length;
  }
  const cd = Buffer.concat(central);
  const n = entries.length;
  const wide = n >= 0xffff;
  const tail: Buffer[] = [];
  if (wide) {
    // ZIP64's end record and locator, for a count past 16 bits.
    const rec = Buffer.alloc(56);
    rec.writeUInt32LE(0x06064b50, 0);
    rec.writeBigUInt64LE(44n, 4);
    rec.writeUInt16LE(45, 12);
    rec.writeUInt16LE(45, 14);
    rec.writeBigUInt64LE(BigInt(n), 24);
    rec.writeBigUInt64LE(BigInt(n), 32);
    rec.writeBigUInt64LE(BigInt(cd.length), 40);
    rec.writeBigUInt64LE(BigInt(at), 48);
    const loc = Buffer.alloc(20);
    loc.writeUInt32LE(0x07064b50, 0);
    loc.writeBigUInt64LE(BigInt(at + cd.length), 8);
    loc.writeUInt32LE(1, 16);
    tail.push(rec, loc);
  }
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(wide ? 0xffff : n, 8);
  end.writeUInt16LE(wide ? 0xffff : n, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(at, 16);
  tail.push(end);
  return new Uint8Array(Buffer.concat([...local, cd, ...tail]));
}

export type ZipPart = {
  name: string;
  method: number;
  time: number;
  date: number;
  extra: number;
  comment: number;
  data: Uint8Array;
};

/** Every part of a ZIP, read by a walk of its own, data inflated; with the archive comment's length. */
export function unzipCopy(z: Uint8Array): { parts: ZipPart[]; comment: number } {
  const b = Buffer.from(z);
  const e = b.length - 22;
  if (b.readUInt32LE(e) !== 0x06054b50) throw new Error("no end record at the end");
  const n = b.readUInt16LE(e + 10);
  let c = b.readUInt32LE(e + 16);
  const parts: ZipPart[] = [];
  for (let i = 0; i < n; i++) {
    const nameLen = b.readUInt16LE(c + 28);
    const extraLen = b.readUInt16LE(c + 30);
    const commentLen = b.readUInt16LE(c + 32);
    const name = b.toString("utf8", c + 46, c + 46 + nameLen);
    const at = b.readUInt32LE(c + 42);
    const method = b.readUInt16LE(at + 8);
    const size = b.readUInt32LE(at + 18);
    const lnl = b.readUInt16LE(at + 26);
    const lel = b.readUInt16LE(at + 28);
    const raw = b.subarray(at + 30 + lnl + lel, at + 30 + lnl + lel + size);
    parts.push({
      name,
      method,
      time: b.readUInt16LE(at + 10),
      date: b.readUInt16LE(at + 12),
      extra: lel + extraLen,
      comment: commentLen,
      data: new Uint8Array(method === 8 ? inflateRawSync(raw) : raw),
    });
    c += 46 + nameLen + extraLen + commentLen;
  }
  return { parts, comment: b.readUInt16LE(e + 20) };
}
export const partsOf = (b: Uint8Array): ZipPart[] => unzipCopy(b).parts;
export const part = (b: Uint8Array, name: string): ZipPart => partsOf(b).find((p) => p.name === name)!;

// ---- PDF ----

export type PdfBody = string | { dict: string; data: Uint8Array };

/** A PDF of the bodies, numbered from 1, with a classic cross-reference table. */
export function makePdf(bodies: readonly PdfBody[], { trailer = "" } = {}): Uint8Array {
  const parts = [Buffer.from("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  let len = parts[0]!.length;
  const offsets: number[] = [];
  bodies.forEach((body, i) => {
    offsets[i] = len;
    const chunk =
      typeof body === "string"
        ? Buffer.from(`${i + 1} 0 obj\n${body}\nendobj\n`, "latin1")
        : Buffer.concat([
            Buffer.from(
              `${i + 1} 0 obj\n${body.dict.replace(/>>\s*$/, ` /Length ${body.data.length} >>`)}\nstream\n`,
              "latin1",
            ),
            Buffer.from(body.data),
            Buffer.from("\nendstream\nendobj\n", "latin1"),
          ]);
    parts.push(chunk);
    len += chunk.length;
  });
  const n = bodies.length + 1;
  let xref = `xref\n0 ${n}\n0000000000 65535 f \n`;
  for (const o of offsets) xref += `${String(o).padStart(10, "0")} 00000 n \n`;
  parts.push(
    Buffer.from(`${xref}trailer\n<< /Size ${n} /Root 1 0 R ${trailer}>>\nstartxref\n${len}\n%%EOF\n`, "latin1"),
  );
  return new Uint8Array(Buffer.concat(parts));
}

// A tokenizer and value parser for the PDFs these tests write: enough of the syntax to stand in for the PDF reader.
class Lexer {
  readonly s: string;
  p: number;
  constructor(s: string, p = 0) {
    this.s = s;
    this.p = p;
  }
  ws(): void {
    for (;;) {
      while (this.p < this.s.length && /[\s\0]/.test(this.s[this.p]!)) this.p++;
      if (this.s[this.p] === "%") {
        while (this.p < this.s.length && this.s[this.p] !== "\n" && this.s[this.p] !== "\r") this.p++;
        continue;
      }
      return;
    }
  }
  value(): PdfValue {
    this.ws();
    const c = this.s[this.p];
    if (c === "<" && this.s[this.p + 1] === "<") {
      this.p += 2;
      const map: Record<string, PdfValue> = {};
      for (;;) {
        this.ws();
        if (this.s.startsWith(">>", this.p)) {
          this.p += 2;
          return { t: "dict", map };
        }
        const k = this.value();
        if (k === null || typeof k !== "object" || k.t !== "name")
          throw new Error("a dictionary key that is not a name");
        map[k.v] = this.value();
      }
    }
    if (c === "[") {
      this.p++;
      const items: PdfValue[] = [];
      for (;;) {
        this.ws();
        if (this.s[this.p] === "]") {
          this.p++;
          return { t: "arr", items };
        }
        items.push(this.value());
      }
    }
    if (c === "/") {
      const m = /^\/([^\s/<>[\]()%{}]*)/.exec(this.s.slice(this.p))!;
      this.p += m[0].length;
      return {
        t: "name",
        v: m[1]!.replace(/#([0-9a-fA-F]{2})/g, (_x, h: string) => String.fromCharCode(Number.parseInt(h, 16))),
      };
    }
    if (c === "(") {
      let depth = 1;
      const out: number[] = [];
      this.p++;
      while (depth > 0) {
        const ch = this.s[this.p++]!;
        if (ch === "\\") {
          const n = this.s[this.p++]!;
          const esc: Record<string, number> = { n: 10, r: 13, t: 9, b: 8, f: 12, "(": 40, ")": 41, "\\": 92 };
          if (n in esc) out.push(esc[n]!);
          else if (/[0-7]/.test(n)) {
            let o = n;
            while (o.length < 3 && /[0-7]/.test(this.s[this.p] ?? "")) o += this.s[this.p++];
            out.push(Number.parseInt(o, 8) & 255);
          }
          continue;
        }
        if (ch === "(") depth++;
        if (ch === ")") depth--;
        if (depth > 0) out.push(ch.charCodeAt(0));
      }
      return { t: "str", raw: Uint8Array.from(out) };
    }
    if (c === "<") {
      const e = this.s.indexOf(">", this.p);
      const hex = this.s.slice(this.p + 1, e).replace(/\s/g, "");
      this.p = e + 1;
      const h = hex.length % 2 ? `${hex}0` : hex;
      return { t: "str", raw: Uint8Array.from(Buffer.from(h, "hex")) };
    }
    const m = /^(-?\d+)\s+(\d+)\s+R\b/.exec(this.s.slice(this.p, this.p + 40));
    if (m) {
      this.p += m[0].length;
      return { t: "ref", n: Number(m[1]), g: Number(m[2]) };
    }
    const w = /^[^\s/<>[\]()%]+/.exec(this.s.slice(this.p))![0];
    this.p += w.length;
    if (w === "true") return true;
    if (w === "false") return false;
    if (w === "null") return null;
    return Number(w);
  }
}

const filtersOf = (dict: Readonly<Record<string, PdfValue>>): string[] => {
  const f = dict.Filter;
  if (!f || typeof f !== "object") return [];
  if (f.t === "name") return [f.v];
  return f.t === "arr" ? f.items.map((x) => (x !== null && typeof x === "object" && x.t === "name" ? x.v : "?")) : [];
};

/** Opens a PDF these tests write: every object as its latest definition (incremental updates and object streams
 *  read), the last trailer, Flate the one filter decoded. */
export async function openPdf(bytes: Uint8Array): Promise<PdfDocument | null> {
  const s = latin(bytes);
  if (!s.slice(0, 1024).includes("%PDF-")) return null;
  const table = new Map<number, PdfValue | PdfStream>();
  const raw = new Map<PdfStream, Uint8Array>();
  for (const m of s.matchAll(/(?:^|[\s>])(\d+)\s+(\d+)\s+obj\b/g)) {
    const start = m.index! + m[0].length;
    try {
      const lx = new Lexer(s, start);
      const v = lx.value();
      lx.ws();
      if (s.startsWith("stream", lx.p) && v !== null && typeof v === "object" && v.t === "dict") {
        let at = lx.p + 6;
        if (s[at] === "\r") at++;
        if (s[at] === "\n") at++;
        const len = v.map.Length;
        const n = typeof len === "number" ? len : s.indexOf("endstream", at) - at;
        const st: PdfStream = { t: "stream", dict: v.map };
        raw.set(st, bytes.subarray(at, at + n));
        table.set(Number(m[1]), st);
      } else table.set(Number(m[1]), v);
    } catch {
      // An object that does not parse is left undefined, and a reference to it unresolved.
    }
  }
  const trailers = [...s.matchAll(/trailer\s*(<<)/g)];
  const last = trailers.at(-1);
  if (!last) return null;
  const tv = new Lexer(s, last.index! + last[0].length - 2).value();
  const trailer = tv !== null && typeof tv === "object" && tv.t === "dict" ? tv.map : {};
  const decode = (st: PdfStream): Uint8Array | null => {
    const r = raw.get(st);
    if (!r) return null;
    const f = filtersOf(st.dict);
    if (f.length === 0) return r;
    if (f.every((x) => x === "FlateDecode" || x === "Fl")) {
      try {
        let d: Uint8Array = r;
        for (let i = 0; i < f.length; i++) d = new Uint8Array(inflateSync(d));
        return d;
      } catch {
        return null;
      }
    }
    return null;
  };
  for (const v of [...table.values()]) {
    if (v === null || typeof v !== "object" || v.t !== "stream") continue;
    const type = v.dict.Type;
    if (!(type !== null && typeof type === "object" && type.t === "name" && type.v === "ObjStm")) continue;
    const body = decode(v);
    if (!body) continue;
    const text = latin(body);
    const first = Number(v.dict.First);
    const head = text.slice(0, first).trim().split(/\s+/).map(Number);
    for (let k = 0; k + 1 < head.length; k += 2)
      if (!table.has(head[k]!)) table.set(head[k]!, new Lexer(text, first + head[k + 1]!).value());
  }
  const reached = (from: PdfValue): NonNullable<ReturnType<PdfRevision["reached"]>> => {
    let lost: { n: number; g: number } | null = null;
    const seen = new Set<number>();
    const walk = (v: PdfValue | PdfStream | undefined): void => {
      if (v === null || v === undefined || typeof v !== "object") return;
      if (v.t === "ref") {
        if (seen.has(v.n)) return;
        if (table.has(v.n)) {
          seen.add(v.n);
          walk(table.get(v.n));
        } else if (lost === null || v.n < lost.n) lost = v;
      } else if (v.t === "arr") v.items.forEach(walk);
      else if (v.t === "dict") Object.values(v.map).forEach(walk);
      else if (v.t === "stream") Object.values(v.dict).forEach(walk);
    };
    walk(from);
    return { numbers: [...seen].sort((a, b) => a - b), lost };
  };
  const revision: PdfRevision = {
    trailer,
    reached,
    object: (n) => table.get(n) ?? null,
    streamRawBytes: (st) => raw.get(st) ?? null,
    streamDecoded: async (st) => decode(st),
    isOver: () => false,
    isSpent: () => false,
    release: () => {},
  };
  return { isEncrypted: () => Boolean(trailer.Encrypt), revision: () => revision };
}

// ---- images ----

const segment = (marker: number, body: number[]) => [0xff, marker, ...be16(body.length + 2), ...body];

// A minimal EXIF block: IFD0 with one GPS IFD pointer, whose IFD holds GPSProcessingMethod "GPSSECRET".
function exifBody(): number[] {
  const t = [
    0x4d,
    0x4d,
    0,
    42,
    ...be32(8),
    ...be16(1),
    ...be16(0x8825),
    ...be16(4),
    ...be32(1),
    ...be32(26),
    ...be32(0),
    ...be16(1),
    ...be16(0x001b),
    ...be16(7),
    ...be32(9),
    ...be32(44),
    ...be32(0),
    ...enc("GPSSECRET"),
  ];
  return [...enc("Exif\0\0"), ...t];
}

/** An 8 x 8 grey baseline JPEG, with its EXIF (GPS), XMP and comment segments when `meta`. */
export function jpeg({ meta = true } = {}): Uint8Array {
  const dqt = segment(0xdb, [0, ...new Array<number>(64).fill(1)]);
  const sof = segment(0xc0, [8, 0, 8, 0, 8, 1, 1, 0x11, 0]);
  const dht = [
    ...segment(0xc4, [0x00, 1, ...new Array<number>(15).fill(0), 0]),
    ...segment(0xc4, [0x10, 1, ...new Array<number>(15).fill(0), 0]),
  ];
  const sos = segment(0xda, [1, 1, 0x00, 0, 63, 0]);
  const coded = [...dqt, ...sof, ...dht, ...sos, 0x3f, 0xff, 0xd9];
  const app0 = segment(0xe0, [...enc("JFIF\0"), 1, 1, 0, 0, 1, 0, 1, 0, 0]);
  const extra = meta
    ? [
        ...segment(0xe1, exifBody()),
        ...segment(0xe1, [...enc("http://ns.adobe.com/xap/1.0/\0"), ...enc("<x:xmpmeta>XMPSECRET</x:xmpmeta>")]),
        ...segment(0xfe, [...enc("COMSECRET")]),
      ]
    : [];
  return new Uint8Array([0xff, 0xd8, ...app0, ...extra, ...coded]);
}
export const jpegCoded = (d: Uint8Array): string => latin(d).slice(latin(d).indexOf("\xff\xdb"));

function chunk(type: string, body: Uint8Array | number[]): number[] {
  const b = Buffer.concat([Buffer.from(type, "latin1"), Buffer.from(body)]);
  return [...be32(b.length - 4), ...b, ...be32(crc32(b))];
}
/** A 2 x 2 grey PNG, with a tEXt chunk ("PNGSECRET") when `meta`. */
export function png({ meta = true } = {}): Uint8Array {
  const ihdr = chunk("IHDR", [...be32(2), ...be32(2), 8, 0, 0, 0, 0]);
  const idat = chunk("IDAT", deflateSync(Buffer.from([0, 10, 20, 0, 30, 40])));
  const text = meta ? chunk("tEXt", enc("Author\0PNGSECRET")) : [];
  return new Uint8Array([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    ...ihdr,
    ...text,
    ...idat,
    ...chunk("IEND", []),
  ]);
}
export const pngCoded = (d: Uint8Array): string => {
  const s = latin(d);
  return s.slice(s.indexOf("IDAT") - 4, s.indexOf("IEND") - 4);
};

/** A 1 x 1 GIF with a comment extension ("GIFSECRET"). */
export const gif = (): Uint8Array =>
  new Uint8Array([
    ...enc("GIF89a"),
    1,
    0,
    1,
    0,
    0x80,
    0,
    0,
    0,
    0,
    0,
    255,
    255,
    255,
    0x21,
    0xfe,
    9,
    ...enc("GIFSECRET"),
    0,
    0x2c,
    0,
    0,
    0,
    0,
    1,
    0,
    1,
    0,
    0,
    2,
    2,
    0x44,
    1,
    0,
    0x3b,
  ]);

/** A JP2 whose header box is followed by an `xml ` box ("JP2SECRET"), around a minimal one-tile codestream. */
export function jp2(): Uint8Array {
  const box = (type: string, body: number[]) => [...be32(8 + body.length), ...enc(type), ...body];
  const siz = segment(0x51, [
    0,
    0,
    ...be32(1),
    ...be32(1),
    ...be32(0),
    ...be32(0),
    ...be32(1),
    ...be32(1),
    ...be32(0),
    ...be32(0),
    ...be16(1),
    7,
    1,
    1,
  ]);
  const cod = segment(0x52, [0, 0, ...be16(1), 0, 0, 4, 4, 0, 0]);
  const qcd = segment(0x5c, [0x40, 0x48]);
  const sot = segment(0x90, [...be16(0), ...be32(12 + 2 + 1), 0, 1]);
  const code = [0xff, 0x4f, ...siz, ...cod, ...qcd, ...sot, 0xff, 0x93, 0x00, 0xff, 0xd9];
  return new Uint8Array([
    ...box("jP  ", [0x0d, 0x0a, 0x87, 0x0a]),
    ...box("ftyp", [...enc("jp2 "), 0, 0, 0, 0, ...enc("jp2 ")]),
    ...box("jp2h", [
      ...box("ihdr", [...be32(1), ...be32(1), 0, 1, 7, 7, 0, 0]),
      ...box("colr", [1, 0, 0, ...be32(17)]),
    ]),
    ...box("xml ", [...enc("<x>JP2SECRET</x>")]),
    ...box("jp2c", code),
  ]);
}

/** A minimal EMF: its header record (with `description`, UTF-16, when given) and EOF, holding `inner` in a comment. */
export function emf(inner: Uint8Array = new Uint8Array(0), description = ""): Uint8Array {
  const pad = (inner.length + 3) & ~3;
  const rec = (type: number, body: Uint8Array) => {
    const b = Buffer.alloc(8 + body.length);
    b.writeUInt32LE(type, 0);
    b.writeUInt32LE(8 + body.length, 4);
    Buffer.from(body).copy(b, 8);
    return b;
  };
  const desc = Buffer.from(description, "utf16le");
  const head = Buffer.alloc(80 + ((desc.length + 3) & ~3));
  head.write(" EMF", 32, "latin1");
  head.writeUInt32LE(0x10000, 36);
  if (desc.length) {
    head.writeUInt32LE(description.length, 52);
    head.writeUInt32LE(88, 56);
    desc.copy(head, 80);
  }
  const comment = Buffer.alloc(4 + pad);
  comment.writeUInt32LE(inner.length, 0);
  Buffer.from(inner).copy(comment, 4);
  const all = Buffer.concat([rec(1, head), ...(inner.length ? [rec(70, comment)] : []), rec(14, Buffer.alloc(12))]);
  all.writeUInt32LE(all.length, 48);
  return new Uint8Array(all);
}

/** A JBIG2 segment: number, type, data. */
export const jbig2Segment = (num: number, type: number, data: ArrayLike<number>): Uint8Array =>
  new Uint8Array([...be32(num), type, 0, 1, ...be32(data.length), ...Array.from(data)]);
/** An extension segment holding an ASCII comment. */
export const jbig2Comment = (num: number, text: string): Uint8Array =>
  jbig2Segment(num, 62, [0x20, 0, 0, 0, ...enc(text), 0]);

// ---- documents ----

const content = (ops: string) => ({ dict: "<< >>", data: enc(ops) });
const imageObj = (bytes: Uint8Array, extra = "") => ({
  dict: `<< /Type /XObject /Subtype /Image /Width 8 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /DCTDecode ${extra} >>`,
  data: bytes,
});

/** A one-page PDF showing "Hello" and painting a JPEG with EXIF; `more` adds bodies from object 9. */
export function pdf({
  catalog = "",
  page = "",
  trailer = "/Info 6 0 R",
  more = [] as PdfBody[],
  ops = "",
} = {}): Uint8Array {
  return makePdf(
    [
      `<< /Type /Catalog /Pages 2 0 R /Metadata 7 0 R ${catalog} >>`,
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 5 0 R >> /XObject << /Im1 8 0 R >> >> /Contents 4 0 R ${page} >>`,
      content(`BT /F1 12 Tf 20 150 Td (Hello) Tj ET q 40 0 0 40 20 20 cm /Im1 Do Q ${ops}`),
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
      "<< /Author (AUTHORSECRET) /Creator (APPSECRET) /CreationDate (D:20190304) >>",
      {
        dict: "<< /Type /Metadata /Subtype /XML >>",
        data: enc("<x:xmpmeta><dc:creator>AUTHORSECRET</dc:creator></x:xmpmeta>"),
      },
      imageObj(jpeg(), "/Metadata 7 0 R"),
      ...more,
    ],
    { trailer },
  );
}

/** `base` with an incremental update appended: object 8 (the image) redefined, the old one left behind. */
export function incremental(base: Uint8Array, newImage: Uint8Array): Uint8Array {
  const s = latin(base);
  const prev = Number(/startxref\s+(\d+)/.exec(s.slice(s.lastIndexOf("startxref")))![1]);
  const head = Buffer.from(
    `8 0 obj\n<< /Type /XObject /Subtype /Image /Width 8 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /DCTDecode /Length ${newImage.length} >>\nstream\n`,
    "latin1",
  );
  const obj = Buffer.concat([head, Buffer.from(newImage), Buffer.from("\nendstream\nendobj\n", "latin1")]);
  const at = base.length;
  const xref = `xref\n8 1\n${String(at).padStart(10, "0")} 00000 n \ntrailer\n<< /Size 9 /Root 1 0 R /Info 6 0 R /Prev ${prev} >>\nstartxref\n${at + obj.length}\n%%EOF\n`;
  return new Uint8Array(Buffer.concat([Buffer.from(base), obj, Buffer.from(xref, "latin1")]));
}

/** Objects in a compressed object stream, numbered from `first`. */
export function objStm(first: number, bodies: readonly string[]): { dict: string; data: Uint8Array } {
  let head = "";
  let body = "";
  bodies.forEach((b, i) => {
    head += `${first + i} ${body.length} `;
    body += `${b}\n`;
  });
  return {
    dict: `<< /Type /ObjStm /N ${bodies.length} /First ${head.length} /Filter /FlateDecode >>`,
    data: new Uint8Array(deflateSync(Buffer.from(head + body, "latin1"))),
  };
}

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const CORE = `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>Minutes</dc:title><dc:creator>AUTHORSECRET</dc:creator><cp:lastModifiedBy>EDITORSECRET</cp:lastModifiedBy><cp:revision>7</cp:revision><dcterms:created xsi:type="dcterms:W3CDTF">2019-03-04T00:00:00Z</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">2019-03-04T01:00:00Z</dcterms:modified></cp:coreProperties>`;
const APP = (app: string) =>
  `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Template>TEMPLATESECRET.dotm</Template><TotalTime>42</TotalTime><Application>APPSECRET ${app}</Application><Company>COMPANYSECRET</Company><Manager>MANAGERSECRET</Manager><AppVersion>16.0000</AppVersion></Properties>`;
const CUSTOM = `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes"><property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="2" name="Owner"><vt:lpwstr>CUSTOMSECRET</vt:lpwstr></property></Properties>`;
const RELS = (rels: readonly (readonly [string, string, string, boolean?])[]) =>
  `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([id, type, target, ext]) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/${type}" Target="${target}"${ext ? ' TargetMode="External"' : ""}/>`).join("")}</Relationships>`;
const ROOT_RELS = (main: string, custom: boolean) =>
  RELS([
    ["rId1", "officeDocument/2006/relationships/officeDocument", main],
    ["rId2", "package/2006/relationships/metadata/core-properties", "docProps/core.xml"],
    ["rId3", "officeDocument/2006/relationships/extended-properties", "docProps/app.xml"],
    ...(custom
      ? [["rId4", "officeDocument/2006/relationships/custom-properties", "docProps/custom.xml"] as const]
      : []),
  ]);
const TYPES = (overrides: readonly (readonly [string, string])[]) =>
  `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/>${[
    ...overrides,
    ["/docProps/core.xml", "application/vnd.openxmlformats-package.core-properties+xml"],
    ["/docProps/app.xml", "application/vnd.openxmlformats-officedocument.extended-properties+xml"],
    ["/docProps/custom.xml", "application/vnd.openxmlformats-officedocument.custom-properties+xml"],
  ]
    .map(([p, t]) => `<Override PartName="${p}" ContentType="${t}"/>`)
    .join("")}</Types>`;
const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const DRAWING =
  'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const picture = (rid: string) =>
  `<w:r><w:drawing><wp:inline><wp:extent cx="381000" cy="381000"/><wp:docPr id="1" name="Picture 1"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="p.jpeg"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="381000" cy="381000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
const unnamed = (xml: string) =>
  xml.replace(/ w:(author|initials)="[^"]*"/g, ' w:$1=""').replace(/ w:date="[^"]*"/g, "");

/** A .docx: tracked changes, a comment, a JPEG and a PNG with metadata, every metadata part; `meta: false` carries
 *  none; `extra` entries appended. */
export function docx({ extra = [] as ZipEntry[], images = true, meta = true } = {}): Uint8Array {
  const body = `${XML}<w:document ${W} ${DRAWING}><w:body><w:p><w:r><w:t xml:space="preserve">Budget item one </w:t></w:r><w:ins w:id="1" w:author="CHANGERSECRET" w:date="2019-03-04T00:00:00Z"><w:r><w:t>added</w:t></w:r></w:ins><w:del w:id="2" w:author="CHANGERSECRET" w:date="2019-03-04T00:00:00Z"><w:r><w:delText>removed</w:delText></w:r></w:del></w:p><w:p><w:commentRangeStart w:id="0"/><w:r><w:t>Second paragraph</w:t></w:r><w:commentRangeEnd w:id="0"/><w:r><w:commentReference w:id="0"/></w:r></w:p>${images ? `<w:p>${picture("rId2")}${picture("rId3")}</w:p>` : ""}</w:body></w:document>`;
  const comments = `${XML}<w:comments ${W}><w:comment w:id="0" w:author="COMMENTERSECRET" w:date="2019-03-04T00:00:00Z" w:initials="CS"><w:p><w:r><w:t>Check this figure</w:t></w:r></w:p></w:comment></w:comments>`;
  const docRels = RELS([
    ["rId1", "officeDocument/2006/relationships/comments", "comments.xml"],
    ...(images
      ? [
          ["rId2", "officeDocument/2006/relationships/image", "media/image1.jpeg"] as const,
          ["rId3", "officeDocument/2006/relationships/image", "media/image2.png"] as const,
        ]
      : []),
  ]);
  return makeZip([
    {
      name: "[Content_Types].xml",
      data: TYPES([
        ["/word/document.xml", "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"],
        ["/word/comments.xml", "application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"],
      ]),
    },
    { name: "_rels/.rels", data: ROOT_RELS("word/document.xml", meta) },
    { name: "word/document.xml", data: meta ? body : unnamed(body) },
    { name: "word/_rels/document.xml.rels", data: docRels },
    { name: "word/comments.xml", data: meta ? comments : unnamed(comments) },
    ...(images
      ? [
          { name: "word/media/image1.jpeg", data: jpeg({ meta }), method: 0 },
          { name: "word/media/image2.png", data: png({ meta }) },
        ]
      : []),
    { name: "docProps/core.xml", data: meta ? CORE : CORE.replace(/<dc:creator>.*<\/dcterms:modified>/, "") },
    {
      name: "docProps/app.xml",
      data: meta
        ? APP("Word")
        : `${XML}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Pages>1</Pages></Properties>`,
    },
    ...(meta ? [{ name: "docProps/custom.xml", data: CUSTOM }] : []),
    ...extra,
  ]);
}

/** A .xlsx: one sheet, a legacy comment by "COMMENTERSECRET", a shared-workbook name, a path, and a JPEG. */
export function xlsx({ extra = [] as ZipEntry[] } = {}): Uint8Array {
  const X =
    'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  return makeZip([
    {
      name: "[Content_Types].xml",
      data: TYPES([
        ["/xl/workbook.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"],
        ["/xl/worksheets/sheet1.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"],
        ["/xl/comments1.xml", "application/vnd.openxmlformats-officedocument.spreadsheetml.comments+xml"],
      ]),
    },
    { name: "_rels/.rels", data: ROOT_RELS("xl/workbook.xml", true) },
    {
      name: "xl/workbook.xml",
      data: `${XML}<workbook ${X} xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:x15ac="http://schemas.microsoft.com/office/spreadsheetml/2010/11/ac" mc:Ignorable="x15ac"><fileSharing userName="EDITORSECRET"/><mc:AlternateContent><mc:Choice Requires="x15"><x15ac:absPath url="C:\\Users\\PATHSECRET\\Documents\\"/></mc:Choice></mc:AlternateContent><sheets><sheet name="Budget" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      name: "xl/_rels/workbook.xml.rels",
      data: RELS([["rId1", "officeDocument/2006/relationships/worksheet", "worksheets/sheet1.xml"]]),
    },
    {
      name: "xl/worksheets/sheet1.xml",
      data: `${XML}<worksheet ${X}><sheetData><row r="1"><c r="A1" t="inlineStr"><is><t>Line</t></is></c><c r="B1"><v>125</v></c></row></sheetData></worksheet>`,
    },
    {
      name: "xl/worksheets/_rels/sheet1.xml.rels",
      data: RELS([["rId1", "officeDocument/2006/relationships/comments", "../comments1.xml"]]),
    },
    {
      name: "xl/comments1.xml",
      data: `${XML}<comments ${X}><authors><author>COMMENTERSECRET</author></authors><commentList><comment ref="A1" authorId="0"><text><r><rPr><b/><sz val="9"/></rPr><t>COMMENTERSECRET:</t></r><r><rPr><sz val="9"/></rPr><t xml:space="preserve">\nCheck the total</t></r></text></comment></commentList></comments>`,
    },
    { name: "xl/media/image1.jpeg", data: jpeg() },
    { name: "docProps/core.xml", data: CORE },
    { name: "docProps/app.xml", data: APP("Excel") },
    { name: "docProps/custom.xml", data: CUSTOM },
    ...extra,
  ]);
}

const ODF_NS =
  'xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" office:version="1.3"';
const ODF_META = `${XML}<office:document-meta ${ODF_NS}><office:meta><meta:initial-creator>AUTHORSECRET</meta:initial-creator><dc:creator>EDITORSECRET</dc:creator><meta:generator>APPSECRET/7.6</meta:generator><meta:template xlink:type="simple" xlink:href="TEMPLATESECRET.ott" xlink:title="TEMPLATESECRET"/><meta:creation-date>2019-03-04T00:00:00</meta:creation-date><dc:date>2019-03-04T01:00:00</dc:date><meta:editing-cycles>7</meta:editing-cycles><meta:editing-duration>PT42M</meta:editing-duration><meta:printed-by>EDITORSECRET</meta:printed-by><meta:user-defined meta:name="Owner">CUSTOMSECRET</meta:user-defined><dc:title>Minutes</dc:title><meta:document-statistic meta:paragraph-count="2"/></office:meta></office:document-meta>`;
const odfPic = (w = "1cm") =>
  `<draw:frame draw:name="P" svg:width="${w}" svg:height="${w}"><draw:image xlink:href="Pictures/image1.jpg" xlink:type="simple"/></draw:frame>`;
const ODF_BODY: Readonly<Record<string, string>> = {
  odt: `<office:text><text:tracked-changes><text:changed-region text:id="c1"><text:insertion><office:change-info><dc:creator>CHANGERSECRET</dc:creator><dc:date>2019-03-04T00:00:00</dc:date></office:change-info></text:insertion></text:changed-region></text:tracked-changes><text:p>Budget item one <text:change-start text:change-id="c1"/>added<text:change-end text:change-id="c1"/></text:p><text:p><office:annotation><dc:creator>COMMENTERSECRET</dc:creator><dc:date>2019-03-04T00:00:00</dc:date><meta:creator-initials>CS</meta:creator-initials><text:p>Check this figure</text:p></office:annotation>Second paragraph</text:p><text:p>${odfPic()}</text:p></office:text>`,
  ods: `<office:spreadsheet><table:table table:name="Budget"><table:table-row><table:table-cell office:value-type="string"><office:annotation><dc:creator>COMMENTERSECRET</dc:creator><dc:date>2019-03-04T00:00:00</dc:date><text:p>Check the total</text:p></office:annotation><text:p>Line</text:p></table:table-cell></table:table-row></table:table></office:spreadsheet>`,
  odp: `<office:presentation><draw:page draw:name="page1">${odfPic("3cm")}<office:annotation><dc:creator>COMMENTERSECRET</dc:creator><dc:date>2019-03-04T00:00:00</dc:date><text:p>Check the slide</text:p></office:annotation></draw:page></office:presentation>`,
};
const MIME: Readonly<Record<string, string>> = { odt: "text", ods: "spreadsheet", odp: "presentation" };

/** An ODF package of `flavour` with every metadata field in meta.xml, an annotation, a JPEG and a PNG thumbnail with
 *  metadata; `extra` entries and `manifest` lines appended. */
export function odf(flavour: "odt" | "ods" | "odp", { extra = [] as ZipEntry[], manifest = "" } = {}): Uint8Array {
  const mime = `application/vnd.oasis.opendocument.${MIME[flavour]}`;
  const files = [
    ["/", mime],
    ["content.xml", "text/xml"],
    ["styles.xml", "text/xml"],
    ["meta.xml", "text/xml"],
    ["Pictures/image1.jpg", "image/jpeg"],
    ["Thumbnails/thumbnail.png", "image/png"],
  ];
  return makeZip([
    { name: "mimetype", data: mime, method: 0 },
    {
      name: "META-INF/manifest.xml",
      data: `${XML}<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">${files.map(([p, t]) => `<manifest:file-entry manifest:full-path="${p}" manifest:media-type="${t}"/>`).join("")}${manifest}</manifest:manifest>`,
    },
    {
      name: "content.xml",
      data: `${XML}<office:document-content ${ODF_NS}><office:body>${ODF_BODY[flavour]}</office:body></office:document-content>`,
    },
    { name: "styles.xml", data: `${XML}<office:document-styles ${ODF_NS}><office:styles/></office:document-styles>` },
    { name: "meta.xml", data: ODF_META },
    { name: "Pictures/image1.jpg", data: jpeg() },
    { name: "Thumbnails/thumbnail.png", data: png() },
    ...extra,
  ]);
}
