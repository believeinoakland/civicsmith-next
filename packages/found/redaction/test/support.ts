// What the tests share: files made here part by part, real files changed part by part, and a reader of a copy that is
// not the package's own, which finds a word anywhere in its bytes.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crc32, inflateRawSync, inflateSync } from "node:zlib";
import { openDocument, type Unit } from "@civicsmith/found-formats";
import type * as C from "../contract.ts";

/** A real file: `report`, `payments` and `deck` as written by LibreOffice, python-docx and python-pptx. */
export const fixture = (name: string): Uint8Array =>
  new Uint8Array(readFileSync(new URL(`./fixtures/${name}`, import.meta.url)));

export const bytesOf = (s: string): Uint8Array => new Uint8Array(Buffer.from(s, "latin1"));
export const utf8 = (s: string): Uint8Array => new Uint8Array(Buffer.from(s, "utf8"));
export const textOf = (b: Uint8Array): string => Buffer.from(b).toString("utf8");

export type Members = Record<string, Uint8Array | string>;

/** A ZIP of `members`, uncompressed. */
export function zip(members: Members): Uint8Array {
  const pieces: Buffer[] = [];
  const directory: Buffer[] = [];
  let at = 0;
  for (const [name, content] of Object.entries(members)) {
    const data = Buffer.from(content);
    const label = Buffer.from(name);
    const shared = Buffer.alloc(26);
    shared.writeUInt16LE(20, 0);
    shared.writeUInt32LE(crc32(data), 10);
    shared.writeUInt32LE(data.length, 14);
    shared.writeUInt32LE(data.length, 18);
    shared.writeUInt16LE(label.length, 22);
    pieces.push(Buffer.from("PK\x03\x04"), shared, label, data);
    const where = Buffer.alloc(14);
    where.writeUInt32LE(at, 10);
    directory.push(Buffer.from("PK\x01\x02\x14\x00"), shared, where, label);
    at += 30 + label.length + data.length;
  }
  const size = directory.reduce((n, d) => n + d.length, 0);
  const end = Buffer.alloc(22);
  end.write("PK\x05\x06", 0, "latin1");
  const count = Object.keys(members).length;
  end.writeUInt16LE(count, 8);
  end.writeUInt16LE(count, 10);
  end.writeUInt32LE(size, 12);
  end.writeUInt32LE(at, 16);
  return new Uint8Array(Buffer.concat([...pieces, ...directory, end]));
}

/** The members of a ZIP by name, read by its directory with Node's own inflater. */
export function unzip(b: Uint8Array): Record<string, Uint8Array> {
  const d = Buffer.from(b);
  const out: Record<string, Uint8Array> = {};
  const end = d.lastIndexOf("PK\x05\x06", undefined, "latin1");
  let at = d.readUInt32LE(end + 16);
  for (let i = d.readUInt16LE(end + 10); i > 0; i--) {
    const [method, size, name] = [d.readUInt16LE(at + 10), d.readUInt32LE(at + 20), d.readUInt16LE(at + 28)];
    const local = d.readUInt32LE(at + 42);
    const from = local + 30 + d.readUInt16LE(local + 26) + d.readUInt16LE(local + 28);
    const data = d.subarray(from, from + size);
    out[d.toString("utf8", at + 46, at + 46 + name)] = new Uint8Array(method === 0 ? data : inflateRawSync(data));
    at += 46 + name + d.readUInt16LE(at + 30) + d.readUInt16LE(at + 32);
  }
  return out;
}

/** A package with some of its members changed, added, or (`null`) taken out. */
export function changed(
  b: Uint8Array,
  changes: Record<string, string | Uint8Array | null | ((was: string) => string)>,
): Uint8Array {
  const members: Members = unzip(b);
  for (const [name, to] of Object.entries(changes)) {
    if (to === null) delete members[name];
    else if (typeof to === "function") {
      const was = textOf(members[name] as Uint8Array);
      const now = to(was);
      assert.notEqual(now, was, `${name} was to change`);
      members[name] = now;
    } else members[name] = to;
  }
  return zip(members);
}

/** Everything a file holds as text: a package's members, or a PDF's bytes and every stream of it inflated, with its
 *  hexadecimal strings read. */
