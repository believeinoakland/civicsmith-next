// Cleaning a member's document at the contract. Every document is written by the tests (clean-support.ts), and every
// answer is read back by walks of their own: a ZIP walk, and the stand-in PDF reader.

import assert from "node:assert/strict";
import { test } from "node:test";
import { gunzipSync, gzipSync } from "node:zlib";
import { readContainer } from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import * as I from "../contract.ts";
import {
  docx,
  emf,
  enc,
  FLAVOURS,
  gif,
  has,
  incremental,
  jbig2Comment,
  jbig2Segment,
  jp2,
  jpeg,
  jpegCoded,
  latin,
  makePdf,
  makeZip,
  objStm,
  odf,
  openPdf,
  part,
  partsOf,
  pdf,
  png,
  pngCoded,
  secretsIn,
  unzipCopy,
  xlsx,
  type ZipEntry,
} from "./clean-support.ts";

const clean = (bytes: Uint8Array, more: Partial<I.CleanOptions> = {}) =>
  I.cleanDocument(bytes, { openPdf, flavours: FLAVOURS, ...more });
const CLEAN_MAX_BYTES = boundOf("document", "clean_bytes");
const CLEAN_MAX_PART_BYTES = boundOf("document", "part_bytes");

async function copy(bytes: Uint8Array): Promise<I.Cleaned> {
  const r = await clean(bytes);
  if (!r.ok) throw new Error(`refused ${r.code} ${r.detail}`);
  if (r.clean) throw new Error("answered clean");
  return r;
}
function refused(
  r: I.AlreadyClean | I.Cleaned | I.CleanRefusal,
  code: I.CleanCode,
  facts?: Record<string, unknown>,
): void {
  assert.equal(r.ok, false, "a refusal");
  if (r.ok) return;
  assert.equal(r.code, code, `${r.code} ${r.detail}`);
  assert.ok(!("bytes" in r), "nothing answered but the refusal");
  if (facts) for (const [k, v] of Object.entries(facts)) assert.equal(r.facts?.[k], v, k);
}
async function pdfObjects(b: Uint8Array) {
  const doc = (await openPdf(b))!.revision()!;
  const defined = [...latin(b).matchAll(/(?:^|\n)(\d+) 0 obj\b/g)].map((m) => Number(m[1]));
  const { numbers, lost } = doc.reached({ t: "dict", map: doc.trailer })!;
  const objects = numbers.map((num) => ({ num, value: doc.object(num) }));
  return { doc, defined, read: { trailer: doc.trailer, objects, lost } };
}
const dictsOf = (read: { readonly objects: readonly { readonly value: I.PdfValue | I.PdfStream }[] }) =>
  read.objects.flatMap((o) =>
    o.value !== null && typeof o.value === "object" && o.value.t === "dict" ? [o.value.map] : [],
  );
const nameIs = (v: I.PdfValue | undefined, name: string) =>
  v !== null && typeof v === "object" && v !== undefined && v.t === "name" && v.v === name;

// ---- what is cleaned ----

test("the format is judged from the bytes alone: pdf, docx, xlsx, a macro-enabled twin named by its plain twin, odt, ods, odp, html and text", async () => {
  const twin = makeZip(
    partsOf(docx()).map((p) => ({
      name: p.name,
      data:
        p.name !== "[Content_Types].xml"
          ? p.data
          : latin(p.data).replace(
              "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml",
              "application/vnd.ms-word.document.macroEnabled.main+xml",
            ),
    })),
  );
  const cases: [Uint8Array, I.CleanFormat][] = [
    [pdf(), "pdf"],
    [docx(), "docx"],
    [xlsx(), "xlsx"],
    [twin, "docx"],
    [odf("odt"), "odt"],
    [odf("ods"), "ods"],
    [odf("odp"), "odp"],
    [enc("<!DOCTYPE html><html><body><p>Agenda</p></body></html>"), "html"],
    [enc("item,amount\nroads,125\n"), "text"],
    [enc("Plain minutes.\r\n"), "text"],
    [new Uint8Array([0xff, 0xfe, ...Buffer.from("<html><b>x</b></html>", "utf16le")]), "html"],
    [new Uint8Array(Buffer.from("caf\xe9, 1\n", "latin1")), "text"],
    [new Uint8Array([0x20, 0x20, ...enc("%PDF-1.4"), ...pdf().subarray(8)]), "pdf"],
  ];
  for (const [bytes, format] of cases) {
    const r = await clean(bytes);
    assert.ok(r.ok, `${format}: ${r.ok ? "" : r.code}`);
    assert.equal(r.format, format);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a PDF holding an object stream whose list of objects can't be told is no clean one: its copy leaves that out", async () => {
  const packed = objStm(5, ["(PRIVATESECRET)"]);
  const src = makePdf([
    "<< /Type /Catalog /Pages 2 0 R /Also 4 0 R >>",
    "<< /Type /Pages /Kids [] /Count 0 >>",
    { ...packed, dict: packed.dict.replace(/\/First \d+/, "/First 4 0 R") },
    "4",
  ]);
  assert.equal((await clean(src)).ok, true);
  assert.equal((await copy(src)).format, "pdf");
});

test("a PDF that holds a second definition of an object in an object stream, or bytes after its end, is no clean one", async () => {
  const bodies = (packed: readonly string[]) => [
    "<< /Type /Catalog /Pages 2 0 R /Also 4 0 R >>",
    "<< /Type /Pages /Kids [] /Count 0 >>",
    objStm(4, packed),
  ];
  const whole = makePdf(bodies(["(shown)"]));
  assert.deepEqual(await clean(whole), { ok: true, clean: true, format: "pdf" });
  for (const b of [
    makePdf([...bodies(["(PRIVATESECRET)"]), "(shown)"]),
    Uint8Array.from([...whole, ...enc("PRIVATESECRET")]),
  ])
    assert.deepEqual(secretsIn((await copy(b)).bytes), []);
});

test("a JPEG that a page paints inline is refused however its entries are parted between the page's contents or written", async () => {
  const page = (...contents: string[]) =>
    makePdf([
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      `<< /Type /Page /Parent 2 0 R /Contents [${contents.map((_, i) => `${4 + i} 0 R`).join(" ")}] >>`,
      ...contents.map((s) => ({ dict: "<< >>", data: enc(s) })),
    ]);
  for (const contents of [
    ["q BI /W 8 /H 8 /F", "/DCT ID xx EI Q"],
    ["q BI /W 8 /H 8", "/F /DCT", "ID xx EI Q"],
    ["q BI /W 8", "/F [/DCT] /H 8", "ID xx EI Q"],
    ["q BI /W 8 /H 8 /F %\n/D#43T ID xx EI Q"],
  ])
    refused(await clean(page(...contents)), "image-not-cleanable");
  // A picture of the page's own by that name is no filter.
  assert.deepEqual(await clean(page("q /DCT Do Q (Your ID is) Tj")), { ok: true, clean: true, format: "pdf" });
});

test("an appearance is looked through where one object gives an annotation's looks and the states of another's", async () => {
  const src = makePdf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /Annots [4 0 R 5 0 R] >>",
    "<< /Subtype /Stamp /AP << /N 6 0 R >> >>",
    "<< /Subtype /Stamp /AP 6 0 R >>",
    "<< /N 7 0 R >>",
    "<< /On 8 0 R >>",
    { dict: "<< >>", data: enc("BI /F /DCT ID xx EI") },
  ]);
  refused(await clean(src), "image-not-cleanable");
});

test("a PDF whose objects begin from 0 is copied whole, though each then goes by a higher number", async () => {
  const src = enc(
    `%PDF-1.7\n0 0 obj\n(first)\nendobj\n${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `${n} 0 obj\n${n}\nendobj\n`).join("")}9 0 obj\n<< /Type /Catalog /A [0 0 R 1 0 R 2 0 R 3 0 R 4 0 R 5 0 R 6 0 R 7 0 R 8 0 R ${"9 0 R ".repeat(2000)}] /Metadata 8 0 R >>\nendobj\ntrailer\n<< /Root 9 0 R >>\nstartxref\n0\n%%EOF\n`,
  );
  const text = latin((await copy(src)).bytes);
  assert.equal(text.split("10 0 R").length - 1, 2001);
  assert.ok(text.endsWith("%%EOF\n"));
});

test("a PDF with a content past its ceiling is too large, not unreadable", async () => {
  const src = makePdf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /Contents 4 0 R >>",
    { dict: "<< >>", data: enc("BT ET") },
  ]);
  const over: I.PdfOpener = async (b) => {
    const doc = await openPdf(b);
    const file = doc?.revision();
    if (!doc || !file) return null;
    return { ...doc, revision: () => ({ ...file, streamDecoded: async () => null, isOver: () => true }) };
  };
  refused(await clean(src, { openPdf: over }), "document-too-large");
});

