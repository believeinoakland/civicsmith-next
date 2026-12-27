// Word documents, through `openDocument` alone: their text as units, what is stated as unread, and what a file holds
// beside its text.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { checkExtentBounds, type Extent, readExtent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { DOCX_MAIN, noise, opc, served } from "./support/files.ts";
import { PDF } from "./support/within.ts";
import { type Member, REL, rels, zip } from "./support/zip.ts";

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"';
const RETAINED = readBounds.office.retained_objects.standard;

const p = (...inner: readonly string[]): string => `<w:p>${inner.join("")}</w:p>`;
const r = (text: string): string => `<w:r><w:t xml:space="preserve">${text}</w:t></w:r>`;
const styled = (props: string, text: string): string => p(`<w:pPr>${props}</w:pPr>`, r(text));
const ins = (text: string, who = ""): string => `<w:ins w:id="1"${who}>${r(text)}</w:ins>`;
const del = (text: string, who = ""): string =>
  `<w:del w:id="2"${who}><w:r><w:delText>${text}</w:delText></w:r></w:del>`;
const box = (...paras: readonly string[]): string =>
  `<w:r><w:drawing><w:txbxContent>${paras.join("")}</w:txbxContent></w:drawing></w:r>`;
const cell = (props: string, ...inner: readonly string[]): string =>
  `<w:tc><w:tcPr>${props}</w:tcPr>${inner.join("") || "<w:p/>"}</w:tc>`;
const row = (...cells: readonly string[]): string => `<w:tr>${cells.join("")}</w:tr>`;
const table = (columns: number, ...rows: readonly string[]): string =>
  `<w:tbl><w:tblGrid>${"<w:gridCol/>".repeat(columns)}</w:tblGrid>${rows.join("")}</w:tbl>`;
const either = (choice: string, fallback: string): string =>
  `<mc:AlternateContent><mc:Choice Requires="wps">${choice}</mc:Choice><mc:Fallback>${fallback}</mc:Fallback></mc:AlternateContent>`;
const mark = (name: string, id: number): string => `<w:r><w:${name}Reference w:id="${id}"/></w:r>`;
const picture = '<w:r><w:drawing><a:blip xmlns:a="a" r:embed="rIdPic"/></w:drawing></w:r>';

const documentOf = (body: string): string =>
  `<?xml version="1.0"?><w:document ${W}><w:body>${body}</w:body></w:document>`;
const partOf = (root: string, inner: string): string => `<w:${root} ${W}>${inner}</w:${root}>`;

/** A DOCX of its two needed parts, the body's bytes as given. */
const main = (content: string | Uint8Array, declaredSize?: number): Uint8Array =>
  zip([
    {
      name: "[Content_Types].xml",
      data: `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="${DOCX_MAIN}"/></Types>`,
    },
    { name: "word/document.xml", data: content, ...(declaredSize === undefined ? {} : { declaredSize }) },
  ]);

type Rel = { id: string; type: string; target: string; external?: boolean };
const rel = (id: string, type: string, target: string): Rel => ({ id, type: `${REL}/${type}`, target });
const web = (id: string, target: string): Rel => ({ ...rel(id, "hyperlink", target), external: true });

/** A DOCX of this body, with the body's relationships and the parts beside it. */
const docx = (body: string, links: readonly Rel[] = [], extra: readonly Member[] = []): Uint8Array =>
  opc(
    DOCX_MAIN,
    "word/document.xml",
    [...(links.length > 0 ? [{ name: "word/_rels/document.xml.rels", data: rels(links) }] : []), ...extra],
    documentOf(body),
  );

async function open(bytes: Uint8Array, options?: C.DocumentOptions): Promise<C.OpenedDocument> {
  const doc = await C.openDocument(bytes, "docx", options);
  assert.ok(doc.ok, JSON.stringify(doc));
  return doc;
}
async function read(bytes: Uint8Array, options?: C.DocumentOptions): Promise<C.UnitsPiece> {
  const piece = await (await open(bytes, options)).units(null);
  assert.ok(piece.ok, JSON.stringify(piece));
  assert.equal(piece.next, null);
  return piece;
}
async function hold(bytes: Uint8Array): Promise<C.DocumentStructure> {
  const structure = await (await open(bytes)).structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  return structure;
}
/** What `units` and `structure` refuse a document with, which is one refusal. */
async function refusalOf(bytes: Uint8Array): Promise<C.DocumentRefusal> {
  const doc = await C.openDocument(bytes, "docx");
  if (!doc.ok) return doc;
  const [units, structure] = [await doc.units(null), await doc.structure()];
  assert.ok(!units.ok);
  assert.deepEqual(structure, units);
  return units;
}

const spell = (at: Extent | null): string => {
  if (at === null) return "-";
  if (at.kind === "doc-para") return `${at.para}${at.run === undefined ? "" : `.${at.run}`}`;
  return at.kind === "doc-part" ? `${at.part}|${at.element}` : at.ref;
};
const texts = (piece: C.UnitsPiece): [string, string][] => piece.units.map((u) => [spell(u.place), u.text]);
const kinds = (piece: C.UnitsPiece): [C.UnitKind, string, string, string][] =>
  piece.units.map((u) => [u.kind, spell(u.place), u.text, spell(u.anchor)]);
const unreads = (all: readonly C.Unread[]): [string, string | null, string, unknown][] =>
  all.map((u) => [u.code, u.part, spell(u.at), u.detail ?? u.count]);

// ---- the body ----

// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
test("each paragraph is a unit by its number, inserted text in it and deleted text out of it, tabs and breaks kept", async () => {
  const body =
    p(
      '<w:pPr><w:tabs><w:tab w:val="left" w:pos="720"/></w:tabs></w:pPr>',
      r("A"),
      ins("+in"),
      del("gone"),
      "<w:r><w:tab/><w:t>b</w:t><w:br/><w:t>c</w:t></w:r>",
      "<w:r><w:t>co</w:t><w:noBreakHyphen/><w:t>op</w:t></w:r>",
      '<w:r><w:sym w:font="Wingdings" w:char="F0FE"/><w:sym w:font="Arial" w:char="00A7"/></w:r>',
    ) +
    table(3, row(cell("", p(r("one"))), cell("", table(1, row(cell("", p(r("in"))))), "<w:p/>"))) +
    p() +
    p(r("&amp;&lt;&#x263A;"), "<w:r><w:t><![CDATA[a < b]]></w:t></w:r>");
  const piece = await read(docx(body));
  assert.deepEqual(kinds(piece), [
    ["body", "0", "A+in\tb\ncco-op\u00a7", "-"],
    ["table-cell", "1", "one", "-"],
    ["table-cell", "2", "in", "-"],
    ["body", "5", "&<\u263aa < b", "-"],
    ["tracked-deletion", "word/document.xml|\u00b61 run 3", "gone", "0.2"],
  ]);
  assert.deepEqual(piece.totals, { paragraphs: 6, rows: null, words: 9, setAside: 0 });
  // The check box is a symbol font's own character, which stands for no text.
  assert.deepEqual(unreads(piece.unread), [["symbols-unread", "word/document.xml", "-", 1]]);
});

