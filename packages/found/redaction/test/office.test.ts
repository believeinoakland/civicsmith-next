import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { decodePng } from "@civicsmith/found-images";
import { type Place, redactFile } from "../contract.ts";
import { png } from "./pictures.ts";
import {
  cells,
  changed,
  copied,
  fixture,
  holds,
  MARK,
  para,
  part,
  refused,
  said,
  slide,
  textOf,
  unzip,
} from "./support.ts";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const WHERE = [26, 45] as const;

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a name goes from its paragraph in Word and OpenDocument texts, however many runs it is written in, and the rest stays", async () => {
  for (const [file, format] of [
    ["report.docx", "docx"],
    ["report.odt", "odt"],
  ] as const) {
    const bytes = fixture(file);
    const was = await said(bytes, format);
    assert.match(was[1]!, /by Maria Gonzalez-Ruiz, who/);
    const before = bytes.slice();
    const r = copied(await redactFile(bytes, [para(1, WHERE)]));
    assert.deepEqual(bytes, before, "the original is not written to");
    const now = await said(r.bytes, format);
    assert.equal(now[1], `The complaint was made by ${MARK}, who lives at 12 Elm Street, Oakland.`);
    assert.deepEqual([now[0], ...now.slice(2)], [was[0], ...was.slice(2)]);
    assert.doesNotMatch(holds(r.bytes), /Maria|Gonzalez|Ruiz/);
    assert.equal(r.format, format);
    assert.deepEqual([r.unsought, r.stillShown], [[], []]);
  }
});

test("a whole paragraph and a table's cell are marked in place, and every paragraph keeps its number", async () => {
  const cell: Place = { at: "extent", extent: { kind: "doc-table", ref: "table 1 B2", table: 0, cell: "B2" } };
  const r = copied(await redactFile(fixture("report.docx"), [para(2), cell]));
  const was = await said(fixture("report.docx"), "docx");
  const now = await said(r.bytes, "docx");
  assert.deepEqual(
    now,
    was.map((t, i) => (i === 2 || t === "510-555-0147" ? MARK : t)),
  );
  assert.doesNotMatch(holds(r.bytes), /4 May|555/);
  assert.equal(r.mediaType, DOCX);
});

test("the thumbnail and stored data of a Word file never stay, and the copy says so", async () => {
  const r = copied(await redactFile(fixture("report.docx"), [para(2)]));
  const names = Object.keys(unzip(r.bytes));
  assert.ok(!names.some((n) => /thumbnail|customXml/.test(n)), names.join());
  assert.deepEqual([...r.leftOut].sort(), ["program_data", "thumbnails"]);
  assert.doesNotMatch(textOf(unzip(r.bytes)["[Content_Types].xml"]!), /customXml/);
  assert.doesNotMatch(textOf(unzip(r.bytes)["_rels/.rels"]!), /thumbnail/);
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a passage still shown elsewhere refuses the copy and says where; allowed, it is given with those places", async () => {
  const file = changed(fixture("report.docx"), {
    "word/header1.xml": (s) => s.replace("City of Oakland", "On Maria Gonzalez Ruiz"),
  });
  const no = await redactFile(file, [para(1, WHERE)]);
  assert.equal(refused(no), "removal_unproven/still_shown/null");
  assert.ok(!no.ok);
  assert.deepEqual(
    no.shownAt.map((e) => e.kind === "doc-part" && e.part),
    ["word/header1.xml"],
  );
  const yes = copied(await redactFile(file, [para(1, WHERE)], { shownElsewhere: "allow" }));
  assert.deepEqual(yes.stillShown, no.shownAt);
  const both = copied(await redactFile(file, [para(1, WHERE), part("word/header1.xml", "word/header1.xml")]));
  assert.doesNotMatch(holds(both.bytes), /Maria/);
});

test("words deleted with changes tracked and where a link leads go with the paragraph they are in", async () => {
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) =>
      s.replace(
        "<w:r><w:t>Gonzalez-Ruiz</w:t></w:r>",
        '<w:hyperlink r:id="rId90" w:tooltip="Write to her"><w:r><w:t>Gonzalez-Ruiz</w:t></w:r></w:hyperlink>' +
          '<w:del w:id="9" w:author="J"><w:r><w:delText>the tenant at number 12</w:delText></w:r></w:del>',
      ),
    "word/_rels/document.xml.rels": (s) =>
      s.replace(
        "</Relationships>",
        '<Relationship Id="rId90" TargetMode="External" Target="mailto:mgr@x.org" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink"/></Relationships>',
      ),
  });
  const r = copied(await redactFile(file, [para(1, WHERE)]));
  assert.doesNotMatch(holds(r.bytes), /mgr@x|tenant at|Write to her/);
  assert.ok(r.leftOut.includes("links") && r.leftOut.includes("tracked_changes"));
});