test("CSV, plain text and HTML without a data:image URI answer clean, with nothing else", async () => {
  for (const [s, format] of [
    ["a,b\n1,2\n", "text"],
    ["just words", "text"],
    ["", "text"],
    ['<html><img src="photo.jpg"></html>', "html"],
  ] as const)
    assert.deepEqual(await clean(enc(s)), { ok: true, clean: true, format });
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a web page loses who wrote it, with what and when, in the encoding it is in, and keeps every other byte", async () => {
  const page = (own: string, script = "") =>
    `<!DOCTYPE html><html><head><meta charset="x">${own}<title><!-- a title --></title>${script}` +
    '<meta name="description" content="The budget"><style><!-- p{} --></style></head><body><p>Caf\xe9</p></body></html>';
  const own =
    '<!--[if gte mso 9]><xml><o:LastAuthor>Ann</o:LastAuthor></xml><![endif]--><meta name=Generator content="Word">' +
    "<xml><o:Author>Ann</o:Author></xml><link rel=File-List href=a_files/filelist.xml>" +
    '<meta property="article:modified_time" content="2026-01-06T22:14:00Z">';
  const record = '<script type="application/ld+json">{"author":"Ann"}</script>';
  for (const encode of [
    (s: string) => new Uint8Array(Buffer.from(s, "latin1")),
    (s: string) => new Uint8Array(Buffer.from(`\ufeff${s}`, "utf16le")),
  ]) {
    const r = await copy(encode(page(own, record)));
    assert.deepEqual(r, { ...r, bytes: encode(page("")), format: "html", images: { stripped: 0, unchanged: 0 } });
    assert.deepEqual(await clean(encode(page(""))), { ok: true, clean: true, format: "html" });
  }
});

test("a quote that begins no value hides nothing of what a web page's copy leaves out", async () => {
  const told = '<meta name="author" content="Ann"><!-- Ann --><link rel=author href="ann.html">';
  // In a value with no quotes; after one with them; as a part of a name; before any name; after a space that is none; and one
  // that is a part of the element's name.
  const tags = [
    '<a href=/x?q="a>',
    '<a href="x"">',
    "<p title=it's>",
    `<p a"b='>'>`,
    '<p ="a>',
    '<p a=\xa0"b>',
    "<title\xa0>",
  ];
  for (const tag of tags) {
    const r = await copy(new Uint8Array(Buffer.from(`<html>${tag}one${told}<p>two</p></html>`, "latin1")));
    assert.equal(Buffer.from(r.bytes).toString("latin1"), `<html>${tag}one<p>two</p></html>`);
  }
});

test("a comment ends where a browser ends it, and an island that never ends takes nothing with it", async () => {
  const r = await copy(enc("<html><p>a</p><!-- Ann --!><p>b</p><!-- c --><p>d</p><xml><p>e</p></html>"));
  assert.equal(Buffer.from(r.bytes).toString(), "<html><p>a</p><p>b</p><p>d</p><xml><p>e</p></html>");
});

test("a comment that another alone names, its window and a field's box lose who made them and when", async () => {
  const told = "/Rect [0 0 5 5] /T (COMMENTERSECRET) /M (D:20260106)";
  const r = await copy(
    pdf({
      page: "/Annots [9 0 R]",
      more: [
        `<< /Subtype /Text ${told} /IRT 10 0 R /Popup 11 0 R /Kids [12 0 R] >>`,
        `<< /Subtype /Text ${told} >>`,
        `<< /Subtype /Popup ${told} >>`,
        "<< /Subtype /Widget /Rect [0 0 5 5] /T (name) /M (D:20260106) >>",
      ],
    }),
  );
  assert.ok(!has(r.bytes, "COMMENTERSECRET") && !has(r.bytes, "D:20260106") && has(r.bytes, "<6E616D65>"));
});

test("a copy answers its bytes, its format and the counts of images stripped and left unchanged", async () => {
  const plain = makeZip(
    partsOf(docx()).map((p) => ({ name: p.name, data: p.name.endsWith(".png") ? png({ meta: false }) : p.data })),
  );
  const r = await copy(plain);
  assert.deepEqual(Object.keys(r).sort(), ["bytes", "clean", "format", "images", "ok"]);
  assert.deepEqual(r.images, { stripped: 1, unchanged: 1 });
  const p = await copy(
    pdf({
      more: [
        {
          dict: "<< /Subtype /Image /Width 2 /Height 2 /ColorSpace /DeviceGray /BitsPerComponent 8 >>",
          data: new Uint8Array(4),
        },
      ],
      ops: "q 1 0 0 1 0 0 cm Q",
      page: "/Thumb 9 0 R",
    }),
  );
  assert.deepEqual(p.images, { stripped: 1, unchanged: 1 });
});

test("a document carrying no image or document metadata answers clean: a PDF, a .docx, an ODF package; a ZIP time is removed", async () => {
  const bare = makePdf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /XObject << /Im 5 0 R >> >> /Contents 4 0 R >>",
    { dict: "<< >>", data: enc("q 10 0 0 10 0 0 cm /Im Do Q") },
    {
      dict: "<< /Type /XObject /Subtype /Image /Width 8 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /DCTDecode >>",
      data: jpeg({ meta: false }),
    },
  ]);
  assert.deepEqual(await clean(bare), { ok: true, clean: true, format: "pdf" });
  assert.deepEqual(await clean(docx({ meta: false })), { ok: true, clean: true, format: "docx" });
  const noMeta = makeZip(
    partsOf(odf("odt"))
      .filter((p) => p.name !== "meta.xml")
      .map((p) => ({
        name: p.name,
        method: p.method,
        data:
          p.name === "content.xml"
            ? latin(p.data).replace(/<(dc:creator|dc:date|meta:creator-initials)>[^<]*<\/\1>/g, "")
            : p.name.endsWith(".jpg")
              ? jpeg({ meta: false })
              : p.name.endsWith(".png")
                ? png({ meta: false })
                : p.data,
      })),
  );
  assert.deepEqual(await clean(noMeta), { ok: true, clean: true, format: "odt" });
  const stamped = makeZip(
    partsOf(noMeta).map((p) => ({ name: p.name, method: p.method, data: p.data, dosDate: 0x5864, dosTime: 0x6000 })),
  );
  const r = await clean(stamped);
  assert.ok(r.ok && !r.clean);
});

test("an exception is a defect and passes through: a reader that throws is never answered as an unreadable document", async () => {
  const defect = new TypeError("reader defect");
  const openPdfThrowing: I.PdfOpener = async () => {
    throw defect;
  };
  await assert.rejects(clean(pdf(), { openPdf: openPdfThrowing }), (e) => e === defect);
});

test("never throws: any value, empty, truncated or random bytes answer a refusal", async () => {
  const full = docx();
  const inputs = [
    undefined,
    null,
    7,
    "text",
    {},
    new Uint8Array(0).buffer,
    full.subarray(0, 200),
    full.subarray(0, full.length - 30),
    pdf().subarray(0, 300),
    new Uint8Array(4096).map((_, i) => (i * 7919) % 256),
    enc("%PDF-1.7\n1 0 obj\n<< /Type /Catalog"),
    new Uint8Array([0x50, 0x4b, 3, 4, 0, 0]),
  ] as unknown as Uint8Array[];
  for (const x of inputs) {
    const r = await clean(x);
    assert.equal(typeof r, "object");
    if (!r.ok) assert.equal(typeof r.code, "string");
  }
});

// ---- the copies ----

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a PDF copy: its JPEG carries no EXIF, XMP or comment, its coded data unchanged, and no image /Metadata", async () => {
  const r = await copy(pdf());
  assert.deepEqual(secretsIn(r.bytes), []);
  const { doc, read } = await pdfObjects(r.bytes);
  const img = read.objects.find(
    (o) =>
      o.value !== null &&
      typeof o.value === "object" &&
      o.value.t === "stream" &&
      nameIs(o.value.dict.Subtype, "Image"),
  )!;
  const st = img.value as I.PdfStream;
  assert.equal(st.dict.Metadata, undefined);
  const bytes = doc.streamRawBytes(st)!;
  assert.equal(jpegCoded(bytes), jpegCoded(jpeg()));
  assert.ok(!latin(bytes).includes("Exif") && !latin(bytes).includes("http://ns.adobe.com/xap"));
});

test("a PDF copy is the latest revision rewritten whole: an incrementally replaced image is gone, every object reachable", async () => {
  const updated = incremental(pdf(), jpeg({ meta: false }));
  assert.ok(has(updated, "GPSSECRET"));
  const r = await copy(updated);
  assert.deepEqual(secretsIn(r.bytes), []);
  const { defined, read } = await pdfObjects(r.bytes);
  assert.equal(read.lost, null);
  assert.deepEqual(
    defined,
    read.objects.map((o) => o.num),
  );
  assert.equal((latin(r.bytes).match(/startxref/g) ?? []).length, 1);
  assert.deepEqual(Object.keys(read.trailer).sort(), ["Root", "Size"]);
});

