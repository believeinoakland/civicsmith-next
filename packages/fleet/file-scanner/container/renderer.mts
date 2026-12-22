// The safe-view image's server. It takes a copy of one document and answers a new PDF whose every page is one picture
// of a page of the source: render, rasterize, and write the pictures alone. An office document is first converted to PDF
// by LibreOffice, headless, with a profile made and removed with the request.
//
//   POST /render?route=pdf|office&<figures>   the PDF, its particulars in headers, or a refusal

import { createHash } from "node:crypto";
import { createWriteStream } from "node:fs";
import { type FileHandle, open, readdir, readFile, rename, stat } from "node:fs/promises";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { join } from "node:path";
import { pipeline } from "node:stream/promises";
import {
  dataStart,
  ENCRYPTED_PACKAGE,
  fileHolds,
  freshFolder,
  isEncrypted,
  json,
  memberText,
  OLE2,
  type Ran,
  removeFolder,
  run,
  serve,
  type ZipEntry,
  zipDirectory,
} from "./common.mts";
import { FIGURE_NAMES, type RenderFigures, type RenderRefused, VIEW_HEADERS } from "./wire.mts";

const program = (name: "SOFFICE" | "PDFINFO" | "PDFTOPPM", fallback: string): string => process.env[name] ?? fallback;

type Kind = "pdf" | "zip" | "ole2" | "rtf";

/** What the source is by its first bytes: a PDF, a ZIP package, an OLE2 container (Word 97) or RTF. */
function kindOf(head: Buffer): Kind | null {
  const text = head.toString("latin1");
  if (text.includes("%PDF-")) return "pdf";
  if (text.startsWith("PK\x03\x04")) return "zip";
  if (head.subarray(0, 8).equals(OLE2)) return "ole2";
  return text.startsWith("{\\rtf") ? "rtf" : null;
}

interface Picture {
  readonly width: number;
  readonly height: number;
  readonly components: number;
  readonly bytes: number;
}

/** A JPEG's size and color components, from its first frame header. */
function pictureOf(jpeg: Buffer): Picture {
  for (let i = 2; i + 9 < jpeg.length; ) {
    const marker = jpeg.readUInt8(i + 1);
    if (jpeg[i] !== 0xff) {
      i++;
    } else if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return {
        height: jpeg.readUInt16BE(i + 5),
        width: jpeg.readUInt16BE(i + 7),
        components: jpeg.readUInt8(i + 9),
        bytes: jpeg.length,
      };
    } else {
      i += 2 + jpeg.readUInt16BE(i + 2);
    }
  }
  throw new Error("the rasterizer wrote no JPEG");
}

// The PDF written: a catalog, a page tree, and for each page its page object, its content and its picture.
const HEAD = "%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";
const CATALOG = "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n";
const PICTURE_END = "\nendstream\nendobj\n";
const objectsOf = (page: number) => ({ page: 3 + 3 * page, content: 4 + 3 * page, picture: 5 + 3 * page });

const treeOf = (pages: number): string =>
  `2 0 obj\n<< /Type /Pages /Count ${pages} /Kids [${Array.from({ length: pages }, (_, i) => `${objectsOf(i).page} 0 R`).join(" ")}] >>\nendobj\n`;

function pageParts(
  index: number,
  picture: Picture,
  dpi: number,
): readonly [page: string, content: string, head: string] {
  const id = objectsOf(index);
  const w = ((picture.width * 72) / dpi).toFixed(2);
  const h = ((picture.height * 72) / dpi).toFixed(2);
  const draw = `q ${w} 0 0 ${h} 0 0 cm /I Do Q`;
  const space = picture.components === 1 ? "DeviceGray" : picture.components === 4 ? "DeviceCMYK" : "DeviceRGB";
  return [
    `${id.page} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /I ${id.picture} 0 R >> >> /Contents ${id.content} 0 R >>\nendobj\n`,
    `${id.content} 0 obj\n<< /Length ${draw.length} >>\nstream\n${draw}\nendstream\nendobj\n`,
    `${id.picture} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${picture.width} /Height ${picture.height} /ColorSpace /${space} /BitsPerComponent 8 /Filter /DCTDecode /Length ${picture.bytes} >>\nstream\n`,
  ];
}

function endOf(table: number, offsets: readonly number[]): string {
  const rows = offsets.map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("");
  const count = offsets.length + 1;
  return `xref\n0 ${count}\n0000000000 65535 f \n${rows}trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${table}\n%%EOF\n`;
}

/** Writes the pictures as a PDF of at most `maxBytes`, one a page: the first that would pass it ends the view. Answers
 *  the pages written and the PDF's digest, or null when not even the first page fits. */
