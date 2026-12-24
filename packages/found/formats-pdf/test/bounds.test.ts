// Every structure held to its ceiling: a page, an object stream, a map, an embedded file, an image's declared size,
// operands, a direct object and the object count, each stated with its figure and never a crash.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { openPdf, readPdf, readPdfRange } from "./support/contract.ts";
import { build, doc, FONT_OBJS, FONTS, flate, notesOf } from "./support/pdf.ts";

const T = (s: any) => `BT /F1 12 Tf 40 700 Td (${s}) Tj ET`;
const bomb = (mb: any, fill = 0x20) => new Uint8Array(deflateSync(Buffer.alloc(mb * 1048576, fill), { level: 9 }));
const PAGE_CONTENT = boundOf("pdf", "page_content");

test("a page whose decoded content passes the page bound is stated with its figures and the other pages are read (a 200 KB stream that inflates to 200 MB as page 3 of 10)", async () => {
  const pages = Array.from({ length: 10 }, (_, i) => ({
    content: i === 2 ? { dict: "/Filter /FlateDecode", data: bomb(200) } : T(`P${i + 1}`),
  }));
  const bytes = doc(pages);
  assert.ok(bytes.length < 400 * 1024, "the file is small");
  const rss0 = process.memoryUsage().rss;
  for (const r of [await readPdfRange(bytes, { from: 0, count: 10 }), await readPdf(bytes)]) {
    assert.equal(r.ok, true);
    const texts = r.text.pages.map((p: any) => p.text);
    assert.deepEqual(texts, ["P1", "P2", "", "P4", "P5", "P6", "P7", "P8", "P9", "P10"]);
    const marks = r.text.undetermined.filter((u: any) => u.reason === "page-over-bound");
    assert.equal(marks.length, 1);
    assert.equal(marks[0].page, 2);
    assert.equal(marks[0].bound, PAGE_CONTENT);
    assert.ok(marks[0].size > PAGE_CONTENT, "the size found is past the bound");
    assert.deepEqual(Object.keys(marks[0]).sort(), [
      "bound",
      "codes",
      "count",
      "font",
      "key",
      "page",
      "reason",
      "size",
    ]);
  }
  assert.ok(process.memoryUsage().rss - rss0 < 400 * 1048576, "the bomb is stopped at the cap, not inflated");
  const r = await readPdf(bytes);
  assert.ok(notesOf(r).includes("stream-over-bound:page_content"));
  assert.equal(r.images, null, "a page that cannot be walked makes the image list null, never partial");
});

test("a stream under 128 KiB compressed is held to the same cap as a larger one", async () => {
  const small = bomb(100, 0x20); // about 100 KB compressed, 100 MB decoded
  assert.ok(small.length < 128 * 1024, `${small.length}`);
  const r = await readPdfRange(doc([{ content: { dict: "/Filter /FlateDecode", data: small } }]), {
    from: 0,
    count: 1,
  });
  assert.equal(r.text.undetermined.filter((u: any) => u.reason === "page-over-bound").length, 1);
  /* a page just under the cap is read: 3 MB of text operators */
  const unit = T("word") + "\n";
  const data = flate(unit.repeat(Math.floor((3 * 1048576) / unit.length)));
  const ok = await readPdfRange(doc([{ content: { dict: "/Filter /FlateDecode", data } }]), { from: 0, count: 1 });
  assert.equal(ok.text.undetermined.length, 0);
  assert.ok(ok.text.pages[0].text.length > 400000);
});

test("an object stream, a ToUnicode CMap and an embedded file are each held to the cap of their kind, stated as stream-over-bound with its ceiling", async () => {
  const tooBigCmap = bomb(2); // 2 MiB decoded, past the 1 MiB CMap cap
  const o = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
    ...FONT_OBJS,
    11: { dict: "/Filter /FlateDecode", data: tooBigCmap },
    100: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents 101 0 R >>`,
    101: { data: T("kept") },
  };
  const r = await readPdf(build(o));
  assert.ok(notesOf(r).includes("stream-over-bound:cmap"), JSON.stringify(notesOf(r)));
  assert.ok(
    r.text.undetermined.some((u: any) => u.reason === "no-tounicode"),
    "no character is guessed from a CMap that was not read",
  );
  /* an object stream past its cap: its objects are unread and that is stated both ways */
  const stm = {
    dict: `/Type /ObjStm /N 1 /First 4 /Filter /FlateDecode`,
    data: bomb(boundOf("pdf", "object_stream") / 1048576 + 1),
  };
  const r2 = await readPdf(build({ ...o, 11: { data: "" }, 900: stm }));
  assert.ok(notesOf(r2).includes("stream-over-bound:object_stream"));
  assert.ok(notesOf(r2).includes("objstm-undecodable"));
  assert.equal(r2.ok, true);
  /* an embedded file past its cap is an undetermined record naming why, never a file read in part */
  const big = {
    dict: "/Type /EmbeddedFile /Filter /FlateDecode",
    data: bomb(boundOf("pdf", "embedded_file") / 1048576 + 1),
  };
  const withFile = build({
    ...o,
    11: { data: "" },
    400: big,
    401: "<< /Type /Filespec /F (big.bin) /EF << /F 400 0 R >> >>",
    100: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents 101 0 R /Annots [402 0 R] >>`,
    402: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /Contents (big) /FS 401 0 R >>",
  });
  const r3 = await readPdf(withFile);
  assert.ok(notesOf(r3).includes("stream-over-bound:embedded_file"), JSON.stringify(notesOf(r3)));
  /* objects may have held a page; a font's map leaves markers on its page, and an attached file is not the document */
  const lost = (reading: any): boolean =>
    reading.notes.find((n: any) => n.code === "stream-over-bound" && n.key !== "limit.pdf.page_content").textLost;
  assert.deepEqual([r, r2, r3].map(lost), [false, true, false]);
  assert.ok(
    r3.links.some((l: any) => l.partition === "undetermined" && l.target.why === "embedded-stream-undecodable"),
  );
});

