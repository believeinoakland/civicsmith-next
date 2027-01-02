// Words laid over a page are told and not read: which annotations say so, where, and alike however the page is read.
// And a simple font's codes are single bytes, in whatever width its map writes them.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Marker, Rect } from "../contract.ts";
import { pageSource, readPdf, readPdfRange } from "./support/contract.ts";
import { type Body, doc, FONT_OBJS, FONTS, indexed } from "./support/pdf.ts";

const form = (data: string, resources = FONTS): Body => ({
  dict: `/Type /XObject /Subtype /Form /BBox [0 0 90 20] /Resources << ${resources} >>`,
  data,
});
const objs: Record<number, Body> = {
  20: form("BT /F1 10 Tf (Approved) Tj ET"),
  21: form("/In Do", "/XObject << /In 20 0 R >>"),
  22: form("/Tx BMC q BT /F1 10 Tf () Tj ( ) Tj ET Q EMC"),
  23: form("0 0 9 9 re f"),
  24: "null",
  25: "<< /FT /Tx /V (Ann Lee) >>",
  26: "<< /FT /Tx /V () >>",
};
const PLAIN = "BT /F1 10 Tf 9 9 Td (here) Tj ET";
const PAGE: Rect = [0, 0, 600, 800];
const AT: Rect = [10, 20, 110, 60];
const annot = (subtype: string, more = "", rect: Rect = AT): string =>
  `<< /Type /Annot /Subtype /${subtype} /Rect [${rect.join(" ")}] ${more} >>`;
const draws = (n: number): string => `/AP << /N ${n} 0 R >>`;
const STATES = "/AP << /N << /On 20 0 R /Off 23 0 R >> >>";

const laid = (page: number, rect: Rect): Marker => ({
  page,
  reason: "form-text-unread",
  font: null,
  codes: "",
  count: 0,
  rect,
});
/** A file of a page for each of these lists of annotations, each page with a word of its own. */
const fileOf = (entries: readonly string[]): Uint8Array =>
  doc(
    entries.map((entry) => ({ content: PLAIN, extra: `/Annots [${entry}]` })),
    { objs },
  );

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("words laid over a page are told with their place, the same by a range as by a reading of the whole", async () => {
  const told: readonly (readonly [string, Rect])[] = [
    [annot("Stamp", draws(20)), AT],
    [annot("Stamp", draws(21)), AT],
    [annot("Stamp", `/F 36 ${draws(20)}`), AT],
    [annot("Stamp", `${STATES} /AS /On`), AT],
    [annot("FreeText", "/Contents (Late)"), AT],
    [annot("Highlight", "/Contents (Why?)"), AT],
    [annot("Text", "/Contents (Ask her)", [0, 0, 0, 0]), [0, 0, 0, 0]],
    [annot("Widget", "/Parent 25 0 R"), AT],
    [annot("Widget", `/FT /Tx ${draws(20)}`), AT],
    [annot("Widget", `/FT /Sig ${draws(20)}`), AT],
    // One that names nothing, and the sign of a page cut out of its file.
    ["99 0 R", PAGE],
    ["null", PAGE],
    [`${annot("Stamp", draws(20))} ${annot("Ink", "/Contents (and this)", [100, 5, 300, 50])}`, [10, 5, 300, 60]],
  ];
  const file = fileOf(told.map(([entry]) => entry));
  const range = await readPdfRange(file, { from: 0 });
  assert.deepEqual(
    range.text.pages.map(({ undetermined }: { undetermined: unknown }) => undetermined),
    told.map(([, rect], page) => [laid(page, rect)]),
  );
  const whole = await readPdf(file);
  assert.deepEqual([whole.text.pages, whole.text.undetermined], [range.text.pages, range.text.undetermined]);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a long blank comment that many annotations name is not looked through for each of them without end", async () => {
  const file = doc([{ content: PLAIN, extra: `/Annots [${"40 0 R ".repeat(400)}]` }], {
    objs: { 40: annot("Highlight", "/Contents 41 0 R"), 41: `(${" ".repeat(256 * 1024)})` },
  });
  const { text } = await readPdfRange(file, { from: 0 });
  // At the bound on the work the rest is told as what nobody looked at, and the page's own words are read.
  assert.deepEqual(text.pages, [{ page: 0, text: "here", undetermined: [laid(0, PAGE)] }]);
});