test("a removed passage in a part no reader is shown is emptied: a property, a bookmark, a variable", async () => {
  const file = changed(fixture("report.docx"), {
    "docProps/core.xml": (s) => s.replace("Report on 12 Elm Street", "On Maria González Ruiz"),
    "word/settings.xml": (s) =>
      s.replace(
        "</w:settings>",
        '<w:docVars><w:docVar w:name="who" w:val="MARIA GONZALEZ RUIZ"/></w:docVars></w:settings>',
      ),
  });
  const r = copied(await redactFile(file, [para(1, WHERE)]));
  assert.doesNotMatch(holds(r.bytes), /gonz/i);
  assert.ok(r.leftOut.includes("hidden_words"));
});

test("the same words written a second time for older programs go with a text box's", async () => {
  const box = (words: string): string => `<w:txbxContent><w:p><w:r><w:t>${words}</w:t></w:r></w:p></w:txbxContent>`;
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) =>
      s.replace(
        "<w:r><w:t>Gonzalez-Ruiz</w:t></w:r>",
        `<w:r><mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice Requires="wps"><w:drawing>${box("Al")}</w:drawing></mc:Choice><mc:Fallback><w:pict>${box("Al")}</w:pict></mc:Fallback></mc:AlternateContent></w:r>`,
      ),
  });
  const units = await said(file, "docx");
  assert.equal(units.filter((t) => t === "Al").length, 1);
  const { read } = await import("./support.ts");
  const at = (await read(file, "docx")).find((u) => u.text === "Al")!;
  const r = copied(await redactFile(file, [{ at: "extent", extent: at.place }]));
  assert.doesNotMatch(textOf(unzip(r.bytes)["word/document.xml"]!), />Al</);
  // Two letters are found anywhere by chance, so they are not looked for, and the copy says so.
  assert.deepEqual(r.unsought, [0]);
});

test("a property goes by the name the file gives it, and its words are not looked for on the page", async () => {
  const file = changed(fixture("report.docx"), {
    "docProps/core.xml": (s) => s.replace("Jane Doe", "Peter Marsh"),
    "docProps/app.xml": (s) => s.replace("</Properties>", "<Manager>Peter Marsh</Manager></Properties>"),
  });
  const r = copied(await redactFile(file, [{ at: "metadata", field: "creator" }]));
  assert.doesNotMatch(textOf(unzip(r.bytes)["docProps/core.xml"]!), /Marsh|creator/);
  assert.doesNotMatch(textOf(unzip(r.bytes)["docProps/app.xml"]!), /Marsh/);
  assert.ok((await said(r.bytes, "docx")).includes("Peter Marsh"));
  assert.equal(
    refused(await redactFile(file, [{ at: "metadata", field: "nickname" }])),
    "place_unknown/place_absent/0",
  );
});

test("macros go, and the file is then one without them", async () => {
  const type = (s: string): string => `application/vnd.${s}.main+xml`;
  const file = changed(fixture("report.docx"), {
    "[Content_Types].xml": (s) =>
      s.replace(type("openxmlformats-officedocument.wordprocessingml.document"), type("ms-word.document.macroEnabled")),
    "word/vbaProject.bin": "a program",
    "word/_rels/document.xml.rels": (s) =>
      s.replace(
        "</Relationships>",
        '<Relationship Id="rId91" Target="vbaProject.bin" Type="http://schemas.microsoft.com/office/2006/relationships/vbaProject"/></Relationships>',
      ),
  });
  const r = copied(await redactFile(file, [para(2)]));
  assert.ok(r.leftOut.includes("active_content"));
  assert.ok(!("word/vbaProject.bin" in unzip(r.bytes)));
  assert.doesNotMatch(textOf(unzip(r.bytes)["[Content_Types].xml"]!), /macroEnabled/);
  assert.doesNotMatch(textOf(unzip(r.bytes)["word/_rels/document.xml.rels"]!), /vbaProject/);
  assert.equal(r.mediaType, DOCX);
});

test("a file with an embedded object, which cannot be judged, is refused", async () => {
  const file = changed(fixture("report.docx"), { "word/embeddings/oleObject1.bin": "anything" });
  assert.equal(refused(await redactFile(file, [para(2)])), "removal_unproven/part_unread/null");
});

