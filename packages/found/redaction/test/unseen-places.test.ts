// What a file keeps in places that are easily passed over: shapes that are grouped, turned or placed by a layout, what lies
// over words, a header that no page has, the words of tags, of fields and of forms. And that what repeats is told once.

import assert from "node:assert/strict";
import { test } from "node:test";
import { findUnseen, type Unseen } from "../contract.ts";
import { changed, fixture, utf8 } from "./support.ts";

const looks = (text: string): readonly string[] => [...text.matchAll(/\d+ Mast Lane/g)].map(([one]) => one);

async function unseen(bytes: Uint8Array) {
  const read = await findUnseen(bytes, looks);
  assert.ok(read.ok, JSON.stringify(read));
  return {
    all: (what: Unseen<string>["what"]) => read.holds.filter((held) => held.what === what),
    untold: read.untold.map(({ why, at }) => (at === null ? why : `${why} ${at.ref}`)),
    /** What may lie beneath something, and where. */
    beneath: read.untold.flatMap(({ why, at }) => (why === "beneath" ? [at?.ref ?? null] : [])),
  };
}

const shape = (id: number, says: string, place: string, fill = "", held = "") =>
  `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="Shape ${id}"/><p:cNvSpPr/><p:nvPr>${held}</p:nvPr></p:nvSpPr><p:spPr>${place}${fill}</p:spPr>` +
  `<p:txBody><a:bodyPr/><a:p><a:r><a:t>${says}</a:t></a:r></a:p></p:txBody></p:sp>`;
