// The contract's items the ported tests do not reach: a page stated as plain data for the image decoders, active
// content read from an opened document, the producer classifier on its own, the refusals of the range readings and of
// a page source, and the shape of a note.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import type { PdfDocument } from "../contract.ts";
import {
  classifyProducer,
  hostile,
  openPdf,
  openPdfRange,
  pageFacts,
  pageImages,
  pageShowsText,
  pageSource,
  readActive,
  readPdf,
  readPdfRange,
} from "./support/contract.ts";
import { build, bytesOf, doc, flate, indexed } from "./support/pdf.ts";

const image = (dict: string, data: string | Uint8Array = "\x00") => ({
  dict: `/Type /XObject /Subtype /Image /Width 1 /Height 1 /BitsPerComponent 8 ${dict}`,
  data,
});

// canon:vv43kp — A page has a text layer when something on it shows text
test("a page's facts state its rotation, box, text, marks and images, none inferred from another", async () => {
  const objs = {
    20: image("/ColorSpace /DeviceRGB /Filter /DCTDecode", "\xff\xd8\xff\xd9"),
    21: image("/ColorSpace [/ICCBased 30 0 R] /SMask 20 0 R"),
    22: image("/ColorSpace [/Indexed /DeviceRGB 0 <000000>] /Mask [0 0]"),
    23: image("/ColorSpace [/Separation /Spot /DeviceGray 31 0 R]"),
    24: image("/ColorSpace [/Lab << >>] /Decode [1 0]"),
    25: image(
      "/ImageMask true /Filter /CCITTFaxDecode /DecodeParms << /K -1 /Columns 8 /Rows 1 /BlackIs1 true /EncodedByteAlign false >>",
    ),
    26: image(
      "/ColorSpace /DeviceGray /Filter [/FlateDecode /JBIG2Decode] /DecodeParms [null << /JBIG2Globals 32 0 R >>]",
      flate("jb2"),
    ),
    30: { dict: "/N 3", data: "icc" },
    31: { data: "{}" },
    32: { data: "globals" },
  };
  const xo = "/XObject << /A 20 0 R /B 21 0 R /I 22 0 R /S 23 0 R /L 24 0 R /M 25 0 R /J 26 0 R >>";
  const d = await openPdf(
    doc(
      [
        {
          content: "q 10 0 0 10 0 0 cm /A Do /B Do /I Do /S Do /L Do /M Do /J Do Q 0 0 5 5 re f",
          resources: xo,
          box: "/MediaBox [10 20 210 320]",
          extra: "/Rotate -90",
        },
        {
          content: "BT /F1 10 Tf (words) Tj ET q 1 0 0 1 0 0 cm BI /W 1 /H 1 /BPC 8 /CS /G ID \x80 EI Q",
          extra: "/Rotate 45",
        },
        { content: "/Gone Do" },
      ],
      { objs },
    ),
  );
  const f = await pageFacts(d, 0);
  assert.deepEqual(
    [f.page, f.rotate, f.mediaBox, f.textShown, f.vectorMarks, f.inlineImage],
    [0, 270, { w: 200, h: 300 }, false, true, false],
  );
  assert.equal(f.images.length, 7);
  const [a, b, i, s, l, m, j] = f.images;
  assert.deepEqual(a.colorSpace, { kind: "name", name: "DeviceRGB" });
  assert.deepEqual(
    [a.name, a.inline, a.width, a.height, a.filters, a.bitsPerComponent],
    ["A", false, 1, 1, ["DCTDecode"], 8],
  );
  assert.deepEqual([...a.stream.raw()], [0xff, 0xd8, 0xff, 0xd9]);
  assert.deepEqual(a.rect, [0, 0, 10, 10]);
  assert.deepEqual(b.colorSpace, { kind: "icc", n: 3 });
  assert.deepEqual([b.hasSMask, b.hasMask], [true, false]);
  assert.deepEqual(i.colorSpace, { kind: "indexed" });
  assert.deepEqual([i.hasSMask, i.hasMask], [false, true]);
  assert.deepEqual(s.colorSpace, { kind: "separation" });
  assert.deepEqual(l.colorSpace, { kind: "other" });
  assert.deepEqual(l.decode, [1, 0]);
  assert.equal(m.imageMask, true);
  assert.equal(m.colorSpace, null);
  assert.deepEqual(m.parms, { k: -1, columns: 8, rows: 1, blackIs1: true, encodedByteAlign: false });
  assert.equal(j.hasJbig2Globals, true);
  assert.equal(Buffer.from(await j.stream.jbig2Globals()).toString("latin1"), "globals");
  assert.equal(Buffer.from(await j.stream.inflated()).toString("latin1"), "jb2");
  assert.equal(await j.stream.decoded(), null, "a JBIG2 stream is not decoded by the reader");

  const g = await pageFacts(d, 1);
  assert.deepEqual([g.rotate, g.textShown, g.vectorMarks, g.inlineImage], [null, true, false, true]);
  assert.equal(g.images.length, 1);
  assert.deepEqual([g.images[0].inline, g.images[0].stream], [true, null]);

  const h = await pageFacts(d, 2);
  assert.equal(h.images, null);
  assert.equal(h.imagesUnread, "xobject-unresolvable");
  assert.equal(h.textShown, null);

  for (const bad of [-1, 3, 1.5]) assert.equal(await pageFacts(d, bad), null);
});