test("a picture in a file goes black by its own hash", async () => {
  const picture = png(20, 10, (x) => [x * 10, 200, 90]);
  const file = changed(fixture("report.docx"), {
    "word/media/image1.png": picture,
    "[Content_Types].xml": (s) => s.replace("<Default ", '<Default Extension="png" ContentType="image/png"/><Default '),
  });
  const hash = createHash("sha256").update(picture).digest("hex");
  const place: Place = { at: "extent", extent: { kind: "image", ref: "image", part: hash } };
  const r = copied(await redactFile(file, [place]));
  const now = await decodePng(unzip(r.bytes)["word/media/image1.png"]!);
  assert.ok(now.ok && now.width === 20 && now.height === 10);
  assert.ok(now.samples.every((v) => v === 0));
  assert.deepEqual(r.unsought, [0]);
});

test("a slide's words go with its notes, and the next slide stays", async () => {
  for (const [file, format] of [
    ["deck.pptx", "pptx"],
    ["deck.odp", "odp"],
  ] as const) {
    const r = copied(await redactFile(fixture(file), [slide(1)]));
    const now = await said(r.bytes, format);
    assert.equal(now[0], `${MARK}\n${MARK}\n${MARK}`);
    assert.equal(now[1], "Next steps\nHold a hearing in June");
    assert.equal(now[2], MARK);
    assert.doesNotMatch(holds(r.bytes), /Maria|Marsh|unnamed/);
  }
});

// ---- cells ----

const row = async (b: Uint8Array, format: "xlsx" | "ods"): Promise<string[]> => (await said(b, format))[0]!.split("\n");

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("cells go with their stored strings and what a chart kept of them, and every other cell reads as it did", async () => {
  for (const [file, format] of [
    ["payments.xlsx", "xlsx"],
    ["payments.ods", "ods"],
  ] as const) {
    const was = await row(fixture(file), format);
    assert.equal(was[1], "Maria Gonzalez\t125000\tfirst");
    const r = copied(await redactFile(fixture(file), [cells("Payments", "A2:B2")]));
    const now = await row(r.bytes, format);
    assert.deepEqual(now, [was[0], `${MARK}\t${MARK}\tfirst`, ...was.slice(2)]);
    assert.doesNotMatch(holds(r.bytes), /Maria|125000/, file);
    assert.ok(r.leftOut.includes("chart_values"));
    assert.ok((await said(r.bytes, format)).includes("Lives at 12 Elm Street"));
  }
});

test("a number that stands in another sheet is still shown there, by its sheet", async () => {
  for (const file of ["payments.xlsx", "payments.ods"]) {
    const no = await redactFile(fixture(file), [cells("Payments", "B3")]);
    assert.ok(!no.ok && no.detail === "still_shown");
    assert.deepEqual(
      no.shownAt.map((e) => e.kind === "sheet-range" && e.sheet),
      ["Other"],
    );
    const yes = copied(await redactFile(fixture(file), [cells("Payments", "B3")], { shownElsewhere: "allow" }));
    assert.equal((await said(yes.bytes, file.endsWith("ods") ? "ods" : "xlsx"))[1], "Unrelated words\n\t98000");
  }
});

test("a table's heading takes a name of its own, in its cell and in the table alike", async () => {
  const r = copied(await redactFile(fixture("payments.xlsx"), [cells("Payments", "A1:B1")]));
  assert.match(textOf(unzip(r.bytes)["xl/tables/table1.xml"]!), new RegExp(`name="${MARK}1".*name="${MARK}2"`, "s"));
  assert.equal((await row(r.bytes, "xlsx"))[0], `${MARK}1\t${MARK}2\tNote`);
});

test("a formula a removed cell shared is written out in the cells that keep it", async () => {
  const sheet = (rows: string) => (s: string) =>
    s.replace(/<sheetData>[\s\S]*<\/sheetData>/, `<sheetData>${rows}</sheetData>`);
  const shared = '<c r="A1"><v>1</v></c><c r="B1"><f t="shared" ref="B1:B2" si="0">A1*2</f><v>7777</v></c>';
  const file = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet2.xml": sheet(
      `<row r="1">${shared}</row><row r="2"><c r="A2"><v>3</v></c><c r="B2"><f t="shared" si="0"/><v>6</v></c></row>`,
    ),
  });
  const r = copied(await redactFile(file, [cells("Other", "B1")]));
  const xml = textOf(unzip(r.bytes)["xl/worksheets/sheet2.xml"]!);
  assert.match(xml, /<c r="B2"><f>A2\*2<\/f><v>6<\/v><\/c>/);
  assert.doesNotMatch(xml, /7777|shared/);
});

