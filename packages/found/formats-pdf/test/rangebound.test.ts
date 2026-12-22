// A range carries what the whole reading stores of the document, and the union of ranges equals the whole.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdfRange, readPdf, readPdfRange } from "./support/contract.ts";

import { doc, flate, indexed, notesOf } from "./support/pdf.ts";

const T = (s: any) => `BT /F1 12 Tf 40 700 Td (${s}) Tj ET`;
const IMG = "/Type /XObject /Subtype /Image /Width 2 /Height 2 /ColorSpace /DeviceGray /BitsPerComponent 8";
const withImage = (text: any, rect: any) => ({
  content: `${T(text)} q ${rect.join(" ")} cm /Im1 Do Q`,
  resources: "/Font << /F1 10 0 R /F2 12 0 R >> /XObject << /Im1 300 0 R >>",
});
const file = () =>
  doc(
    [
      withImage("alpha page", [200, 0, 0, 200, 10, 10]),
      { content: T("beta page") },
      withImage("gamma page here", [100, 0, 0, 100, 0, 0]),
      { content: T("delta") },
      { content: T("epsilon words more") },
    ],
    {
      objs: { 300: { dict: IMG, data: "\x00\x01\x02\x03" }, 91: "<< /Title (Range Title) >>" },
      trailer: "trailer\n<< /Root 1 0 R /Info 91 0 R >>\n",
    },
  );

test("every range answer carries the document's metadata and page boxes, the images placed on its pages, and its glyph and word counts, beside text", async () => {
  const bytes = file();
  const whole = await readPdf(bytes);
  const r = await readPdfRange(bytes, { from: 1, count: 3 });
  assert.deepEqual(r.metadata, whole.metadata);
  assert.equal(r.metadata.title, "Range Title");
  assert.deepEqual(r.pageBoxes, whole.pageBoxes, "the boxes of the whole document, whichever pages the range is");
  assert.deepEqual(
    r.images,
    whole.images.filter((im: any) => im.page >= 1 && im.page < 4),
  );
  assert.equal(r.images.length, 1);
  assert.equal(r.images[0].page, 2);
  assert.equal(r.textGlyphs, "beta pagegamma page heredelta".replace(/\s/g, "").length);
  assert.equal(r.wordsTotal, 2 + 3 + 1);
  assert.ok(!("metadata" in r.text) && !("images" in r.text), "in their own members and not inside text");
});

test("every range says who made the text layer, as the whole reading does, on a range of no pages and an encrypted file too", async () => {
  const made = (info: string, encrypted = false) =>
    doc([{ content: T("one") }, { content: T("two") }], {
      objs: { 91: info, ...(encrypted ? { 90: "<< /Filter /Standard /V 1 /R 2 >>" } : {}) },
      trailer: `trailer\n<< /Root 1 0 R /Info 91 0 R ${encrypted ? "/Encrypt 90 0 R " : ""}>>\n`,
    });
  const cases: [string, Uint8Array, string | null, string | null][] = [
    ["ocr", made("<< /Producer (Tesseract 5.3) >>"), "tesseract", null],
    ["another writer", made("<< /Producer (Writer 2) >>"), null, "no-ocr-marker-in-producer-metadata"],
    ["nothing stated", made("<< >>"), null, "no-producer-metadata"],
    ["encrypted", made("<< /Producer (Tesseract 5.3) >>", true), null, "encrypted"],
  ];
  for (const [name, bytes, marker, why] of cases) {
    const whole = (await readPdf(bytes)).text.producer;
    assert.deepEqual([whole.ocr?.marker ?? null, whole.why], [marker, why], name);
    const open = await openPdfRange(bytes);
    for (const from of [0, 1, 9]) {
      assert.deepEqual((await open.range({ from, count: 1 })).producer, whole, `${name}, opened, from ${from}`);
      assert.deepEqual((await readPdfRange(bytes, { from, count: 1 })).producer, whole, `${name}, from ${from}`);
    }
  }
});

test("an information string longer than the reader reads is not stated, whole or by ranges, and the title says so", async () => {
  const info = (n: number) =>
    doc([{ content: T("one") }], {
      objs: { 91: `<< /Producer (Tesseract ${"x".repeat(n - 10)}) /Title (${"y".repeat(n)}) >>` },
      trailer: "trailer\n<< /Root 1 0 R /Info 91 0 R >>\n",
    });
  const kept = await readPdfRange(info(8192), { from: 0, count: 1 });
  assert.equal(kept.producer.ocr.engine.length, 8192);
  assert.equal(kept.metadata.title.length, 8192);
  const long = info(8193);
  const whole = await readPdf(long);
  for (const [producer, r] of [
    [whole.text.producer, whole],
    ...[await readPdfRange(long, { from: 0, count: 1 })].map((x: any) => [x.producer, x]),
  ] as [any, any][]) {
    assert.deepEqual(producer, {
      producer: null,
      creator: null,
      determination: "undetermined",
      ocr: null,
      why: "info-unreadable",
    });
    assert.deepEqual(r.metadata, { source: "/Info" });
    assert.ok(notesOf(r).includes("title-undecodable"));
  }
});