test("an object not opened by the reader is no document: its page, images and facts are unread", async () => {
  const foreign = hostile<PdfDocument>({ pageCount: 1, pageDict: () => ({}) });
  assert.equal(await pageFacts(foreign, 0), null);
  assert.equal(await pageShowsText(foreign, 0), null);
  assert.deepEqual(await pageImages(foreign, 0), { images: null, why: { code: "page-unreadable", page: 0 } });
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
test("an opened document's active content is the whole reading's", async () => {
  const bytes = doc([{ content: "" }], { catalog: "/OpenAction << /S /JavaScript /JS (x) >>" });
  const d = await openPdf(bytes);
  const r = await readPdf(bytes);
  assert.deepEqual(readActive(d), r.active);
  assert.deepEqual(
    readActive(d).map((a: any) => a.kind),
    ["open-action", "javascript"],
  );
});

test("the producer classifier names an unreadable cause and classifies nothing", () => {
  for (const why of ["encrypted", "info-unreadable"] as const) {
    assert.deepEqual(classifyProducer({ producer: "Tesseract", unreadable: why }), {
      producer: null,
      creator: null,
      determination: "undetermined",
      ocr: null,
      why,
    });
  }
  assert.deepEqual(classifyProducer({ creator: "  OmniPage  " }).ocr, {
    engine: "OmniPage",
    field: "creator",
    marker: "omnipage",
  });
  assert.equal(classifyProducer({ producer: "   " }).why, "no-producer-metadata");
});

test("a range reading and an open refuse what is not bytes or not a PDF, as the whole reading does", async () => {
  for (const read of [(b: any) => readPdfRange(b, { from: 0 }), (b: any) => openPdfRange(b)]) {
    assert.deepEqual(await read("x"), { ok: false, code: "not-bytes" });
    assert.deepEqual(await read(bytesOf("no signature")), { ok: false, code: "not-a-pdf" });
  }
  assert.deepEqual((await openPdfRange(doc([{ content: "" }]))).notes, [
    { code: "xref-reconstructed", textLost: false },
  ]);
  const intact = indexed({ 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] /Count 0 >>" });
  assert.deepEqual((await openPdfRange(intact)).notes, []);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a reading too large to fit is refused with its figures, the key its limit is known by, and final", async () => {
  const pages = Array.from({ length: 2500 }, () => ({ content: "BT /F1 9 Tf (x) Tj ET" }));
  const r = await readPdf(doc(pages));
  assert.deepEqual(Object.keys(r).sort(), [
    "bytes",
    "code",
    "final",
    "key",
    "limitMb",
    "needMb",
    "ok",
    "pages",
    "textShare",
    "version",
  ]);
  assert.deepEqual(
    [r.ok, r.code, r.final, r.key, r.pages, r.version, r.limitMb],
    [false, "too-large-to-read", true, "limit.pdf.need_mb", 2500, "1.7", 100],
  );
  assert.ok(r.needMb > r.limitMb);
});

test("a note past a ceiling names the ceiling's key, the size found and the figure", async () => {
  const deep: Record<number, string> = { 1: "<< /Type /Catalog /Pages 2 0 R >>" };
  for (let n = 2; n < 300; n++) deep[n] = `<< /Type /Pages /Kids [${n + 1} 0 R] >>`;
  const r = await readPdf(build(deep));
  assert.deepEqual(
    r.notes.find((n: any) => n.code === "over-bound"),
    { code: "over-bound", textLost: true, key: "limit.pdf.tree_depth", size: 257, bound: 256 },
  );
});

test("a page source names why it cannot cut the page: no source, no page, not a PDF, encrypted, no cross-reference, an unreadable range", async () => {
  const src = (file: Uint8Array, readRange?: any) => ({
    size: file.length,
    readRange: readRange ?? ((o: number, n: number) => file.slice(o, o + n)),
  });
  const file = indexed({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    3: "<< /Type /Page /MediaBox [0 0 1 1] /Contents 4 0 R >>",
    4: { data: "" },
  });
  const why = async (s: any, page = 0) => (await pageSource(s, page)).why;
  assert.equal(await why(null), "no-source");
  assert.equal(await why({ size: 0, readRange: () => new Uint8Array(0) }), "no-source");
  assert.equal(await why(src(file), 1), "page-out-of-range");
  assert.equal(await why(src(file), -1), "page-out-of-range");
  assert.equal(await why(src(bytesOf("not a pdf at all"))), "not-a-pdf");
  const enc = indexed(
    {
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      5: "<< /Filter /Standard /R 2 >>",
    },
    { trailer: "/Root 1 0 R /Encrypt 5 0 R" },
  );
  assert.equal(await why(src(enc)), "encrypted");
  const text = Buffer.from(file).toString("latin1").replace("startxref", "startxrff");
  assert.equal(await why(src(new Uint8Array(Buffer.from(text, "latin1")))), "no-startxref");
  assert.equal(await why(src(file, () => "not bytes")), "range-unreadable");
  assert.equal(
    await why(
      src(file, () => {
        throw new Error("gone");
      }),
    ),
    "range-unreadable",
  );
  const ok = await pageSource(src(file), 0);
  assert.deepEqual([ok.ok, ok.pages], [true, 1]);
});

test("a Flate stream with bytes after its own end is kept and its trailing bytes noted", async () => {
  const z = new Uint8Array([...deflateSync(Buffer.from("BT /F1 10 Tf (kept) Tj ET", "latin1")), 0x0a, 0x0a, 0x0a]);
  const r = await readPdf(doc([{ content: { dict: "/Filter /FlateDecode", data: z } }]));
  assert.equal(r.text.document, "kept");
  assert.ok(
    r.notes.some((n: any) => n.code === "flate-trailing-bytes" && n.bytes > 0),
    JSON.stringify(r.notes),
  );
});
