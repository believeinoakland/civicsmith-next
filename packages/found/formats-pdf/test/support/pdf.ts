// Hand-built PDFs for the reader's tests, written from text and never taken from any one jurisdiction's documents:
// a writer with no cross-reference (the reader does not need one), a writer that indexes its objects the way real
// producers do (a classic table or a cross-reference stream, objects packed in object streams, revisions appended), and
// a synthetic text or scan document of a stated size.
import { deflateRawSync, deflateSync } from "node:zlib";

export const bytesOf = (s: any): Uint8Array => (s instanceof Uint8Array ? s : new Uint8Array(Buffer.from(s, "latin1")));
export const flate = (s: string | Uint8Array): Uint8Array => new Uint8Array(deflateSync(bytesOf(s)));
export const flateRaw = (s: string | Uint8Array): Uint8Array => new Uint8Array(deflateRawSync(bytesOf(s)));

export const cat = (parts: readonly Uint8Array[]): Uint8Array => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let off = 0;
  for (const p of parts) {
    out.set(p, off);
    off += p.length;
  }
  return out;
};

/** A stream body: its dictionary entries without `<< >>`, its data, and `length` to override (`null` omits it). */
export type StreamBody = {
  dict?: string;
  data?: string | Uint8Array;
  length?: number | string | null;
  noEnd?: boolean;
};
export type Body = string | StreamBody | null;

function objectBytes(num: number, body: Body): Uint8Array[] {
  if (body === null) return [];
  if (typeof body === "string") return [bytesOf(`${num} 0 obj\n${body}\nendobj\n`)];
  const data = bytesOf(body.data ?? "");
  const len =
    body.length === undefined ? ` /Length ${data.length}` : body.length === null ? "" : ` /Length ${body.length}`;
  return [
    bytesOf(`${num} 0 obj\n<< ${body.dict ?? ""}${len} >>\nstream\n`),
    data,
    bytesOf(body.noEnd ? "\n" : "\nendstream\nendobj\n"),
  ];
}

/** A whole file from `{ num: body }`, in key order unless `order` is given, with no cross-reference. */
export function build(
  objs: Record<number, Body>,
  { header = "%PDF-1.7\n", trailer = "trailer\n<< /Root 1 0 R >>\n", order, tail = "" }: any = {},
): Uint8Array {
  const parts = [bytesOf(header)];
  for (const n of order ?? Object.keys(objs).map(Number)) parts.push(...objectBytes(n, objs[n]!));
  parts.push(bytesOf(`${trailer + tail}%%EOF\n`));
  return cat(parts);
}

// A simple font whose codes 0x20-0x7E map to themselves, each 0.5 em wide; F2 is the same with no /Widths.
const TOUNI =
  "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange " +
  "1 beginbfrange <20> <7E> <0020> endbfrange end";
export const FONT_OBJS: Record<number, Body> = {
  10: `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode 11 0 R >>`,
  11: { data: TOUNI },
  12: "<< /Type /Font /Subtype /TrueType /BaseFont /NoWidths /ToUnicode 11 0 R >>",
};
export const FONTS = "/Font << /F1 10 0 R /F2 12 0 R >>";

/** A page: its one content stream (a string or a stream body), its /Resources entries (the fonts by default), more
 *  page entries, a /Contents value that replaces the generated one, and its box entries (a 600x800 media box). */
export type Page = { content?: Body; resources?: string; extra?: string; contents?: string; box?: string };

