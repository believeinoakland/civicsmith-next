import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, DOCX_MAIN, noise, odfPackage, opc, PACKAGES, served } from "./support/files.ts";
import { ole } from "./support/ole.ts";
import { enc, zip } from "./support/zip.ts";

const JPEG = [0xff, 0xd8, 0xff];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const OLE = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
const PDF = "%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF\n";
const CSV = "name,qty,price\nbolts,10,0.5\nnuts,20,0.25\n";
const NOTE = "A note to the clerk: please confirm the agenda is posted by Friday. Thanks.\n";

const known = (
  format: C.FormatKey,
  by: C.DetectedBy,
  declared: C.DeclaredAgrees = "none",
  variant: string | null = null,
): C.Detection => ({ ok: true, format, variant, by, declared });
const unread = (kind: C.UnreadFormat, by: C.DetectedBy, declared: C.DeclaredAgrees = "none"): C.Detection => ({
  ok: true,
  format: null,
  unread: kind,
  by,
  declared,
});
const undetermined = (detail: C.FormatUndeterminedDetail): C.Detection => ({
  ok: false,
  code: "format-undetermined",
  detail,
});

const is = async (bytes: string | Uint8Array, declared: string | null, want: C.Detection, what?: string) => {
  const b = typeof bytes === "string" ? enc(bytes) : bytes;
  assert.deepEqual(await C.detectFormat(b, declared), want, what);
  assert.deepEqual(await C.detectFormat(served(b), declared), want, `${what ?? ""} served by ranges`);
};

// canon:y8r3mz — A format is known in one place, its registry entry
test("the registry has one row a format, pictures first and a plain ZIP last, each type claimed once and each limit a row that exists", () => {
  const formats = C.formatRows.map((r) => r.format);
  assert.equal(new Set(formats).size, formats.length);
  assert.deepEqual(formats.slice(0, 4), ["jpeg", "png", "html", "pdf"]);
  assert.equal(formats.at(-1), "zip");
  const types = C.formatRows.flatMap((r) => r.declaredTypes);
  assert.equal(new Set(types).size, types.length);
  for (const r of C.formatRows) {
    assert.ok(r.declaredTypes.includes(r.mediaType), r.format);
    assert.ok(
      r.declaredTypes.every((t) => t === t.toLowerCase()),
      r.format,
    );
    const [kind, name] = r.limit;
    const bound = (readBounds[kind] as Readonly<Record<string, { standard: number }>>)[name];
    assert.ok(bound !== undefined && bound.standard > 0, r.format);
  }
});

test("a picture carrying another format's words in a comment is a picture, whatever is declared", async () => {
  const jpegComment = cat(JPEG, [0xfe, 0x00, 0x0c], "%PDF-1.4\n", [0xff, 0xd9]);
  const jpegExif = cat(JPEG, [0xe1, 0x00, 0x30], "Exif\0\0<html><head><title>x</title></head>", [0xff, 0xd9]);
  const pngText = cat(PNG, [0, 0, 0, 20], "tEXt", "Comment\0%PDF-1.7 a polyglot", [0, 0, 0, 0]);
  await is(jpegComment, "application/pdf", known("jpeg", "signature", "other"));
  await is(jpegExif, "text/html", known("jpeg", "signature", "other"));
  await is(pngText, "image/png", known("png", "signature", "same"));
  await is(pngText, "application/octet-stream", known("png", "signature", "none"));
});