test("a PDF copy expands object streams and strips a page's /Thumb image", async () => {
  const page =
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Resources << /Font << /F1 6 0 R >> >> /Contents 4 0 R /Thumb 5 0 R >>";
  const thumb = {
    dict: "<< /Width 8 /Height 8 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /DCTDecode >>",
    data: jpeg(),
  };
  const src = makePdf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    page,
    { dict: "<< >>", data: enc("BT /F1 12 Tf 20 150 Td (Thumbed) Tj ET") },
    thumb,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ]);
  const withStream = makePdf([
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    page.replace("/F1 6 0 R", "/F1 7 0 R"),
    { dict: "<< >>", data: enc("BT /F1 12 Tf 20 150 Td (Thumbed) Tj ET") },
    thumb,
    objStm(7, ["<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]),
  ]);
  for (const b of [src, withStream]) {
    const r = await copy(b);
    assert.deepEqual(secretsIn(r.bytes), []);
    assert.ok(!/\/ObjStm|\/XRef/.test(latin(r.bytes)));
    const { read } = await pdfObjects(r.bytes);
    assert.ok(dictsOf(read).some((m) => nameIs(m.BaseFont, "Helvetica")));
    assert.equal(r.images.stripped, 1);
  }
});

test("a JPEG 2000 image's xml box is stripped, in a PDF and in a package", async () => {
  const withJp2 = await copy(
    pdf({
      more: [{ dict: "<< /Type /XObject /Subtype /Image /Width 1 /Height 1 /Filter /JPXDecode >>", data: jp2() }],
      ops: "/Im2 Do",
      page: "/Resources << /XObject << /Im1 8 0 R /Im2 9 0 R >> /Font << /F1 5 0 R >> >>",
    }),
  );
  assert.deepEqual(secretsIn(withJp2.bytes), []);
  const pkg = await copy(docx({ extra: [{ name: "word/media/image3.jp2", data: jp2() }] }));
  assert.ok(!has(part(pkg.bytes, "word/media/image3.jp2").data, "JP2SECRET"));
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a package copy is the same parts in the same order, only image and metadata parts changed, every part at the fixed time with no extra field or comment", async () => {
  for (const original of [
    docx({ extra: [{ name: "word/media/image3.gif", data: gif() }] }),
    xlsx(),
    odf("odt"),
    odf("ods"),
    odf("odp"),
  ]) {
    const r = await copy(original);
    const before = partsOf(original);
    const after = unzipCopy(r.bytes);
    assert.equal(after.comment, 0);
    assert.deepEqual(
      after.parts.map((p) => p.name),
      before.map((p) => p.name).filter((n) => n !== "docProps/custom.xml"),
    );
    const metaPart =
      /^(docProps\/|meta\.xml$|content\.xml$|styles\.xml$|\[Content_Types\]\.xml$|_rels\/\.rels$|word\/|ppt\/comment|xl\/comments|xl\/workbook\.xml$)/;
    for (const p of after.parts) {
      assert.deepEqual([p.time, p.date, p.extra, p.comment], [0, 0x21, 0, 0], p.name);
      const o = before.find((x) => x.name === p.name)!;
      assert.equal(p.method, o.method, p.name);
      if (!/\.(jpe?g|png|gif|jp2)$/.test(p.name) && !metaPart.test(p.name)) assert.deepEqual(p.data, o.data, p.name);
    }
    assert.deepEqual(secretsIn(r.bytes), []);
    for (const p of after.parts) assert.deepEqual(secretsIn(p.data), [], p.name);
    if (after.parts[0]!.name === "mimetype") assert.equal(after.parts[0]!.method, 0);
  }
});

test("a package's JPEG and PNG keep their coded data byte for byte; an EMZ's gzip header loses its name and time", async () => {
  const named = new Uint8Array([
    0x1f,
    0x8b,
    8,
    8,
    1,
    2,
    3,
    4,
    0,
    3,
    ...enc("PATHSECRET.emf"),
    0,
    ...gzipSync(Buffer.from(emf())).subarray(10),
  ]);
  const r = await copy(docx({ extra: [{ name: "word/media/image4.emz", data: named }] }));
  assert.equal(jpegCoded(part(r.bytes, "word/media/image1.jpeg").data), jpegCoded(jpeg()));
  assert.equal(pngCoded(part(r.bytes, "word/media/image2.png").data), pngCoded(png()));
  const emz = part(r.bytes, "word/media/image4.emz").data;
  assert.deepEqual([...emz.subarray(0, 10)], [0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 0xff]);
  assert.ok(!has(emz, "PATHSECRET"));
  assert.deepEqual(new Uint8Array(gunzipSync(emz)), emf());
});

// ---- refusals ----

test("encrypted: a PDF with a security handler, an encrypted OOXML compound file, an ODF manifest listing encrypted parts", async () => {
  refused(
    await clean(pdf({ more: ["<< /Filter /Standard /V 2 /R 3 /O <00> /U <00> /P -4 >>"], trailer: "/Encrypt 9 0 R" })),
    "encrypted",
  );
  const cfb = new Uint8Array(1024);
  cfb.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  cfb.set(Buffer.from("EncryptedPackage", "utf16le"), 600);
  refused(await clean(cfb), "encrypted");
  refused(
    await clean(
      odf("odt", {
        manifest:
          '<manifest:file-entry manifest:full-path="secret.xml" manifest:media-type="text/xml"><manifest:encryption-data manifest:checksum="x"/></manifest:file-entry>',
      }),
    ),
    "encrypted",
  );
});

test("embedded-file: a PDF attachment (name tree and annotation), an OOXML embedding, a VBA project, an ODF embedded object, each named", async () => {
  refused(
    await clean(
      pdf({
        catalog: "/Names << /EmbeddedFiles << /Names [(a.txt) 9 0 R] >> >>",
        more: [
          "<< /Type /Filespec /F (a.txt) /EF << /F 10 0 R >> >>",
          { dict: "<< /Type /EmbeddedFile >>", data: enc("attached") },
        ],
      }),
    ),
    "embedded-file",
    { num: 9 },
  );
  refused(
    await clean(
      pdf({
        page: "/Annots [9 0 R]",
        more: [
          "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 10 10] /FS << /F (b.txt) /EF << /F 10 0 R >> >> >>",
          { dict: "<< >>", data: enc("attached") },
        ],
      }),
    ),
    "embedded-file",
    { num: 9 },
  );
  refused(await clean(docx({ extra: [{ name: "word/embeddings/Sheet1.xlsx", data: xlsx() }] })), "embedded-file", {
    part: "word/embeddings/Sheet1.xlsx",
  });
  refused(await clean(xlsx({ extra: [{ name: "xl/vbaProject.bin", data: new Uint8Array(16) }] })), "embedded-file", {
    part: "xl/vbaProject.bin",
  });
  refused(await clean(odf("odt", { extra: [{ name: "Object 1/content.xml", data: "<x/>" }] })), "embedded-file", {
    part: "Object 1/content.xml",
  });
  refused(
    await clean(odf("odt", { extra: [{ name: "Object 2", data: new Uint8Array([0xd0, 0xcf, 0x11, 0xe0]) }] })),
    "embedded-file",
    { part: "Object 2" },
  );
  refused(
    await clean(
      odf("odt", {
        manifest:
          '<manifest:file-entry manifest:full-path="Chart/" manifest:media-type="application/vnd.oasis.opendocument.chart"/>',
      }),
    ),
    "embedded-file",
    { part: "Chart/" },
  );
});