/** A document of pages; page i is object 100+2i and its content 101+2i. */
export function doc(pages: any[], { objs = {}, catalog = "", pagesExtra = "", ...opts }: any = {}): Uint8Array {
  const all: Record<number, Body> = { 1: `<< /Type /Catalog /Pages 2 0 R ${catalog} >>`, ...FONT_OBJS };
  const kids: string[] = [];
  pages.forEach((p, i) => {
    const pn = 100 + 2 * i;
    const cn = pn + 1;
    kids.push(`${pn} 0 R`);
    const res = p.resources ?? FONTS;
    const contents = p.contents ?? `${cn} 0 R`;
    all[pn] =
      `<< /Type /Page /Parent 2 0 R ${p.box ?? "/MediaBox [0 0 600 800]"} /Resources << ${res} >> /Contents ${contents} ${p.extra ?? ""} >>`;
    if (p.contents === undefined) all[cn] = typeof p.content === "object" ? p.content : { data: p.content ?? "" };
  });
  all[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages.length} ${pagesExtra} >>`;
  Object.assign(all, objs);
  return build(all, opts);
}

/** A PDF string literal's hex form. */
export const hex = (s: string): string => `<${Buffer.from(s, "latin1").toString("hex")}>`;

/** A text string's UTF-16BE hex form with its mark. */
export const utf16hex = (s: string): string => `<FEFF${Buffer.from(s, "utf16le").swap16().toString("hex")}>`;

const pad = (n: number, w: number): string => String(n).padStart(w, "0");
const be = (n: number, w: number): number[] =>
  Array.from({ length: w }, (_, i) => Math.floor(n / 2 ** (8 * (w - 1 - i))) & 0xff);

// The PNG Up predictor (12) over rows.
function predictUp(rows: number[][], cols: number): Uint8Array {
  const out: number[] = [];
  let prev = new Array<number>(cols).fill(0);
  for (const r of rows) {
    out.push(2, ...r.map((v, i) => (v - prev[i]!) & 0xff));
    prev = r;
  }
  return Uint8Array.from(out);
}

function prevStartxref(bytes: Uint8Array): number {
  const s = Buffer.from(bytes).toString("latin1");
  const i = s.lastIndexOf("startxref");
  return Number.parseInt(s.slice(i + 9).trim(), 10);
}

type Entry = { type: 1; off: number } | { type: 2; stm: number; idx: number };

/** A file indexed as producers write one: `packed` objects (plain values) in one object stream or several, a `table`
 *  or `stream` cross-reference, the trailer's entries beside /Size, appended to `prev` as a revision. */
export function indexed(
  objs: Record<number, Body>,
  {
    xref = "table",
    packed = [],
    trailer = "/Root 1 0 R",
    prev = null,
    level = 6,
    header = "%PDF-1.7\n",
    objStmNum = 900,
    xrefNum = 990,
    predictor = true,
    junkAfter = "",
  }: any = {},
): Uint8Array {
  const parts: Uint8Array[] = prev ? [prev] : [bytesOf(header)];
  let pos = parts[0]!.length;
  const add = (b: Uint8Array): void => {
    parts.push(b);
    pos += b.length;
  };
  const entries = new Map<number, Entry>();
  const groups: number[][] =
    packed.length && Array.isArray(packed[0]) ? (packed as number[][]) : packed.length ? [packed as number[]] : [];
  const flatPacked = groups.flat();
  for (const n of Object.keys(objs)
    .map(Number)
    .filter((k) => !flatPacked.includes(k))) {
    entries.set(n, { type: 1, off: pos });
    const b = objs[n]!;
    if (typeof b === "string") add(bytesOf(`${n} 0 obj\n${b}\nendobj\n`));
    else {
      const data = bytesOf(b.data ?? "");
      add(bytesOf(`${n} 0 obj\n<< ${b.dict ?? ""} /Length ${b.length ?? data.length} >>\nstream\n`));
      add(data);
      add(bytesOf("\nendstream\nendobj\n"));
    }
  }
  groups.forEach((group, g) => {
    const stmNum = objStmNum + g;
    let head = "";
    let bodies = "";
    group.forEach((n, i) => {
      head += `${n} ${bodies.length} `;
      bodies += `${objs[n] as string}\n`;
      entries.set(n, { type: 2, stm: stmNum, idx: i });
    });
    const data = new Uint8Array(deflateSync(bytesOf(head + bodies), { level }));
    entries.set(stmNum, { type: 1, off: pos });
    add(
      bytesOf(
        `${stmNum} 0 obj\n<< /Type /ObjStm /N ${group.length} /First ${head.length} /Filter /FlateDecode /Length ${data.length} >>\nstream\n`,
      ),
    );
    add(data);
    add(bytesOf("\nendstream\nendobj\n"));
  });
  const size = Math.max(...entries.keys(), xrefNum) + 1;
  const xrefAt = pos;
  const prevPart = prev ? ` /Prev ${prevStartxref(prev)}` : "";
  if (xref === "table") {
    let t = "xref\n";
    if (!prev) t += "0 1\n0000000000 65535 f \n";
    for (const n of [...entries.keys()].sort((a, b) => a - b)) {
      const e = entries.get(n)!;
      if (e.type === 1) t += `${n} 1\n${pad(e.off, 10)} 00000 n \n`;
    }
    t += `trailer\n<< /Size ${size} ${trailer}${prevPart} >>\nstartxref\n${xrefAt}\n%%EOF\n`;
    add(bytesOf(t));
  } else {
    entries.set(xrefNum, { type: 1, off: xrefAt });
    const w = [1, 4, 2];
    const cols = 7;
    const rows: number[][] = [];
    const index: string[] = [];
    for (const n of [...entries.keys()].sort((a, b) => a - b)) {
      const e = entries.get(n)!;
      rows.push(e.type === 1 ? [1, ...be(e.off, 4), ...be(0, 2)] : [2, ...be(e.stm, 4), ...be(e.idx, 2)]);
      index.push(`${n} 1`);
    }
    const flat = predictor ? predictUp(rows, cols) : Uint8Array.from(rows.flat());
    const data = new Uint8Array(deflateSync(flat, { level }));
    const parms = predictor ? `/DecodeParms << /Columns ${cols} /Predictor 12 >> ` : "";
    add(
      bytesOf(
        `${xrefNum} 0 obj\n<< /Type /XRef /Size ${size} /W [${w.join(" ")}] /Index [${index.join(" ")}] ${trailer}` +
          `${prevPart} /Filter /FlateDecode ${parms}/Length ${data.length} >>\nstream\n`,
      ),
    );
    add(data);
    add(bytesOf(`\nendstream\nendobj\nstartxref\n${xrefAt}\n%%EOF\n${junkAfter}`));
  }
  return cat(parts);
}

// Incompressible and the same every time: a xorshift32 stream.
function padBytes(n: number, seed: number): Buffer {
  const out = Buffer.alloc(n);
  let x = (seed * 2654435761) >>> 0 || 1;
  for (let i = 0; i < n; i++) {
    x ^= x << 13;
    x >>>= 0;
    x ^= x >>> 17;
    x ^= x << 5;
    x >>>= 0;
    out[i] = x & 0xff;
  }
  return out;
}

/** A synthetic document of `pages` pages of `linesPerPage` lines of text (or, with `scan`, one image a page and no
 *  text), padded to `padTo` bytes with incompressible images, its trailer naming a security handler when `encrypted`. */
export function densePdf({
  pages,
  linesPerPage = 40,
  padTo = 0,
  scan = false,
  encrypted = false,
}: {
  pages: number;
  linesPerPage?: number;
  padTo?: number;
  scan?: boolean;
  encrypted?: boolean;
}): Uint8Array {
  const objs: Buffer[] = [];
  const add = (body: string | Buffer): number => {
    objs.push(Buffer.isBuffer(body) ? body : Buffer.from(body, "latin1"));
    return objs.length;
  };
  const stream = (dict: string, data: Buffer): Buffer =>
    Buffer.concat([
      Buffer.from(`<< ${dict} /Length ${data.length} >>\nstream\n`, "latin1"),
      data,
      Buffer.from("\nendstream", "latin1"),
    ]);
  const words = [
    "budget",
    "department",
    "program",
    "appropriation",
    "fund",
    "services",
    "capital",
    "transfer",
    "revenue",
    "estimate",
    "fiscal",
    "report",
    "outlay",
    "authority",
  ];
  let seed = 12345;
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };
  const cmap = Buffer.from(
    "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <00> <FF> <0000> endbfrange endcmap CMapName currentdict /CMap defineresource pop end end",
    "latin1",
  );
  const cmapId = scan ? 0 : add(stream("", cmap));
  const fontId = scan ? 0 : add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /ToUnicode ${cmapId} 0 R >>`);
  const imageId = scan
    ? add(
        stream(
          "/Type /XObject /Subtype /Image /Width 1 /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8",
          Buffer.from([255]),
        ),
      )
    : 0;
  const pageIds: number[] = [];
  const pagesTreeId = objs.length + pages * 2 + 1;
  for (let p = 0; p < pages; p++) {
    if (scan) {
      const cid = add(stream("", Buffer.from("q 612 0 0 792 0 0 cm /Im0 Do Q", "latin1")));
      pageIds.push(
        add(
          `<< /Type /Page /Parent ${pagesTreeId} 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${cid} 0 R >>`,
        ),
      );
      continue;
    }
    let t = "BT /F1 9 Tf 40 760 Td 11 TL\n";
    for (let l = 0; l < linesPerPage; l++) {
      let line = "";
      for (let w = 0; w < 9; w++) line += `${words[Math.floor(rnd() * words.length)]} ${Math.floor(rnd() * 99999)} `;
      t += `(${line.trim()}) Tj T*\n`;
    }
    t += "ET";
    const cid = add(stream("/Filter /FlateDecode", deflateSync(Buffer.from(t, "latin1"))));
    pageIds.push(
      add(
        `<< /Type /Page /Parent ${pagesTreeId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${cid} 0 R >>`,
      ),
    );
  }
  const treeId = add(`<< /Type /Pages /Count ${pages} /Kids [${pageIds.map((i) => `${i} 0 R`).join(" ")}] >>`);
  const catId = add(`<< /Type /Catalog /Pages ${treeId} 0 R >>`);
  const encId = encrypted ? add("<< /Filter /Standard /V 1 /R 2 /O <00> /U <00> /P -4 >>") : 0;
  let size = objs.reduce((n, b) => n + b.length + 20, 0);
  while (size < padTo) {
    const n = Math.min(1_000_000, padTo - size);
    add(
      stream(
        "/Type /XObject /Subtype /Image /Width 1000 /Height 1000 /ColorSpace /DeviceGray /BitsPerComponent 8",
        padBytes(n, objs.length),
      ),
    );
    size += n + 120;
  }
  const parts = [Buffer.from("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  const offs: number[] = [];
  let off = parts[0]!.length;
  objs.forEach((b, i) => {
    offs.push(off);
    const o = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`, "latin1"), b, Buffer.from("\nendobj\n", "latin1")]);
    parts.push(o);
    off += o.length;
  });
  let x = `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
  for (const o of offs) x += `${String(o).padStart(10, "0")} 00000 n \n`;
  x += `trailer\n<< /Size ${objs.length + 1} /Root ${catId} 0 R${encId ? ` /Encrypt ${encId} 0 R` : ""} >>\nstartxref\n${off}\n%%EOF\n`;
  parts.push(Buffer.from(x, "latin1"));
  return new Uint8Array(Buffer.concat(parts));
}

/** An answer's notes as short strings, for a test to look for one: the code, then its figures (`pages-missing:8/30`,
 *  `flate-trailing-bytes:6`, `over-bound:objects:2000001:2000000`, `stream-over-bound:page_content`, an image ceiling's
 *  as `stream-over-bound:image`). */
export function notesOf(answer: { readonly notes?: readonly unknown[] } | null | undefined): string[] {
  return (answer?.notes ?? []).map((n: any) => {
    const name = (key: string): string => (key.startsWith("limit.image.") ? "image" : key.replace(/^limit\.pdf\./, ""));
    if (n.code === "pages-missing") return `pages-missing:${n.missing}/${n.declared}`;
    if (n.code === "flate-trailing-bytes") return `flate-trailing-bytes:${n.bytes}`;
    if (n.code === "over-bound") return `over-bound:${name(n.key)}:${n.size}:${n.bound}`;
    if (n.code === "stream-over-bound") return `stream-over-bound:${name(n.key)}`;
    return n.code;
  });
}

/** A 30-page file with a cross-reference table: `intact`, `damaged` (its `startxref` pointing nowhere), and `cut`
 *  (its first 70 percent). */
export function rangedNotesFiles(): { intact: Uint8Array; damaged: Uint8Array; cut: Uint8Array } {
  const objs: Record<number, Body> = { 1: "<< /Type /Catalog /Pages 2 0 R >>", ...FONT_OBJS };
  const kids: string[] = [];
  for (let i = 0; i < 30; i++) {
    const pn = 100 + 2 * i;
    kids.push(`${pn} 0 R`);
    objs[pn] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents ${pn + 1} 0 R >>`;
    objs[pn + 1] = { data: `BT /F1 12 Tf 40 700 Td (PAGE${String(i + 1).padStart(2, "0")}) Tj ET` };
  }
  objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count 30 >>`;
  const intact = indexed(objs, { xref: "table" });
  const text = Buffer.from(intact).toString("latin1");
  const damaged = new Uint8Array(Buffer.from(text.replace(/startxref\n\d+/, "startxref\n7"), "latin1"));
  return { intact, damaged, cut: intact.subarray(0, Math.floor(intact.length * 0.7)) };
}