test("a table in a header or a text box tells its cells, and the cell that a box stands in is none of its words'", async () => {
  const cell = (inner: string): string => `<w:tc>${inner}</w:tc>`;
  const boxed = table(2, row(cell(p(r("Phone"))), cell(p(r("12")))));
  const body = table(1, row(cell(p(r("around"), box(p(r("In")) + boxed)))));
  const piece = await read(main(partOf("document", `<w:body>${body}</w:body>`)));
  const said = piece.units.find(({ kind }) => kind === "text-box");
  assert.deepEqual(
    said?.cells?.map(({ from, to, column }) => [said.text.slice(from, to), column]),
    [
      ["Phone", 1],
      ["12", 2],
    ],
  );
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a text box's words are its own unit and no other's, and the paragraph around it goes on after it", async () => {
  const body =
    p(r("before "), box(p(r("first")), p(), p(r("second"), box(p(r("inner"))))), r("after")) +
    table(1, row(cell("", p(r("cell "), box(p(r("in a cell"))))))) +
    p(r("next"));
  assert.deepEqual(kinds(await read(docx(body))), [
    ["body", "0", "before after", "-"],
    ["table-cell", "5", "cell ", "-"],
    ["body", "7", "next", "-"],
    ["text-box", "word/document.xml|\u00b62", "first\nsecond", "0.1"],
    ["text-box", "word/document.xml|\u00b65", "inner", "3.1"],
    ["text-box", "word/document.xml|\u00b67", "in a cell", "5.1"],
  ]);
});

test("content written twice for older programs is read once, and what follows it keeps its numbers", async () => {
  const twice = (paras: string): string =>
    `<w:r>${either(`<w:txbxContent>${paras}</w:txbxContent>`, `<w:pict><w:txbxContent>${paras}</w:txbxContent></w:pict>`)}</w:r>`;
  const body =
    p(r("a"), twice(p(r("boxed")) + table(1, row(cell("", p(r("tabled")))))), r("b")) +
    p(either(r("new"), r("old") + r("older")), `<w:hyperlink r:id="rIdH">${r("c")}</w:hyperlink>`) +
    table(1, row(cell("", p(r("after")))));
  const bytes = docx(body, [web("rIdH", "http://example.org/")]);
  assert.deepEqual(texts(await read(bytes)), [
    ["0", "ab"],
    ["3", "newc"],
    ["4", "after"],
    ["word/document.xml|\u00b62", "boxed\ntabled"],
  ]);
  const { tables, links } = await hold(bytes);
  assert.equal(tables?.length, 2);
  assert.deepEqual(links, [
    { partition: "deferred", url: "http://example.org/", from: { kind: "doc-para", ref: "\u00b64", para: 3, run: 1 } },
  ]);
});

test("a heading is what the paragraph's outline level or its style says, by the styles it is based on, never its looks", async () => {
  const style = (id: string, inner: string, more = ""): string =>
    `<w:style w:type="paragraph" w:styleId="${id}"${more}>${inner}</w:style>`;
  const outline = (n: number): string => `<w:outlineLvl w:val="${n}"/>`;
  const styles = partOf(
    "styles",
    style("Normal", '<w:name w:val="Normal"/>', ' w:default="1"') +
      style("berschrift2", '<w:name w:val="heading 2"/>') +
      style("Part", `<w:name w:val="Part"/><w:pPr>${outline(0)}</w:pPr>`) +
      style("Own", '<w:name w:val="Own"/><w:basedOn w:val="Part"/>') +
      style("Contents", `<w:name w:val="TOC Heading"/><w:basedOn w:val="Part"/><w:pPr>${outline(9)}</w:pPr>`) +
      style("Titel", '<w:name w:val="Title"/>') +
      style("Ring", '<w:name w:val="Ring"/><w:basedOn w:val="Gnir"/>') +
      style("Gnir", '<w:name w:val="Gnir"/><w:basedOn w:val="Ring"/>') +
      style("Was", `<w:name w:val="Was"/><w:pPr><w:pPrChange><w:pPr>${outline(0)}</w:pPr></w:pPrChange></w:pPr>`),
  );
  const of = (id: string): string => `<w:pStyle w:val="${id}"/>`;
  const cases: [string, number | null | false][] = [
    [of("berschrift2"), 2],
    [of("Part"), 1],
    [of("Own"), 1],
    [of("Contents"), false],
    [of("Titel"), null],
    [of("Ring"), false],
    [of("Was"), false],
    [of("Normal"), false],
    ["", false],
    [outline(3), 4],
    [of("Part") + outline(9), false],
    // A style the file does not define is told by its id.
    [of("Heading3"), 3],
    [of("Quote"), false],
    [`<w:pPrChange><w:pPr>${of("Part")}</w:pPr></w:pPrChange>`, false],
    ["<w:rPr><w:b/><w:sz w:val='48'/></w:rPr>", false],
  ];
  const body = cases.map(([props]) => styled(props, "words")).join("");
  const found = (piece: C.UnitsPiece) => piece.units.map((u) => (u.kind === "heading" ? u.level : false));
  const named = docx(body, [rel("rIdS", "styles", "looks.xml")], [{ name: "word/looks.xml", data: styles }]);
  assert.deepEqual(
    found(await read(named)),
    cases.map(([, level]) => level),
  );
  // Styles that cannot be read are stated, and the ids alone are left.
  const lost = await read(
    docx(
      styled(of("Heading1"), "a") + styled(of("Part"), "b"),
      [],
      [{ name: "word/styles.xml", data: "<w:styles>&#0;" }],
    ),
  );
  assert.deepEqual(found(lost), [1, false]);
  assert.deepEqual(unreads(lost.unread), [["part-malformed", "word/styles.xml", "-", null]]);
  assert.equal(lost.unread[0]?.textLost, false);
  // Everything beside the text is listed without them.
  assert.deepEqual(lost.unread[0]?.misses, []);
});

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("a cell is named on its table's grid, a merged one by its first place, a nested table's by its own", async () => {
  const t = (text: string): string => p(r(text));
  const body =
    t("outside") +
    table(
      4,
      row(
        cell('<w:vMerge w:val="restart"/>', t("tall")),
        cell('<w:gridSpan w:val="2"/>', t("wide")),
        cell("", t("D1")),
      ),
      row(
        cell("<w:vMerge/>", t("tall too")),
        cell("", t("B2")),
        cell('<w:hMerge w:val="restart"/>', t("h")),
        cell("<w:hMerge/>", t("h too")),
      ),
      `<w:tr><w:trPr><w:gridBefore w:val="2"/></w:trPr>${cell("", t("C3"))}${cell("", t("D3"))}</w:tr>`,
      row(cell('<w:vMerge w:val="continue"/>', t("tall end")), cell("", t("B4"))),
      row(cell("", t("A5")), cell("<w:vMerge/>", t("alone"))),
    ) +
    table(
      1,
      row(cell("", t("o1")), cell("", t("before"), table(2, row(cell("", t("i1")), cell("", t("i2")))), t("after"))),
    ) +
    "<w:tbl/>";
  const bytes = docx(body);
  const cells = (await read(bytes)).units.map((u) => [u.text, u.cell?.ref ?? null]);
  assert.deepEqual(cells, [
    ["outside", null],
    ["tall", "table 1, A1"],
    ["wide", "table 1, B1"],
    ["D1", "table 1, D1"],
    ["tall too", "table 1, A1"],
    ["B2", "table 1, B2"],
    ["h", "table 1, C2"],
    ["h too", "table 1, C2"],
    ["C3", "table 1, C3"],
    ["D3", "table 1, D3"],
    ["tall end", "table 1, A1"],
    ["B4", "table 1, B4"],
    ["A5", "table 1, A5"],
    ["alone", "table 1, B5"],
    ["o1", "table 2, A1"],
    ["before", "table 2, B1"],
    ["i1", "table 3, A1"],
    ["i2", "table 3, B1"],
    ["after", "table 2, B1"],
  ]);
  const { tables, facts } = await hold(bytes);
  assert.deepEqual(
    tables?.map((x) => [x.place.ref, x.rows, x.columns]),
    [
      ["table 1", 5, 4],
      // Its grid declares one column and its row takes two.
      ["table 2", 1, 2],
      ["table 3", 1, 2],
      ["table 4", null, null],
    ],
  );
  assert.equal(facts.tables, 4);
});