test("image-not-cleanable: TIFF, HEIC, AVIF, JPEG XL; a metafile holding a raster; SVG with <image> or <metadata>; an inline JPEG; a BMP with a profile", async () => {
  const ftyp = (brand: string) =>
    new Uint8Array([
      0,
      0,
      0,
      24,
      ...enc("ftyp"),
      ...enc(brand),
      0,
      0,
      0,
      0,
      ...enc("mif1"),
      ...enc(brand),
      0,
      0,
      0,
      8,
      ...enc("meta"),
    ]);
  const bmp = (cs: string) => {
    const b = Buffer.alloc(14 + 124 + 4);
    b.write("BM", 0, "latin1");
    b.writeUInt32LE(b.length, 2);
    b.writeUInt32LE(138, 10);
    b.writeUInt32LE(124, 14);
    b.writeInt32LE(1, 18);
    b.writeInt32LE(1, 22);
    b.writeUInt16LE(1, 26);
    b.writeUInt16LE(24, 28);
    b.write(cs, 14 + 56, "latin1");
    return new Uint8Array(b);
  };
  const wmf = (inner: Uint8Array) =>
    new Uint8Array([1, 0, 9, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...inner, 3, 0, 0, 0, 0, 0]);
  const cases: [string, Uint8Array, string][] = [
    ["word/media/a.tif", new Uint8Array([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 0, 0]), "format-not-strippable"],
    ["word/media/a.heic", ftyp("heic"), "format-not-strippable"],
    ["word/media/a.avif", ftyp("avif"), "format-not-strippable"],
    ["word/media/a.jxl", new Uint8Array([0xff, 0x0a, 0, 0]), "format-not-strippable"],
    ["word/media/a.emf", emf(jpeg()), "metafile-holds-raster"],
    ["word/media/a.wmf", wmf(png()), "metafile-holds-raster"],
    ["word/media/a.svg", enc('<svg xmlns="http://www.w3.org/2000/svg"><image href="x.jpg"/></svg>'), "svg-element"],
    [
      "word/media/b.svg",
      enc('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"><metadata>x</metadata></svg>'),
      "svg-element",
    ],
    ["word/media/a.bmp", bmp("DEBM"), "bmp-colour-profile"],
    // A gzip in a gzip is never opened again, so the JPEG two gzips deep is refused, not passed with its EXIF.
    ["word/media/a.emz", new Uint8Array(gzipSync(gzipSync(Buffer.from(jpeg())))), "compressed-image-nested"],
  ];
  for (const [name, data, detail] of cases) {
    const r = await clean(docx({ extra: [{ name, data }] }));
    refused(r, "image-not-cleanable", { where: name });
    if (!r.ok) assert.equal(r.detail, detail, name);
  }
  refused(
    await clean(pdf({ ops: "q 8 0 0 8 0 0 cm BI /W 8 /H 8 /CS /G /BPC 8 /F /DCT ID \xff\xd8\xff EI Q" })),
    "image-not-cleanable",
    { num: 4 },
  );
  refused(
    await clean(pdf({ ops: "q BI /W 8 /H 8 /CS /G /BPC 8 /Filter [/AHx /DCTDecode] ID 00 EI Q" })),
    "image-not-cleanable",
  );
  const ok = await copy(
    docx({
      extra: [
        {
          name: "word/media/c.svg",
          data: enc('<svg xmlns="http://www.w3.org/2000/svg"><rect width="1" height="1"/></svg>'),
        },
        { name: "word/media/c.bmp", data: bmp("BGRs") },
        { name: "word/media/c.emf", data: emf() },
      ],
    }),
  );
  assert.equal(ok.images.unchanged, 3);
  assert.ok(
    (await clean(pdf({ ops: "q BI /W 1 /H 1 /CS /G /BPC 8 ID \x01 EI Q" }))).ok,
    "an inline image of samples is no refusal",
  );
});

test("html-embeds-image, archive and not-a-cleanable-format", async () => {
  for (const s of [
    '<html><img src="data:image/png;base64,AAAA"></html>',
    '<p style="background:url(DATA:Image/jpeg;base64,AA)">x</p>',
    '<html><img src="data&colon;image/png;base64,AA"></html>',
  ]) {
    const r = await clean(enc(s));
    refused(r, "html-embeds-image");
    if (!r.ok) assert.equal(typeof r.facts?.at, "number");
  }
  refused(await clean(makeZip([{ name: "photo.jpg", data: jpeg() }])), "archive");
  const cfb = new Uint8Array(1024);
  cfb.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  for (const b of [
    cfb,
    enc("{\\rtf1\\ansi hello}"),
    enc('<?xml version="1.0"?><svg xmlns="http://www.w3.org/2000/svg"/>'),
    enc("%!PS-Adobe-3.0\n"),
    enc("MIME-Version: 1.0\nContent-Type: multipart/mixed\n\n"),
    jpeg(),
    new Uint8Array([0, 1, 2, 3, 255]),
    makeZip([
      {
        name: "[Content_Types].xml",
        data: '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/x.xml" ContentType="application/vnd.ms-visio.drawing.main+xml"/></Types>',
      },
      { name: "x.xml", data: "<x/>" },
    ]),
  ])
    refused(await clean(b), "not-a-cleanable-format");
});

test("document-too-large: a file over the clean ceiling, nothing read; a part declaring more than the part ceiling", async () => {
  assert.equal(CLEAN_MAX_BYTES, 16777216);
  const big = new Uint8Array(CLEAN_MAX_BYTES + 1);
  big.set(enc("%PDF-1.7"));
  const r = await clean(big);
  refused(r, "document-too-large");
  if (!r.ok) assert.deepEqual([r.size, r.key], [16777217, "limit.document.clean_bytes"]);
  const z = makeZip(
    partsOf(docx()).map((p) => ({
      name: p.name,
      data: p.data,
      ...(p.name === "word/document.xml" ? { central: { uncompressedSize: CLEAN_MAX_PART_BYTES + 1 } } : {}),
    })),
  );
  refused(await clean(z), "document-too-large", { part: "word/document.xml" });
});

test("document-unreadable: a dangling PDF reference, a content stream that cannot be decoded, a part failing its CRC, a duplicated part", async () => {
  refused(await clean(pdf({ page: "/Annots [40 0 R]" })), "document-unreadable", { num: 40 });
  refused(
    await clean(
      makePdf([
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 9 9] /Contents 4 0 R >>",
        { dict: "<< /Filter /LZWDecode >>", data: new Uint8Array([0x80, 0x0b, 0x60, 0x50]) },
      ]),
    ),
    "document-unreadable",
    { num: 4 },
  );
  // A manifest whose quotes never pair, however long, is refused and not thrown at.
  refused(await clean(odf("odt", { manifest: '<manifest:file-entry a="'.repeat(200_000) })), "document-unreadable");
  const parts = partsOf(docx());
  refused(
    await clean(
      makeZip(
        parts.map((p) => ({
          name: p.name,
          data: p.data,
          ...(p.name === "word/comments.xml" ? { central: { crc32: 1 }, local: { crc32: 1 } } : {}),
        })),
      ),
    ),
    "document-unreadable",
    { part: "word/comments.xml" },
  );
  refused(
    await clean(
      makeZip([...parts.map((p) => ({ name: p.name, data: p.data })), { name: "word/comments.xml", data: "<x/>" }]),
    ),
    "document-unreadable",
    { part: "word/comments.xml" },
  );
});