export function holds(b: Uint8Array): string {
  const s = Buffer.from(b);
  if (s.toString("latin1", 0, 2) === "PK")
    return Object.entries(unzip(b))
      .map(([name, data]) => `${name}\n${textOf(data)}`)
      .join("\n");
  const raw = s.toString("latin1");
  let all = raw.replace(/stream\r?\n[\s\S]*?endstream/g, "");
  for (const m of raw.matchAll(/stream\r?\n/g)) {
    const from = m.index + m[0].length;
    try {
      all += `\n${inflateSync(s.subarray(from, raw.indexOf("endstream", from))).toString("latin1")}`;
    } catch {
      all += raw.slice(from, raw.indexOf("endstream", from));
    }
  }
  return all.replace(/<([0-9A-Fa-f\s]+)>/g, (_, h: string) =>
    Buffer.from(h.replace(/\s/g, ""), "hex").toString("latin1"),
  );
}

/** Each unit of a document, by its place's reference and its text. */
export async function read(b: Uint8Array, format: Parameters<typeof openDocument>[1]): Promise<Unit[]> {
  const d = await openDocument(b, format);
  assert.ok(d.ok);
  const units: Unit[] = [];
  let next: Parameters<typeof d.units>[0] = null;
  do {
    const piece = await d.units(next);
    assert.ok(piece.ok);
    units.push(...piece.units);
    next = piece.next;
  } while (next);
  return units;
}
export const said = async (b: Uint8Array, format: Parameters<typeof openDocument>[1]): Promise<string[]> =>
  (await read(b, format)).map((u) => u.text);

/** The copy, or a failure that says why there is none. */
export function copied(r: C.Redacted | C.RedactRefusal): C.Redacted {
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}
/** A refusal's code and what it rests on. */
export const refused = (r: C.Redacted | C.RedactRefusal): string =>
  r.ok ? "copied" : `${r.code}/${r.detail}/${r.place}`;

export const MARK = "█████";

// ---- places ----

export const para = (n: number, chars?: readonly [number, number]): C.Place => ({
  at: "extent",
  extent: { kind: "doc-para", ref: `¶${n + 1}`, para: n },
  ...(chars ? { chars } : {}),
});
export const cells = (sheet: string, range: string): C.Place => ({
  at: "extent",
  extent: { kind: "sheet-range", ref: `${sheet}!${range}`, sheet, range },
});
export const part = (name: string, element: string): C.Place => ({
  at: "extent",
  extent: { kind: "doc-part", ref: element, part: name, element },
});
export const slide = (n: number): C.Place => ({
  at: "extent",
  extent: { kind: "slide-shape", ref: `slide ${n}`, slide: n },
});
export const area = (page: number, ...box: [number, number, number, number]): C.Place => ({ at: "area", page, box });

// ---- a PDF ----

export type Body = string | { readonly dict: string; readonly data: string | Uint8Array };

/** A PDF of the objects given by number, its catalog object 1. */
export function pdf(objects: Record<number, Body>, trailer = ""): Uint8Array {
  const pieces: Buffer[] = [Buffer.from("%PDF-1.7\n", "latin1")];
  const offsets = new Map<number, number>();
  let at = pieces[0]!.length;
  const put = (b: Buffer): void => {
    pieces.push(b);
    at += b.length;
  };
  for (const [n, body] of Object.entries(objects)) {
    offsets.set(Number(n), at);
    if (typeof body === "string") put(Buffer.from(`${n} 0 obj\n${body}\nendobj\n`, "latin1"));
    else {
      const data = typeof body.data === "string" ? Buffer.from(body.data, "latin1") : Buffer.from(body.data);
      put(Buffer.from(`${n} 0 obj\n<<${body.dict} /Length ${data.length}>>\nstream\n`, "latin1"));
      put(data);
      put(Buffer.from("\nendstream\nendobj\n", "latin1"));
    }
  }
  const size = Math.max(...offsets.keys()) + 1;
  const rows = Array.from({ length: size }, (_, n) =>
    offsets.has(n) ? `${String(offsets.get(n)).padStart(10, "0")} 00000 n\r\n` : "0000000000 65535 f\r\n",
  ).join("");
  put(
    Buffer.from(
      `xref\n0 ${size}\n${rows}trailer\n<</Size ${size} /Root 1 0 R ${trailer}>>\nstartxref\n${at}\n%%EOF\n`,
      "latin1",
    ),
  );
  return new Uint8Array(Buffer.concat(pieces));
}

/** How wide its letters are, from the blank on, in thousandths of its size. */
export const HELVETICA =
  "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584";