test("an /Info, or a producer in it, that is there and cannot be read is info-unreadable; one the file does not have names no producer", async () => {
  const made = (objs: any, info = "91 0 R") =>
    doc([{ content: T("one") }], { objs, trailer: `trailer\n<< /Root 1 0 R /Info ${info} >>\n` });
  const junk = `(${"j".repeat(4 * 1024 * 1024 + 64)})`;
  const objs = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [] /Count 0 >>",
    91: `<< /Producer (Tesseract) /Junk ${junk} >>`,
  };
  const cases: [string, Uint8Array, string][] = [
    ["over the object ceiling", made({ 91: objs[91] }), "info-unreadable"],
    [
      "over it in an object stream",
      indexed(objs, { xref: "stream", packed: [1, 2, 91], trailer: "/Root 1 0 R /Info 91 0 R" }),
      "info-unreadable",
    ],
    [
      "in an object stream that does not decode",
      made({ 92: { dict: "/Type /ObjStm /N 1 /First 5 /Filter /FlateDecode", data: "not deflate" } }),
      "info-unreadable",
    ],
    ["not a dictionary", made({ 91: "[ /Producer (Tesseract) ]" }), "info-unreadable"],
    ["not a reference", made({}, "<< /Producer (Tesseract) >>"), "info-unreadable"],
    ["a producer over the ceiling", made({ 91: "<< /Producer 92 0 R >>", 92: junk }), "info-unreadable"],
    ["an object the file does not have", made({}), "no-producer-metadata"],
  ];
  for (const [name, bytes, why] of cases) {
    const { producer } = await readPdfRange(bytes, { from: 0, count: 1 });
    assert.deepEqual([producer.why, producer.producer, producer.ocr], [why, null, null], name);
  }
});