async function writeView(
  paths: readonly string[],
  dpi: number,
  out: string,
  maxBytes: number,
): Promise<{ readonly pages: number; readonly digest: string } | null> {
  const taken: Picture[] = [];
  let body = HEAD.length + CATALOG.length;
  for (const path of paths) {
    const picture = pictureOf(await readFile(path));
    const pages = taken.length + 1;
    const parts = pageParts(taken.length, picture, dpi).join("").length + picture.bytes + PICTURE_END.length;
    const table = body + parts + treeOf(pages).length;
    if (table + endOf(table, new Array<number>(2 + 3 * pages).fill(0)).length > maxBytes) break;
    taken.push(picture);
    body += parts;
  }
  if (taken.length === 0) return null;
  const file = await open(out, "w");
  const hash = createHash("sha256");
  const offsets: number[] = [];
  let at = 0;
  const put = async (data: string | Buffer, isObject = false): Promise<void> => {
    const bytes = typeof data === "string" ? Buffer.from(data, "latin1") : data;
    if (isObject) offsets.push(at);
    hash.update(bytes);
    await file.write(bytes);
    at += bytes.length;
  };
  try {
    await put(HEAD);
    await put(CATALOG, true);
    await put(treeOf(taken.length), true);
    for (const [i, picture] of taken.entries()) {
      const [page, content, head] = pageParts(i, picture, dpi);
      await put(page, true);
      await put(content, true);
      await put(head, true);
      await put(await readFile(paths[i] as string));
      await put(PICTURE_END);
    }
    await put(endOf(at, offsets));
  } finally {
    await file.close();
  }
  return { pages: taken.length, digest: hash.digest("hex") };
}

const u16 = (v: number): Buffer => {
  const b = Buffer.alloc(2);
  b.writeUInt16LE(v);
  return b;
};
const u32 = (v: number): Buffer => {
  const b = Buffer.alloc(4);
  b.writeUInt32LE(v);
  return b;
};

/**
 * Rewrites a package as a plain ZIP, its members copied as they are stored, in file order, with their sizes in their
 * own headers and no data descriptor or ZIP64 field: the pinned LibreOffice refuses to load the ZIP64 packages that
 * streaming writers make, and loads the same members written plain. Answers false when a value does not fit a plain
 * ZIP, a header is not where the directory says, the members come to more than the file they are in, as they do only
 * when they overlap, or the render's time is spent; the original is then converted as it is.
 */
async function rewritePlain(
  from: string,
  size: number,
  entries: readonly ZipEntry[],
  to: string,
  deadline: number,
): Promise<boolean> {
  const members = [...entries].sort((a, b) => a.at - b.at);
  const over = (v: number): boolean => v >= 0xffffffff;
  if (members.length >= 0xffff || members.some((e) => over(e.compressed) || over(e.uncompressed) || over(e.at))) {
    return false;
  }
  const source = await open(from, "r");
  const target = await open(to, "w");
  try {
    const directory: Buffer[] = [];
    let at = 0;
    const put = async (b: Buffer): Promise<void> => {
      await target.write(b);
      at += b.length;
    };
    const piece = Buffer.alloc(1 << 20);
    for (const e of members) {
      const start = await dataStart(source, e);
      if (start === null || start.at + e.compressed > size) return false;
      if (at + 30 + start.nameBytes + e.compressed > size) return false;
      const name = Buffer.alloc(start.nameBytes);
      await source.read(name, 0, name.length, e.at + 30);
      const sizes = [u32(e.crc), u32(e.compressed), u32(e.uncompressed), u16(name.length), u16(0)];
      const common = [u16(20), u16(e.flags & ~8), u16(e.method), start.time, ...sizes];
      const header = at;
      await put(Buffer.concat([u32(0x04034b50), ...common, name]));
      for (let copied = 0; copied < e.compressed; ) {
        if (Date.now() > deadline) return false;
        const { bytesRead } = await source.read(
          piece,
          0,
          Math.min(piece.length, e.compressed - copied),
          start.at + copied,
        );
        if (bytesRead === 0) return false;
        await put(piece.subarray(0, bytesRead));
        copied += bytesRead;
      }
      directory.push(
        Buffer.concat([u32(0x02014b50), u16(20), ...common, u16(0), u16(0), u16(0), u32(0), u32(header), name]),
      );
    }
    const listed = Buffer.concat(directory);
    const start = at;
    if (over(start + listed.length)) return false;
    await put(listed);
    const count = u16(members.length);
    await put(Buffer.concat([u32(0x06054b50), u16(0), u16(0), count, count, u32(listed.length), u32(start), u16(0)]));
    return true;
  } finally {
    await source.close();
    await target.close();
  }
}