const at = (x: number, y: number, w: number, h: number, more = "", turn = "") =>
  `<a:xfrm${turn}><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/>${more}</a:xfrm>`;

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8ghvb1 — Undetermined is a first-class answer
test("a shape beside its slide is listed though it stands in a group, turns, or is placed by its layout; one under another is untold", async () => {
  // The group is drawn at twice its own measure, so that what it holds at 5,000,000 stands at 10,000,000.
  const group =
    `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="20" name="Group 20"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr>` +
    `${at(0, 0, 12_000_000, 4_000_000, '<a:chOff x="0" y="0"/><a:chExt cx="6000000" cy="2000000"/>')}</p:grpSpPr>` +
    `${shape(21, "In the group", at(5_000_000, 0, 500_000, 500_000))}${shape(22, "On the slide", at(1_000_000, 0, 500_000, 500_000))}</p:grpSp>`;
  // As wide as it says it would reach the slide; turned by a quarter it doesn't.
  const turned = shape(23, "Turned", at(-3_000_000, 2_000_000, 4_000_000, 200_000, "", ' rot="5400000"'));
  const placed = shape(24, "By the layout", "", "", '<p:ph type="body" idx="77"/>');
  const deck = await unseen(
    changed(fixture("deck.pptx"), {
      "ppt/slides/slide1.xml": (was) => was.replace("</p:spTree>", `${group}${turned}${placed}</p:spTree>`),
      "ppt/slides/slide2.xml": (was) =>
        was.replace(
          "</p:spTree>",
          `${shape(30, "Beneath", at(1_000_000, 3_000_000, 900_000, 300_000))}` +
            `${shape(31, "", at(900_000, 2_900_000, 1_200_000, 500_000), '<a:solidFill><a:srgbClr val="000000"/></a:solidFill>')}</p:spTree>`,
        ),
      "ppt/slideLayouts/slideLayout2.xml": (was) =>
        was.replace(
          "</p:spTree>",
          `${shape(40, "Write here", at(9_500_000, 0, 500_000, 500_000), "", '<p:ph type="body" idx="77"/>')}</p:spTree>`,
        ),
    }),
  );
  const [beside, ...others] = deck.all("hidden_shape");
  assert.deepEqual(others, []);
  assert.deepEqual(
    [beside?.at?.ref, beside?.many, beside?.says],
    ["slide 1", 3, "In the group\nTurned\nBy the layout"],
  );
  assert.deepEqual(deck.beneath, ["slide 2"]);

  const open = await unseen(
    changed(fixture("deck.odp"), {
      "content.xml": (was) =>
        was.replace(
          "<presentation:notes",
          '<draw:g><draw:frame svg:width="4cm" svg:height="1cm" svg:x="40cm" svg:y="1cm"><draw:text-box><text:p>Ask at 4 Mast Lane</text:p></draw:text-box></draw:frame></draw:g><presentation:notes',
        ),
    }),
  );
  const shapes = open.all("hidden_shape");
  assert.deepEqual(
    shapes.map((one) => [one.at?.ref, one.says, one.found]),
    [["slide 1", "Ask at 4 Mast Lane", ["4 Mast Lane"]]],
  );
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("of a text are told the header that no page has, a field's code, a link's tip, a picture that nothing names, and that a shape lies over its words", async () => {
  const over =
    '<w:r><w:drawing><wp:anchor xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" behindDoc="0"><wp:wrapNone/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData><wps:wsp xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:spPr><a:solidFill><a:srgbClr val="000000"/></a:solidFill></wps:spPr></wps:wsp></a:graphicData></a:graphic></wp:anchor></w:drawing></w:r>';
  const field =
    '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> XE "Gonzalez, </w:instrText></w:r><w:r><w:instrText>4 Mast Lane" </w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>';
  const text = await unseen(
    changed(fixture("report.docx"), {
      "word/document.xml": (was) =>
        was
          .replace("</w:p>", `${over}${field}<w:hyperlink w:anchor="a" w:tooltip="Her own page"/></w:p>`)
          .replace(/(<w:sectPr\b[^>]*>)/, '$1<w:headerReference w:type="first" r:id="rIdFirst"/>'),
      "word/_rels/document.xml.rels": (was) =>
        was.replace(
          "</Relationships>",
          '<Relationship Id="rIdFirst" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header9.xml"/></Relationships>',
        ),
      "[Content_Types].xml": (was) =>
        was.replace(
          "</Types>",
          '<Override PartName="/word/header9.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Default Extension="png" ContentType="image/png"/></Types>',
        ),
      "word/header9.xml":
        '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Draft for the mayor</w:t></w:r></w:p></w:hdr>',
      "word/media/image9.png": new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
    }),
  );
  assert.deepEqual(
    text.all("hidden_words").map(({ says }) => says),
    ["Draft for the mayor"],
  );
  const [side] = text.all("side_words");
  assert.deepEqual([side?.says, side?.found], ['XE "Gonzalez, 4 Mast Lane"\nHer own page', ["4 Mast Lane"]]);
  assert.equal(text.all("hidden_picture")[0]?.many, 1);
  assert.deepEqual(text.beneath, [null]);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("of a sheet are told what it says beside its cells and the other figures kept for them, and which cell a drawing lies over", async () => {
  const sheet = await unseen(
    changed(fixture("payments.xlsx"), {
      "xl/worksheets/sheet1.xml": (was) =>
        was.replace(
          "</sheetData>",
          '</sheetData><scenarios><scenario name="Worst" user="Ann Bo" count="1"><inputCells r="A2" val="12"/></scenario></scenarios>' +
            '<dataValidations count="1"><dataValidation type="whole" prompt="Ask at 4 Mast Lane" sqref="D1"><formula1>1</formula1></dataValidation></dataValidations>',
        ),
      "xl/drawings/drawing1.xml": (was) => was.replace("<xdr:col>4</xdr:col>", "<xdr:col>0</xdr:col>"),
    }),
  );
  const [side] = sheet.all("side_words");
  assert.deepEqual([side?.says, side?.found], ["Ask at 4 Mast Lane\nWorst\nAnn Bo\n12", ["4 Mast Lane"]]);
  assert.deepEqual(sheet.beneath, ["Payments!A2"]);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a page's tags are told by their words alone, what it repeats once, and of very many homes the first and that there are more", async () => {
  const many = Array.from({ length: 30 }, (_, i) => `${i + 1} Mast Lane`).join(", ");
  const link = '<a href="mailto:vera@example.org">Write</a>';
  const page = await unseen(
    utf8(
      `<html><body class="wide page"><p TITLE="Her own words" data-id="a1b2c3d4" data-note="seen by Vera">Shown</p>${link}${link}` +
        `<select><option>Ann</option><option>Bo</option></select><dialog>${many}</dialog></body></html>`,
    ),
  );
  assert.deepEqual(
    page.all("side_words").map(({ says, many }) => [says, many]),
    [["Her own words\nseen by Vera", 2]],
  );
  assert.deepEqual(
    page.all("link").map(({ says, many }) => [says, many]),
    [["mailto:vera@example.org", 2]],
  );
  assert.equal(page.all("choices")[0]?.says, "Ann\nBo");
  const [closed] = page.all("hidden_words");
  assert.deepEqual([closed?.found.length, closed?.found[0], closed?.more], [20, "1 Mast Lane", true]);
  assert.deepEqual(page.untold, []);
});