test("a page is told by a root that begins its text, in any case and encoding, and never by a mention of one", async () => {
  const html = known("html", "signature");
  for (const s of [
    "<!doctype html>",
    "<!DOCTYPE HTML PUBLIC>",
    "<HTML lang=en>",
    "<html",
    "  \n\t<html>",
    '<?xml version="1.0"?>\n<!DOCTYPE html>',
    "<!-- a --><!-- b -->  <html>",
    `<!--${"x".repeat(5000)}--><html>`,
    "\uFEFF<!doctype html>",
  ])
    await is(s, null, html, s.slice(0, 40));
  const utf16 = (s: string, little: boolean): Uint8Array =>
    cat(
      little ? [0xff, 0xfe] : [0xfe, 0xff],
      Array.from(s).flatMap((c) => (little ? [c.charCodeAt(0), 0] : [0, c.charCodeAt(0)])),
    );
  await is(utf16("<html><body>x", true), null, html);
  await is(utf16("<!DOCTYPE html>", false), null, html);
  for (const s of [
    "x<Html>y",
    "Note: the page begins <html> and then",
    "<!doctypehtml",
    "<htmlx>",
    "<head><body>",
    "<!-- never closed <html>",
    "// <html>\nint main(){}",
    "From: clerk\nSubject: site\n\nThe agenda is at <html>... please check.\n",
  ]) {
    await is(s, null, known("text", "content"), s);
    // The declared type decides what the bytes leave open.
    await is(s, "Text/HTML; charset=utf-8", known("html", "declared-type", "same"), s);
  }
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("a page or an XML file is told by its root even where its bytes are not text throughout", async () => {
  const shiftJis = [0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea, 0x81, 0x40];
  await is("<!DOCTYPE html><p>a\0b</p>", "text/html", known("html", "signature", "same"));
  await is(cat('<!DOCTYPE html><meta charset="shift_jis"><p>', shiftJis), null, known("html", "signature"));
  await is('<?xml version="1.0"?><a>\0</a>', null, known("xml", "signature"));
  // A NUL in what is neither still leaves it no text.
  await is("Notes on <html>\0", "text/html", undetermined("no-evidence"));
});

test("a PDF's header counts anywhere in the first 1,024 bytes, and not one byte later", async () => {
  await is(PDF, "text/html", known("pdf", "signature", "other"));
  await is(cat(" ".repeat(1019), "%PDF-"), null, known("pdf", "signature"));
  await is(cat(" ".repeat(1020), "%PDF-"), null, known("text", "content"));
  await is("%pdf-1.7", null, known("text", "content"));
  for (const b of [cat("PK\x03", PDF), cat(" PK\x03\x04", PDF)]) await is(b, null, known("pdf", "signature"));
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a text that mentions a PDF's header inside a line is a text, and a PDF after a line of other bytes a PDF", async () => {
  await is("Notes on files: every PDF begins with %PDF- and a version.", null, known("text", "content"));
  await is("Every PDF begins with %PDF-1.7.", "text/plain", known("text", "declared-type", "same"));
  await is(`Content-Type: application/pdf\r\n\r\n${PDF}`, null, known("pdf", "signature"));
  await is(`sent as ${PDF}`, "text/plain", known("pdf", "signature", "other"));
  await is(cat([0xef, 0xbb, 0xbf], PDF), null, known("pdf", "signature"));
});

test("a ZIP whose first member is a PDF stored as it is is a ZIP, or the office file its parts make it", async () => {
  const stored = { name: "m.pdf", data: `${PDF}%${"x".repeat(4096)}`, stored: true };
  await is(zip([stored]), "application/pdf", known("zip", "parts", "other"));
  const docx = zip([
    {
      name: "[Content_Types].xml",
      data: `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="${DOCX_MAIN}"/></Types>`,
      stored: true,
    },
    stored,
    { name: "word/document.xml", data: "<x/>" },
  ]);
  await is(docx, null, known("docx", "parts"));
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a container is told from its own parts whatever its size, reading its ends and never the file", async () => {
  const media = { name: "media/a.bin", data: noise(2_500_000), stored: true };
  for (const [format, make] of Object.entries(PACKAGES)) {
    const small = await C.detectFormat(make(), null);
    assert.deepEqual(small, known(format as C.FormatKey, "parts"), format);
    const bytes = make([media]);
    const source = served(bytes);
    assert.deepEqual(await C.detectFormat(source, "text/csv"), { ...small, declared: "other" }, format);
    const read = source.asked.reduce((n, [, length]) => n + length, 0);
    assert.ok(read < 400_000, `${format}: ${read} of ${bytes.length} read`);
  }
});

test("a macro-enabled or template twin is its plain format with a variant, and its own declared type is the same format", async () => {
  const docm = opc("application/vnd.ms-word.document.macroEnabled.main+xml", "word/document.xml");
  await is(docm, "application/vnd.ms-word.document.macroEnabled.12", known("docx", "parts", "same", "docm"));
  const xltx = opc("application/vnd.openxmlformats-officedocument.spreadsheetml.template.main+xml", "xl/workbook.xml");
  await is(xltx, "application/zip", known("xlsx", "parts", "other", "xltx"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a container that cannot be told says why, and is claimed by no declared type", async () => {
  const docx = PACKAGES.docx?.() ?? new Uint8Array(0);
  await is(docx.subarray(0, docx.length - 22), "text/csv", undetermined("eocd-not-found"));
  await is(cat("PK\x03\x04", "x".repeat(40), PDF), null, undetermined("eocd-not-found"));
  await is(opc("application/x-other", "word/document.xml"), null, undetermined("opc-main-part-unrecognized"));
  await is(odfPackage("application/epub+zip"), null, undetermined("odf-mimetype-unrecognized"));
});

// canon:xjdx5a — A format the system cannot read is still captured, and the record says its content could not be inspected
test("a recognized type with no reader is named by its signature", async () => {
  const bmp = new Uint8Array(60);
  bmp.set([0x42, 0x4d]);
  bmp[14] = 40;
  const icon = new Uint8Array(30);
  icon.set([0, 0, 1, 0, 1, 0, 16, 16]);
  const signed: [C.UnreadFormat, Uint8Array][] = [
    ["gif", cat("GIF89a", noise(20))],
    ["tiff", cat([0x49, 0x49, 0x2a, 0], noise(20))],
    ["tiff", cat([0x4d, 0x4d, 0, 0x2a], noise(20))],
    ["webp", cat("RIFF", [1, 0, 0, 0], "WEBPVP8 ")],
    ["heic", cat([0, 0, 0, 24], "ftypheic", noise(8))],
    ["avif", cat([0, 0, 0, 24], "ftypavif", noise(8))],
    ["bmp", bmp],
    ["ico", icon],
    ["jp2", cat([0, 0, 0, 0x0c, 0x6a, 0x50, 0x20, 0x20, 0x0d, 0x0a, 0x87, 0x0a], noise(8))],
    ["gzip", cat([0x1f, 0x8b, 8], noise(20))],
    ["rar", cat("Rar!", [0x1a, 7, 0])],
    ["seven-zip", cat([0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c], noise(20))],
    ["bzip2", cat("BZh9", [0x31, 0x41, 0x59, 0x26, 0x53, 0x59], noise(20))],
    ["bzip2", cat("BZh9", [0x17, 0x72, 0x45, 0x38, 0x50, 0x90, 0, 0, 0, 0])],
    ["xz", cat([0xfd, 0x37, 0x7a, 0x58, 0x5a, 0], noise(20))],
    ["zstd", cat([0x28, 0xb5, 0x2f, 0xfd], noise(20))],
    ["tar", cat("minutes.txt", new Uint8Array(246), "ustar\u000000", new Uint8Array(247))],
    ["tar", cat("minutes.txt", new Uint8Array(246), "ustar  \0", new Uint8Array(247))],
    ["sqlite", cat("SQLite format 3\0", noise(100))],
    ["rtf", enc("{\\rtf1\\ansi\\deff0 Hello world.}")],
    [
      "email",
      enc("Received: from a.example by b.example\nFrom: a@a.example\nTo: b@b.example\nSubject: Hello\n\nHello."),
    ],
  ];
  for (const [kind, bytes] of signed) await is(bytes, null, unread(kind, "signature"), kind);
  await is(cat("GIF89a", noise(20)), "image/gif", unread("gif", "signature", "same"));
  await is(cat([0, 0, 0, 24], "ftypmp42", noise(60)), null, undetermined("no-evidence"), "a film is no picture");
});

test("a binary workbook is named by its parts, and a ZIP with no members is a ZIP", async () => {
  const xlsb = opc("application/vnd.ms-excel.sheet.binary.macroEnabled.main", "xl/workbook.bin");
  await is(xlsb, "application/vnd.ms-excel.sheet.binary.macroEnabled.12", unread("xlsb", "parts", "same"));
  assert.deepEqual(await C.openDocument(xlsb, "xlsx"), { ok: false, code: "format-differs", detail: "xlsb" });
  await is(zip([]), "application/zip", known("zip", "signature", "same"));
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("an office file from before 2007 is told by what it holds, whatever is declared", async () => {
  const holds = (stream: string): Uint8Array => ole({ [stream]: noise(5000), Other: noise(90) }).bytes;
  await is(holds("WordDocument"), "application/msword", known("doc", "parts", "same"));
  await is(holds("WordDocument"), "application/vnd.ms-excel", known("doc", "parts", "other"));
  await is(holds("WordDocument"), null, known("doc", "parts"));
  await is(holds("Workbook"), "application/vnd.ms-excel", known("xls", "parts", "same"));
  await is(holds("Book"), "application/msword", known("xls", "parts", "other"));
  await is(holds("PowerPoint Document"), null, unread("legacy-powerpoint", "parts"));
  await is(holds("__properties_version1.0"), "application/msword", unread("legacy-office", "parts", "other"));
});

test("one too damaged to look into, or older than its container, is what it is declared to be", async () => {
  const file = cat(OLE, noise(600));
  await is(file, "application/msword", unread("legacy-word", "signature", "same"));
  await is(file, "application/vnd.ms-excel", unread("legacy-excel", "signature", "same"));
  await is(file, "application/vnd.ms-powerpoint", unread("legacy-powerpoint", "signature", "same"));
  await is(file, null, unread("legacy-office", "signature"));
  await is(file, "text/csv", unread("legacy-office", "signature", "other"));
  // Word before the compound file has no signature: the declared type is all that names it.
  await is(noise(600), "application/msword", unread("legacy-word", "declared-type", "same"));
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a rich text file is one behind a byte order mark or much white space, and a mail message is one whatever its headers are folded over", async () => {
  for (const opening of ["\uFEFF", " ".repeat(70), "\r\n\t", ""]) {
    await is(`${opening}{\\rtf1 hi}`, null, unread("rtf", "signature"));
    await is(`${opening}{\\rt1 hi}`, "application/rtf", unread("rtf", "signature", "same"));
  }
  await is("{\\r t1 hi}", null, known("text", "content"));
  const folded = (name: string) => `${name}: a.example\r\n${"\tby b.example with SMTP\r\n".repeat(9)}`;
  const delivered = `Delivered-To: b@b.example\r\n${folded("Received")}${folded("ARC-Seal")}From: a@a.example\r\nSubject: Hi\r\n\r\nHi`;
  await is(delivered, null, unread("email", "signature"));
  await is(delivered, "text/plain", unread("email", "signature", "other"));
  await is(`\uFEFF${delivered}`, null, unread("email", "signature"));
  await is("From: a@a.example\nSubject:Hi\nMIME-Version: 1.0\n\nHi", null, unread("email", "signature"));
  await is("X-One: 1\nContent-Type: Multipart/mixed; boundary=B\n\n--B", null, unread("email", "signature"));
  await is("X-One: 1\nContent-Type:\n multipart/mixed; boundary=B\n\n--B", null, unread("email", "signature"));
  // Headers that begin after the words do are part of the words.
  await is(`The message was:\n\n${delivered}`, null, known("text", "content"));
  await is(`Subject: a message\n\n${delivered}`, null, known("text", "content"));
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a mailbox and a letter of Apple's Mail are texts, and are said to be what they are", async () => {
  const letter = "From: a@a.example\nSubject: Hi\nMIME-Version: 1.0\n\nHi\n";
  const box = known("text", "content", "none", "mbox");
  await is(`From a@a.example Mon Jan  5 10:00:00 2026\n${letter}`, null, box);
  await is(`From - Mon Jan 05 10:00:00 2026\r\nX-Mozilla-Status: 0001\r\n${letter}`, null, box);
  await is(
    `From ???@??? Mon Jan 05 10:00:00 2026\n${letter}`,
    "application/mbox",
    known("text", "declared-type", "same", "mbox"),
  );
  await is(`From a@a.example 2026-01-05 10:00:00\n${letter}`, null, box);
  await is(`From a@a.example  5 Jan 2026 10:00:00\nStatus: RO\n${letter}`, null, box);
  await is(`From a, on the fifth\n${letter}`, null, box);
  await is(`*mbx*\r\n00000000\r\n${letter}`, null, box);
  await is(`312       \n${letter}<?xml version="1.0"?>\n<plist/>`, null, known("text", "content", "none", "emlx"));
  // Words that only quote a letter, or begin as one does.
  await is(`From the clerk, Monday 5 January 2026\n\n${letter}`, null, known("text", "content"));
  await is("From 2026 on, the board meets here:\nRoom: 5\n", null, known("text", "content"));
  await is(`312\n\n${letter}`, null, known("text", "content"));
});

test("a memorandum's heading is text, not mail", async () => {
  const memo = "TO: City Council\nFROM: City Clerk\nDATE: May 4, 2026\nSUBJECT: Minutes\n\nThe minutes are attached.\n";
  await is(memo, "text/plain", known("text", "declared-type", "same"));
});

// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
test("a format with no identifying bytes is claimed from its declared type, and rows with none are only text", async () => {
  await is(CSV, "text/csv", known("delimited", "declared-type", "same"));
  await is(CSV, "TEXT/TAB-SEPARATED-VALUES; header=present", known("delimited", "declared-type", "same"));
  await is('{"a":1}', "application/json", known("json", "declared-type", "same"));
  await is("<a/>", "image/svg+xml", known("xml", "declared-type", "same"));
  await is(CSV, null, known("text", "content"));
  await is('{"a":1}', "application/octet-stream", known("text", "content"));
  await is(CSV, "application/x-unknown", known("text", "content"));
  await is(CSV, "application/vnd.ms-excel", known("text", "content", "other"));
});

test("XML that opens with its declaration is XML by its bytes", async () => {
  await is('<?xml version="1.0"?>\n<minutes/>', "text/plain", known("xml", "signature", "other"));
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("bytes outrank the declared type: a type whose files carry a signature is not claimed without it", async () => {
  await is(NOTE, "application/pdf", known("text", "content", "other"));
  await is(NOTE, "image/jpeg", known("text", "content", "other"));
  await is(noise(900), "application/pdf", undetermined("no-evidence"));
  await is(noise(900), null, undetermined("no-evidence"));
});

test("bytes that are no text are not read as one because a server said so", async () => {
  await is(noise(900), "text/plain", undetermined("no-evidence"));
  await is(cat("a perfectly good line\n", [0, 0, 0, 0]), null, undetermined("no-evidence"));
  // Text in a legacy encoding is text.
  await is(cat("Caf", [0xe9], " r", [0xe9], "sum", [0xe9], "\n"), null, known("text", "content"));
  // A head cut inside a character is text all the same.
  await is("é".repeat(40_000).slice(1) + "a", null, known("text", "content"));
  await is(`a${"é".repeat(40_000)}`, null, known("text", "content"));
});

test("no bytes are empty, and a source that does not give them is unreadable, never an exception", async () => {
  assert.deepEqual(await C.detectFormat(new Uint8Array(0), "text/csv"), { ok: false, code: "empty" });
  const lost = { ok: false, code: "source-unreadable" };
  const failing = {
    size: 5000,
    read: async (): Promise<Uint8Array> => {
      throw new Error("lost");
    },
  };
  assert.deepEqual(await C.detectFormat(failing, null), lost);
  assert.deepEqual(await C.detectFormat({ size: 5000, read: () => new Uint8Array(4) }, null), lost);
  assert.deepEqual(await C.detectFormat({ size: Number.NaN, read: () => new Uint8Array(4) }, null), lost);
  // One that fails only once its parts are asked for is unreadable too, not undetermined.
  const docx = PACKAGES.docx?.([{ name: "media/a.bin", data: noise(300_000), stored: true }]) ?? new Uint8Array(0);
  for (let good = 1; good <= 3; good++) {
    let asked = 0;
    const source = {
      size: docx.length,
      read: async (at: number, n: number) => {
        if (++asked > good) throw new Error("lost");
        return docx.slice(at, at + n);
      },
    };
    assert.deepEqual(await C.detectFormat(source, null), lost, `after ${good} reads`);
  }
});