test("a body that breaks off is read to there and says so, and its counts are not taken for the document's", async () => {
  const cut = documentOf(p(r("whole")) + table(2, row(cell("", p(r("seen")))))).replace(/<\/w:tc>.*$/, "<w:p");
  const bytes = opc(DOCX_MAIN, "word/document.xml", [], cut);
  const piece = await read(bytes);
  assert.deepEqual(texts(piece), [
    ["0", "whole"],
    ["1", "seen"],
  ]);
  assert.deepEqual(unreads(piece.unread), [["markup-unterminated", "word/document.xml", "-", null]]);
  const { facts, tables, unread } = await hold(bytes);
  assert.deepEqual([facts.paragraphs, facts.tables], [null, null]);
  assert.deepEqual(
    tables?.map((t) => [t.rows, t.columns]),
    [[null, 2]],
  );
  assert.deepEqual(unread, piece.unread);
  assert.equal(piece.totals?.paragraphs, null);
  assert.equal((await read(docx(""))).totals?.paragraphs, null);
});

test("a part that ends between two tags is as cut as one that ends inside a tag, and each is told once", async () => {
  const cut = documentOf(p(r("whole")) + table(1, row(cell("", p(r("seen")))))).replace(/<\/w:tc>.*$/, "");
  const styles = '<w:styles><w:style w:styleId="Part"><w:name w:val="heading 2"/></w:style>';
  const bytes = opc(
    DOCX_MAIN,
    "word/document.xml",
    [
      { name: "word/header1.xml", data: partOf("hdr", p(r("head"))).replace("</w:hdr>", "") },
      { name: "word/styles.xml", data: styles },
    ],
    cut,
  );
  const piece = await read(bytes);
  assert.deepEqual(
    piece.units.map((u) => u.text),
    ["whole", "seen", "head"],
  );
  assert.deepEqual(
    unreads(piece.unread),
    ["document", "styles", "header1"].map((name) => ["markup-unterminated", `word/${name}.xml`, "-", null]),
  );
  assert.equal(piece.totals?.paragraphs, null);
  const { facts, unread } = await hold(bytes);
  assert.deepEqual([facts.paragraphs, facts.tables], [null, null]);
  assert.deepEqual(unread, piece.unread);
});

test("a cell merged both down and across is named by the first of all it is merged with", async () => {
  const t = (text: string): string => p(r(text));
  const down = (how: string): string => `<w:vMerge w:val="${how}"/>`;
  const across = (how: string): string => `<w:hMerge w:val="${how}"/>`;
  const body = table(
    3,
    row(cell("", t("A1")), cell(down("restart") + across("restart"), t("B1")), cell(across("continue"), t("b"))),
    row(
      cell("", t("A2")),
      cell(down("continue") + across("restart"), t("c")),
      cell(down("continue") + across("continue"), t("d")),
    ),
    row(cell("", t("A3")), cell(down("continue"), t("e")), cell(across("continue"), t("f"))),
    row(cell("", t("A4")), cell("", t("B4")), cell(down("continue"), t("C4"))),
  );
  assert.deepEqual(
    (await read(docx(body))).units.map((u) => [u.text, u.cell?.cell]),
    [
      ["A1", "A1"],
      ["B1", "B1"],
      ["b", "B1"],
      ["A2", "A2"],
      ["c", "B1"],
      ["d", "B1"],
      ["A3", "A3"],
      ["e", "B1"],
      ["f", "B1"],
      ["A4", "A4"],
      ["B4", "B4"],
      ["C4", "C4"],
    ],
  );
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a cell past the last column there is a name for is told by its table alone, never by a name no reader takes", async () => {
  const wide = (text: string): string => cell('<w:gridSpan w:val="16384"/>', p(r(text)));
  const bytes = docx(table(1, row(wide("a"), wide("b"), wide("c"))));
  const cells = (await read(bytes)).units.map((u) => u.cell);
  assert.deepEqual(
    cells.map((c) => c?.ref),
    ["table 1, A1", "table 1", "table 1"],
  );
  for (const one of cells) assert.ok(readExtent(one).ok);
  assert.equal((await hold(bytes)).tables?.[0]?.columns, null);
});

// ---- the parts beside the body ----

const sideParts = (): Uint8Array =>
  docx(
    p(r("Body"), mark("footnote", 2), mark("footnote", 3)) +
      p(r("Kept "), del("struck"), r("on"), mark("endnote", 1)) +
      p(mark("comment", 0), r("noted")) +
      '<w:sectPr><w:headerReference w:type="default" r:id="rIdH1"/></w:sectPr>' +
      p('<w:pPr><w:sectPr><w:footerReference w:type="default" r:id="rIdF"/></w:sectPr></w:pPr>', r("end")),
    [
      rel("rIdC", "comments", "comments.xml"),
      rel("rIdF", "footer", "/word/foot.xml"),
      rel("rIdH2", "header", "header2.xml"),
      rel("rIdH1", "header", "HEADER1.xml"),
      rel("rIdE", "endnotes", "endnotes.xml"),
      rel("rIdN", "footnotes", "footnotes.xml"),
    ],
    [
      {
        name: "word/comments.xml",
        data: partOf(
          "comments",
          `<w:comment w:id="0" w:author="Cy" w:date="2026-02-03T00:00:00Z" w:initials="C">${p(r("Why?"))}${p(r("Ask."))}</w:comment><w:comment w:id="9">${p(r("loose"))}</w:comment><w:comment>${p(r("nameless"))}</w:comment>`,
        ),
      },
      {
        name: "word/footnotes.xml",
        data: partOf(
          "footnotes",
          `<w:footnote w:type="separator" w:id="-1">${p(r("---"))}</w:footnote><w:footnote w:id="2">${p(r("Cost:"), "<w:r><w:tab/></w:r>", r("$5"), del("$4"))}</w:footnote><w:footnote w:id="3">${p(r("Same"))}</w:footnote>`,
        ),
      },
      { name: "word/endnotes.xml", data: partOf("endnotes", `<w:endnote w:id="1">${p(r("An endnote"))}</w:endnote>`) },
      { name: "word/header1.xml", data: partOf("hdr", p(r("Running"), box(p(r("City of Oakland")))) + p(r("head"))) },
      { name: "word/header2.xml", data: partOf("hdr", p(r("Unused"))) },
      { name: "word/foot.xml", data: partOf("ftr", p(r("Page"))) },
    ],
  );

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("every part beside the body is units of its own kind, named alone in its part, each with where in the body it hangs", async () => {
  const piece = await read(sideParts());
  assert.deepEqual(kinds(piece), [
    ["body", "0", "Body", "-"],
    ["body", "1", "Kept on", "-"],
    ["body", "2", "noted", "-"],
    ["body", "3", "end", "-"],
    // A line above the notes that its author wrote words for.
    ["footnote", "word/footnotes.xml|footnote -1", "---", "-"],
    ["footnote", "word/footnotes.xml|footnote 2", "Cost:\t$5", "0.1"],
    ["footnote", "word/footnotes.xml|footnote 3", "Same", "0.2"],
    ["tracked-deletion", "word/footnotes.xml|\u00b62 run 4", "$4", "0.1"],
    ["endnote", "word/endnotes.xml|endnote 1", "An endnote", "1.3"],
    ["header", "word/header2.xml|word/header2.xml", "Unused", "-"],
    ["header", "word/header1.xml|word/header1.xml", "Running\nhead", "-"],
    ["text-box", "word/header1.xml|\u00b62", "City of Oakland", "-"],
    ["footer", "word/foot.xml|word/foot.xml", "Page", "3"],
    ["comment", "word/comments.xml|comment 0", "Why?\nAsk.", "2.0"],
    ["comment", "word/comments.xml|comment 9", "loose", "-"],
    ["comment", "word/comments.xml|word/comments.xml", "nameless", "-"],
    ["tracked-deletion", "word/document.xml|\u00b62 run 2", "struck", "1.1"],
  ]);
  assert.deepEqual(piece.unread, []);
  assert.equal(piece.totals?.paragraphs, 4);
});

