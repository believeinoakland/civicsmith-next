// The images a page paints at their rectangles, never a partial list, and the image-content markers.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  openPdf,
  openPdfRange,
  pageFacts,
  pageImages,
  pageShowsText,
  readPdf,
  readPdfRange,
} from "./support/contract.ts";

import { bytesOf, doc, flate } from "./support/pdf.ts";

const img = (filter: any = "", w = 2, h = 3, data: any = "\x01\x02") => ({
  dict: `/Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceGray /BitsPerComponent 8 ${filter}`,
  data,
});
const form = (content: any, res: any = "", extra: any = "") => ({
  dict: `/Type /XObject /Subtype /Form /BBox [0 0 600 800] ${res ? `/Resources << ${res} >>` : ""} ${extra}`,
  data: content,
});
const PLACEMENT_KEYS = ["axisAligned", "filters", "height", "inline", "kind", "mime", "name", "page", "rect", "width"];

async function imagesOf(content: any, resources: any, objs: any = {}, pageIdx: any = 0) {
  const d = await openPdf(doc([{ content, resources }], { objs }));
  return { d, got: await pageImages(d, pageIdx) };
}

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("every painted image, in painting order, at its composed rectangle, with exactly the placement's fields", async () => {
  const objs = {
    20: img("/Filter /DCTDecode"),
    21: img("/Filter /JPXDecode", 4, 5),
    22: img("/Filter [/FlateDecode /DCTDecode]"),
    23: img("/Filter /FlateDecode", 7, 8, flate("\x00")),
    24: form("50 0 0 50 0 0 cm /Inner Do", "/XObject << /Inner 23 0 R >>", "/Matrix [1 0 0 1 10 20]"),
  };
  const res = "/XObject << /J 20 0 R /P 21 0 R /C 22 0 R /F 24 0 R >>";
  const content =
    "q 200 0 0 100 50 600 cm /J Do Q q 0 100 -100 0 300 300 cm /P Do Q " +
    "q 0.33333 0 0 0.66666 1 1 cm /C Do Q /F Do q 10 0 0 10 5 5 cm BI /W 1 /H 1 /BPC 8 /CS /G ID Q\x80cm EI Q";
  const { got } = await imagesOf(content, res, objs);
  assert.equal(got.why, null);
  const want = [
    {
      rect: [50, 600, 250, 700],
      mime: "image/jpeg",
      name: "J",
      inline: false,
      width: 2,
      height: 3,
      filters: ["DCTDecode"],
      axisAligned: true,
    },
    {
      rect: [200, 300, 300, 400],
      mime: "image/jp2",
      name: "P",
      inline: false,
      width: 4,
      height: 5,
      filters: ["JPXDecode"],
      axisAligned: false,
    },
    {
      rect: [1, 1, 1.333, 1.667],
      mime: "image/jpeg",
      name: "C",
      inline: false,
      width: 2,
      height: 3,
      filters: ["FlateDecode", "DCTDecode"],
      axisAligned: true,
    },
    {
      rect: [10, 20, 60, 70],
      mime: null,
      name: "Inner",
      inline: false,
      width: 7,
      height: 8,
      filters: ["FlateDecode"],
      axisAligned: true,
    },
    {
      rect: [5, 5, 15, 15],
      mime: null,
      name: null,
      inline: true,
      // what its dictionary declares: `/W 1 /H 1`, no filter
      width: 1,
      height: 1,
      filters: [],
      axisAligned: true,
    },
  ];
  assert.equal(got.images.length, want.length);
  got.images.forEach((p: any, i: any) => {
    assert.deepEqual(Object.keys(p).sort(), PLACEMENT_KEYS);
    assert.deepEqual({ ...p }, { kind: "image", page: 0, ...want[i] }, `placement ${i}`);
  });
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("readPdf carries every page's images, concatenated in page order, at the top level", async () => {
  const bytes = doc(
    [
      { content: "q 10 0 0 10 0 0 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" },
      { content: "" },
      { content: "q 20 0 0 20 0 0 cm /I Do Q q 5 0 0 5 1 1 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" },
    ],
    { objs: { 20: img() } },
  );
  const r = await readPdf(bytes);
  assert.deepEqual(
    r.images.map((p: any) => [p.page, p.rect]),
    [
      [0, [0, 0, 10, 10]],
      [2, [0, 0, 20, 20]],
      [2, [1, 1, 6, 6]],
    ],
  );
  assert.ok(!("imagesWhy" in r));
  assert.ok(!JSON.stringify(r.images).includes("stream"));
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("an unwalkable page gives images null with a named why — never a partial list", async () => {
  const why = async (content: any, resources: any, objs: any = {}, idx: any = 0) =>
    (await imagesOf(content, resources, objs, idx)).got;
  assert.deepEqual(await why("", "", {}, 5), { images: null, why: { code: "page-unreadable", page: 5 } });
  assert.deepEqual(await why("", "", {}, -1), { images: null, why: { code: "page-unreadable", page: -1 } });
  const d = await openPdf(doc([{ content: { dict: "/Filter /FlateDecode", data: "junk" } }]));
  assert.deepEqual(await pageImages(d, 0), { images: null, why: { code: "content-stream-undecodable", page: 0 } });
  assert.deepEqual(await why("/I Do /Gone Do", "/XObject << /I 20 0 R >>", { 20: img() }), {
    images: null,
    why: { code: "xobject-unresolvable", page: 0, name: "Gone" },
  });
  assert.deepEqual(await why("/A Do", "/XObject << /A 20 0 R >>", { 20: form("/A Do", "/XObject << /A 20 0 R >>") }), {
    images: null,
    why: { code: "form-nesting-unwalkable", page: 0 },
  });
  const deep: any = {};
  for (let k = 1; k <= 9; k++)
    deep[19 + k] = form(k < 9 ? "/Fm Do" : "", k < 9 ? `/XObject << /Fm ${20 + k} 0 R >>` : "");
  assert.deepEqual(await why("/Fm Do", "/XObject << /Fm 20 0 R >>", deep), {
    images: null,
    why: { code: "form-nesting-unwalkable", page: 0 },
  });
  delete deep[28];
  deep[27] = form("", "");
  assert.deepEqual(await why("/Fm Do", "/XObject << /Fm 20 0 R >>", deep), { images: [], why: null });
  assert.deepEqual(
    await why("/F Do", "/XObject << /F 20 0 R >>", {
      20: { dict: "/Subtype /Form /Filter /FlateDecode", data: "junk" },
    }),
    { images: null, why: { code: "form-stream-undecodable", page: 0 } },
  );
  const longName = "N".repeat(200);
  const t = await why(`/${longName} Do`, "");
  assert.equal(t.images, null);
  assert.deepEqual(t.why, { code: "xobject-unresolvable", page: 0, name: longName });
  // the document: the FIRST unwalkable page's why, and no list at all
  const r = await readPdf(
    doc(
      [
        { content: "q 1 0 0 1 0 0 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" },
        { content: "/X Do" },
        { content: "/Y Do" },
      ],
      { objs: { 20: img() } },
    ),
  );
  assert.equal(r.images, null);
  assert.deepEqual(r.imagesWhy, { code: "xobject-unresolvable", page: 1, name: "X" });
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a page whose images cannot be listed says so, and costs no other page its image markers", async () => {
  const page = (content: string) => ({
    content: `${content} BT /F1 10 Tf (some words that stand on the page) Tj ET`,
    resources: "/Font << /F1 10 0 R >> /XObject << /I 20 0 R >>",
  });
  const picture = "q 300 0 0 400 0 0 cm /I Do Q";
  const bytes = doc([page(picture), page(`${picture} /Gone Do`), page(""), page(picture)], { objs: { 20: img() } });
  const whole = await readPdf(bytes);
  const range = await readPdfRange(bytes, { from: 0 });
  for (const r of [whole, range]) {
    assert.equal(r.images, null);
    assert.deepEqual(
      r.text.pages.map((p: any) => p.undetermined.map((m: any) => m.reason)),
      [["image-unread"], ["images-undetermined"], [], ["image-unread"]],
    );
  }
  assert.deepEqual(whole.text.undetermined, range.text.undetermined);
  assert.deepEqual(
    range.imagesListed.map((im: any) => im.page),
    [0, 3],
  );
});

test("a range ends before the page that would pass what one reading lists, so each page is marked as it is alone", async () => {
  const page = (images: number) => ({
    content: { dict: "/Filter /FlateDecode", data: flate("q 30 0 0 40 0 0 cm /I Do Q\n".repeat(images)) },
    resources: "/XObject << /I 20 0 R >>",
  });
  const counts = [30_000, 30_000, 10_000, 70_000, 5];
  const opened = await openPdfRange(doc(counts.map(page), { objs: { 20: img() } }));
  const ranges: any[] = [];
  for (let from = 0; from < counts.length; from += ranges.at(-1).count) ranges.push(await opened.range({ from }));
  assert.deepEqual(
    ranges.map((r) => [r.from, r.count, r.images?.length ?? r.imagesWhy]),
    [
      [0, 2, 60_000],
      [2, 1, 10_000],
      [3, 1, { code: "images-over-bound", page: 3 }],
      [4, 1, 5],
    ],
  );
  const pages = ranges.flatMap((r) => r.text.pages);
  const marks = pages.map((p) => [...new Set(p.undetermined.map((m: any) => m.reason))]);
  assert.deepEqual(
    marks.map((of) => of.includes("images-undetermined")),
    [false, false, false, true, false],
  );
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("a page an image fills while it shows at most a folio carries image-content-unread, naming both figures", async () => {
  const page = (text: any, cm: any, extra: any = {}) => ({
    content: `q ${cm} cm /I Do Q BT /F1 10 Tf ${text} Tj ET`,
    resources: "/Font << /F1 10 0 R /N 13 0 R >> /XObject << /I 20 0 R >>",
    ...extra,
  });
  const objs = { 20: img(), 13: "<< /Type /Font /Subtype /Type1 /BaseFont /NoMap >>" };
  const r = await readPdf(
    doc(
      [
        page("(123)", "600 0 0 400 0 0"), // 0: share 0.5, 3 glyphs
        page("(1234)", "600 0 0 144 0 0"), // 1: share 0.18, 4 glyphs: both edges
        page("(12345)", "600 0 0 400 0 0"), // 2: 5 glyphs: the gap
        page(`(${"x".repeat(21)})`, "600 0 0 400 0 0"), // 3: 21 glyphs: the gap
        page(`(${"x".repeat(22)})`, "600 0 0 400 0 0"), // 4: 22 glyphs: text page
        page("(12)", "600 0 0 120 0 0"), // 5: share 0.15: the gap
        page("(1)", "600 0 0 800 0 -400"), // 6: half off the page
        page("(1)", "600 0 0 200 0 0", { box: "/MediaBox [0 0 600 800] /CropBox [0 0 600 400]" }), // 7: cropped
        {
          content: "q 600 0 0 400 0 0 cm /I Do Q BT /N 10 Tf (abc) Tj ET",
          resources: "/Font << /N 13 0 R >> /XObject << /I 20 0 R >>",
        }, // 8: undecoded folio
        page("(1)", "600 0 0 400 0 0", { box: "" }), // 9: no page box
        page("(1)", "0 0 0 0 0 0"), // 10: painted, share 0
        page(`(${"x".repeat(22)})`, "600 0 0 400 0 0", { box: "" }), // 11: no page box, 22 glyphs
      ],
      { objs },
    ),
  );
  const m = (i: any) => r.text.pages[i].undetermined.filter((x: any) => x.reason.startsWith("image-content"));
  const mk = (page: any, reason: any, imageShare: any, glyphs: any) => [
    { page, reason, font: null, codes: "", count: 0, imageShare, glyphs },
  ];
  assert.deepEqual(m(0), mk(0, "image-content-unread", 0.5, 3));
  assert.deepEqual(m(1), mk(1, "image-content-unread", 0.18, 4));
  assert.deepEqual(m(2), mk(2, "image-content-undetermined", 0.5, 5));
  assert.deepEqual(m(3), mk(3, "image-content-undetermined", 0.5, 21));
  assert.deepEqual(m(4), []);
  assert.deepEqual(m(5), mk(5, "image-content-undetermined", 0.15, 2));
  assert.deepEqual(m(6), mk(6, "image-content-unread", 0.5, 1));
  assert.deepEqual(m(7), mk(7, "image-content-unread", 0.5, 1));
  assert.deepEqual(m(8), mk(8, "image-content-unread", 0.5, 3));
  assert.deepEqual(m(9), mk(9, "image-content-undetermined", null, 1));
  assert.deepEqual(m(10), mk(10, "image-content-undetermined", 0, 1));
  assert.deepEqual(m(11), []);
  assert.deepEqual(
    r.text.undetermined,
    r.text.pages.flatMap((p: any) => p.undetermined),
  );
  assert.equal(r.text.counts.undetermined, r.text.undetermined.length);
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("overlapping images count once; a no-text-layer page carries neither image-content marker; no images, no marker", async () => {
  const r = await readPdf(
    doc(
      [
        {
          content:
            "q 600 0 0 400 0 0 cm /I Do Q q 600 0 0 400 0 0 cm /I Do Q q 300 0 0 400 0 0 cm /I Do Q BT /F1 10 Tf (7) Tj ET",
          resources: "/Font << /F1 10 0 R >> /XObject << /I 20 0 R >>",
        },
        { content: "q 600 0 0 800 0 0 cm /I Do Q", resources: "/XObject << /I 20 0 R >>" },
        { content: "BT /F1 10 Tf (7) Tj ET" },
      ],
      { objs: { 20: img() } },
    ),
  );
  const r26 = (i: any) => r.text.pages[i].undetermined.filter((x: any) => x.reason !== "image-unread");
  assert.deepEqual(
    r26(0).map((x: any) => [x.reason, x.imageShare]),
    [["image-content-unread", 0.5]],
  );
  assert.deepEqual(
    r26(1).map((x: any) => x.reason),
    ["no-text-layer"],
  );
  assert.deepEqual(r.text.pages[2].undetermined, []);
  // A page that could not be walked: no share of its own can be measured, and the other's is.
  const n = await readPdf(
    doc(
      [
        {
          content: "q 600 0 0 800 0 0 cm /I Do Q BT /F1 10 Tf (7) Tj ET",
          resources: "/Font << /F1 10 0 R >> /XObject << /I 20 0 R >>",
        },
        { content: "/Gone Do" },
      ],
      { objs: { 20: img() } },
    ),
  );
  assert.equal(n.images, null);
  assert.deepEqual(
    n.text.pages.map((p: any) => p.undetermined.map((x: any) => x.reason)),
    [["image-content-unread", "image-unread"], ["images-undetermined"]],
  );
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("openPdf returns a fully read document, or null for what is not PDF bytes; never throws", async () => {
  for (const v of [undefined, null, "x", [1], new ArrayBuffer(4)]) assert.equal(await openPdf(v), null);
  assert.equal(await openPdf(bytesOf("no signature here")), null);
  assert.equal(await openPdf(new Uint8Array(0)), null);
  assert.equal(await openPdf(bytesOf(" ".repeat(1024) + "%PDF-1.7\n")), null);
  const bytes = doc([{ content: "" }, { content: "" }, { content: "" }]);
  const d = await openPdf(bytes);
  assert.equal(d.pageCount, 3);
  assert.equal((await readPdf(bytes)).pages, d.pageCount);
  assert.equal(d.pageDict(2).Type.v, "Page");
  for (let n = 0; n < bytes.length; n += 11) await openPdf(bytes.subarray(0, n)); // never throws
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("pageDict is the page's resolved dict in page order, null outside [0, pageCount) or for a non-integer", async () => {
  const d = await openPdf(doc([{ content: "BT (a) Tj ET" }, { content: "", extra: "/Marker /Second" }]));
  assert.equal(d.pageDict(1).Marker.v, "Second");
  assert.equal(d.pageDict(0).Marker, undefined);
  for (const bad of [-1, 2, 1.5, "0", NaN, null, undefined, Infinity]) assert.equal(d.pageDict(bad), null, String(bad));
  assert.equal(await pageShowsText(d, 0), true);
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("a painted image's facts give its stream, read through the document, and its composed matrix", async () => {
  const { d } = await imagesOf(
    "q 200 0 0 100 50 600 cm /I Do Q q 10 0 0 10 0 0 cm BI /W 1 /H 1 /BPC 8 /CS /G ID \x80 EI Q",
    "/XObject << /I 20 0 R >>",
    { 20: img("", 2, 1, "\x07\x09") },
  );
  const facts = await pageFacts(d, 0);
  const [xo, inline] = facts.images;
  assert.deepEqual([...xo.stream.raw()], [7, 9]);
  assert.deepEqual([...(await xo.stream.decoded())], [7, 9]);
  assert.deepEqual(xo.ctm, [200, 0, 0, 100, 50, 600]);
  assert.deepEqual(xo.rect, [50, 600, 250, 700]);
  assert.equal(inline.stream, null);
  assert.deepEqual(inline.ctm, [10, 0, 0, 10, 0, 0]);
  assert.equal(facts.inlineImage, true);
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("a picture whose stored bytes open with more white space than an object may be long is not lost", async () => {
  // A black picture kept with no filter is all zero bytes, and a zero byte is white space to a PDF.
  const [w, h] = [4096, 1100];
  const objs = { 20: img("", w, h, new Uint8Array(w * h)) };
  const { d, got } = await imagesOf("q 600 0 0 800 0 0 cm /Im Do Q", "/XObject << /Im 20 0 R >>", objs);
  assert.deepEqual(
    got.images?.map((i: any) => [i.name, i.width, i.height]),
    [["Im", w, h]],
  );
  const facts = await pageFacts(d, 0);
  assert.equal(facts.images[0].stream.raw().length, w * h);
});

test("a dictionary followed by more white space than an object may be long is read", async () => {
  const padding = "\0".repeat(5 * 1024 * 1024);
  const read = await readPdf(
    doc([{ content: "BT /F1 12 Tf 40 700 Td (kept) Tj ET" }], {
      objs: { 11: { data: "" }, 12: `<< /Title (padded) >>${padding}` },
      trailer: "trailer\n<< /Root 1 0 R /Info 12 0 R >>\n",
    }),
  );
  assert.equal(read.metadata.title, "padded");
  assert.deepEqual(
    read.notes.filter((n: any) => n.code === "over-bound"),
    [],
  );
});