test("the union of a document's ranges equals the whole reading's metadata, page boxes, images and counts, for any partition", async () => {
  const bytes = file();
  const whole = await readPdf(bytes);
  const open = await openPdfRange(bytes);
  for (const n of [1, 2, 5]) {
    const images = [];
    let glyphs = 0,
      words: any = 0,
      first = null;
    for (let from = 0; from < 5; from += n) {
      const r = await open.range({ from, count: n });
      first ??= r;
      assert.deepEqual(r.metadata, whole.metadata);
      assert.deepEqual(r.pageBoxes, whole.pageBoxes);
      images.push(...r.images);
      glyphs += r.textGlyphs;
      words += r.wordsTotal;
    }
    assert.deepEqual(images, whole.images, `partition ${n}`);
    assert.equal(
      glyphs,
      whole.text.pages.reduce((a: any, p: any) => a + p.text.replace(/\s/g, "").length, 0),
    );
    assert.equal(
      words,
      whole.text.pages.reduce((a: any, p: any) => a + p.text.split(/\s+/).filter(Boolean).length, 0),
    );
  }
  /* a range that cannot walk a page's images says so and the list is null, never partial */
  const noImgs = doc([{ content: T("a") + " /Missing Do" }], {});
  const r = await readPdfRange(noImgs, { from: 0, count: 1 });
  assert.equal(r.images, null);
  assert.equal(r.imagesWhy.code, "xobject-unresolvable");
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("a document's links come with the pages that make them, the files attached to the whole with the first page, and together are the whole reading's", async () => {
  const link = (action: string) => `<< /Type /Annot /Subtype /Link /Rect [30 690 200 720] ${action} >>`;
  const bytes = doc(
    [
      { content: T("alpha"), extra: "/Annots [30 0 R 31 0 R]" },
      { content: T("beta") },
      { content: T("gamma"), extra: "/Annots [32 0 R 33 0 R]" },
    ],
    {
      objs: {
        1: "<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [(kept.txt) 41 0 R] >> >> >>",
        30: link("/A << /S /URI /URI (https://example.org/) >>"),
        31: link("/Dest [104 0 R /Fit]"),
        32: link("/A << /S /Launch >>"),
        33: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /Contents (note.txt) /FS 41 0 R >>",
        40: { dict: "/Type /EmbeddedFile", data: "kept" },
        41: "<< /Type /Filespec /F (kept.txt) /EF << /F 40 0 R >> >>",
      },
    },
  );
  const whole = await readPdf(bytes);
  assert.deepEqual(
    whole.links.map((l: any) => [l.partition, l.source?.page ?? null]),
    [
      ["deferred", 0],
      ["anchor", 0],
      ["undetermined", 2],
      ["intra", 2],
      ["intra", null],
    ],
  );
  assert.equal(whole.links[0].anchor.text, "alpha");
  const open = await openPdfRange(bytes);
  const inOrder = (links: any[]) => [...links.filter((l) => l.source), ...links.filter((l) => !l.source)];
  for (const n of [1, 2, 3]) {
    const links: any[] = [];
    for (let from = 0; from < 3; from += n) links.push(...(await open.range({ from, count: n })).links);
    assert.deepEqual(inOrder(links), whole.links, `partition ${n}`);
  }
  assert.deepEqual((await open.range({ from: 1, count: 1 })).links, []);
  assert.deepEqual((await open.range({ from: 0, count: 0 })).links, [], "a range of no pages gives none twice");
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("very many links end a range before the page that would pass what one lists, and one page of more is read whole", async () => {
  const annots = (n: number) => `/Annots [${"30 0 R ".repeat(n)}]`;
  const objs = {
    30: "<< /Type /Annot /Subtype /Link /Rect [30 690 200 720] /A << /S /URI /URI (https://example.org/) >> >>",
  };
  const bytes = doc(
    [
      { content: T("one"), extra: annots(40_000) },
      { content: T("two"), extra: annots(25_536) },
      { content: T("three"), extra: annots(1) },
      { content: T("four"), extra: annots(70_000) },
      { content: T("five") },
    ],
    { objs },
  );
  const open = await openPdfRange(bytes);
  const got: [number, number][] = [];
  for (let from = 0; from < 5; ) {
    const r = await open.range({ from });
    got.push([r.count, r.links.length]);
    from += r.count;
  }
  assert.deepEqual(got, [
    [2, 65_536],
    [1, 1],
    [2, 70_000],
  ]);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("the files attached to the whole count as links of its first page, so they end its range sooner", async () => {
  const page = (text: string, n: number) => ({ content: T(text), extra: `/Annots [${"30 0 R ".repeat(n)}]` });
  const open = await openPdfRange(
    doc([page("one", 1), page("two", 35_535), page("three", 1)], {
      objs: {
        1: `<< /Type /Catalog /Pages 2 0 R /Names << /EmbeddedFiles << /Names [${"(a) 41 0 R ".repeat(30_000)}] >> >> >>`,
        30: "<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /URI /URI (https://example.org/) >> >>",
        40: { dict: "/Type /EmbeddedFile", data: "kept" },
        41: "<< /Type /Filespec /F (kept.txt) /EF << /F 40 0 R >> >>",
      },
    }),
  );
  const got: [number, number][] = [];
  for (let from = 0; from < 3; ) {
    const r = await open.range({ from });
    got.push([r.count, r.links.length]);
    from += r.count;
  }
  assert.deepEqual(got, [
    [2, 65_536],
    [1, 1],
  ]);
});

test("maxBytes is judged against each page's own decoded size: a heavy page among light ones is a range of its own", async () => {
  const unit = T("w") + "\n";
  const heavy = flate(unit.repeat(2000)); // about 2000 * 33 decoded bytes
  const pages = [
    { content: T("light one") },
    { content: T("light two") },
    { content: { dict: "/Filter /FlateDecode", data: heavy } },
    { content: T("light four") },
    { content: T("light five") },
  ];
  const bytes = doc(pages);
  const decoded = unit.length * 2000;
  const open = await openPdfRange(bytes);
  const maxBytes = 200;
  const counts = [];
  const seen = [];
  for (let from = 0; from < 5; ) {
    const r = await open.range({ from, count: 5, maxBytes });
    counts.push(r.count);
    seen.push(...r.text.pages.map((p: any) => p.page));
    from += r.count;
  }
  assert.deepEqual(
    counts,
    [2, 1, 2],
    `light pages together, the heavy one alone (${decoded} decoded bytes against ${maxBytes})`,
  );
  assert.deepEqual(seen, [0, 1, 2, 3, 4]);
  /* the same through readPdfRange, which opens the file each call */
  assert.deepEqual(
    [
      (await readPdfRange(bytes, { from: 0, count: 5, maxBytes })).count,
      (await readPdfRange(bytes, { from: 2, count: 5, maxBytes })).count,
    ],
    [2, 1],
  );
  /* the answer of every range is what the unbounded reading gives those pages */
  const whole = await readPdf(bytes);
  assert.deepEqual((await open.range({ from: 2, count: 1, maxBytes })).text.pages, whole.text.pages.slice(2, 3));
});