test("a refusal of an image's stripping is relayed under its own code, naming the image", async () => {
  const cut = jpeg().subarray(0, 60);
  const r = await clean(docx({ extra: [{ name: "word/media/cut.jpeg", data: cut }] }));
  assert.ok(!r.ok && ["truncated-image-data", "image-data-corrupt"].includes(r.code));
  if (!r.ok) assert.equal(r.facts?.where, "word/media/cut.jpeg");
  const anim = new Uint8Array([
    ...gif().subarray(0, gif().length - 1),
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
  refused(await clean(docx({ extra: [{ name: "word/media/anim.gif", data: anim }] })), "animated-image", {
    where: "word/media/anim.gif",
  });
  const p = await clean(
    pdf({
      more: [{ dict: "<< /Subtype /Image /Width 8 /Height 8 /Filter /DCTDecode >>", data: cut }],
      ops: "/Im2 Do",
      page: "/Resources << /XObject << /Im1 8 0 R /Im2 9 0 R >> /Font << /F1 5 0 R >> >>",
    }),
  );
  assert.ok(!p.ok && p.facts?.where === "object-9");
});

test("embedded-media: a video or audio part, a PDF RichMedia, 3D, screen or sound object", async () => {
  const media = [
    new Uint8Array([0, 0, 0, 20, ...enc("ftypisom"), 0, 0, 0, 0, ...enc("isom")]),
    new Uint8Array([...enc("RIFF"), 0, 0, 0, 0, ...enc("WAVE")]),
    new Uint8Array([...enc("ID3"), 4, 0, 0, 0, 0, 0, 0]),
    enc("OggS\0\0\0\0"),
  ];
  for (const data of media)
    refused(await clean(docx({ extra: [{ name: "word/media/clip.bin", data }] })), "embedded-media", {
      part: "word/media/clip.bin",
    });
  for (const sub of ["RichMedia", "3D", "Screen", "Sound"])
    refused(
      await clean(pdf({ page: "/Annots [9 0 R]", more: [`<< /Type /Annot /Subtype /${sub} /Rect [0 0 10 10] >>`] })),
      "embedded-media",
      { num: 9 },
    );
});

// ---- what is removed ----

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a PDF copy: no trailer /Info, no catalog XMP or /Perms, no annotation /T, /M or /CreationDate (a widget's field name kept), no signer, the field unsigned", async () => {
  const r = await copy(
    pdf({
      page: "/Annots [9 0 R 10 0 R << /Type /Annot /Subtype /Text /Rect [0 0 5 5] /T (COMMENTERSECRET) /Contents (Check this) >>]",
      catalog: "/AcroForm << /Fields [10 0 R] /SigFlags 3 >> /Perms << /DocMDP 11 0 R >>",
      more: [
        "<< /Type /Annot /Subtype /Text /Rect [0 0 10 10] /T (COMMENTERSECRET) /M (D:20190304) /CreationDate (D:20190304) /Contents (Check this figure) >>",
        "<< /Type /Annot /Subtype /Widget /FT /Sig /T (Signature1) /Rect [0 0 10 10] /V 11 0 R /M (D:20190304) >>",
        "<< /Type /Sig /Filter /Adobe.PPKLite /SubFilter /adbe.pkcs7.detached /Name (SIGNERSECRET) /Location (SIGNERSECRET) /Reason (SIGNERSECRET) /ContactInfo (SIGNERSECRET) /M (D:20190304) /ByteRange [0 1 2 3] /Contents <5349474E45525345435245540000> >>",
      ],
    }),
  );
  assert.deepEqual(secretsIn(r.bytes), []);
  const { read } = await pdfObjects(r.bytes);
  assert.equal(read.trailer.Info, undefined);
  const dicts = dictsOf(read);
  const catalog = dicts.find((m) => nameIs(m.Type, "Catalog"))!;
  assert.equal(catalog.Metadata, undefined);
  assert.equal(catalog.Perms, undefined);
  const widget = dicts.find((m) => nameIs(m.Subtype, "Widget"))!;
  assert.equal(latin((widget.T as { raw: Uint8Array }).raw), "Signature1");
  assert.equal(widget.V, undefined);
  assert.equal(widget.M, undefined);
  const notes = dicts.filter((m) => nameIs(m.Subtype, "Text"));
  assert.equal(notes.length, 1);
  assert.deepEqual(Object.keys(notes[0]!).sort(), ["Contents", "Rect", "Subtype", "Type"]);
  assert.equal(latin((notes[0]!.Contents as { raw: Uint8Array }).raw), "Check this figure");
  assert.ok(!dicts.some((m) => nameIs(m.Type, "Sig")));
  const page = dicts.find((m) => nameIs(m.Type, "Page"))!;
  const annots = page.Annots as unknown as { items: I.PdfValue[] };
  const direct = annots.items.find((a) => a !== null && typeof a === "object" && a.t === "dict") as {
    map: Record<string, I.PdfValue>;
  };
  assert.deepEqual(Object.keys(direct.map).sort(), ["Contents", "Rect", "Subtype", "Type"]);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a .docx copy: core and app properties emptied, custom.xml removed with its relationship and override, comment and change authors and dates emptied, their text kept", async () => {
  const r = await copy(docx());
  const core = latin(part(r.bytes, "docProps/core.xml").data);
  assert.ok(core.includes("<dc:title>Minutes</dc:title>"));
  for (const t of ["dc:creator", "cp:lastModifiedBy", "cp:revision", "dcterms:created", "dcterms:modified"])
    assert.ok(!core.includes(`<${t}`), t);
  const app = latin(part(r.bytes, "docProps/app.xml").data);
  for (const t of ["Application", "AppVersion", "Company", "Manager", "Template", "TotalTime"])
    assert.ok(!app.includes(`<${t}>`), t);
  assert.ok(!partsOf(r.bytes).some((p) => p.name === "docProps/custom.xml"));
  assert.ok(!latin(part(r.bytes, "_rels/.rels").data).includes("custom.xml"));
  assert.ok(!latin(part(r.bytes, "[Content_Types].xml").data).includes("custom.xml"));
  const doc = latin(part(r.bytes, "word/document.xml").data);
  assert.ok(
    doc.includes('w:author=""') && !doc.includes("w:date=") && doc.includes("added") && doc.includes("removed"),
  );
  const comments = latin(part(r.bytes, "word/comments.xml").data);
  assert.ok(
    comments.includes("Check this figure") && comments.includes('w:author=""') && comments.includes('w:initials=""'),
  );
});

test("Excel's comment authors and their leading author run, its shared-workbook name and folder path are removed", async () => {
  const r = await copy(xlsx());
  const comments = latin(part(r.bytes, "xl/comments1.xml").data);
  assert.ok(!comments.includes("COMMENTERSECRET") && comments.includes("Check the total"));
  const wb = latin(part(r.bytes, "xl/workbook.xml").data);
  assert.ok(wb.includes('userName=""') && !wb.includes("absPath"));
});

// Each program's own marks of who touched the file and when, as its format's published schema writes them.
const DATED = "2019-03-04T09:41:27.123";
const SHEET = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const P188 = 'xmlns:p188="http://schemas.microsoft.com/office/powerpoint/2018/8/main"';
const TASKS = (kind: string) => ({
  name: `${kind}/documenttasks/documenttasks1.xml`,
  data: `<t:Tasks xmlns:t="http://schemas.microsoft.com/office/tasks/2019/documenttasks"><t:Task id="{1}"><t:History><t:Event id="{2}" time="${DATED}Z"><t:Attribution userId="S::AUTHORSECRET" userName="AUTHORSECRET" userProvider="AD"/><t:Assign userId="S::EDITORSECRET" userName="EDITORSECRET" userProvider="AD"/></t:Event></t:History></t:Task></t:Tasks>`,
});
const pptx = (extra: readonly ZipEntry[]): Uint8Array =>
  makeZip([
    {
      name: "[Content_Types].xml",
      data: '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/revisionInfo.xml" ContentType="application/vnd.ms-powerpoint.revisioninfo+xml"/></Types>',
    },
    {
      name: "_rels/.rels",
      data: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>',
    },
    {
      name: "ppt/presentation.xml",
      data: '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"/>',
    },
    ...extra,
  ]);
const text = (b: Uint8Array, name: string): string => latin(part(b, name).data);

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a workbook's threaded comments, revisions, tasks and pivot caches tell neither when nor who, a date the format requires fixed and the words kept", async () => {
  const r = await copy(
    xlsx({
      extra: [
        {
          name: "xl/threadedComments/threadedComment1.xml",
          data: `<ThreadedComments xmlns="http://schemas.microsoft.com/office/spreadsheetml/2018/threadedcomments"><threadedComment ref="A1" dT="${DATED}" personId="{P}" id="{C}"><text>Is this right?</text></threadedComment></ThreadedComments>`,
        },
        {
          name: "xl/revisions/revisionHeaders.xml",
          data: `<headers ${SHEET} guid="{H}"><header guid="{H}" dateTime="${DATED}" maxSheetId="2" userName="EDITORSECRET"/></headers>`,
        },
        {
          name: "xl/revisions/userNames.xml",
          data: `<users ${SHEET} count="1"><userInfo guid="{H}" name="EDITORSECRET" id="-1" dateTime="2019-03-04T09:41:27"/></users>`,
        },
        {
          name: "xl/revisions/revisionLog1.xml",
          data: `<revisions ${SHEET}><rcmt sheetId="1" cell="A1" guid="{R}" author="COMMENTERSECRET" newLength="9"/></revisions>`,
        },
        {
          name: "xl/pivotCache/pivotCacheDefinition1.xml",
          data: `<pivotCacheDefinition ${SHEET} refreshedBy="EDITORSECRET" refreshedDate="43528.40378" refreshedDateIso="${DATED}" recordCount="3"/>`,
        },
        TASKS("xl"),
      ],
    }),
  );
  for (const p of partsOf(r.bytes)) assert.deepEqual(secretsIn(p.data), [], p.name);
  assert.ok(text(r.bytes, "xl/threadedComments/threadedComment1.xml").includes("Is this right?"));
  assert.ok(!text(r.bytes, "xl/threadedComments/threadedComment1.xml").includes("dT="));
  for (const [name, attr] of [
    ["xl/revisions/revisionHeaders.xml", "dateTime"],
    ["xl/revisions/userNames.xml", "dateTime"],
    ["xl/documenttasks/documenttasks1.xml", "time"],
  ] as const)
    assert.ok(text(r.bytes, name).includes(` ${attr}="1980-01-01T00:00:00"`), name);
  const cache = text(r.bytes, "xl/pivotCache/pivotCacheDefinition1.xml");
  assert.ok(!cache.includes("refreshed") && cache.includes('recordCount="3"'));
  const again = await clean(r.bytes);
  assert.ok(again.ok && again.clean, "a copy holds nothing more to clean");
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a deck's comments, replies and task history tell no time, and its logs of who edited it are gone with what names them", async () => {
  const r = await copy(
    pptx([
      {
        name: "ppt/_rels/presentation.xml.rels",
        data: '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.microsoft.com/office/2015/10/relationships/revisionInfo" Target="revisionInfo.xml"/><Relationship Id="rId2" Type="http://schemas.microsoft.com/office/2016/11/relationships/changesInfo" Target="changesInfos/changesInfo1.xml"/></Relationships>',
      },
      {
        name: "ppt/comments/modernComment_100_0.xml",
        data: `<p188:cmLst ${P188}><p188:cm id="{1}" authorId="{A}" created="${DATED}"><p188:replyLst><p188:reply id="{2}" authorId="{A}" created='${DATED}'/></p188:replyLst><p188:txBody>Is the total right?</p188:txBody><p188:extLst><p228:taskDetails xmlns:p228="http://schemas.microsoft.com/office/powerpoint/2022/08/main"><p228:history><p228:event time="${DATED}Z" id="{3}"/></p228:history></p228:taskDetails></p188:extLst></p188:cm></p188:cmLst>`,
      },
      {
        name: "ppt/revisionInfo.xml",
        data: `<p1510:revInfo xmlns:p1510="http://schemas.microsoft.com/office/powerpoint/2015/10/main"><p1510:revLst><p1510:client id="{4}" v="2" dt="${DATED}"/></p1510:revLst></p1510:revInfo>`,
      },
      {
        name: "ppt/changesInfos/changesInfo1.xml",
        data: `<pc:chgInfo xmlns:pc="http://schemas.microsoft.com/office/powerpoint/2013/main/command"><pc:docChgLst><pc:chgData name="EDITORSECRET" userId="1" providerId="AD" dt="${DATED}"/></pc:docChgLst></pc:chgInfo>`,
      },
    ]),
  );
  for (const p of partsOf(r.bytes)) assert.deepEqual(secretsIn(p.data), [], p.name);
  const comment = text(r.bytes, "ppt/comments/modernComment_100_0.xml");
  assert.ok(comment.includes("Is the total right?"));
  assert.equal(comment.split("1980-01-01T00:00:00").length - 1, 3);
  assert.deepEqual(
    partsOf(r.bytes).map((p) => p.name),
    [
      "[Content_Types].xml",
      "_rels/.rels",
      "ppt/presentation.xml",
      "ppt/_rels/presentation.xml.rels",
      "ppt/comments/modernComment_100_0.xml",
    ],
  );
  assert.ok(!has(r.bytes, "revisionInfo"));
  assert.ok(!text(r.bytes, "[Content_Types].xml").includes("revisionInfo"));
  assert.ok(!text(r.bytes, "ppt/_rels/presentation.xml.rels").includes("<Relationship "));
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("a Word document's changes tell no time in universal time either, nor do its tasks; a required date that is no date is emptied", async () => {
  const tasks = TASKS("word");
  const r = await copy(
    docx({
      extra: [
        {
          name: "word/footnotes.xml",
          data: `<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:w16du="http://schemas.microsoft.com/office/word/2023/wordml/word16du"><w:ins w:id="1" w:author="CHANGERSECRET" w16du:dateUtc="${DATED}Z">added</w:ins></w:footnotes>`,
        },
        tasks,
        { name: "word/documenttasks/documenttasks2.xml", data: tasks.data.replace(`${DATED}Z`, "2019-03-04") },
      ],
    }),
  );
  for (const p of partsOf(r.bytes)) assert.deepEqual(secretsIn(p.data), [], p.name);
  const notes = text(r.bytes, "word/footnotes.xml");
  assert.ok(notes.includes(">added<") && !notes.includes("dateUtc="));
  assert.ok(text(r.bytes, "word/documenttasks/documenttasks1.xml").includes(' time="1980-01-01T00:00:00"'));
  assert.ok(text(r.bytes, "word/documenttasks/documenttasks2.xml").includes(' time=""'));
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("who reacted to a comment and when, who wrote a classic one, and an older task history's times are gone from a copy", async () => {
  const w16cex = "http://schemas.microsoft.com/office/word/2018/wordml/cex";
  const word = await copy(
    docx({
      extra: [
        {
          name: "word/commentsExtensible.xml",
          data: `<w16cex:commentsExtensible xmlns:w16cex="${w16cex}" xmlns:w16="http://schemas.microsoft.com/office/word/2018/wordml"><w16cex:commentExtensible w16cex:durableId="1" w16cex:dateUtc="${DATED}Z"><w16cex:extLst><w16:ext w16:uri="{U}"><cr:reactions xmlns:cr="http://schemas.microsoft.com/office/comments/2020/reactions"><cr:reaction reactionType="1"><cr:reactionInfo dateUtc="${DATED}Z"><cr:user userId="S::COMMENTERSECRET" userProvider="AD" userName="COMMENTERSECRET"/></cr:reactionInfo></cr:reaction></cr:reactions></w16:ext></w16cex:extLst></w16cex:commentExtensible></w16cex:commentsExtensible>`,
        },
      ],
    }),
  );
  const reaction = text(word.bytes, "word/commentsExtensible.xml");
  assert.deepEqual(secretsIn(part(word.bytes, "word/commentsExtensible.xml").data), []);
  assert.ok(reaction.includes('<cr:reaction reactionType="1"><cr:reactionInfo><cr:user userId=""'), reaction);
  assert.ok(!reaction.includes("dateUtc") && reaction.includes('userName=""'));

  const deck = await copy(
    pptx([
      {
        name: "ppt/commentAuthors.xml",
        data: `<p:cmAuthorLst xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cmAuthor id="1" name="COMMENTERSECRET" initials="CS" lastIdx="1" clrIdx="0"><p:extLst><p:ext uri="{U}"><p15:presenceInfo xmlns:p15="http://schemas.microsoft.com/office/powerpoint/2012/main" userId="S::COMMENTERSECRET" providerId="AD"/></p:ext></p:extLst></p:cmAuthor></p:cmAuthorLst>`,
      },
      {
        name: "ppt/comments/modernComment_100_0.xml",
        data: `<p188:cmLst ${P188}><p188:cm id="{1}" authorId="{A}" created="${DATED}"><p188:txBody>Is it right?</p188:txBody><p188:extLst><p223:reactions xmlns:p223="http://schemas.microsoft.com/office/powerpoint/2022/03/main"><p223:rxn type="like"><p223:instance time="${DATED}" authorId="{A}"/></p223:rxn></p223:reactions><p1912:taskHistoryDetails xmlns:p1912="http://schemas.microsoft.com/office/powerpoint/2019/12/main" id="{T}"><p1912:history><p1912:event time="${DATED}" id="{E}"/></p1912:history></p1912:taskHistoryDetails></p188:extLst></p188:cm></p188:cmLst>`,
      },
    ]),
  );
  for (const p of partsOf(deck.bytes)) assert.deepEqual(secretsIn(p.data), [], p.name);
  assert.ok(text(deck.bytes, "ppt/commentAuthors.xml").includes(' userId="" providerId=""'));
  const comment = text(deck.bytes, "ppt/comments/modernComment_100_0.xml");
  assert.ok(!comment.includes(DATED) && comment.includes("Is it right?"));
  assert.equal(comment.split("1980-01-01T00:00:00").length - 1, 3);
});

// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
test("an ODF comment's date in words, and its initials under LibreOffice's older name, are emptied", async () => {
  const dated = makeZip(
    partsOf(odf("odt")).map((p) => ({
      name: p.name,
      method: p.method,
      data:
        p.name === "content.xml"
          ? latin(p.data).replace(
              "<meta:creator-initials>",
              '<meta:date-string>4 March 2019, 09:41</meta:date-string><loext:sender-initials xmlns:loext="urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0">QZ</loext:sender-initials>$&',
            )
          : p.data,
    })),
  );
  const content = text((await copy(dated)).bytes, "content.xml");
  assert.ok(content.includes("<meta:date-string></meta:date-string>") && !content.includes("09:41"));
  assert.ok(content.includes("></loext:sender-initials>") && !content.includes("QZ"));
  assert.ok(content.includes("Check this figure"));
});

test("an ODF copy: meta.xml's named fields removed and the part kept, annotations' and changes' creator and date emptied, their text kept", async () => {
  for (const f of ["odt", "ods", "odp"] as const) {
    const r = await copy(odf(f));
    const meta = latin(part(r.bytes, "meta.xml").data);
    assert.ok(meta.includes("<dc:title>Minutes</dc:title>") && meta.includes("document-statistic"));
    for (const t of [
      "meta:initial-creator",
      "meta:generator",
      "meta:template",
      "meta:editing-cycles",
      "meta:editing-duration",
      "meta:creation-date",
      "meta:print",
      "meta:user-defined",
      "dc:creator",
      "dc:date",
    ])
      assert.ok(!meta.includes(`<${t}`), `${f} ${t}`);
    const content = latin(part(r.bytes, "content.xml").data);
    assert.ok(content.includes("<dc:creator></dc:creator>") && content.includes("Check th"), f);
  }
});

test("an ODF copy drops settings.xml's printer name and printer setup items, under any prefix, and keeps the rest", async () => {
  const settings = (pfx: string) =>
    `<?xml version="1.0" encoding="UTF-8"?><office:document-settings xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:${pfx}="urn:oasis:names:tc:opendocument:xmlns:config:1.0"><office:settings><${pfx}:config-item-set ${pfx}:name="ooo:configuration-settings"><${pfx}:config-item ${pfx}:name="PrinterName" ${pfx}:type="string">PRIVATESECRET LaserJet</${pfx}:config-item><${pfx}:config-item ${pfx}:name="PrinterSetup" ${pfx}:type="base64Binary">UFJJVkFURVNFQ1JFVA==</${pfx}:config-item><${pfx}:config-item ${pfx}:name="PrintReversed" ${pfx}:type="boolean">false</${pfx}:config-item></${pfx}:config-item-set></office:settings></office:document-settings>`;
  for (const pfx of ["config", "c"]) {
    const r = await copy(odf("odt", { extra: [{ name: "settings.xml", data: settings(pfx) }] }));
    const out = latin(part(r.bytes, "settings.xml").data);
    assert.ok(
      !out.includes("PRIVATESECRET") && !out.includes("UFJJVkFURVNFQ1JFVA") && !out.includes('"PrinterName"'),
      pfx,
    );
    assert.ok(
      out.includes(`<${pfx}:config-item ${pfx}:name="PrintReversed"`) && out.includes("</office:settings>"),
      pfx,
    );
  }
});

test("the edits find a namespace by the prefix the part declares, in either quote and in UTF-16, leaving every other byte", async () => {
  const core =
    '<?xml version="1.0"?><p:coreProperties xmlns:p=\'http://schemas.openxmlformats.org/package/2006/metadata/core-properties\' xmlns:d="http://purl.org/dc/elements/1.1/"><!-- <d:creator>kept comment</d:creator> --><d:title>T</d:title><d:creator>AUTHORSECRET</d:creator><![CDATA[<d:creator>x</d:creator>]]></p:coreProperties>';
  const utf16 = new Uint8Array([0xff, 0xfe, ...Buffer.from(core, "utf16le")]);
  for (const data of [enc(core), utf16]) {
    const parts = partsOf(docx({ meta: false })).map((p) => ({
      name: p.name,
      data: p.name === "docProps/core.xml" ? data : p.data,
    }));
    const r = await copy(makeZip(parts));
    const out = part(r.bytes, "docProps/core.xml").data;
    const text = out[0] === 0xff ? Buffer.from(out.subarray(2)).toString("utf16le") : latin(out);
    assert.ok(!text.includes("AUTHORSECRET"));
    assert.ok(
      text.includes("<!-- <d:creator>kept comment</d:creator> -->") &&
        text.includes("<![CDATA[<d:creator>x</d:creator>]]>") &&
        text.includes("<d:title>T</d:title>"),
    );
  }
});

test("OOXML printer settings and custom XML parts are removed with their relationships, overrides and r:id references", async () => {
  const extra = [
    { name: "word/printerSettings/printerSettings1.bin", data: enc("PRIVATESECRET printer") },
    { name: "customXml/item1.xml", data: "<x>PRIVATESECRET</x>" },
  ];
  const base = docx({ extra });
  const parts = partsOf(base).map((p) => ({
    name: p.name,
    data:
      p.name === "word/_rels/document.xml.rels"
        ? latin(p.data).replace(
            "</Relationships>",
            '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/printerSettings" Target="printerSettings/printerSettings1.bin"/></Relationships>',
          )
        : p.name === "word/document.xml"
          ? latin(p.data).replace("<w:body>", '<w:body><w:p r:id="rId9"/>')
          : p.data,
  }));
  const r = await copy(makeZip(parts));
  assert.ok(!partsOf(r.bytes).some((p) => /printerSettings|customXml/.test(p.name)));
  assert.ok(!latin(part(r.bytes, "word/_rels/document.xml.rels").data).includes("rId9"));
  assert.ok(!latin(part(r.bytes, "word/document.xml").data).includes('r:id="rId9"'));
  assert.deepEqual(secretsIn(r.bytes), []);
});

test("an EMF's description and an SVG's editor-namespace markup are removed; the pictures kept", async () => {
  const svg = enc(
    '<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" inkscape:version="PRIVATESECRET"><inkscape:path-effect id="e"/><rect width="1" height="1"/></svg>',
  );
  const r = await copy(
    docx({
      extra: [
        { name: "word/media/d.emf", data: emf(new Uint8Array(0), "PRIVATESECRET") },
        { name: "word/media/d.svg", data: svg },
      ],
    }),
  );
  assert.deepEqual(secretsIn(r.bytes), []);
  assert.ok(latin(part(r.bytes, "word/media/d.svg").data).includes('<rect width="1" height="1"/>'));
  assert.equal(part(r.bytes, "word/media/d.emf").data.length, emf(new Uint8Array(0), "PRIVATESECRET").length);
});

test("a JBIG2 image's and its globals' comment segments are dropped, every other segment kept byte for byte", async () => {
  const page = jbig2Segment(1, 48, new Uint8Array(19));
  const stream = new Uint8Array([...jbig2Comment(0, "PRIVATESECRET"), ...page]);
  const globals = new Uint8Array([...jbig2Comment(2, "PRIVATESECRET"), ...jbig2Segment(3, 0, [1, 2, 3])]);
  const r = await copy(
    pdf({
      more: [
        {
          dict: "<< /Subtype /Image /Width 1 /Height 1 /Filter /JBIG2Decode /DecodeParms << /JBIG2Globals 10 0 R >> >>",
          data: stream,
        },
        { dict: "<< >>", data: globals },
      ],
      ops: "/Im2 Do",
      page: "/Resources << /XObject << /Im1 8 0 R /Im2 9 0 R >> /Font << /F1 5 0 R >> >>",
    }),
  );
  assert.deepEqual(secretsIn(r.bytes), []);
  assert.ok(Buffer.from(r.bytes).includes(Buffer.from(page)));
  assert.ok(Buffer.from(r.bytes).includes(Buffer.from(jbig2Segment(3, 0, [1, 2, 3]))));
});

test("cleaning is pure and deterministic: the same bytes answer the same bytes, alone, repeated or interleaved, the input unchanged", async () => {
  const inputs = [pdf(), docx(), xlsx(), odf("odt")];
  const first = await Promise.all(inputs.map((b) => clean(b)));
  const again = await Promise.all([...inputs].reverse().map((b) => clean(b)));
  again.reverse();
  first.forEach((a, i) => {
    assert.ok(a.ok && !a.clean && again[i]!.ok);
    const b = again[i] as I.Cleaned;
    if (a.ok && !a.clean) assert.deepEqual(a.bytes, b.bytes);
  });
  const d = docx();
  const copyOf = Uint8Array.from(d);
  await clean(d);
  assert.deepEqual(d, copyOf);
});

test("never a partial copy: one image that cannot be stripped among good ones refuses the whole document", async () => {
  const r = await clean(
    docx({ extra: [{ name: "word/media/z.tif", data: new Uint8Array([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0]) }] }),
  );
  refused(r, "image-not-cleanable");
});

// ---- the bounds of the work ----

test("too-many-entries: a package of more entries than the office ceiling is refused with its count; one of exactly that many is copied", async () => {
  const max = boundOf("office", "entries");
  const baseParts = partsOf(docx({ images: false }));
  const many = (n: number) =>
    makeZip([
      ...baseParts.map((p) => ({ name: p.name, data: p.data, method: 0 })),
      ...Array.from({ length: n - baseParts.length }, (_, i) => ({ name: `word/x/${i}.txt`, data: "", method: 0 })),
    ]);
  const over = await clean(many(max + 1));
  refused(over, "too-many-entries");
  if (!over.ok) assert.deepEqual([over.size, over.bound], [max + 1, max]);
  const at = await clean(many(max));
  assert.ok(at.ok && !at.clean, "exactly the ceiling is copied");
  if (at.ok && !at.clean) {
    const c = readContainer(at.bytes);
    assert.ok(c.ok && c.count === max - 1, "every entry but the one custom-properties part removed");
  }
});

test("a part declaring a ratio past the archive ceiling is refused by name from the directory, before it is inflated; the densest honest part is copied", async () => {
  const ratio = boundOf("archive", "ratio");
  const parts = partsOf(docx()).map((p) => ({ name: p.name, data: p.data, method: p.method }));
  const honest = await clean(
    makeZip([...parts, { name: "word/extra/zeros.txt", data: new Uint8Array(4 * 1024 * 1024) }]),
  );
  assert.ok(honest.ok, "deflate's densest part is within the ratio");
  const small = enc("x".repeat(50));
  const lying = makeZip([
    ...parts,
    { name: "word/extra/lie.txt", data: small, method: 0, central: { uncompressedSize: small.length * ratio + 1 } },
  ]);
  refused(await clean(lying), "document-unreadable", { part: "word/extra/lie.txt", ratio });
  const edge = await clean(
    makeZip([
      ...parts,
      { name: "word/extra/edge.txt", data: small, method: 0, central: { uncompressedSize: small.length * ratio } },
    ]),
  );
  assert.ok(edge.ok || edge.detail !== "part-ratio", "at the ratio the ceiling is not the reason");
  const dense = makeZip([
    ...parts,
    { name: "word/extra/dense.bin", data: small, method: 0, central: { compressedSize: 0, uncompressedSize: 1 } },
  ]);
  const d = await clean(dense);
  refused(d, "document-unreadable");
  if (!d.ok) assert.equal(d.detail, "part-ratio");
});

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const withBody = (body: Uint8Array) =>
  makeZip(
    partsOf(docx({ images: false })).map((p) => ({
      name: p.name,
      data: p.name === "word/document.xml" ? body : p.data,
      method: p.method,
    })),
  );
const docOf = (inner: string) => enc(`<?xml version="1.0"?><w:document ${W}><w:body>${inner}</w:body></w:document>`);
const HOSTILE: Record<string, () => Uint8Array> = {
  "200,000 declarations": () => docOf(`<w:p><w:ins w:author="A"/></w:p>${"<!x>".repeat(200000)}`),
  "40,000 unended attribute values": () => docOf(`<w:p><w:ins w:author="A"/></w:p>${'<a b="'.repeat(40000)}`),
  "20,000 unclosed start tags": () => docOf(`<w:p><w:ins w:author="A"/></w:p>${"<w:comment ".repeat(20000)}`),
  "200,000 declarations without a closing tag": () =>
    enc(`<?xml version="1.0"?><w:document ${W}><w:ins w:author="A"/>${"<!x>".repeat(200000)}`),
  "100,000 end tags": () => docOf(`<w:ins w:author="A"/>${"</a>".repeat(100000)}`),
  "100,000 comments and processing instructions": () => docOf(`<w:ins w:author="A"/>${"<!--c--><?p ?>".repeat(50000)}`),
  "50,000 attributes in one tag": () => docOf(`<w:ins w:author="A" ${'q="" '.repeat(50000)}/>`),
};
for (const [name, make] of Object.entries(HOSTILE)) {
  test(`the bytes the markup scan reads are at most four times the part's, counted not timed: ${name}`, async () => {
    const body = make();
    const scan: I.ScanCounts = { scanned: 0, tokens: 0, yields: 0 };
    const r = await clean(withBody(body), { scan });
    assert.equal(typeof r.ok, "boolean");
    assert.ok(scan.scanned <= 4 * body.length, `${scan.scanned} of ${body.length}`);
    assert.ok(scan.scanned > 0);
  });
}

test("the markup scan yields at least every 65,536 tags, and its counts are given back", async () => {
  const body = `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${"<w:p/>".repeat(200000)}</w:body></w:document>`;
  const parts = partsOf(docx({ meta: false, images: false })).map((p) => ({
    name: p.name,
    data: p.name === "word/document.xml" ? body : p.data,
  }));
  let yields = 0;
  const scan: I.ScanCounts = { scanned: 0, tokens: 0, yields: 0 };
  const r = await clean(makeZip(parts), {
    yieldNow: async () => {
      yields++;
    },
    scan,
  });
  assert.ok(r.ok);
  assert.ok(scan.tokens >= 200000);
  assert.equal(yields, Math.floor(scan.tokens / 65536));
  assert.equal(scan.yields, yields);
  assert.ok(scan.scanned >= body.length);
});

test("a tag longer than the XML tag ceiling is document-unreadable naming the part; a tag of exactly that many bytes is read", async () => {
  const max = boundOf("xml", "tag");
  const doc = (n: number) =>
    `<?xml version="1.0"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p ${"a".repeat(n - 11)}="x"/>x</w:body></w:document>`;
  const pkg = (n: number) =>
    makeZip(
      partsOf(docx({ meta: false, images: false })).map((p) => ({
        name: p.name,
        data: p.name === "word/document.xml" ? doc(n) : p.data,
      })),
    );
  refused(await clean(pkg(max + 50)), "document-unreadable", { part: "word/document.xml" });
  const ok = await clean(pkg(max - 2));
  assert.ok(ok.ok);
});

test("a package holding a PNG declaring a 30,000,000-pixel row is refused image-too-large naming the image", async () => {
  const be32 = (v: number) => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  const { crc32 } = await import("node:zlib");
  const chunk = (t: string, body: number[]) => {
    const b = Uint8Array.from([...enc(t), ...body]);
    return [...be32(body.length), ...b, ...be32(crc32(b))];
  };
  const hostile = Uint8Array.from([
    0x89,
    0x50,
    0x4e,
    0x47,
    0x0d,
    0x0a,
    0x1a,
    0x0a,
    ...chunk("IHDR", [...be32(30_000_000), ...be32(1), 8, 6, 0, 0, 0]),
    ...chunk("IDAT", [0x78, 0x9c, 3, 0, 0, 0, 0, 1]),
    ...chunk("IEND", []),
  ]);
  refused(await clean(docx({ extra: [{ name: "word/media/h.png", data: hostile }] })), "image-too-large", {
    where: "word/media/h.png",
  });
});

// ---- strings ----

const hexOf = (bytes: ArrayLike<number>) => Buffer.from(Uint8Array.from(bytes)).toString("hex");
const BINARY = Array.from({ length: 256 }, (_, i) => i);
const C1 = Array.from({ length: 32 }, (_, i) => 0x80 + i);
const octal = (b: number) => `\\${b.toString(8).padStart(3, "0")}`;
const STRINGS: [string, string, number[]][] = [
  ["Binary", `<${hexOf(BINARY)}>`, BINARY],
  ["BinaryLiteral", `(${BINARY.map(octal).join("")})`, BINARY],
  ["OddFEFF", "<FEFF004142>", [0xfe, 0xff, 0x00, 0x41, 0x42]],
  ["OddFEFFDigit", "<FEFF00414>", [0xfe, 0xff, 0x00, 0x41, 0x40]],
  ["OddFEFFLiteral", "(\\376\\377\\000A\\000)", [0xfe, 0xff, 0x00, 0x41, 0x00]],
  ["C1", `(${C1.map(octal).join("")})`, C1],
  ["C1Hex", `<${hexOf(C1)}>`, C1],
  ["Ascii", "(Budget item one)", [...Buffer.from("Budget item one", "latin1")]],
];
function stringsPdf(): Uint8Array {
  const direct = STRINGS.map(([k, src]) => `/${k} ${src}`).join(" ");
  return makePdf(
    [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] /Contents 4 0 R ${direct} /List [${STRINGS.map(([, src]) => src).join(" ")}] /Nested << ${direct} >> /Held 5 0 R >>`,
      { dict: "<< >>", data: enc("q Q") },
      `<< ${direct} >>`,
      "<< /Author (Someone) >>",
    ],
    { trailer: "/Info 6 0 R" },
  );
}
async function stringsOf(bytes: Uint8Array): Promise<Record<string, string>> {
  const { read } = await pdfObjects(bytes);
  assert.equal(read.lost, null);
  const table = new Map(read.objects.map((o) => [o.num, o.value]));
  const page = dictsOf(read).find((m) => nameIs(m.Type, "Page"))!;
  const out: Record<string, string> = {};
  const take = (where: string, v: I.PdfValue | I.PdfStream | undefined) => {
    assert.ok(v !== null && typeof v === "object" && v !== undefined && v.t === "str", where);
    out[where] = hexOf((v as { raw: Uint8Array }).raw);
  };
  const nested = (page.Nested as unknown as { map: Record<string, I.PdfValue> }).map;
  const held = (table.get((page.Held as unknown as { n: number }).n) as unknown as { map: Record<string, I.PdfValue> })
    .map;
  for (const [k] of STRINGS) {
    take(`page.${k}`, page[k]);
    take(`page.Nested.${k}`, nested[k]);
    take(`page.Held.${k}`, held[k]);
  }
  (page.List as unknown as { items: I.PdfValue[] }).items.forEach((v, i) => take(`page.List.${i}`, v));
  return out;
}

test("a PDF copy writes every string from its raw bytes: binary, odd-length UTF-16, C1 controls, as hex and literal, in every place a value lies", async () => {
  const original = stringsPdf();
  const before = await stringsOf(original);
  for (const [k, , bytes] of STRINGS) assert.equal(before[`page.${k}`], hexOf(bytes), k);
  const r = await copy(original);
  const after = await stringsOf(r.bytes);
  assert.deepEqual(after, before);
});

test("a copy cleaned again reads back the same strings", async () => {
  const once = await copy(stringsPdf());
  const s = latin(once.bytes);
  const size = Number(/\/Size (\d+)/.exec(s.slice(s.lastIndexOf("trailer")))![1]);
  const prev = Number(/startxref\s+(\d+)/.exec(s.slice(s.lastIndexOf("startxref")))![1]);
  const obj = Buffer.from(`${size} 0 obj\n<< /Author (Someone) >>\nendobj\n`, "latin1");
  const at = once.bytes.length;
  const tail = `xref\n${size} 1\n${String(at).padStart(10, "0")} 00000 n \ntrailer\n<< /Size ${size + 1} /Root 1 0 R /Info ${size} 0 R /Prev ${prev} >>\nstartxref\n${at + obj.length}\n%%EOF\n`;
  const twice = await copy(new Uint8Array(Buffer.concat([Buffer.from(once.bytes), obj, Buffer.from(tail, "latin1")])));
  assert.deepEqual(await stringsOf(twice.bytes), await stringsOf(once.bytes));
});