/** A font every reader carries, its letters mapped as `found/formats-pdf` asks. */
export const FONT: Record<number, Body> = {
  90:
    "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding /ToUnicode 91 0 R " +
    `/FirstChar 32 /LastChar 126 /Widths [${HELVETICA}]>>`,
  91: {
    dict: "",
    data: "1 begincodespacerange <00> <ff> endcodespacerange 1 beginbfrange <20> <7e> <0020> endbfrange",
  },
};

export interface PageSpec {
  readonly content: string;
  readonly extra?: string;
  readonly resources?: string;
}

/** A PDF of pages 600 points wide and 800 high, each its content; `more` adds objects from 100 up. */
export function pages(
  specs: readonly PageSpec[],
  more: Record<number, Body> = {},
  catalog = "",
  trailer = "",
): Uint8Array {
  const objects: Record<number, Body> = {
    1: `<</Type /Catalog /Pages 2 0 R ${catalog}>>`,
    2: `<</Type /Pages /Count ${specs.length} /Kids [${specs.map((_, i) => `${10 + 2 * i} 0 R`).join(" ")}]>>`,
  };
  specs.forEach((p, i) => {
    objects[10 + 2 * i] =
      `<</Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Contents ${11 + 2 * i} 0 R ` +
      `/Resources <</Font <</F1 90 0 R>> ${p.resources ?? ""}>> ${p.extra ?? ""}>>`;
    objects[11 + 2 * i] = { dict: "", data: p.content };
  });
  return pdf({ ...objects, ...FONT, ...more }, trailer);
}

/** Text at a place on a page, in 10-point letters. */
export const line = (x: number, y: number, words: string): string => `BT /F1 10 Tf ${x} ${y} Td (${words}) Tj ET\n`;

/** A TrueType program of a square for each place of its one map, each as many units wide as `sizes` says: the glyph after
 *  the first two, and so on. */
export function squares(
  platform: number,
  encoding: number,
  places: readonly number[],
  sizes: readonly number[] = places.map((_, i) => i + 2),
): Buffer {
  const u16 = (...all: number[]): Buffer => Buffer.from(all.flatMap((n) => [(n >> 8) & 255, n & 255]));
  const glyph = (n: number): Buffer =>
    Buffer.concat([u16(1, 0, 0, n, n, 3, 0), Buffer.from([1, 1, 1, 1]), u16(0, n, 0, -n, 0, 0, n, 0)]);
  const count = places.length + 1;
  const glyphs = [1, ...sizes].map(glyph);
  const size = glyphs[0]!.length;
  const by = [...places.entries()].sort((a, b) => a[1] - b[1]);
  const n = by.length + 1;
  const map =
    platform === 1
      ? Buffer.concat([u16(0, 262, 0), Buffer.from(Array.from({ length: 256 }, (_, c) => places.indexOf(c) + 1))])
      : Buffer.concat([
          u16(4, 16 + 8 * n, 0, 2 * n, 0, 0, 0, ...by.map(([, c]) => c), 0xffff, 0, ...by.map(([, c]) => c), 0xffff),
          u16(...by.map(([i, c]) => i + 1 - c), 1, ...Array.from({ length: n }, () => 0)),
        ]);
  const head = Buffer.alloc(54);
  head.writeUInt16BE(1000, 18);
  const hhea = Buffer.alloc(36);
  hhea.writeUInt16BE(count, 34);
  const tables: [string, Buffer][] = [
    ["cmap", Buffer.concat([u16(0, 1, platform, encoding, 0, 12), map])],
    ["glyf", Buffer.concat(glyphs)],
    ["head", head],
    ["hhea", hhea],
    ["hmtx", u16(...glyphs.flatMap(() => [600, 0]))],
    ["loca", u16(...Array.from({ length: count + 1 }, (_, i) => (i * size) / 2))],
    ["maxp", u16(1, 0, count)],
  ];
  let at = 12 + 16 * tables.length;
  const list = tables.map(([name, d]) => {
    const entry = Buffer.alloc(16);
    entry.write(name, "latin1");
    entry.writeUInt32BE(at, 8);
    entry.writeUInt32BE(d.length, 12);
    at += d.length;
    return entry;
  });
  return Buffer.concat([u16(1, 0, tables.length, 0, 0, 0), ...list, ...tables.map(([, d]) => d)]);
}