/** The streams that hold a Word 97 document's text and a PowerPoint 97 file's slides; a workbook has neither. */
const WORD_STREAM = Buffer.from("WordDocument", "utf16le");
const SLIDES_STREAM = Buffer.from("PowerPoint Document", "utf16le");

/** What an office document says of itself without being unpacked. */
interface Office {
  readonly app: "writer" | "impress";
  /** The extension it is handed to LibreOffice under, which tells a package's kind by what is in it. */
  readonly extension: "docx" | "doc" | "ppt" | "rtf";
  /** The pages it states, or null when it states none. */
  readonly pages: number | null;
  /** Its members, when it is a ZIP package. */
  readonly entries: readonly ZipEntry[] | null;
}

const refuse = {
  encrypted: { ok: false, code: "encrypted" },
  timeLimit: { ok: false, code: "time-limit" },
  notRenderable: (cause: Extract<RenderRefused, { code: "not-renderable" }>["cause"]) =>
    ({ ok: false, code: "not-renderable", cause }) as const,
} as const;

async function officeOf(
  file: FileHandle,
  size: number,
  kind: Exclude<Kind, "pdf">,
  figures: RenderFigures,
): Promise<Office | RenderRefused> {
  const plain = { app: "writer", extension: kind === "rtf" ? "rtf" : "doc", pages: null, entries: null } as const;
  if (kind === "rtf") return plain;
  if (kind === "ole2") {
    if (await fileHolds(file, size, ENCRYPTED_PACKAGE)) return refuse.encrypted;
    if (await fileHolds(file, size, WORD_STREAM)) return plain;
    if (await fileHolds(file, size, SLIDES_STREAM)) return { ...plain, app: "impress", extension: "ppt" };
    return refuse.notRenderable("not-an-office-document");
  }
  const directory = await zipDirectory(file, size, figures.entries, figures.directoryBytes);
  if (directory.over) return refuse.notRenderable("directory-over-limit");
  const { entries } = directory;
  if (entries.some(isEncrypted)) return refuse.encrypted;
  const text = (name: string, cap: number) =>
    memberText(
      file,
      entries.find((e) => e.name === name),
      cap,
    );
  const type = (await text("mimetype", 256)) ?? "";
  const has = (folder: string): boolean => entries.some((e) => e.name.startsWith(folder));
  const slides = has("ppt/") || /opendocument\.presentation/.test(type);
  if (!slides && !has("word/") && !/opendocument\.text/.test(type)) {
    return refuse.notRenderable("not-an-office-document");
  }
  const properties = await text("docProps/app.xml", figures.directoryBytes);
  const meta = await text("meta.xml", figures.directoryBytes);
  const stated = /<Pages>(\d+)<\/Pages>/.exec(properties ?? "")?.[1] ?? /meta:page-count="(\d+)"/.exec(meta ?? "")?.[1];
  return { app: slides ? "impress" : "writer", extension: "docx", pages: Number(stated ?? 0) || null, entries };
}

/** A drawn view: its file, and what its headers say. */
interface Drawn {
  readonly file: string;
  readonly digest: string;
  readonly pages: number;
  readonly sourcePages: number;
  readonly exact: boolean;
}

function figuresOf(url: URL): RenderFigures | null {
  const given = FIGURE_NAMES.map((n) => [n, Number(url.searchParams.get(n))] as const);
  return given.every(([, v]) => Number.isSafeInteger(v) && v > 0)
    ? (Object.fromEntries(given) as unknown as RenderFigures)
    : null;
}