test("a string no cell shows any longer is not left in the store of strings", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/sharedStrings.xml": (s) => s.replace("</sst>", "<si><t>what a cell once said</t></si></sst>"),
  });
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  assert.doesNotMatch(holds(r.bytes), /once said/);
});

test("one of a run of like cells and rows of an OpenDocument sheet goes, and the rest keep their places", async () => {
  const like =
    '<table:table-row table:number-rows-repeated="3"><table:table-cell table:number-columns-repeated="2" office:value-type="string"><text:p>Likewise</text:p></table:table-cell></table:table-row>';
  const file = changed(fixture("payments.ods"), {
    "content.xml": (s) =>
      s.replace(/(<table:table table:name="Other"[^>]*>(?:<table:table-column[^>]*\/>)*)/, `$1${like}`),
  });
  const r = copied(await redactFile(file, [cells("Other", "B2")], { shownElsewhere: "allow" }));
  const now = (await said(r.bytes, "ods"))[1]!.split("\n");
  assert.deepEqual(now.slice(0, 4), [
    "Likewise\tLikewise",
    `Likewise\t${MARK}`,
    "Likewise\tLikewise",
    "Unrelated words",
  ]);
});

test("a formula and a defined name that hold a removed cell's words go; a sheet named by them refuses the copy", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/workbook.xml": (s) =>
      s.replace(
        "</sheets>",
        '</sheets><definedNames><definedName name="who">"Maria Gonzalez"</definedName></definedNames>',
      ),
    "xl/worksheets/sheet2.xml": (s) =>
      s.replace(
        "</sheetData>",
        '<row r="9"><c r="A9"><f>COUNTIF(Payments!A:A,"Maria Gonzalez")</f><v>1</v></c></row></sheetData>',
      ),
  });
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.match(textOf(unzip(r.bytes)["xl/worksheets/sheet2.xml"]!), /<c r="A9"><v>1<\/v><\/c>/);
  const named = changed(fixture("payments.xlsx"), {
    "xl/workbook.xml": (s) => s.replace('name="Other"', 'name="Peter Marsh"'),
  });
  assert.equal(refused(await redactFile(named, [cells("Payments", "A3")])), "removal_unproven/still_hidden/null");
});

test("a workbook with a pivot table's own copy of its data is refused", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/pivotCache/pivotCacheRecords1.xml": "<pivotCacheRecords><r><s v='Maria Gonzalez'/></r></pivotCacheRecords>",
  });
  assert.equal(refused(await redactFile(file, [cells("Payments", "A2")])), "removal_unproven/part_unread/null");
});

test("a place an office file does not have, or has nothing in, is refused by its index", async () => {
  const [docx, xlsx] = [fixture("report.docx"), fixture("payments.xlsx")];
  const refusals: readonly (readonly [Uint8Array, Place, string])[] = [
    [docx, para(99), "place_absent"],
    [docx, para(2, [0, 5000]), "place_absent"],
    [docx, slide(1), "place_absent"],
    [docx, { at: "page", page: 0 }, "place_kind"],
    [docx, { at: "area", page: 0, box: [0, 0, 9, 9] }, "place_kind"],
    [docx, { at: "extent", extent: { kind: "document", ref: "all" } }, "place_kind"],
    [docx, { at: "extent", extent: { kind: "image", ref: "i", part: "0".repeat(64) } }, "place_absent"],
    [docx, { at: "extent", extent: { kind: "doc-para", ref: "¶1", para: -1 } }, "place_malformed"],
    [docx, { at: "extent", extent: "¶1" }, "place_malformed"],
    [docx, para(2, [4, 4]), "place_malformed"],
    [xlsx, cells("Payments", "H50"), "place_empty"],
    [xlsx, cells("Nowhere", "A1"), "place_absent"],
  ];
  for (const [file, place, detail] of refusals) {
    const good = file === docx ? para(0) : cells("Payments", "C2");
    assert.equal(refused(await redactFile(file, [good, place])), `place_unknown/${detail}/1`, JSON.stringify(place));
  }
});

test("a damaged package and an encrypted one are refused as unreadable", async () => {
  const cut = fixture("report.docx").slice(0, 9000);
  assert.equal(refused(await redactFile(cut, [para(0)], { declaredType: DOCX })), "file_unreadable/damaged/null");
  const locked = changed(fixture("report.odt"), {
    "META-INF/manifest.xml": (s) =>
      s.replace(
        /(<manifest:file-entry[^>]*full-path="content.xml"[^>]*)\/>/,
        "$1><manifest:encryption-data/></manifest:file-entry>",
      ),
  });
  assert.equal(refused(await redactFile(locked, [para(0)])), "file_unreadable/encrypted/null");
});
