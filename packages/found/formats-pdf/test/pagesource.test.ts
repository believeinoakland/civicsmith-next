// One page cut from a range source as a PDF of its own: it reads as the same page of the whole file, the bytes read
// are the page's and not the file's, and anything irregular is a fallback with its reason, never a throw.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { PdfRangeSource } from "../contract.ts";
import { hostile, pageSource, readPdf } from "./support/contract.ts";
import { bytesOf, indexed } from "./support/pdf.ts";

/** A file of `pages` pages written as `structure` says (a classic table, a cross-reference stream, or the page
 *  dictionaries packed in object streams): text pages in two fonts (one composite, with its own map) and, every third
 *  page, a scanned page painting an image of `scanBytes` incompressible bytes. */
function pagesFile(structure: any, pages: any, { scanBytes = 64, every = 3 }: any = {}) {
  const objs: any = {
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    10: `<< /Type /Font /Subtype /TrueType /BaseFont /Plain /FirstChar 32 /Widths [${Array(95).fill(500).join(" ")}] /ToUnicode 11 0 R >>`,
    11: { data: "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange" },
    12: "<< /Type /Font /Subtype /Type0 /BaseFont /Wide /Encoding /Identity-H /DescendantFonts [14 0 R] /ToUnicode 13 0 R >>",
    13: {
      data: "1 begincodespacerange <0000> <FFFF> endcodespacerange 1 beginbfrange <0020> <007E> <0020> endbfrange",
    },
    14: "<< /Type /Font /Subtype /CIDFontType2 /BaseFont /Wide /DW 600 >>",
  };
  const kids = [],
    packedNums = [];
  let seed = 9;
  for (let i = 0; i < pages; i++) {
    const pn = 100 + 3 * i;
    kids.push(`${pn} 0 R`);
    packedNums.push(pn);
    if (i % every === every - 1) {
      const data = Buffer.alloc(scanBytes);
      for (let k = 0; k < scanBytes; k++) {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        data[k] = seed & 0xff;
      }
      objs[pn + 2] = {
        dict: `/Type /XObject /Subtype /Image /Width ${scanBytes} /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8`,
        data: new Uint8Array(data),
      };
      objs[pn] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Im ${pn + 2} 0 R >> >> /Contents ${pn + 1} 0 R >>`;
      objs[pn + 1] = { data: "q 612 0 0 792 0 0 cm /Im Do Q" };
    } else {
      const wide = Buffer.from(`page ${i + 1} in the wide font`, "latin1").reduce(
        (h, c) => h + c.toString(16).padStart(4, "0"),
        "",
      );
      objs[pn] =
        `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 10 0 R /F2 12 0 R >> >> /Contents ${pn + 1} 0 R >>`;
      objs[pn + 1] = {
        data: `BT /F1 12 Tf 40 700 Td (Page ${i + 1} of the file reads its own words.) Tj /F2 10 Tf 0 -14 Td <${wide}> Tj ET`,
      };
    }
  }
  objs[2] = `<< /Type /Pages /Kids [${kids.join(" ")}] /Count ${pages} >>`;
  if (structure === "classic") return indexed(objs, { xref: "table" });
  if (structure === "xref-stream") return indexed(objs, { xref: "stream" });
  return indexed(objs, { xref: "stream", packed: [[1, 2, 10, 12, 14], packedNums] });
}

/** A counted source over `file`. */
function sourceOf(file: any) {
  const s = {
    size: file.length,
    read: 0,
    calls: 0,
    readRange: async (offset: any, length: any) => {
      s.calls++;
      const b = file.slice(offset, offset + length);
      s.read += b.length;
      return b;
    },
  };
  return s;
}
const placement = (i: any) => ({
  mime: i.mime,
  name: i.name,
  width: i.width,
  height: i.height,
  filters: i.filters,
  rect: i.rect,
  inline: i.inline,
  axisAligned: i.axisAligned,
});

/** What a reader finds of page `i` of the whole file and of the page's own file: equal, but for the page number. */
async function same(whole: any, one: any, i: any, label: any) {
  assert.equal(one.pages, 1, `${label}: one page`);
  assert.equal(one.text.pages[0].text, whole.text.pages[i].text, `${label}: the page's text`);
  assert.deepEqual(
    one.text.pages[0].undetermined.map((u: any) => ({ ...u, page: 0 })),
    whole.text.pages[i].undetermined.map((u: any) => ({ ...u, page: 0 })),
    `${label}: the markers`,
  );
  assert.deepEqual(
    (one.images ?? []).map(placement),
    (whole.images ?? []).filter((m: any) => m.page === i).map(placement),
    `${label}: the images placed`,
  );
  assert.deepEqual(
    one.pageBoxes.boxes[one.pageBoxes.ofPage[0]],
    whole.pageBoxes.boxes[whole.pageBoxes.ofPage[i]],
    `${label}: the page box`,
  );
}

test("the page's own PDF reads as the same page of the whole file: first, middle and last page, every structure", async () => {
  for (const structure of ["classic", "xref-stream", "object-streams"]) {
    const file = pagesFile(structure, 40);
    const whole = await readPdf(file);
    assert.equal(whole.pages, 40);
    for (const i of [0, 1, 19, 38, 39]) {
      const got = await pageSource(sourceOf(file), i);
      assert.equal(got.ok, true, `${structure} page ${i}: ${JSON.stringify(got)}`);
      assert.equal(got.pages, 40, "the document's page count");
      assert.ok(got.bytes instanceof Uint8Array);
      await same(whole, await readPdf(got.bytes), i, `${structure} page ${i}`);
    }
  }
});

test("every font reads the same (a simple font with its map, a Type0 font with its ToUnicode map)", async () => {
  const file = pagesFile("object-streams", 8, { every: 1000 });
  const whole = await readPdf(file);
  for (let i = 0; i < 8; i++) {
    const got = await pageSource(sourceOf(file), i);
    assert.equal(got.ok, true);
    const one = await readPdf(got.bytes);
    assert.ok(
      one.text.pages[0].text.length > 20 || one.text.pages[0].undetermined.length > 0,
      `page ${i} reads as something, text or stated markers`,
    );
    await same(whole, one, i, `page ${i}`);
  }
});

test("the bytes read are the page's, not the file's: a scanned file of 120 pages, page 60 and the last", async () => {
  const file = pagesFile("xref-stream", 120, { every: 1, scanBytes: 4000 });
  assert.ok(file.length > 200_000, `the file is ${file.length} bytes`);
  for (const i of [3, 60, 119]) {
    const src = sourceOf(file);
    const got = await pageSource(src, i);
    assert.equal(got.ok, true);
    /* the cross-reference data, the path to the page, the page: a bound proportional to the page and a fixed part for the chain */
    assert.ok(
      src.read <= got.bytes.length * 2 + 24 * 1024,
      `page ${i}: read ${src.read} bytes for a page of ${got.bytes.length}`,
    );
    assert.ok(src.read < file.length / 8, `page ${i}: read ${src.read} of ${file.length}`);
  }
});

// A document whose page attributes are inherited from the tree, three levels deep, with leaves that state no /Type
const TREE = {
  1: "<< /Type /Catalog /Pages 2 0 R >>",
  2: "<< /Type /Pages /Kids [3 0 R 4 0 R 8 0 R] /Count 5 /MediaBox [0 0 300 400] /Rotate 90 /Resources << /Font << /F1 20 0 R >> >> >>",
  3: "<< /Type /Page /Parent 2 0 R /Contents 30 0 R >>",
  4: "<< /Type /Pages /Parent 2 0 R /Kids [5 0 R 6 0 R] /Count 2 /MediaBox [0 0 500 600] >>",
  5: "<< /Parent 4 0 R /Contents 31 0 R >>",
  6: "<< /Type /Page /Parent 4 0 R /Rotate 270 /Contents 32 0 R /Annots [40 0 R] >>",
  8: "<< /Type /Pages /Parent 2 0 R /Kids [9 0 R 10 0 R] /Count 2 /Resources << /Font << /F1 21 0 R >> >> >>",
  9: "<< /Type /Page /Parent 8 0 R /Contents 33 0 R /MediaBox [10 20 210 320] >>",
  10: "<< /Parent 8 0 R /Contents 34 0 R /MediaBox [0 0 100 100] /Resources << /Font << /F1 20 0 R >> >> >>",
  20: "<< /Type /Font /Subtype /TrueType /BaseFont /Plain /ToUnicode 22 0 R >>",
  21: "<< /Type /Font /Subtype /TrueType /BaseFont /Serif /ToUnicode 22 0 R >>",
  22: {
    dict: "",
    data: "/CIDInit /ProcSet findresource begin 1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange end",
  },
  30: { dict: "", data: "BT /F1 12 Tf 10 100 Td (first page text) Tj ET" },
  31: { dict: "", data: "BT /F1 12 Tf 10 100 Td (second page text) Tj ET" },
  32: { dict: "", data: "BT /F1 12 Tf 10 100 Td (third page text) Tj ET" },
  33: { dict: "", data: "BT /F1 12 Tf 10 100 Td (fourth page text) Tj ET" },
  34: { dict: "", data: "BT /F1 12 Tf 10 100 Td (fifth page text) Tj ET" },
  40: "<< /Type /Annot /Subtype /Link /Rect [0 0 10 10] /Dest [10 0 R /Fit] >>",
};
const treeFile = (kind: any = {}) => indexed(TREE, kind);

test("MediaBox, Rotate and Resources are inherited into the page's own dictionary, nearest first, through a nested tree and /Count skips", async () => {
  const expect: any[] = [
    { text: "first page text", box: [0, 0, 300, 400], rotate: 90 },
    { text: "second page text", box: [0, 0, 500, 600], rotate: 90 },
    { text: "third page text", box: [0, 0, 500, 600], rotate: 270 },
    { text: "fourth page text", box: [10, 20, 210, 320], rotate: 90 },
    { text: "fifth page text", box: [0, 0, 100, 100], rotate: 90 },
  ];
  for (const kind of [{}, { xref: "stream" }, { xref: "stream", packed: [1, 2, 3, 4, 5, 6, 8, 9, 10, 20, 21, 40] }]) {
    const file = treeFile(kind);
    const whole = await readPdf(file);
    assert.equal(whole.pages, 5);
    for (let i = 0; i < 5; i++) {
      const got = await pageSource(sourceOf(file), i);
      assert.equal(got.ok, true, `page ${i}: ${JSON.stringify(got)}`);
      assert.equal(got.pages, 5);
      const one = await readPdf(got.bytes);
      assert.equal(one.text.pages[0].text, expect[i].text);
      assert.deepEqual(one.pageBoxes.boxes[0].mediaBox, expect[i].box, `page ${i} box`);
      assert.equal(one.pageBoxes.boxes[0].rotate, expect[i].rotate, `page ${i} rotate`);
      await same(whole, one, i, `page ${i}`);
    }
  }
  /* the page's file holds that page alone: not the tree, not its neighbours' text, not the annotation's destination */
  const one = Buffer.from((await pageSource(sourceOf(treeFile()), 2)).bytes).toString("latin1");
  assert.ok(!/second page|fourth page|\/Kids\s*\[[^\]]*[4-9] 0 R/.test(one));
  assert.equal((one.match(/\/Type\s*\/Page(?![a-z])/g) ?? []).length, 1);
  assert.ok(!/\/Annots/.test(one));
});

test("an index outside the document, a source that is not one and a file that is not a PDF answer fallback with a reason and never throw", async () => {
  const file = treeFile();
  const fb = (got: any, label: any, why: string) => {
    assert.equal(got.ok, false, label);
    assert.equal(got.fallback, true, label);
    assert.equal(got.why, why, label);
    assert.equal(got.bytes, undefined, label);
  };
  for (const i of [-1, 5, 6, 1e9, 1.5, NaN, Infinity, "0", null, undefined, {}])
    fb(await pageSource(sourceOf(file), hostile<number>(i)), `index ${String(i)}`, "page-out-of-range");
  for (const s of [
    null,
    undefined,
    0,
    "x",
    {},
    { size: 10 },
    { readRange() {} },
    { size: 0, readRange: async () => new Uint8Array(0) },
    { size: -4, readRange: async () => new Uint8Array(0) },
  ])
    fb(await pageSource(hostile<PdfRangeSource>(s), 0), `source ${JSON.stringify(s)}`, "no-source");
  fb(
    await pageSource(
      sourceOf(bytesOf("hello, not a pdf at all, but long enough to be read in one range ".repeat(80))),
      0,
    ),
    "not a PDF",
    "not-a-pdf",
  );
});

test("a source whose reads fail or answer something else is a fallback, never a throw", async () => {
  const file = treeFile();
  const bad = [
    {
      size: file.length,
      readRange: async () => {
        throw new Error("store down");
      },
    },
    {
      size: file.length,
      readRange: () => {
        throw new Error("sync");
      },
    },
    { size: file.length, readRange: async () => ({ ok: false, reason: "NOT_HELD" }) }, // fixtures-own: input a source's refusal, a literal handed to pageSource
    { size: file.length, readRange: async () => undefined },
    { size: file.length, readRange: async () => "text" },
    { size: file.length, readRange: async () => new Uint8Array(0) },
    { size: file.length, readRange: async (o: any, l: any) => file.slice(o, o + l).fill(0x20) },
  ];
  for (const s of bad) {
    const got = await pageSource(hostile<PdfRangeSource>(s), 0);
    assert.equal(got.ok, false);
    assert.equal(got.fallback, true);
  }
});

test("no usable cross-reference, a trailer with /Encrypt, a damaged object, a lying length, a lying count and a tree in a loop each answer fallback", async () => {
  const fb = async (file: any, label: any, why: string) => {
    const got = await pageSource(sourceOf(file), 0);
    assert.equal(got.ok, false, label);
    assert.equal(got.fallback, true, label);
    assert.equal(got.why, why, label);
    return got;
  };
  const text = (f: any): any => Buffer.from(f).toString("latin1");
  const replace = (f: any, a: any, b: any) => {
    const t = text(f);
    assert.ok(t.includes(a), `${a} is in the file`);
    return bytesOf(t.replace(a, b));
  };
  const file = treeFile();
  /* no startxref, a startxref that points nowhere, one that points into an object, a cut file */
  await fb(replace(file, "startxref", "startxrff"), "no startxref", "no-startxref");
  await fb(
    replace(file, /startxref\n\d+/.exec(text(file))![0], "startxref\n99999999"),
    "startxref past the end",
    "no-startxref",
  );
  await fb(
    replace(file, /startxref\n\d+/.exec(text(file))![0], "startxref\n20"),
    "startxref into an object",
    "object-not-at-offset",
  );
  await fb(file.slice(0, Math.floor(file.length * 0.6)), "a file cut at 60 percent", "no-startxref");
  await fb(
    bytesOf(
      "%PDF-1.7\n" +
        text(file)
          .slice(9)
          .replace(/xref\n/g, "xrof\n"),
    ),
    "no table",
    "no-startxref",
  );
  /* /Encrypt in the trailer, direct and by reference, in a table and in a cross-reference stream */
  await fb(
    indexed(TREE, { trailer: "/Root 1 0 R /Encrypt << /Filter /Standard /R 3 /V 2 /O (x) /U (y) /P -4 >>" }),
    "direct /Encrypt, table",
    "encrypted",
  );
  await fb(
    indexed(
      { ...TREE, 50: "<< /Filter /Standard /R 3 /V 2 /O (x) /U (y) /P -4 >>" },
      { trailer: "/Root 1 0 R /Encrypt 50 0 R", xref: "stream" },
    ),
    "indirect /Encrypt, stream",
    "encrypted",
  );
  /* the page's object does not open where the table says it does (its header names another number) */
  await fb(replace(file, "3 0 obj", "7 0 obj"), "an object whose header is not its number", "object-not-at-offset");
  /* a content stream whose /Length is not where endstream follows */
  const len = TREE[30].data.length;
  await fb(replace(file, `/Length ${len}`, `/Length ${len - 9}`), "a lying /Length", "stream-length");
  /* a count that does not reach the page; a tree that points back at its parent */
  await fb(
    indexed({
      ...TREE,
      2: TREE[2].replace("/Kids [3 0 R 4 0 R 8 0 R] /Count 5", "/Kids [3 0 R 4 0 R 8 0 R] /Count 0"),
    }),
    "/Count 0",
    "page-out-of-range",
  );
  await fb(
    indexed({ ...TREE, 3: "<< /Type /Pages /Parent 2 0 R /Kids [2 0 R] /Count 1 >>" }),
    "a tree in a loop",
    "page-tree-count",
  );
  await fb(
    indexed({
      ...TREE,
      2: TREE[2].replace("/MediaBox [0 0 300 400] ", ""),
      3: "<< /Type /Page /Parent 2 0 R /Contents 30 0 R >>",
    }),
    "no MediaBox anywhere",
    "no-media-box",
  );
  /* a chain whose /Prev names itself; a table with no trailer after it */
  const xrefAt = /startxref\n(\d+)/.exec(text(file))![1]!;
  await fb(replace(file, "/Root 1 0 R", `/Root 1 0 R /Prev ${xrefAt}`), "a chain that loops", "xref-chain");
  await fb(replace(file, "trailer", "trailor"), "no trailer", "xref-trailer");
  /* a page with neither contents nor resources; a node with no kids; a tree past the depth ceiling */
  await fb(
    indexed({
      ...TREE,
      2: TREE[2].replace(" /Resources << /Font << /F1 20 0 R >> >>", ""),
      3: "<< /Type /Page /Parent 2 0 R >>",
    }),
    "a page with nothing on it",
    "page-without-content",
  );
  await fb(indexed({ ...TREE, 2: "<< /Type /Pages /Count 5 >>" }), "a root with no kids", "page-tree-damaged");
  const deep: Record<number, any> = {
    1: "<< /Type /Catalog /Pages 1000 0 R >>",
    30: TREE[30],
    20: TREE[20],
    22: TREE[22],
  };
  for (let i = 0; i < 300; i++)
    deep[1000 + i] = `<< /Type /Pages /Kids [${1001 + i} 0 R 1300 0 R] /Count 1 /MediaBox [0 0 10 10] >>`;
  deep[1300] = "<< /Type /Page /Contents 30 0 R >>";
  await fb(indexed(deep), "a tree 300 deep", "tree-depth-over-bound");
});

test("a node with as many pages as kids is walked where its kids are nodes: one page each, or an empty one among them", async () => {
  const leaf = (parent: number, content: number): string =>
    `<< /Type /Page /Parent ${parent} 0 R /Contents ${content} 0 R >>`;
  const node = (kids: string, count: number): string =>
    `<< /Type /Pages /Parent 2 0 R /Kids [${kids}] /Count ${count} >>`;
  const root = (kids: string, count: number): string =>
    TREE[2].replace(/\/Kids.*?\/Count 5/, `/Kids [${kids}] /Count ${count}`);
  for (const [tree, texts] of [
    [{ 2: root("3 0 R 4 0 R", 2), 3: node("5 0 R", 1), 4: node("6 0 R", 1) }, ["first", "second"]],
    [{ 2: root("3 0 R 4 0 R", 2), 3: node("", 0), 4: node("5 0 R 6 0 R", 2) }, ["first", "second"]],
  ] as const) {
    const file = indexed({ ...TREE, ...tree, 5: leaf(3, 30), 6: leaf(4, 31) });
    for (const [page, text] of texts.entries()) {
      const got = await pageSource(sourceOf(file), page);
      assert.equal(got.ok, true, JSON.stringify(got));
      assert.equal((await readPdf(got.bytes)).text.document, `${text} page text`);
    }
  }
});

test("a page that cannot be cut still says how many there are, and null where the count is not reached", async () => {
  const pagesOf = async (file: Uint8Array, page = 0): Promise<unknown> => {
    const got = await pageSource(sourceOf(file), page);
    return [got.ok, got.pages];
  };
  assert.deepEqual(await pagesOf(treeFile(), 9), [false, 5]);
  assert.deepEqual(await pagesOf(indexed({ ...TREE, 3: "(not a page)" })), [false, 5]);
  assert.deepEqual(await pagesOf(indexed({ ...TREE, 30: { data: "x", length: 9 } })), [false, 5]);
  assert.deepEqual(await pagesOf(treeFile().slice(0, 900)), [false, null]);
  assert.deepEqual(await pagesOf(indexed({ ...TREE, 2: "<< /Type /Pages /Kids [3 0 R] >>" })), [false, null]);
});

test("a page with no box, or nothing on it, is cut where only its text is wanted", async () => {
  const blank = indexed({
    ...TREE,
    2: "<< /Type /Pages /Kids [3 0 R 5 0 R] /Count 2 >>",
    3: "<< /Type /Page /Parent 2 0 R >>",
    5: "<< /Type /Page /Parent 2 0 R /Contents 31 0 R /Resources << /Font << /F1 20 0 R >> >> >>",
  });
  for (const [page, text] of ["", "second page text"].entries()) {
    const got = await pageSource(sourceOf(blank), page, { withoutPictures: true });
    assert.equal(got.ok, true, JSON.stringify(got));
    assert.equal((await readPdf(got.bytes)).text.document, text);
    assert.equal((await pageSource(sourceOf(blank), page)).why, "no-media-box");
  }
});

test("an object stream whose length only it states, and an index whose entries need the index, are refused", async () => {
  const why = async (file: Uint8Array): Promise<unknown> => (await pageSource(sourceOf(file), 0)).why;
  const swap = (file: Uint8Array, a: RegExp, b: string): Uint8Array => {
    const text = Buffer.from(file).toString("latin1");
    assert.match(text, a);
    return bytesOf(text.replace(a, (m) => b.padEnd(m.length)));
  };
  const file = indexed({ ...TREE, 7: "9" }, { xref: "stream", packed: [1, 2, 3, 7] });
  assert.equal(
    await why(swap(file, /\/Filter \/FlateDecode \/Length \d+ >>\nstream/, "/Length 7 0 R >>\nstream")),
    "reference-chain",
  );
  assert.equal(await why(swap(file, /\/W \[1 4 2\]/, "/W 7 0 R")), "xref-chain");
});

test("the module reads through readRange alone and takes the same answer from a source that returns slices of one buffer or copies", async () => {
  const file = pagesFile("object-streams", 12);
  const a = await pageSource(sourceOf(file), 7);
  const b = await pageSource(
    { size: file.length, readRange: async (o: any, l: any) => new Uint8Array(file.subarray(o, o + l)) },
    7,
  );
  const c = await pageSource({ size: file.length, readRange: async (o: any, l: any) => file.subarray(o, o + l) }, 7);
  assert.equal(a.ok, true);
  assert.deepEqual(Buffer.from(b.bytes), Buffer.from(a.bytes));
  assert.deepEqual(Buffer.from(c.bytes), Buffer.from(a.bytes));
  /* the same page twice is the same bytes */
  assert.deepEqual(Buffer.from((await pageSource(sourceOf(file), 7)).bytes), Buffer.from(a.bytes));
});

test("a page cut out says who made the text layer as the whole file does, and an encrypted file how many pages it has", async () => {
  const infos = [
    null,
    "<< /Producer (ABBYY FineReader 11) >>",
    "<< /Producer (A press) /Creator (Tesseract 5) >>",
    "(no dictionary)",
    "null",
  ];
  for (const xref of ["table", "stream"])
    for (const info of infos) {
      const objs = info === null ? TREE : { ...TREE, 60: info };
      const file = indexed(objs, { trailer: `/Root 1 0 R${info === null ? "" : " /Info 60 0 R"}`, xref });
      const got = await pageSource(sourceOf(file), 0);
      assert.ok(got.ok, JSON.stringify(got));
      assert.deepEqual(got.producer, (await readPdf(file)).text.producer, `${info}, ${xref}`);
    }
  const locked = "/Root 1 0 R /Encrypt << /Filter /Standard /R 3 /V 2 /O (x) /U (y) /P -4 >>";
  const got = await pageSource(sourceOf(indexed(TREE, { trailer: locked })), 0);
  assert.deepEqual([got.ok, got.pages], [false, 5]);
});