test("an image stream's declared size is judged before anything is allocated for it; a breach is null, never inflated", async () => {
  const px = boundOf("image", "pixels"),
    stride = boundOf("image", "row_stride");
  const img = (dict: any) => ({
    dict: `/Type /XObject /Subtype /Image /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode ${dict}`,
    data: bomb(1, 0),
  });
  const mk = (dict: any) =>
    build({
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
      100: "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 10 10] >>",
      200: img(dict),
    });
  const read = async (dict: any) => {
    const d = await openPdf(mk(dict));
    return { d, got: await d.streamDecoded(d.resolve({ t: "ref", n: 200 })) };
  };
  const wide = await read(`/Width ${Math.ceil(Math.sqrt(px)) + 1} /Height ${Math.ceil(Math.sqrt(px)) + 1}`);
  assert.equal(wide.got, null);
  const stride1 = await read(`/Width ${stride + 1} /Height 1`);
  assert.equal(stride1.got, null);
  /* controls: a declared size inside both bounds decodes, with no note */
  const fine = await read("/Width 1024 /Height 1024");
  assert.equal(fine.got.length, 1048576);
});

test("a stream with a TIFF predictor is not passed through as if un-predicted: streamDecoded answers null; PNG predictors still decode", async () => {
  const data = flate(Buffer.alloc(100, 7));
  const mk = (parms: any) =>
    build({
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      200: { dict: `/Filter /FlateDecode /DecodeParms << ${parms} >>`, data },
    });
  const d2 = await openPdf(mk("/Predictor 2 /Columns 10 /Colors 1 /BitsPerComponent 8"));
  assert.equal(await d2.streamDecoded(d2.resolve({ t: "ref", n: 200 })), null);
  const d1 = await openPdf(mk("/Predictor 1"));
  assert.equal((await d1.streamDecoded(d1.resolve({ t: "ref", n: 200 }))).length, 100);
  const d12 = await openPdf(mk("/Predictor 12 /Columns 9"));
  assert.equal((await d12.streamDecoded(d12.resolve({ t: "ref", n: 200 }))).length, 90);
});

test("operands past the bound are not held and the page still reads (65,536 operands)", async () => {
  const many = "1 ".repeat(boundOf("pdf", "operands") + 100);
  const r = await readPdf(doc([{ content: `${many} ${T("after")}` }]));
  assert.equal(r.ok, true);
  assert.equal(r.text.pages[0].text, "after");
  assert.ok(
    notesOf(r).some((n) => n.startsWith("over-bound:operands:")),
    JSON.stringify(notesOf(r)),
  );
});

test("a direct object past the bound is absent and stated, and an input of more objects than the bound leaves the process alive and the answer within it", async () => {
  const dmax = boundOf("pdf", "direct_object");
  const huge = `[ ${"1 ".repeat(Math.ceil(dmax / 2) + 10)}]`;
  const r = await readPdf(
    build({
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      7: huge,
      8: "[ 1 2 3 ]",
    }),
  );
  assert.equal(r.ok, true);
  assert.ok(notesOf(r).includes(`over-bound:direct_object:${dmax + 1}:${dmax}`), JSON.stringify(notesOf(r)));
  const d = await openPdf(
    build({
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [] /Count 0 >>",
      7: huge,
      8: "[ 1 2 3 ]",
    }),
  );
  assert.equal(d.resolve({ t: "ref", n: 7 }), null, "the object past the bound is absent");
  assert.equal(d.resolve({ t: "ref", n: 8 }).items.length, 3, "its neighbours are read");
  /* objects: a file of 2,000,100 small objects */
  const omax = boundOf("pdf", "objects");
  const head = Buffer.from(
    "%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\n",
    "latin1",
  );
  const parts = [head];
  const chunk = [];
  for (let n = 3; n < omax + 100; n++) {
    chunk.push(`${n} 0 obj\n1\nendobj\n`);
    if (chunk.length === 100000) {
      parts.push(Buffer.from(chunk.join(""), "latin1"));
      chunk.length = 0;
    }
  }
  parts.push(Buffer.from(chunk.join("") + "trailer\n<< /Root 1 0 R >>\n%%EOF\n", "latin1"));
  const big = new Uint8Array(Buffer.concat(parts));
  const res = await readPdf(big);
  assert.equal(res.ok, true);
  const note = notesOf(res).find((n) => n.startsWith("over-bound:objects:"));
  assert.equal(note, `over-bound:objects:${omax + 1}:${omax}`);
});