test("parts no relationship names are found by their usual names, and one that is named and absent is stated", async () => {
  const note = (id: number, text: string): string => `<w:footnote w:id="${id}">${p(r(text))}</w:footnote>`;
  const byName = docx(
    p(r("a")),
    [],
    [
      { name: "word/footnotes.xml", data: partOf("footnotes", note(1, "one") + note(1, "again")) },
      { name: "word/header3.xml", data: partOf("hdr", p(r("head"))) },
      { name: "other/header1.xml", data: partOf("hdr", p(r("not Word's"))) },
    ],
  );
  assert.deepEqual(texts(await read(byName)).slice(1), [
    ["word/footnotes.xml|footnote 1", "one"],
    ["word/footnotes.xml|footnote 1 #2", "again"],
    ["word/header3.xml|word/header3.xml", "head"],
  ]);
  const absent = await read(docx(p(r("a")), [rel("rId1", "footnotes", "footnotes.xml")]));
  assert.deepEqual(unreads(absent.unread), [["part-unreadable", "word/footnotes.xml", "-", "part-absent"]]);
});

test("text moved with changes tracked is said once, where it went, and what a deletion holds of two lines is two lines", async () => {
  const moved = `<w:r><w:t>moved</w:t></w:r>`;
  const body =
    p(r("from "), `<w:moveFrom w:id="1" w:author="Bo">${moved}</w:moveFrom>`) +
    p(r("to "), `<w:moveTo w:id="2" w:author="Bo">${moved}</w:moveTo>`) +
    `<w:del w:id="3">${p("<w:r><w:delText>one</w:delText></w:r>")}${p("<w:r><w:delText>two</w:delText><w:br/></w:r>")}</w:del>` +
    p(`<w:ins w:id="4">${del("in and out")}</w:ins>`, "<w:rPr><w:del w:id='5'></w:del></w:rPr>");
  const bytes = docx(body);
  assert.deepEqual(kinds(await read(bytes)), [
    ["body", "0", "from ", "-"],
    ["body", "1", "to moved", "-"],
    ["tracked-deletion", "word/document.xml|\u00b61 run 2", "moved", "0.1"],
    ["tracked-deletion", "word/document.xml|\u00b63 run 1", "one\ntwo\n", "2.0"],
    ["tracked-deletion", "word/document.xml|\u00b65 run 1", "in and out", "4.0"],
  ]);
  const { envelope } = await hold(bytes);
  assert.deepEqual(
    envelope.map((e) => [e.item === "tracked-change" && e.change, spell(e.at), e.author, e.text, e.place?.n]),
    [
      ["deletion", "0.1", "Bo", "moved", 0],
      ["insertion", "1.1", "Bo", "moved", 0],
      ["deletion", "2.0", null, "one\ntwo\n", 0],
      ["deletion", "4.0", null, "in and out", 0],
      ["insertion", "4.0", null, null, 1],
    ],
  );
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("a change is kept with its words whether or not a run holds them, and text marked deleted is never the body's", async () => {
  const lost = "<w:del><w:delText>lost</w:delText></w:del>";
  const bytes = docx(
    p(r("kept "), "<w:r><w:delText>go</w:delText><w:delText>ne</w:delText></w:r>", lost, r("on")) +
      p(lost, "<w:ins><w:t>put</w:t></w:ins>", r("in")) +
      "<w:del><w:delText>between</w:delText></w:del>" +
      p(r("next")) +
      "<w:del><w:delText>after</w:delText></w:del>",
  );
  assert.deepEqual(kinds(await read(bytes)), [
    ["body", "0", "kept on", "-"],
    ["body", "1", "putin", "-"],
    ["body", "2", "next", "-"],
    ["tracked-deletion", "word/document.xml|\u00b61 run 2", "go", "0.1"],
    ["tracked-deletion", "word/document.xml|\u00b61 run 2 #2", "ne", "0.1"],
    ["tracked-deletion", "word/document.xml|\u00b61", "lost", "0"],
    ["tracked-deletion", "word/document.xml|\u00b62", "lost", "1"],
    ["tracked-deletion", "word/document.xml|\u00b63", "between", "2"],
    ["tracked-deletion", "word/document.xml|\u00b63 #2", "after", "2"],
  ]);
  const { envelope, facts } = await hold(bytes);
  assert.deepEqual(
    envelope.map((e) => [e.item === "tracked-change" && e.change, spell(e.at), e.text]),
    [
      ["deletion", "0.1", "go"],
      ["deletion", "0.1", "ne"],
      ["deletion", "0", "lost"],
      ["deletion", "1", "lost"],
      ["insertion", "1", "put"],
      ["deletion", "2", "between"],
      ["deletion", "2", "after"],
    ],
  );
  for (const { at, place } of envelope)
    for (const extent of [at, place]) assert.ok(extent !== null && checkExtentBounds(extent, facts).ok);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("the words of a watermark, which are drawn, are a text box of the paragraph that holds it", async () => {
  const drawn = '<w:r><w:pict><v:shape xmlns:v="v"><v:textpath string="DRAFT &amp; copy"/></v:shape></w:pict></w:r>';
  const bytes = docx(p(r("a"), drawn), [], [{ name: "word/header1.xml", data: partOf("hdr", p(drawn)) }]);
  assert.deepEqual(kinds(await read(bytes)), [
    ["body", "0", "a", "-"],
    ["text-box", "word/header1.xml|\u00b61", "DRAFT & copy", "-"],
    ["text-box", "word/document.xml|\u00b61", "DRAFT & copy", "0.1"],
  ]);
});

test("a comment made on a note hangs where the note does, and one marked nowhere hangs nowhere", async () => {
  const comment = (id: number): string => `<w:comment w:id="${id}">${p(r(`c${id}`))}</w:comment>`;
  const bytes = docx(
    p(r("a"), mark("footnote", 1)) + p(mark("comment", 6), mark("footnote", 2)),
    [],
    [
      { name: "word/comments.xml", data: partOf("comments", comment(5) + comment(6) + comment(7)) },
      {
        name: "word/footnotes.xml",
        data: partOf(
          "footnotes",
          `<w:footnote w:id="1">${p(r("n"), mark("comment", 5))}</w:footnote><w:footnote w:id="2">${p(mark("comment", 6))}</w:footnote>`,
        ),
      },
    ],
  );
  const comments = (await read(bytes)).units.filter((u) => u.kind === "comment");
  assert.deepEqual(
    comments.map((u) => [u.text, spell(u.anchor)]),
    [
      ["c5", "0.1"],
      ["c6", "1.0"],
      ["c7", "-"],
    ],
  );
  assert.deepEqual(
    (await hold(bytes)).envelope.map((e) => spell(e.at)),
    ["0.1", "1.0", "-"],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what is not read is stated: a picture, alone or beside words, a chart, a diagram, an embedded file, a part that is damaged", async () => {
  const body =
    p(r("words"), picture) +
    p(picture) +
    p('<w:r><c:chart xmlns:c="c" r:id="rIdChart"/></w:r>') +
    p(r("tail"), mark("footnote", 1));
  const links = [
    rel("rIdPic", "image", "media/a.png"),
    rel("rIdChart", "chart", "charts/chart1.xml"),
    rel("rIdN", "footnotes", "footnotes.xml"),
    rel("rIdH", "header", "logo.xml"),
    rel("rIdF", "footer", "footer1.xml"),
  ];
  const bytes = docx(body, links, [
    { name: "word/charts/chart1.xml", data: "<c:chart/>" },
    { name: "word/diagrams/data1.xml", data: "<dgm/>" },
    { name: "word/embeddings/sheet.xlsx", data: "E" },
    { name: "word/logo.xml", data: partOf("hdr", p(picture)) },
    { name: "word/footnotes.xml", data: partOf("footnotes", `<w:footnote w:id="1">${p(r("x&#0;y"))}</w:footnote>`) },
    { name: "word/footer1.xml", data: "<nothing/>" },
    { name: "word/comments.xml", data: partOf("comments", ""), declaredSize: 9 },
    { name: "word/media/a.png", data: "PNG" },
  ]);
  const piece = await read(bytes);
  assert.deepEqual(texts(piece), [
    ["0", "words"],
    ["3", "tail"],
  ]);
  const stated = unreads(piece.unread);
  const [comments] = stated.splice(6, 1);
  assert.deepEqual(comments?.slice(0, 3), ["part-unreadable", "word/comments.xml", "-"]);
  assert.deepEqual(stated, [
    ["picture-unread", "word/document.xml", "0", null],
    ["picture-unread", "word/document.xml", "1", null],
    ["part-not-opened", "word/embeddings/sheet.xlsx", "-", null],
    ["part-malformed", "word/footnotes.xml", "-", null],
    ["picture-unread", "word/logo.xml", "word/logo.xml|word/logo.xml", null],
    ["part-malformed", "word/footer1.xml", "-", null],
    ["part-not-opened", "word/charts/chart1.xml", "2.0", null],
    ["part-not-opened", "word/diagrams/data1.xml", "-", null],
  ]);
  assert.deepEqual((await hold(bytes)).unread, piece.unread);
  // The likeness of an object the file holds is no picture beside the object; that of one kept elsewhere is. A picture
  // may fill a shape or the page; one that repeats as a pattern is a hatching.
  const ole = (more: string): string =>
    `<w:r><w:object><v:shape xmlns:v="v"><v:imagedata r:id="rIdPic"/></v:shape><o:OLEObject xmlns:o="o"${more}/></w:object></w:r>`;
  const fill = (type: string): string =>
    `<w:r><w:pict><v:rect xmlns:v="v"><v:fill r:id="rIdPic" type="${type}"/></v:rect></w:pict></w:r>`;
  const page =
    '<w:background><v:background xmlns:v="v"><v:fill r:id="rIdPic" type="frame"/></v:background></w:background>';
  const paragraphs = p(ole(' Type="Embed"')) + p(ole(' Type="Link"')) + p(fill("frame")) + p(fill("pattern"));
  const shown = await read(
    opc(DOCX_MAIN, "word/document.xml", [], documentOf(paragraphs).replace("<w:body>", `${page}<w:body>`)),
  );
  assert.deepEqual(
    unreads(shown.unread),
    ["-", "1", "2"].map((at) => ["picture-unread", "word/document.xml", at, null]),
  );
  const many = readBounds.reading.piece_units.standard + 5;
  const pictures = await read(docx(p(picture).repeat(many) + p(r("end"))));
  assert.equal(pictures.unread.length, many - 4);
  assert.equal(pictures.unread.at(-1)?.count, 5);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a part the text shows and the package lacks is stated where it is shown, and an embedded one is a link to nothing held", async () => {
  const object = '<w:r><w:object><o:OLEObject xmlns:o="o" r:id="rIdOle"/></w:object></w:r>';
  const bytes = docx(
    p(r("a"), object) + p('<w:r><c:chart xmlns:c="c" r:id="rIdChart"/></w:r>', r("b")) + p(r("c"), picture),
    [
      rel("rIdOle", "oleObject", "embeddings/gone.bin"),
      rel("rIdChart", "chart", "charts/chart1.xml"),
      rel("rIdPic", "image", "media/gone.png"),
      rel("rIdUnused", "image", "NULL"),
    ],
    [
      { name: "word/header1.xml", data: partOf("hdr", p(r("City"), picture)) },
      { name: "word/_rels/header1.xml.rels", data: rels([rel("rIdPic", "image", "media/logo.png")]) },
    ],
  );
  const { links, unread } = await hold(bytes);
  assert.deepEqual(
    links?.map((l) => [l.partition === "undetermined" && [l.why, l.target], spell(l.from)]),
    [[["target-absent", "embeddings/gone.bin"], "0.1"]],
  );
  const header = "word/header1.xml|word/header1.xml";
  assert.deepEqual(unreads(unread), [
    ["picture-unread", "word/document.xml", "2", null],
    ["part-unreadable", "word/embeddings/gone.bin", "0.1", "part-absent"],
    ["part-unreadable", "word/charts/chart1.xml", "1.0", "part-absent"],
    ["part-unreadable", "word/media/gone.png", "2.1", "part-absent"],
    ["picture-unread", "word/header1.xml", header, null],
    ["part-unreadable", "word/media/logo.png", header, "part-absent"],
  ]);
  assert.deepEqual((await read(bytes)).unread, unread);
});

test("a picture in a text box beside the body is stated by the box's own place, once a box", async () => {
  const head = partOf("hdr", p(r("City"), box(p(picture), p(picture)), box(p(r("words")), p(picture))));
  const piece = await read(docx(p(r("a")), [], [{ name: "word/header1.xml", data: head }]));
  assert.deepEqual(unreads(piece.unread), [
    ["picture-unread", "word/header1.xml", "word/header1.xml|\u00b62", null],
    ["picture-unread", "word/header1.xml", "word/header1.xml|\u00b64", null],
  ]);
});

// ---- pieces ----

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a document's pieces are its one reading, whatever the budget, its file opened again for each", async () => {
  const bytes = sideParts();
  const whole = await read(bytes);
  assert.equal(new Set(whole.units.map((u) => JSON.stringify(u.place))).size, whole.units.length);
  for (const budget of [{ units: 1 }, { units: 5 }, { bytes: 12 }]) {
    const units: C.Unit[] = [];
    let cursor: C.UnitsCursor | null = null;
    let last: C.UnitsPiece;
    do {
      const doc = await C.openDocument(served(bytes), "docx");
      assert.ok(doc.ok);
      const piece = await doc.units(cursor, budget);
      assert.ok(piece.ok);
      units.push(...piece.units);
      cursor = piece.next;
      last = piece;
    } while (cursor !== null);
    assert.deepEqual(units, whole.units);
    assert.deepEqual(last.totals, whole.totals);
  }
  // Neither needs the other, whichever is asked first, and a host that yields changes nothing.
  const doc = await open(bytes, { yieldNow: () => Promise.reject(new Error("no")) });
  const structure = await doc.structure();
  assert.deepEqual(await doc.units(null), whole);
  assert.deepEqual(await doc.structure(), structure);
});

// ---- what a document holds beside its text ----

// canon:2c79mb — Every link is put in one of four partitions
test("every link is in its partition, with the place it is made from, and none is lost", async () => {
  const h = (attrs: string, text: string): string => `<w:hyperlink ${attrs}>${r(text)}</w:hyperlink>`;
  const code = (text: string): string => `<w:r><w:instrText>${text}</w:instrText></w:r>`;
  const char = (type: string): string => `<w:r><w:fldChar w:fldCharType="${type}"/></w:r>`;
  const body =
    '<w:bookmarkStart w:name="top"/>' +
    p('<w:bookmarkStart w:name="bm"/>', r("target")) +
    p(
      h('r:id="rIdWeb"', "a"),
      h('w:anchor="bm"', "b"),
      h('w:anchor="none"', "c"),
      h('r:id="rIdWeb" w:anchor="part"', "d"),
      h('r:id="rIdMail"', "e"),
      h('r:id="rIdGone"', "f"),
      h('w:anchor="note"', "g"),
    ) +
    p(
      char("begin"),
      code(" HYPER"),
      code('LINK "http://example.org/a\\\\b" \\l "x" \\o "tip"'),
      char("separate"),
      r("field"),
      char("end"),
      '<w:fldSimple w:instr=" HYPERLINK \\l top ">',
      r("simple"),
      "</w:fldSimple>",
      '<w:fldSimple w:instr="PAGE"/>',
    ) +
    p(r("x"), '<w:r><w:object><o:OLEObject xmlns:o="o" r:id="rIdOle"/></w:object></w:r>') +
    p(`<w:r>${either("<w:drawing><x/></w:drawing>", '<w:pict><v:x xmlns:v="v" r:id="rIdOle2"/></w:pict>')}</w:r>`) +
    '<w:bookmarkStart w:name="end"/>' +
    p('<w:hyperlink w:anchor="end"/>');
  const links = [
    web("rIdWeb", "https://example.org/a b?x=1"),
    web("rIdMail", "mailto:clerk@example.org"),
    web("rIdUnused", "page.html"),
    web("rIdFile", `data:application/pdf;base64,${PDF}`),
    { ...rel("rIdT", "attachedTemplate", "file:///C:/t.dotm"), external: true },
    rel("rIdOle", "oleObject", "embeddings/one.bin"),
    rel("rIdOle2", "oleObject", "odd/two.bin"),
    rel("rIdN", "footnotes", "footnotes.xml"),
  ];
  const { links: found, active } = await hold(
    docx(body, links, [
      { name: "word/embeddings/one.bin", data: "ONE" },
      { name: "word/odd/two.bin", data: "TWO" },
      {
        name: "word/footnotes.xml",
        data: partOf(
          "footnotes",
          `<w:footnote w:id="4">${p('<w:bookmarkStart w:name="note"/>', h('r:id="rId1"', "see"))}</w:footnote>`,
        ),
      },
      { name: "word/_rels/footnotes.xml.rels", data: rels([web("rId1", "http://example.org/law")]) },
    ]),
  );
  const sha = (text: string): string => createHash("sha256").update(text).digest("hex");
  const told = found?.map((l) => {
    const to =
      l.partition === "anchor"
        ? `${l.name} ${spell(l.to)}`
        : l.partition === "intra"
          ? `${l.name} ${l.sha256}`
          : l.partition === "undetermined"
            ? `${l.why} ${l.target}`
            : l.url;
    return [l.partition, to, spell(l.from)];
  });
  assert.deepEqual(told, [
    ["deferred", "https://example.org/a b?x=1", "1.0"],
    ["anchor", "bm 0", "1.1"],
    ["undetermined", "place-absent none", "1.2"],
    ["deferred", "https://example.org/a b?x=1#part", "1.3"],
    ["refused", "mailto:clerk@example.org", "1.4"],
    ["undetermined", "target-absent rIdGone", "1.5"],
    ["anchor", "note word/footnotes.xml|footnote 4", "1.6"],
    ["deferred", "http://example.org/a\\b#x", "2.0"],
    ["anchor", "top 0", "2.6"],
    ["anchor", "end 5", "5"],
    ["deferred", "http://example.org/law", "word/footnotes.xml|footnote 4"],
    ["deferred", "page.html", "-"],
    ["refused", `data:application/pdf;base64,${PDF}`, "-"],
    ["refused", "file:///C:/t.dotm", "-"],
    ["intra", `one.bin ${sha("ONE")}`, "3.1"],
    ["intra", `two.bin ${sha("TWO")}`, "4.0"],
  ]);
  // canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
  assert.deepEqual(active?.map((a) => a.kind).sort(), ["embedded-file", "external", "object", "object"]);
});

test("a link that holds no run is placed at its paragraph, never at the run after it", async () => {
  const bytes = docx(
    p('<w:hyperlink w:anchor="z1"/>', r("a")) +
      p('<w:hyperlink w:anchor="z2"></w:hyperlink><w:fldSimple w:instr="HYPERLINK \\l z3"/>', r("b")) +
      p(`<w:hyperlink w:anchor="z4"><w:fldSimple w:instr="PAGE"/>${r("c")}</w:hyperlink>`),
  );
  assert.deepEqual(
    (await hold(bytes)).links?.map((l) => [l.partition === "undetermined" && l.target, spell(l.from)]),
    [
      ["z1", "0"],
      ["z2", "1"],
      ["z3", "1"],
      ["z4", "2.0"],
    ],
  );
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("a field that starts a program or fetches a file is among what can act, and the address it fetches is a link", async () => {
  const field = (code: string): string =>
    `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>${code}</w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const bytes = docx(
    p(
      field(' ddeauto c:\\windows\\cmd.exe "/k calc" \\* MERGEFORMAT'),
      field('INCLUDEPICTURE "http://example.org/t.png" \\d'),
      field("PAGE"),
    ),
    [],
    [
      {
        name: "word/footer1.xml",
        data: partOf(
          "ftr",
          p(`<w:fldSimple w:instr='LINK Excel.Sheet.12 "\\\\\\\\host\\\\b.xlsx" R1C1 \\a'>${r("x")}</w:fldSimple>`),
        ),
      },
    ],
  );
  const { active, links } = await hold(bytes);
  const external = (part: string, type: string, target: string) => ({ kind: "external", link: { part, type, target } });
  assert.deepEqual(active, [
    external("word/document.xml", "DDEAUTO", "c:\\windows\\cmd.exe /k calc"),
    external("word/document.xml", "INCLUDEPICTURE", "http://example.org/t.png"),
    external("word/footer1.xml", "LINK", "Excel.Sheet.12 \\\\host\\b.xlsx R1C1"),
  ]);
  assert.deepEqual(
    links?.map((l) => ["url" in l && l.url, l.partition, spell(l.from)]),
    [
      ["http://example.org/t.png", "deferred", "0.3"],
      ["\\\\host\\b.xlsx", "refused", "word/footer1.xml|word/footer1.xml"],
    ],
  );
});

test("relationships that cannot be read are links that may be missing, never none", async () => {
  const lost = docx(
    p(`<w:hyperlink r:id="rId1">${r("a")}</w:hyperlink>`),
    [],
    [{ name: "word/_rels/document.xml.rels", data: "<nope/>" }],
  );
  const { links, unread } = await hold(lost);
  assert.deepEqual(links, []);
  assert.deepEqual(unreads(unread), [["links-unread", "word/_rels/document.xml.rels", "-", "rels-unparseable"]]);
  assert.deepEqual((await read(lost)).unread, unread);
  // What the package itself names outside the file is among what a document reaches, too.
  const { unread: own } = await hold(docx(p(r("a")), [], [{ name: "_rels/.rels", data: "<nope/>" }]));
  assert.deepEqual(own.find((u) => u.code === "links-unread")?.misses, ["links", "active"]);
});

// canon:vkfdk1 — What the envelope adds
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("the envelope is each change with its words and author and each comment, and the file's own statement of itself", async () => {
  const core = `<cp:coreProperties xmlns:cp="cp" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:creator>Ana</dc:creator><dc:title> Staff\n report </dc:title></cp:coreProperties>`;
  const comments = partOf(
    "comments",
    `<w:comment w:id="7" w:author="Cy" w:date="2026-02-03T00:00:00Z" w:initials="C">${p(r("first"))}${p(r("second"))}</w:comment><w:comment w:id="8"/>`,
  );
  const who = ' w:author="Ana" w:date="2026-01-02T00:00:00Z"';
  const bytes = docx(
    p(r("Keep "), ins("added", who), del("removed")) + p(mark("comment", 7), r("noted")),
    [],
    [
      { name: "word/comments.xml", data: comments },
      { name: "docProps/core.xml", data: core },
    ],
  );
  const doc = await open(bytes);
  assert.deepEqual(doc.head, {
    format: "docx",
    variant: null,
    title: "Staff report",
    dialect: null,
    encoding: null,
    head: null,
  });
  const { envelope, properties } = await hold(bytes);
  const change = { item: "tracked-change", initials: null } as const;
  const place = (item: string, part: string, ref: string, at: Extent | null) => ({
    kind: "envelope",
    ref,
    item,
    part,
    at,
    name: null,
    n: 0,
  });
  const at = (para: number, run: number): Extent => ({ kind: "doc-para", ref: `\u00b6${para + 1}`, para, run });
  assert.deepEqual(envelope, [
    {
      ...change,
      change: "insertion",
      place: place("tracked-change", "word/document.xml", "tracked change \u00b61 run 2", at(0, 1)),
      at: at(0, 1),
      author: "Ana",
      date: "2026-01-02T00:00:00Z",
      text: "added",
    },
    {
      ...change,
      change: "deletion",
      place: place("tracked-change", "word/document.xml", "tracked change \u00b61 run 3", at(0, 2)),
      at: at(0, 2),
      author: null,
      date: null,
      text: "removed",
    },
    {
      item: "comment",
      place: place("comment", "word/comments.xml", "comment 7", at(1, 0)),
      at: at(1, 0),
      author: "Cy",
      date: "2026-02-03T00:00:00Z",
      initials: "C",
      text: "first\nsecond",
    },
    {
      item: "comment",
      place: place("comment", "word/comments.xml", "comment 8", null),
      at: null,
      author: null,
      date: null,
      initials: null,
      text: null,
    },
  ]);
  assert.equal(properties?.creator, "Ana");
  assert.equal(properties?.modified, null);
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
// canon:2j973e — A container's extents have three states, and are never zero
test("every place given is in the grammar and inside the document by its own facts, and one past them is refused", async () => {
  const bytes = sideParts();
  const { units } = await read(bytes);
  const { facts, envelope, tables, images } = await hold(bytes);
  const places = [
    ...units.flatMap((u) => [u.place, u.anchor, u.cell]),
    ...envelope.flatMap((e) => [e.place, e.at]),
    ...(tables ?? []).map((t) => t.place),
  ];
  assert.ok(envelope.length > 0);
  for (const place of places) {
    if (place === null) continue;
    assert.ok(readExtent(place).ok, JSON.stringify(place));
    assert.ok(checkExtentBounds(place, facts).ok, JSON.stringify(place));
  }
  const outside = checkExtentBounds({ kind: "doc-para", ref: "\u00b65", para: 4 }, facts);
  assert.ok(!outside.ok && outside.code === "extent_outside" && outside.figure === 4);
  assert.deepEqual([facts.container, facts.tables, images], ["word-processing", 0, []]);
  // Nothing itemized is no count.
  assert.equal((await hold(docx(""))).facts.paragraphs, null);
});

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
test("the images are every one the container holds, by its hash, or none with why, and the parts are then not known", async () => {
  const image = { name: "word/media/a.png", data: "PNG" };
  const held = await hold(docx(p(r("a")), [], [image, { name: "word/media/note.txt", data: "t" }]));
  const sha = createHash("sha256").update("PNG").digest("hex");
  assert.deepEqual(
    held.images?.map((i) => [i.part, i.mime, i.name]),
    [[sha, "image/png", "a.png"]],
  );
  assert.equal(held.imagesWhy, null);
  assert.ok(checkExtentBounds({ kind: "image", ref: "image", part: sha }, held.facts).ok);
  // A picture is held wherever in the package it stands, in a folder of any name.
  const elsewhere = await hold(
    docx(
      p(r("a")),
      [],
      ["pics/b.png", "word/Media/b.PNG"].map((name) => ({ name, data: name })),
    ),
  );
  assert.deepEqual(
    elsewhere.images?.map((i) => i.name),
    ["b.png", "b.PNG"],
  );
  assert.equal(elsewhere.facts.parts?.filter((part) => elsewhere.images?.some((i) => i.part === part)).length, 2);
  const lost = await hold(docx(p(r("a")), [], [{ ...image, declaredSize: 99 }]));
  assert.equal(lost.images, null);
  assert.equal(lost.imagesWhy?.code, "media-part-unreadable");
  assert.equal(lost.facts.parts, null);
});

test("a macro-enabled document is read as a Word document, its variant and its macros named", async () => {
  const bytes = opc(
    "application/vnd.ms-word.document.macroEnabled.main+xml",
    "word/document.xml",
    [{ name: "word/vbaProject.bin", data: noise(64) }],
    documentOf(p(r("a"))),
  );
  assert.equal((await open(bytes)).head.variant, "docm");
  assert.deepEqual(
    (await hold(bytes)).active?.map((a) => a.kind),
    ["macros"],
  );
});

// ---- bytes as they come ----

test("a body is read in the encoding it declares, and says how much of it could not be", async () => {
  const text = documentOf(p(r("Wide caf\u00e9 text")));
  const wide = (bom: boolean): Uint8Array => new Uint8Array(Buffer.from((bom ? "\uFEFF" : "") + text, "utf16le"));
  const latin = new Uint8Array(Buffer.from(text.replace('"1.0"', '"1.0" encoding="windows-1252"'), "latin1"));
  for (const bytes of [wide(true), wide(false), latin]) {
    const piece = await read(main(bytes));
    assert.deepEqual(texts(piece), [["0", "Wide caf\u00e9 text"]]);
    assert.deepEqual(piece.unread, []);
  }
  const bad = documentOf(p(r("\u0001\u0001\u0001\u0001 tail")));
  const damaged = new TextEncoder().encode(bad).map((b) => (b === 1 ? 0xff : b));
  assert.deepEqual(unreads((await read(main(damaged))).unread), [["part-partly-decoded", "word/document.xml", "-", 4]]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a body that cannot be read refuses the document by code, the same for its units and its structure", async () => {
  const part = { ok: false, part: "word/document.xml" };
  const cases: [string, Uint8Array, object][] = [
    [
      "a reference that names no character",
      main(documentOf(p(r("a &#x110000; b")))),
      { ...part, code: "part-malformed", detail: null },
    ],
    ["another root", main("<w:settings/>"), { ...part, code: "part-malformed", detail: null }],
    ["no markup", main("words"), { ...part, code: "part-malformed", detail: null }],
    [
      "an encoding not decoded",
      main('<?xml version="1.0" encoding="x-no-such"?><w:document/>'),
      { ...part, code: "part-undecodable", detail: null },
    ],
    ["a wrong size", main(documentOf(p(r("a"))), 7), { ...part, code: "part-unreadable" }],
  ];
  for (const [what, bytes, expected] of cases) {
    const { detail, ...rest } = (await refusalOf(bytes)) as C.PartRefused;
    assert.deepEqual("detail" in expected ? { ...rest, detail } : rest, expected, what);
  }
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("one paragraph that holds more than may be kept is refused with the limit, and a document of any number is read", async () => {
  const over = { ok: false, code: "over-limit", key: readBounds.office.retained_objects.key, limit: RETAINED };
  // The body's own paragraphs and cells are not counted, and a thing kept with a place of its own counts for two.
  const shapes: [string, string, number][] = [
    ["links", p("<w:hyperlink/>".repeat(RETAINED / 2)), 1],
    ["nested tables", "<w:tbl><w:tr><w:tc>".repeat(RETAINED / 2 + 1), 2],
    ["paragraphs of a box", p(`<w:txbxContent>${p(r("a")).repeat(RETAINED)}</w:txbxContent>`), 1],
    ["nested insertions", `<w:p>${"<w:ins>".repeat(RETAINED / 2)}`, 1],
  ];
  for (const [what, body, past] of shapes)
    assert.deepEqual(await refusalOf(docx(body)), { ...over, size: RETAINED + past }, what);
  assert.equal((await read(docx("<w:p/>".repeat(RETAINED + 1)))).totals?.paragraphs, RETAINED + 1);
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  const tables = await open(docx("<w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>".repeat(RETAINED / 2 + 1)));
  const piece = await tables.units(null);
  assert.ok(piece.ok && piece.next === null && piece.totals?.paragraphs === RETAINED / 2 + 1);
  // One answer that would hold them all is refused; `many.test.ts` reads such a document's structure by pieces.
  const all = await tables.structure();
  assert.ok(!all.ok && all.code === "over-limit" && all.key === over.key);

  const text = readBounds.office.streamed_text_bytes;
  const declared = main(documentOf(p(r("a"))), text.standard + 1);
  assert.deepEqual(await C.openDocument(declared, "docx"), {
    ok: false,
    code: "over-limit",
    key: text.key,
    limit: text.standard,
    size: text.standard + 1,
  });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a document may have any number of fields, of which only what is kept is counted", async () => {
  const field = (code: string): string =>
    `<w:fldChar w:fldCharType="begin"/><w:instrText>${code}</w:instrText><w:fldChar w:fldCharType="end"/>`;
  const { facts } = await hold(docx(p(field("PAGE").repeat(RETAINED / 2 + 1))));
  assert.equal(facts.paragraphs, 1);
  // A link counts for two, and its field for no more.
  const links = docx(p(field('HYPERLINK \\l "a"').repeat(RETAINED / 4 + 5000)));
  assert.equal((await hold(links)).links?.length, RETAINED / 4 + 5000);
});

const CHARS = readBounds.office.decoded_chars;
const isOver = (answer: { readonly ok: boolean }, bound: { readonly key: string; readonly standard: number }): void => {
  assert.ok(!answer.ok && "limit" in answer && "key" in answer, JSON.stringify(answer).slice(0, 200));
  assert.deepEqual([answer.key, answer.limit], [bound.key, bound.standard]);
};

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("names no link goes to are not held, however many, and one paragraph's addresses are held to the limit on characters", async () => {
  const long = "n".repeat(60_000);
  const many = Math.ceil(CHARS.standard / long.length) + 1;
  const names = Array.from({ length: many }, (_, i) => `<w:bookmarkStart w:name="${i}${long}"/>`).join("");
  assert.deepEqual(texts(await read(docx(p(names, r("a"))))), [["0", "a"]]);
  assert.deepEqual((await hold(docx(p(names)))).links, []);
  const beside = [{ name: "word/header1.xml", data: partOf("hdr", `${"<w:p/>".repeat(RETAINED + 1)}${p(r("b"))}`) }];
  assert.deepEqual(texts(await read(docx(p(r("a")), [], beside))).at(-1), ["word/header1.xml|word/header1.xml", "b"]);

  // One address, however many links name it, is one; joined with a place of its own for each link, it is many.
  const linksTo = (n: number, place: (i: number) => string): Uint8Array =>
    docx(p(...Array.from({ length: n }, (_, i) => `<w:hyperlink r:id="h" w:anchor="${place(i)}"/>`)), [
      web("h", `http://example.org/${long}`),
    ]);
  assert.equal((await hold(linksTo(many, () => "i"))).links?.length, many);
  isOver(await (await open(linksTo(many, (i) => `i${i}`))).structure(), CHARS);
});

test("what a document's parts hold together is held to the limits, though each part alone is within them", async () => {
  const each = RETAINED / 4 + 1;
  const links = partOf("hdr", p('<w:hyperlink w:anchor="a"/>'.repeat(each)));
  const parts = [1, 2].map((n) => ({ name: `word/header${n}.xml`, data: links }));
  const doc = await open(docx(p(r("a")), [], parts));
  assert.ok((await doc.units(null)).ok);
  isOver(await doc.structure(), readBounds.office.retained_objects);
  // The paragraphs of a part are let go once it is read.
  const paragraphs = parts.map(({ name }) => ({ name, data: partOf("hdr", "<w:p/>".repeat(each)) }));
  assert.equal((await hold(docx(p(r("a")), [], paragraphs))).facts.paragraphs, 1);
});

test("styles past the limit are stated by the units and the structure alike, and the text is read", async () => {
  const styles = partOf("styles", '<w:style w:styleId="a"/>'.repeat(RETAINED + 1));
  const bytes = docx(styled('<w:pStyle w:val="Heading1"/>', "a"), [], [{ name: "word/styles.xml", data: styles }]);
  const piece = await read(bytes);
  assert.equal(piece.units[0]?.level, 1);
  assert.deepEqual(unreads(piece.unread), [["part-unreadable", "word/styles.xml", "-", "over-limit"]]);
  assert.deepEqual((await hold(bytes)).unread, piece.unread);
});

test("markup of any shape is read for what stands before its fault", async () => {
  const shapes: string[] = [
    `<w:comment ${"x".repeat(200_000)}`,
    '<a b="'.repeat(40_000),
    "<!x>".repeat(200_000),
    "<".repeat(300_000),
    `<!--${"-".repeat(300_000)}`,
    "</w:p></w:tc></w:tbl></w:ins></w:txbxContent></w:r></w:pPrChange>".repeat(20_000),
    `<w:p><w:pPr><w:pPrChange>${"<w:pPrChange>".repeat(1000)}`,
    `<w:p><w:r><w:instrText>HYPERLINK "${'\\"'.repeat(100_000)}</w:instrText><w:fldChar w:fldCharType="end"/>`,
    `<w:p><w:r>${"<w:t>a</w:t>".repeat(100_000)}`,
  ];
  for (const shape of shapes) {
    const piece = await read(docx(p(r("kept")) + shape));
    assert.equal(piece.units[0]?.text, "kept", shape.slice(0, 40));
  }
  // Properties left open hide none of the text after them.
  const open = await read(docx(`<w:p><w:pPr><w:pPrChange>${r("a")}</w:p>${p(r("b"))}`));
  assert.deepEqual(texts(open), [
    ["0", "a"],
    ["1", "b"],
  ]);
});

test("a source lost at any read is told as that, never as a document without what was not read", async () => {
  const bytes = sideParts();
  const failing = (good: number) => {
    let asked = 0;
    return {
      size: bytes.length,
      lost: () => asked > good,
      read: async (offset: number, length: number) => {
        if (++asked > good) throw new Error("gone");
        return bytes.slice(offset, offset + length);
      },
    };
  };
  const all = async (source: Parameters<typeof C.openDocument>[0]): Promise<unknown[]> => {
    const doc = await C.openDocument(source, "docx");
    return doc.ok ? [await doc.units(null), await doc.structure()] : [doc];
  };
  const whole = await all(bytes);
  const gone = { ok: false, code: "source-unreadable", detail: null };
  for (let good = 0; ; good++) {
    const source = failing(good);
    const answers = await all(source);
    if (!source.lost()) break;
    assert.deepEqual(answers.at(-1), gone, `after ${good} reads`);
    if (answers.length === 2 && !(answers[0] as { ok: boolean }).ok) assert.deepEqual(answers[0], gone);
    else if (answers.length === 2) assert.deepEqual(answers[0], whole[0]);
  }
});

test("a file with bytes changed anywhere answers a reading or a code, and never throws", async () => {
  const bytes = sideParts();
  const at = noise(600, 11);
  for (let k = 0; k < 200; k++) {
    const damaged = bytes.slice();
    for (let i = 0; i < 3; i++) {
      const place = ((at[k + i] ?? 0) * 256 + (at[k + i + 200] ?? 0)) % damaged.length;
      damaged[place] = at[k + i + 400] ?? 0;
    }
    const doc = await C.openDocument(damaged, "docx");
    for (const answer of doc.ok ? [await doc.units(null), await doc.structure()] : [doc])
      assert.ok(answer.ok || typeof answer.code === "string");
  }
});