test("links, empty fields, buttons, and what nobody sees or that says nothing are not told", async () => {
  const silent = [
    annot("Link", `/Contents (a court) ${draws(20)}`),
    annot("Popup", "/Contents (a comment)"),
    annot("Highlight", draws(23)),
    annot("Widget", `/Parent 26 0 R ${draws(22)}`),
    annot("Widget", "/FT /Tx /V <FEFF>"),
    annot("Widget", `/FT /Btn ${draws(20)}`),
    annot("Stamp", `/F 2 ${draws(20)}`),
    annot("Stamp", `/F 32 ${draws(20)}`),
    annot("Stamp", STATES),
    annot("Stamp", draws(20), [0, 0, 0, 0]),
    "24 0 R",
  ];
  const range = await readPdfRange(fileOf(silent), { from: 0 });
  assert.deepEqual(
    range.text.pages.map(({ undetermined }: { undetermined: unknown }) => undetermined),
    silent.map(() => []),
  );
});

test("a scan under a note stays a page without a text layer, and a list that names nothing is told", async () => {
  const picture = {
    dict: "/Type /XObject /Subtype /Image /Width 2 /Height 3 /ColorSpace /DeviceGray /BitsPerComponent 8",
    data: "abcdef",
  };
  const file = doc(
    [
      {
        content: "600 0 0 800 0 0 cm /I Do",
        resources: "/XObject << /I 30 0 R >>",
        extra: `/Annots [${annot("Stamp", draws(20))}]`,
      },
      { content: PLAIN, extra: "/Annots 99 0 R" },
    ],
    { objs: { ...objs, 30: picture } },
  );
  const [scan, lost] = (await readPdfRange(file, { from: 0 })).text.pages;
  assert.deepEqual(
    scan.undetermined.slice(0, 2).map(({ reason }: Marker) => reason),
    ["no-text-layer", "form-text-unread"],
  );
  assert.deepEqual(lost.undetermined, [laid(1, PAGE)]);
});

test("a page cut out of its file tells that something is laid over it, and nothing of links alone", async () => {
  const entries = [annot("Link"), annot("Stamp", draws(20)), "24 0 R", "99 0 R"];
  const page = `/Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents 9 0 R`;
  const file = indexed({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [3 0 R 4 0 R 5 0 R 6 0 R] /Count 4 >>",
    ...Object.fromEntries(entries.map((entry, i) => [3 + i, `<< ${page} /Annots [${entry}] >>`])),
    9: { data: PLAIN },
    ...FONT_OBJS,
    ...objs,
  });
  const source = { size: file.length, readRange: async (at: number, length: number) => file.slice(at, at + length) };
  for (const [at, marks] of [[], [laid(0, PAGE)], [], [laid(0, PAGE)]].entries()) {
    const cut = await pageSource(source, at, { withoutPictures: true });
    assert.ok(cut.ok);
    assert.deepEqual((await readPdfRange(cut.bytes, { from: 0 })).text.pages, [
      { page: 0, text: "here", undetermined: marks },
    ]);
  }
});

test("a simple font's codes are single bytes though its map writes two, and its widths are kept", async () => {
  const two = { content: "BT /F3 10 Tf 9 9 Td (AB) Tj ET", resources: "/Font << /F3 30 0 R >>" };
  const map =
    "1 begincodespacerange <0000> <FFFF> endcodespacerange 2 beginbfchar <0041> <0041> <0042> <0042> endbfchar";
  // One that doesn't say of what kind it is, is read as its map says.
  const unnamed = { content: "BT /F4 10 Tf 9 9 Td <00410042> Tj ET", resources: "/Font << /F4 32 0 R >>" };
  const file = doc([two, { ...two, content: "BT /F3 10 Tf 9 9 Td (C) Tj ET" }, unnamed], {
    objs: {
      32: "<< /Type /Font /ToUnicode 31 0 R >>",
      30: "<< /Type /Font /Subtype /TrueType /BaseFont /Two /FirstChar 65 /Widths [500 250] /ToUnicode 31 0 R >>",
      31: { data: map },
    },
  });
  const { text } = await readPdfRange(file, { from: 0 });
  assert.deepEqual(text.pages, [
    { page: 0, text: "AB", undetermined: [] },
    { page: 1, text: "", undetermined: [{ page: 1, reason: "unmapped-code", font: "Two", codes: "43", count: 1 }] },
    { page: 2, text: "AB", undetermined: [] },
  ]);
  assert.deepEqual(text.lines[0], [[9, 6.5, 16.5, 16.5]]);
});