async function draw(req: IncomingMessage, url: URL, folder: string): Promise<Drawn | RenderRefused> {
  const figures = figuresOf(url);
  if (figures === null) return { ok: false, code: "figures-missing" };
  const deadline = Date.now() + figures.ms;
  const left = (): number => Math.max(1, deadline - Date.now());
  const source = join(folder, "source");
  await pipeline(req, createWriteStream(source));

  const office = url.searchParams.get("route") === "office";
  let app: Office | null = null;
  let kind: Kind | null;
  const file = await open(source, "r");
  const { size } = await file.stat();
  try {
    const head = Buffer.alloc(Math.min(size, 1024));
    await file.read(head, 0, head.length, 0);
    kind = kindOf(head);
    if (!office && kind !== "pdf") return refuse.notRenderable("not-a-pdf");
    if (office) {
      if (kind === null || kind === "pdf") return refuse.notRenderable("not-an-office-document");
      const read = await officeOf(file, size, kind, figures);
      if ("ok" in read) return read;
      app = read;
    }
  } finally {
    await file.close();
  }

  let pdf = source;
  if (app !== null) {
    const named = join(folder, `source.${app.extension}`);
    await rename(source, named);
    if (app.entries !== null && (await rewritePlain(named, size, app.entries, `${named}.plain`, deadline))) {
      await rename(`${named}.plain`, named);
    }
    // One page past the most shown is asked for, and no more: that page tells a longer document from one of exactly
    // the most, and a document of any length costs no more than that.
    const range = JSON.stringify({ PageRange: { type: "string", value: `1-${figures.pages + 1}` } });
    const args = ["--headless", "--norestore", "--nolockcheck", "--nodefault"];
    const converted: Ran = await run(
      program("SOFFICE", "soffice"),
      [
        ...args,
        `-env:UserInstallation=file://${join(folder, "profile")}`,
        "--convert-to",
        `pdf:${app.app}_pdf_Export:${range}`,
        "--outdir",
        join(folder, "out"),
        named,
      ],
      left(),
      { PATH: process.env.PATH, HOME: folder },
    );
    if (converted.timedOut) return refuse.timeLimit;
    pdf = join(folder, "out", "source.pdf");
    if ((await stat(pdf).catch(() => null)) === null) {
      const said = `${converted.err}\n${converted.out}`;
      return /password|encrypt/i.test(said) ? refuse.encrypted : refuse.notRenderable("conversion-failed");
    }
  }

  const info = await run(program("PDFINFO", "pdfinfo"), [pdf], left());
  if (info.timedOut) return refuse.timeLimit;
  if (/Incorrect password|encrypted/i.test(info.err)) return refuse.encrypted;
  const made = Number(/^Pages:\s+(\d+)/m.exec(info.out)?.[1] ?? 0);
  if (info.code !== 0 || made === 0) return refuse.notRenderable("no-pages");

  const shown = Math.min(made, figures.pages);
  const raster = await run(
    program("PDFTOPPM", "pdftoppm"),
    [
      "-r",
      String(figures.dpi),
      "-jpeg",
      "-jpegopt",
      "quality=85",
      "-f",
      "1",
      "-l",
      String(shown),
      pdf,
      join(folder, "page"),
    ],
    left(),
  );
  if (raster.timedOut) return refuse.timeLimit;
  const number = (name: string): number => Number.parseInt(name.slice("page-".length), 10);
  const pictures = (await readdir(folder))
    .filter((n) => /^page-\d+\.jpg$/.test(n))
    .sort((a, b) => number(a) - number(b));
  if (raster.code !== 0 || pictures.length !== shown) {
    return { ok: false, code: "render-failed", cause: "drawing-failed" };
  }
  const out = join(folder, "view.pdf");
  const view = await writeView(
    pictures.map((n) => join(folder, n)),
    figures.dpi,
    out,
    figures.bytes,
  );
  if (view === null) return { ok: false, code: "render-failed", cause: "first-page-over-limit" };

  // Past the most asked for, a document's length is known only from what it states of itself, when that agrees.
  const longer = app !== null && made > figures.pages;
  const stated = app?.pages ?? null;
  const agrees = stated !== null && stated >= made;
  return {
    file: out,
    digest: view.digest,
    pages: view.pages,
    sourcePages: longer && agrees ? stated : made,
    exact: !longer || agrees,
  };
}

/** Draws in a folder of the request's own, which is gone before the answer leaves: the view is streamed from a handle
 *  opened before that, so its bytes outlast their path and not the request. */
async function render(req: IncomingMessage, res: ServerResponse, url: URL): Promise<void> {
  const folder = await freshFolder("render-");
  let drawn: Drawn | RenderRefused;
  let view: FileHandle | null = null;
  try {
    drawn = await draw(req, url, folder);
    if (!("ok" in drawn)) view = await open(drawn.file, "r");
  } finally {
    await removeFolder(folder);
  }
  if ("ok" in drawn || view === null) {
    json(res, 422, drawn);
    return;
  }
  res.writeHead(200, {
    "content-type": "application/pdf",
    "content-length": String((await view.stat()).size),
    [VIEW_HEADERS.digest]: drawn.digest,
    [VIEW_HEADERS.pages]: String(drawn.pages),
    [VIEW_HEADERS.sourcePages]: String(drawn.sourcePages),
    [VIEW_HEADERS.sourcePagesExact]: String(drawn.exact),
  });
  await pipeline(view.createReadStream(), res);
}

export const start = (port: number, host?: string): Promise<Server> =>
  serve(
    port,
    async (req, res, url) => {
      if (req.method !== "POST" || url.pathname !== "/render") return false;
      await render(req, res, url);
      return true;
    },
    host,
  );

if (import.meta.url === `file://${process.argv[1]}`) await start(Number(process.env.PORT ?? 8080));
