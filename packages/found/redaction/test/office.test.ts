import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { openDocument } from "@civicsmith/found-formats";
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
  read,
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

test("one tracked change goes by its place in the envelope, and those beside it stay", async () => {
  const added = (id: number, words: string): string =>
    `<w:ins w:id="${id}" w:author="J"><w:r><w:t xml:space="preserve"> ${words}</w:t></w:r></w:ins>`;
  const texts = ["the first witness", "her sister Paula", "a third neighbor"];
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) =>
      s.replace("<w:r><w:t>Gonzalez-Ruiz</w:t></w:r>", (was) => was + texts.map((t, i) => added(i + 90, t)).join("")),
  });
  const opened = await openDocument(file, "docx");
  assert.ok(opened.ok);
  const beside = await opened.structurePiece(null);
  assert.ok(beside.ok);
  const { place } = beside.lists.envelope.find((e) => e.text?.trim() === texts[1])!;
  const r = copied(await redactFile(file, [{ at: "extent", extent: place }]));
  const was = await said(file, "docx");
  assert.deepEqual(
    (await said(r.bytes, "docx")).map((t) => t.replace(/\s+/g, "")),
    was.map((t) => t.replace(texts[1]!, MARK).replace(/\s+/g, "")),
  );
  assert.doesNotMatch(holds(r.bytes), /Paula/);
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

// ---- what no reader is shown ----

const inReceived = (more: string) => (s: string) =>
  s.replace("The council received it on 4 May.</w:t></w:r>", `The council received it on 4 May.</w:t></w:r>${more}`);
const field = (code: string): string => `<w:r><w:instrText>${code}</w:instrText></w:r>`;
const drawn = (docPr: string, inside = ""): string =>
  `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:docPr id="7" ${docPr}/>${inside}</wp:inline></w:drawing></w:r>`;
const relates =
  (id: string, target: string, more = "") =>
  (s: string) =>
    s.replace(
      "</Relationships>",
      `<Relationship Id="${id}" Target="${target}" ${more} Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/x"/></Relationships>`,
    );

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a field's code that repeats a name goes, though the paragraph it stands in is shown; so does a coded address", async () => {
  const file = changed(fixture("report.docx"), {
    "word/document.xml": inReceived(
      `${field('HYPERLINK "mailto:maria.gonzalez.ruiz@x.org"')}<w:hyperlink r:id="rId90"/>`,
    ),
    "word/_rels/document.xml.rels": relates(
      "rId90",
      "https://x.org/?q=Maria%20Gonzalez%2DRuiz",
      'TargetMode="External"',
    ),
  });
  const r = copied(await redactFile(file, [para(1, WHERE)]));
  assert.doesNotMatch(holds(r.bytes), /maria/i);
  assert.ok((await said(r.bytes, "docx")).includes("The council received it on 4 May."));
  assert.ok(r.leftOut.includes("hidden_words"));
});

test("a paragraph marked whole leaves nothing beside its words: a field's code, a drawing's name, a hidden text's words", async () => {
  const docx = changed(fixture("report.docx"), {
    "word/document.xml": inReceived(
      `${field("COMMENTS secret words")}${drawn('name="secret name" descr="secret picture"')}<w:sdt><w:sdtPr><w:alias w:val="secret label"/></w:sdtPr><w:sdtContent><w:r><w:t> Seen.</w:t></w:r></w:sdtContent></w:sdt>`,
    ),
  });
  const r = copied(await redactFile(docx, [para(2)]));
  assert.doesNotMatch(holds(r.bytes), /secret|Seen/);
  assert.ok(r.leftOut.includes("hidden_words") && r.leftOut.includes("text_descriptions"));
  const odt = changed(fixture("report.odt"), {
    "content.xml": (s) =>
      s.replace("on 4 May.", 'on 4 May.<text:hidden-text text:condition="ooow:1" text:string-value="secret words"/>'),
  });
  const o = copied(await redactFile(odt, [para(2)]));
  assert.doesNotMatch(holds(o.bytes), /secret/);
  assert.ok(o.leftOut.includes("hidden_words"));
  // Where the sentence stays, so does what stands beside it.
  assert.match(holds(copied(await redactFile(docx, [para(2, [0, 3])])).bytes), /secret words/);
});

test("words deleted with changes tracked go from an OpenDocument text's declaration and a workbook's log", async () => {
  const declared =
    '<text:tracked-changes><text:changed-region xml:id="ct1" text:id="ct1"><text:deletion><office:change-info/><text:p>the tenant at number 12</text:p></text:deletion></text:changed-region></text:tracked-changes>';
  const odt = changed(fixture("report.odt"), {
    "content.xml": (s) =>
      s
        .replace("<office:text>", `<office:text>${declared}`)
        .replace("Gonzalez-Ruiz, who", 'Gonzalez-Ruiz<text:change text:change-id="ct1"/>, who'),
  });
  const r = copied(await redactFile(odt, [para(1, WHERE)]));
  assert.doesNotMatch(holds(r.bytes), /tenant at/);
  assert.ok(r.leftOut.includes("tracked_changes"));
  const log =
    '<table:tracked-changes><table:cell-content-change table:id="ct1"><table:cell-address table:column="0" table:row="1" table:table="0"/><office:change-info/><table:previous><table:change-track-table-cell office:value-type="string"><text:p>A former payee</text:p></table:change-track-table-cell></table:previous></table:cell-content-change></table:tracked-changes>';
  const ods = changed(fixture("payments.ods"), {
    "content.xml": (s) => s.replace("<office:spreadsheet>", `<office:spreadsheet>${log}`),
  });
  const o = copied(await redactFile(ods, [cells("Payments", "A2")]));
  assert.doesNotMatch(holds(o.bytes), /former payee/);
  assert.ok(o.leftOut.includes("tracked_changes"));
});

test("a shared workbook's log of changes never stays, nor how a removed name is said aloud beside another cell", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/revisions/revisionLog1.xml":
      '<revisions><rcc rId="1" sId="1"><nc r="A2" t="inlineStr"><is><t>Maria Gonzalez</t></is></nc></rcc></revisions>',
    "xl/sharedStrings.xml": (s) =>
      s.replace(
        /<si><t([^>]*)>Peter Marsh<\/t>/,
        '<si><t$1>Peter Marsh</t><rPh sb="0" eb="1"><t>Maria Gonzalez</t></rPh>',
      ),
  });
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  assert.ok(r.leftOut.includes("earlier_versions") && r.leftOut.includes("hidden_words"));
  assert.ok((await said(r.bytes, "xlsx"))[0]!.includes("Peter Marsh"));
});

test("an OpenDocument file's signatures, versions and pictures of its objects never stay", async () => {
  const file = changed(fixture("payments.ods"), {
    "META-INF/documentsignatures.xml": "<document-signatures><X>signed by</X></document-signatures>",
    "Versions/Version1": "a former state",
    "VersionList.xml": '<VL:version-list xmlns:VL="v"><VL:version-entry VL:title="Version1"/></VL:version-list>',
  });
  assert.ok(Object.keys(unzip(file)).some((n) => n.startsWith("ObjectReplacements/")));
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  assert.ok(!Object.keys(unzip(r.bytes)).some((n) => /signatures|^Version|^ObjectReplacements/.test(n)));
  for (const what of ["signatures", "earlier_versions", "thumbnails"] as const)
    assert.ok(r.leftOut.includes(what), what);
});

test("a figure removed is not taken out of the format's own figures, and is out of a field that states it", async () => {
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) => s.replace("510-555-0147", "1440"),
    "word/settings.xml": (s) =>
      s.replace("</w:settings>", '<w:docVars><w:docVar w:name="sum" w:val="1440"/></w:docVars></w:settings>'),
  });
  const cell: Place = { at: "extent", extent: { kind: "doc-table", ref: "table 1 B2", table: 0, cell: "B2" } };
  const now = holds(copied(await redactFile(file, [cell])).bytes);
  assert.match(now, /<w:pgMar w:top="1440" w:right="1800" w:bottom="1440"/);
  assert.doesNotMatch(now, /w:val="1440"/);
  // Nor is a word its parts are named by.
  const word = changed(fixture("report.docx"), {
    "word/document.xml": (s) => s.replace("510-555-0147", "document"),
  });
  assert.ok("word/document.xml" in unzip(copied(await redactFile(word, [cell])).bytes));
});

// ---- pictures in a file ----

const PNG_TYPE = (s: string): string =>
  s.replace("<Default ", '<Default Extension="png" ContentType="image/png"/><Default ');
const pictureOf = (bytes: Uint8Array): Place => ({
  at: "extent",
  extent: { kind: "image", ref: "image", part: createHash("sha256").update(bytes).digest("hex") },
});

test("a picture whose details or whose file's name repeat a removed name loses them, and a picture nobody marked is told of", async () => {
  const picture = png(20, 10, () => [9, 200, 90], { comment: "Maria Gonzalez Ruiz at home" });
  const file = changed(fixture("report.docx"), {
    "word/media/Maria Gonzalez Ruiz.png": picture,
    "[Content_Types].xml": PNG_TYPE,
    "word/document.xml": inReceived(drawn('name="Picture 1"', '<a:blip r:embed="rId90"/>')),
    "word/_rels/document.xml.rels": relates("rId90", "media/Maria%20Gonzalez%20Ruiz.png"),
  });
  const r = copied(await redactFile(file, [para(1, WHERE)]));
  const now = unzip(r.bytes);
  assert.doesNotMatch(holds(r.bytes), /Maria/);
  const name = Object.keys(now).find((n) => n.startsWith("word/media/"))!;
  assert.ok(textOf(now["word/_rels/document.xml.rels"]!).includes(`Target="/${name}"`));
  const pixels = await decodePng(now[name]!);
  assert.ok(pixels.ok && pixels.samples[1] === 200);
  assert.ok(r.leftOut.includes("file_details"));
  assert.deepEqual(
    r.unread.map((e) => e.kind === "image" && e.part),
    [createHash("sha256").update(now[name]!).digest("hex")],
  );
});

test("a picture goes black in every form the file keeps of it", async () => {
  const picture = png(20, 10, (x) => [x * 10, 200, 90]);
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><path d="M1 1 9 9"/></svg>';
  const twin = `<a:blip r:embed="rId90"><a:extLst><a:ext uri="{96DAC541}"><asvg:svgBlip r:embed="rId91"/></a:ext></a:extLst></a:blip>`;
  const older = `<w:r><mc:AlternateContent><mc:Choice Requires="wps">${drawn('name="Picture 1"', twin)}</mc:Choice><mc:Fallback><w:pict><v:shape><v:imagedata r:id="rId92"/></v:shape></w:pict></mc:Fallback></mc:AlternateContent></w:r>`;
  const file = changed(fixture("report.docx"), {
    "word/media/image1.png": picture,
    "word/media/image2.svg": svg,
    "word/media/image3.png": png(5, 5, () => [200, 200, 200]),
    "[Content_Types].xml": PNG_TYPE,
    "word/document.xml": inReceived(older),
    "word/_rels/document.xml.rels": (s) =>
      relates(
        "rId92",
        "media/image3.png",
      )(relates("rId91", "media/image2.svg")(relates("rId90", "media/image1.png")(s))),
  });
  const r = copied(await redactFile(file, [pictureOf(picture)]));
  const now = unzip(r.bytes);
  assert.equal(
    textOf(now["word/media/image2.svg"]!),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 10"><rect x="0" y="0" width="20" height="10"/></svg>',
  );
  for (const name of ["word/media/image1.png", "word/media/image3.png"]) {
    const pixels = await decodePng(now[name]!);
    assert.ok(pixels.ok && pixels.samples.every((v) => v === 0), name);
  }
  assert.deepEqual([r.unsought, r.unread], [[0], []]);
  // The same where it stands again in its drawing, after one that stands in the other.
  const inner = '<a:ext><a:blip r:embed="rId90"/></a:ext><a:ext><v:imagedata r:id="rId90"/></a:ext>';
  const again = changed(file, {
    "word/document.xml": (s) =>
      s.replace(
        older,
        drawn(
          'name="Picture 1"',
          `<a:blip><a:extLst>${inner}<a:ext><asvg:svgBlip r:embed="rId91"/></a:ext></a:extLst></a:blip>`,
        ),
      ),
  });
  const twice = copied(await redactFile(again, [pictureOf(picture)]));
  assert.match(textOf(unzip(twice.bytes)["word/media/image2.svg"]!), /<rect x="0" y="0" width="20" height="10"\/>/);
  // The same around the drawing it stands in, by whatever prefix the file knows relationships; and where what is written
  // for other programs is written so again within, whether a drawing made black named another of them or not.
  const blip = (id: string, inside = "", prefix = "r"): string => `<a:blip ${prefix}:embed="${id}">${inside}</a:blip>`;
  const either = (one: string, other: string): string =>
    `<mc:AlternateContent><mc:Choice Requires="wps">${one}</mc:Choice><mc:Fallback>${other}</mc:Fallback></mc:AlternateContent>`;
  for (const [shape, black] of [
    [blip("rId92", `<a:extLst><a:ext>${blip("rId90")}</a:ext></a:extLst>`), "image3.png"],
    [`${blip("rId90", '<asvg:svgBlip q:embed="rId91"/>', "q")}`, "image2.svg"],
    [either(either(blip("rId90"), blip("rId90")), blip("rId92")), "image3.png"],
    [either(blip("rId90", '<x r:embed="rId92"/>'), blip("rId91")), "image3.png"],
  ] as const) {
    const one = changed(file, {
      "word/document.xml": (s) => s.replace(older, drawn('name="Picture 1"', shape)),
      "word/media/image2.svg": (s) => s.replace("<path", '<g><image xlink:href="image3.png"/></g><path'),
    });
    const now = unzip(copied(await redactFile(one, [pictureOf(picture)])).bytes)[`word/media/${black}`]!;
    if (black.endsWith(".svg")) assert.doesNotMatch(textOf(now), /<path/, shape);
    else {
      const pixels = await decodePng(now);
      assert.ok(pixels.ok && pixels.samples.every((v) => v === 0), shape);
    }
  }
  // A form of it that cannot be made black refuses the copy.
  const other = changed(file, {
    "word/media/image3.wmf": "commands",
    "word/_rels/document.xml.rels": (s) => s.replace("image3.png", "image3.wmf"),
  });
  assert.equal(refused(await redactFile(other, [pictureOf(picture)])), "removal_unproven/picture_unread/0");
});

test("a form of a picture is known wherever its drawing leads, and pictures of other drawings stay", async () => {
  const [marked, form, other] = [1, 2, 3].map((n) => png(20, 10, (x) => [x * n, 90, 200]));
  const base = Buffer.from(form!).toString("base64");
  const chart = '<c:chart xmlns:c="c" r:id="rId93"/>';
  const [one, two] = ['<a:blip r:embed="rId90"/>', '<a:blip r:embed="rId91"/>'];
  const either = (a: string, b: string): string =>
    `<mc:AlternateContent><mc:Choice Requires="wps">${a}</mc:Choice><mc:Fallback>${b}</mc:Fallback></mc:AlternateContent>`;
  const file = (shape: string): Uint8Array =>
    changed(fixture("report.docx"), {
      "word/media/image1.png": marked!,
      "word/media/image2.png": form!,
      "word/media/image3.png": other!,
      "word/charts/chart1.xml":
        '<c:chartSpace xmlns:c="c"><a:blip xmlns:a="a" xmlns:q="q" q:embed="rId1"/><c:externalData r:id="rId2"/></c:chartSpace>',
      "word/charts/_rels/chart1.xml.rels":
        '<Relationships><Relationship Id="rId1" Type="image" Target="../media/image2.png"/><Relationship Id="rId2" Type="package" Target="../embeddings/Book%201.xlsx"/></Relationships>',
      "word/embeddings/Book 1.xlsx": fixture("payments.xlsx"),
      "[Content_Types].xml": PNG_TYPE,
      "word/document.xml": inReceived(`${drawn("", shape)}${drawn("", '<a:blip r:embed="rId92"/>')}`),
      "word/_rels/document.xml.rels": (s) =>
        [1, 2, 3].reduce(
          (all, n) => relates(`rId${89 + n}`, `media/image${n}.png`)(all),
          relates("rId93", "charts/chart1.xml")(s),
        ),
    });
  const isBlack = async (b: Uint8Array | undefined): Promise<boolean | null> => {
    if (!b) return null;
    const pixels = await decodePng(b);
    return pixels.ok && pixels.samples.every((v) => v === 0);
  };
  // Beside it, in what the drawing names, and named by nothing shown.
  for (const [shape, is] of [
    [`${one}<x:any xmlns:x="x" y="rId91"/>`, true],
    [`${one}${chart}`, true],
    [`${one}<v:shape xmlns:v="v" o:gfxdata="${base}"/>`, null],
    // A line to write on is no picture in letters, and what a prefix stands for further in changes nothing around it.
    [`${one}<w:t>${"_".repeat(200)}</w:t><w:x xmlns:w="w"/>`, null],
  ] as const) {
    const r = copied(await redactFile(file(shape), [pictureOf(marked!)]));
    const now = unzip(r.bytes);
    const pictures = [1, 2, 3].map((n) => isBlack(now[`word/media/image${n}.png`]));
    assert.deepEqual(await Promise.all(pictures), [true, is, false], shape);
    assert.doesNotMatch(holds(r.bytes), new RegExp(base.slice(0, 40).replace(/[+/]/g, "\\$&")));
    assert.deepEqual(r.unread.length, 1);
  }
  // A form that is no picture, or is written in the drawing.
  for (const shape of [
    either(chart, one!),
    either("<m:oMath><m:r><m:t>x</m:t></m:r></m:oMath>", one!),
    `${one}<v:image src="data:image/png;base64,${base}"/>`,
  ])
    assert.equal(refused(await redactFile(file(shape), [pictureOf(marked!)])), "removal_unproven/picture_unread/0");
  // One whose drawing is not found, since what names it leads to no part.
  const lost = changed(file(`${one}${two}`), {
    "word/_rels/document.xml.rels": (s) => s.replace("media/image1.png", "media/image1.png#a"),
  });
  assert.equal(refused(await redactFile(lost, [pictureOf(marked!)])), "removal_unproven/picture_unread/0");
  // Words that a program is shown as a picture instead.
  const box = "<w:txbxContent><w:p><w:r><w:t>secret</w:t></w:r></w:p></w:txbxContent>";
  const worded = file(either(box, two!));
  const place = (await read(worded, "docx")).find((u) => u.text.includes("secret"))!.place;
  const r = copied(await redactFile(worded, [{ at: "extent", extent: place }]));
  const now = unzip(r.bytes);
  const pictures = [1, 2, 3].map((n) => isBlack(now[`word/media/image${n}.png`]));
  assert.deepEqual(await Promise.all(pictures), [false, true, false]);
  assert.ok(r.leftOut.includes("drawings"));
  // An OpenDocument frame shows one of the things in it.
  const framed = (inside: string): Uint8Array =>
    changed(fixture("report.odt"), {
      "Pictures/1.png": marked!,
      "Pictures/2.png": form!,
      "Pictures/3.png": other!,
      "content.xml": (s) =>
        s.replace(
          "</office:text>",
          `<text:p><draw:frame><draw:image xlink:href="Pictures/1.png"/>${inside}</draw:frame><draw:frame><draw:image xlink:href="./Pictures/3.png"/></draw:frame></text:p></office:text>`,
        ),
      "Object 1/content.xml": "<office:document-content/>",
    });
  const twice = framed(
    '<draw:text-box><text:p><draw:frame><draw:image xlink:href="Pictures/2.png"/></draw:frame></text:p></draw:text-box>',
  );
  const odt = unzip(copied(await redactFile(twice, [pictureOf(marked!)])).bytes);
  assert.deepEqual(await Promise.all([1, 2, 3].map((n) => isBlack(odt[`Pictures/${n}.png`]))), [true, true, false]);
  // A drawing names what fills it by its style.
  const filled = changed(framed("</draw:frame><draw:frame>"), {
    "content.xml": (s) =>
      s
        .replace(
          /<draw:frame><draw:image xlink:href="Pictures\/1.*?<\/draw:frame><draw:frame><\/draw:frame>/,
          (x) => `<draw:g><draw:custom-shape draw:style-name="filled"/>${x}</draw:g>`,
        )
        .replace(
          "</office:automatic-styles>",
          '<style:style style:name="filled"><style:graphic-properties draw:fill-image-name="fill"/></style:style><draw:fill-image draw:name="fill" xlink:href="Pictures/2.png"/></office:automatic-styles>',
        ),
  });
  const full = unzip(copied(await redactFile(filled, [pictureOf(marked!)])).bytes);
  assert.deepEqual(await Promise.all([1, 2, 3].map((n) => isBlack(full[`Pictures/${n}.png`]))), [true, true, false]);
  const made = framed('<draw:object xlink:href="./Object 1"/>');
  assert.equal(refused(await redactFile(made, [pictureOf(marked!)])), "removal_unproven/picture_unread/0");
});

test("an object's picture in a slide's older drawing is known by its shape's number, and what else stands there stays", async () => {
  const [marked, form, other, shape] = [1, 2, 3, 4].map((n) => png(20, 10, (x) => [x * n, 90, 200]));
  const v = 'xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"';
  const older = (number: number, id: string): string =>
    `<v:shape id="_x0000_s${number}"><v:imagedata o:relid="${id}"/></v:shape>`;
  const pic = (id: string): string => `<p:pic><a:blip r:embed="${id}"/></p:pic>`;
  const slide = "ppt/slides/slide1.xml";
  const file = (thing: string, to: string): Uint8Array =>
    changed(fixture("deck.pptx"), {
      "ppt/media/i1.png": marked!,
      "ppt/media/i2.png": form!,
      "ppt/media/i3.png": other!,
      "ppt/media/i4.png": shape!,
      "[Content_Types].xml": PNG_TYPE,
      "ppt/activeX/activeX1.xml": '<ax:ocx xmlns:ax="ax"/>',
      "ppt/drawings/vmlDrawing1.vml": `<xml ${v}>${older(1026, "rId2")}${older(1027, "rId4")}</xml>`,
      "ppt/drawings/_rels/vmlDrawing1.vml.rels": `<Relationships>${[2, 4]
        .map((n) => `<Relationship Id="rId${n}" Type="image" Target="../media/i${n}.png"/>`)
        .join("")}</Relationships>`,
      "ppt/slides/_rels/slide1.xml.rels": (s) =>
        [
          ["rId91", "../media/i1.png"],
          ["rId93", "../media/i3.png"],
          ["rId94", "../drawings/vmlDrawing1.vml"],
          ["rId95", to],
        ].reduce((all, [id, target]) => relates(id!, target!)(all), s),
      [slide]: (s) =>
        s.replace(
          "</p:spTree>",
          `<p:graphicFrame><mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice Requires="v"><p:${thing} spid="_x0000_s1026" r:id="rId95"><p:link/></p:${thing}></mc:Choice><mc:Fallback><p:${thing} r:id="rId95"><p:link/>${pic("rId91")}</p:${thing}></mc:Fallback></mc:AlternateContent></p:graphicFrame>${pic("rId93")}</p:spTree>`,
        ),
    });
  // An object that is linked: its two pictures go, by either; the slide's other and the other shape's stay.
  const linked = file("oleObj", "#");
  const black = async (of: Uint8Array, one: Uint8Array): Promise<boolean[]> => {
    const now = unzip(copied(await redactFile(of, [pictureOf(one)])).bytes);
    return [marked!, form!, other!, shape!].map((b, i) => !Buffer.from(now[`ppt/media/i${i + 1}.png`]!).equals(b));
  };
  for (const one of [marked!, form!]) assert.deepEqual(await black(linked, one), [true, true, false, false]);
  // One that isn't shown to have a shape of its own may have any that nothing explains: it says no number, or one that
  // two shapes have.
  for (const [part, from, to] of [
    [slide, ' spid="_x0000_s1026"', ""],
    ["ppt/drawings/vmlDrawing1.vml", "_s1027", "_s1026"],
  ] as const) {
    const unshown = changed(linked, { [part]: (s) => s.replace(from, to) });
    assert.deepEqual(await black(unshown, marked!), [true, true, false, true]);
  }
  // A control is drawn again by the program, whichever of its pictures is marked.
  const control = file("control", "../activeX/activeX1.xml");
  for (const one of [marked!, form!])
    assert.equal(refused(await redactFile(control, [pictureOf(one)])), "removal_unproven/picture_unread/0");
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
    // The total that a formula gives of them goes too.
    assert.deepEqual(now, [was[0], `${MARK}\t${MARK}\tfirst`, was[2], `Total\t${MARK}`]);
    assert.doesNotMatch(holds(r.bytes), /Maria|125000|223000/, file);
    assert.ok(r.leftOut.includes("chart_values") && r.leftOut.includes("whole_cells"));
    assert.ok((await said(r.bytes, format)).includes("Lives at 12 Elm Street"));
  }
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("some characters of a workbook's cell of words go and the rest stays; of a number or a formula all goes, and the copy says so", async () => {
  const inCell = (cell: string, ...chars: readonly [number, number]): Place => ({
    at: "extent",
    extent: { kind: "sheet-cell", ref: cell, sheet: "Payments", cell },
    chars,
  });
  const words = "At 12 Quay Street,  Oakland & Alameda";
  const [first, rest] = [words.slice(0, 9), words.slice(9).replace("&", "&amp;")];
  for (const [name, format, part, own] of [
    ["payments.xlsx", "xlsx", "xl/sharedStrings.xml", `<si><r><t>${first}</t></r><r><t>${rest}</t></r></si>`],
    [
      "payments.ods",
      "ods",
      "content.xml",
      `<text:p>${first}<text:span>${rest.replace("  ", ' <text:s text:c="1"/>')}</text:span></text:p>`,
    ],
  ] as const) {
    const file = changed(fixture(name), {
      [part]: (s) => s.replace(/<(si|text:p)>(?:<t[^>]*>)?first(?:<\/t>)?<\/\1>/, own),
    });
    assert.equal((await row(file, format))[1], `Maria Gonzalez\t125000\t${words}`);
    const r = copied(await redactFile(file, [inCell("C2", 3, 17)]));
    assert.equal((await row(r.bytes, format))[1], `Maria Gonzalez\t125000\tAt ${MARK},  Oakland & Alameda`);
    assert.doesNotMatch(holds(r.bytes), /Quay/);
    assert.ok(!r.leftOut.includes("whole_cells"));
    const number = copied(await redactFile(file, [inCell("B2", 0, 4)]));
    assert.equal((await row(number.bytes, format))[1], `Maria Gonzalez\t${MARK}\t${words}`);
    assert.ok(number.leftOut.includes("whole_cells"));
    const formula = changed(file, {
      [format === "xlsx" ? "xl/worksheets/sheet1.xml" : "content.xml"]: (s) =>
        format === "xlsx"
          ? s.replace(/<c r="C2".*?<\/c>/, `<c r="C2" t="str"><f>A9</f><v>${words.replace("&", "&amp;")}</v></c>`)
          : s.replace(/<table:table-cell([^>]*)>(?=<text:p>At 12)/, '<table:table-cell$1 table:formula="of:=[.A9]">'),
    });
    const given = copied(await redactFile(formula, [inCell("C2", 3, 17)]));
    assert.equal((await row(given.bytes, format))[1], `Maria Gonzalez\t125000\t${MARK}`);
    assert.ok(given.leftOut.includes("whole_cells"));
  }
});

/** The first payee's first name, a part of its cell. */
const covered: Place = {
  at: "extent",
  extent: { kind: "sheet-cell", ref: "A2", sheet: "Payments", cell: "A2" },
  chars: [0, 5],
};
/** Relationships to these parts, by their ids. */
const leading = (to: Readonly<Record<string, string>>) => (rels: string) =>
  rels.replace(
    "</Relationships>",
    `${Object.entries(to)
      .map(([id, target]) => `<Relationship Id="${id}" Type="http://x.org/${id}" Target="/${target}"/>`)
      .join("")}</Relationships>`,
  );

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("a formula keeps what it gave only where all of it is on the list and no cell it reads is covered or lost its own", async () => {
  type Formulas = readonly (readonly [formula: string, isKept: boolean])[];
  const xlsx: Formulas = [
    ["LEFT(Payments!A2,3)", false],
    ["LEN('payments'!$A$2)", false],
    ["COUNTA(Payments!A1:C4)", false],
    // By a result that went.
    ["A20&amp;1", false],
    ["LEFT(Payments!A3,3)", true],
    ['"Payments!A2"&amp;Payments!C2', true],
    ["IF(AND(Payments!B3&gt;=1.5E3,TRUE),SUM(Payments!$B$2:$B$3,2%),-1)^2", true],
    ["A26*2", true],
    // What isn't on the list goes whatever it reads: a name, a look-up, a whole column or row, a table's column, another
    // workbook, several sheets, a range that is worked out or spills, an array, a function of a later program's.
    ["LEN(who)", false],
    ["LEN(ZIP1)", false],
    ["PROPER(Payments!C2)", false],
    ["VLOOKUP(1,Payments!$B$2:$C$3,2)", false],
    ['SUMIF(Payments!C2:C3,"x",Payments!B2:B3)', false],
    ["SUM(Payments!B:B)", false],
    ["SUM(Payments!2:3)", false],
    ["LEN(Table1[Note])", false],
    ["[1]Payments!B3", false],
    ["SUM(Payments:Other!B2)", false],
    ["SUM(Payments!B2:INDEX(Payments!C3,1))", false],
    ["SUM(Payments!C3#)", false],
    ["SUM({1,2})", false],
    ["_xlfn.CONCAT(Payments!C2)", false],
    // Nor does what isn't a cell in every program: a name that looks like one, a sheet that begins with a number.
    ["LEN(A0)", false],
    ["LEN(TAX2020)", false],
    ["SUM(2020Payments!B3)", false],
    ["", false],
  ];
  const cell = (at: string, f: string) => `<c r="${at}" t="str">${f}<v>gave</v></c>`;
  const book = changed(fixture("payments.xlsx"), {
    "xl/workbook.xml": (s) =>
      s.replace(
        "</sheets>",
        () =>
          '</sheets><definedNames><definedName name="Who">Payments!$A$3</definedName><definedName name="ZIP1">1</definedName><definedName name="Tax2020">1</definedName><definedName name="Proper">Payments!$A$2</definedName></definedNames>',
      ),
    "xl/worksheets/sheet2.xml": (s) =>
      s.replace(
        "</sheetData>",
        () =>
          `${xlsx.map(([f], i) => `<row r="${20 + i}" ht="31">${cell(`A${20 + i}`, `<f>${f}</f>`)}</row>`).join("")}<row r="50" ht="31" customHeight="1">${cell("A50", '<f t="array" ref="A50:B50">LEFT(Payments!B3:C3,3)</f>')}${cell("B50", "")}</row><row r="51" ht="31">${cell("A51", '<f t="dataTable" ref="A51:B51" r1="C1"/>')}${cell("B51", "")}${cell("C51", "")}</row></sheetData>`,
      ),
  });
  const r = copied(await redactFile(book, [covered]));
  assert.ok(r.leftOut.includes("whole_cells"));
  const sheet = textOf(unzip(r.bytes)["xl/worksheets/sheet2.xml"]!);
  const gives = (at: string): string | undefined =>
    new RegExp(`<c r="${at}"[^>]*>(?:<f[^/]*?(?:/>|>.*?</f>))?<v>(.*?)</v>`).exec(sheet)?.[1];
  for (const [i, [f, isKept]] of xlsx.entries()) assert.equal(gives(`A${20 + i}`), isKept ? "gave" : MARK, f);
  assert.deepEqual(["A50", "B50", "A51", "B51", "C51"].map(gives), [MARK, MARK, MARK, MARK, "gave"]);
  // The formula stays, and the height its result asked for doesn't tell of that.
  assert.match(sheet, /<row r="20"><c r="A20" t="str"><f>LEFT\(Payments!A2,3\)<\/f>/);
  assert.match(sheet, /<row r="50" ht="31" customHeight="1">/);

  const ods: Formulas = [
    ["of:=LEFT([$Payments.A2];3)", false],
    ["of:=[.A1]&amp;1", false],
    ["of:=COUNTA([$'Payments'.$A$1:.$C$4])", false],
    // Words that are none are a result too.
    ["of:=IF([$Payments.A2]=&quot;x&quot;;1;&quot;&quot;)", false],
    ["of:=SUM([$Payments.B2:.B3];1.5)", true],
    ["of:=LEFT([$Payments.A3];3)&amp;[.H1]", true],
    ["of:=LEN(who)", false],
    ["of:=SUM([$Payments.B:.B])", false],
    ["of:=SUM([$Payments.B2:$More.B3])", false],
    ["of:=SUM([$Payments.B2:.B3]![$Payments.B3])", false],
    ["of:=LEN('Note')", false],
  ];
  const rows = ods.map(
    ([f]) =>
      `<table:table-row><table:table-cell table:formula="${f}" office:value-type="string">${f.includes("IF(") ? "" : "<text:p>gave</text:p>"}</table:table-cell></table:table-row>`,
  );
  const open = changed(fixture("payments.ods"), {
    "content.xml": (s) =>
      s.replace(
        "<table:named-expressions/>",
        () =>
          `<table:table table:name="More">${rows.join("")}</table:table><table:named-expressions><table:named-range table:name="who" table:base-cell-address="$More.$A$1" table:cell-range-address="$Payments.$A$3"/></table:named-expressions>`,
      ),
  });
  const o = copied(await redactFile(open, [covered]));
  const more = (await said(o.bytes, "ods")).find((text) => text.includes("gave"));
  assert.deepEqual(
    more?.split("\n"),
    ods.map(([, isKept]) => (isKept ? "gave" : MARK)),
  );
  assert.ok(textOf(unzip(o.bytes)["content.xml"]!).includes('table:formula="of:=LEFT([$Payments.A2];3)"'));
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("of what a workbook keeps beside its cells only what is on the list stays; the rest goes, or the copy is refused", async () => {
  const [book, sheet, vml] = [fixture("payments.xlsx"), "xl/worksheets/sheet1.xml", "xl/drawings/vmlDrawing1.vml"];
  const [ofSheet, ofBook] = ["xl/worksheets/_rels/sheet1.xml.rels", "xl/_rels/workbook.xml.rels"];
  const beside = (more: string) => (s: string) => s.replace("<drawing ", () => `${more}<drawing `);
  const control = (keeps: string) =>
    `<formControlPr objectType="Spin" fmlaLink="Payments!$C$3" max="9"${keeps}></formControlPr>`;
  const others = changed(book, {
    [ofBook]: leading({ rId71: "xl/connections.xml", rId72: "xl/metadata.xml", rId73: "xl/externalLinks/link1.xml" }),
    "xl/workbook.xml": (s) =>
      s.replace("</sheets>", '</sheets><externalReferences><externalReference r:id="rId73"/></externalReferences>'),
    "xl/connections.xml": '<connections><connection command="Mari"/></connections>',
    "xl/metadata.xml": "<metadata><v>Mari</v></metadata>",
    "xl/externalLinks/link1.xml":
      '<externalLink><externalBook><sheetNames><sheetName val="S"/></sheetNames><sheetDataSet><v>Mari</v></sheetDataSet></externalBook></externalLink>',
    [ofSheet]: leading({ rId74: "xl/namedSheetViews/view1.xml", rId75: "xl/ctrlProps/ctrlProp1.xml" }),
    "xl/namedSheetViews/view1.xml": '<namedSheetViews><filter val="Mari"/></namedSheetViews>',
    "xl/ctrlProps/ctrlProp1.xml": control(' val="7"'),
    // Nothing leads to these two.
    "xl/worksheets/sheet9.xml": '<worksheet><sheetData><row r="1"><c r="A1"><v>7</v></c></row></sheetData></worksheet>',
    "xl/media/image9.png": png(2, 2, () => [0, 0, 0]),
    [sheet]: (s) =>
      beside(
        '<scenarios><scenario name="s"><inputCells r="A2" val="Mari"/></scenario></scenarios><controls><control shapeId="1" r:id="rId75"/></controls><hyperlinks><hyperlink ref="C3" location="Other!A1" display="Mar"/></hyperlinks><conditionalFormatting sqref="C3"><cfRule type="dataBar" priority="1"><extLst><ext uri="3"><id>{1}</id></ext><ext uri="4"><seen>Mar</seen></ext></extLst></cfRule></conditionalFormatting>',
      )(s.replace('<c r="C3"', '<c vm="1" cm="1" r="C3"')).replace(
        "</worksheet>",
        '<extLst><ext uri="1"><unknown>Mari</unknown></ext><ext uri="2"><sparklineGroups/></ext></extLst></worksheet>',
      ),
    [vml]: (s) =>
      s.replace(
        "</xml>",
        () =>
          "<x:ClientData><x:Val>7</x:Val><x:FmlaLink>Payments!$C$3</x:FmlaLink><x:Max>9</x:Max></x:ClientData></xml>",
      ),
    "docProps/custom.xml":
      '<Properties><property name="a" linkTarget="who"><lpwstr>Mari</lpwstr></property><property name="b"><lpwstr>typed</lpwstr></property></Properties>',
  });
  const made = copied(await redactFile(others, [covered]));
  assert.ok(made.leftOut.includes("program_data"));
  const now = unzip(made.bytes);
  assert.deepEqual(
    Object.keys(unzip(others))
      .filter((name) => !(name in now))
      .sort(),
    [
      "xl/connections.xml",
      "xl/media/image9.png",
      "xl/metadata.xml",
      "xl/namedSheetViews/view1.xml",
      "xl/worksheets/sheet9.xml",
    ],
  );
  assert.equal(
    textOf(now["xl/externalLinks/link1.xml"]!),
    '<externalLink><externalBook><sheetNames><sheetName val="S"/></sheetNames></externalBook></externalLink>',
  );
  // A control forgets what it was set to, whatever cell it is linked to.
  assert.equal(textOf(now["xl/ctrlProps/ctrlProp1.xml"]!), control(""));
  assert.ok(
    textOf(now[vml]!).includes(
      "<x:ClientData><x:FmlaLink>Payments!$C$3</x:FmlaLink><x:Max>9</x:Max></x:ClientData></xml>",
    ),
  );
  assert.match(textOf(now[sheet]!), /<c r="C3"/);
  assert.match(textOf(now[sheet]!), /<extLst><ext uri="2"><sparklineGroups\/><\/ext><\/extLst>/);
  assert.doesNotMatch(textOf(now[sheet]!), /scenario/);
  assert.match(textOf(now[sheet]!), /<hyperlink ref="C3" location="Other!A1"\/>/);
  assert.match(textOf(now[sheet]!), /<extLst><ext uri="3"><id>\{1\}<\/id><\/ext><\/extLst><\/cfRule>/);
  assert.match(textOf(now["docProps/custom.xml"]!), /^<Properties><property name="b">/);

  // A chart, and a shape that shows a cell, keep what they say where they are drawn from plain ranges in which nothing
  // is covered; else a chart keeps nothing but where it is drawn from.
  const [chart, drawing] = ["xl/charts/chart1.xml", "xl/drawings/drawing1.xml"];
  const shape = (cell: string) =>
    `<xdr:absoluteAnchor><xdr:pos x="0" y="0"/><xdr:ext cx="9" cy="9"/><xdr:sp macro="" textlink="${cell}"><xdr:nvSpPr><xdr:cNvPr id="9" name="Box"/><xdr:cNvSpPr/></xdr:nvSpPr><xdr:spPr/><xdr:txBody><a:bodyPr/><a:p><a:r><a:t>gave</a:t></a:r></a:p></xdr:txBody></xdr:sp><xdr:clientData/></xdr:absoluteAnchor>`;
  const drawn = changed(book, {
    [drawing]: (s) =>
      s.replace("</xdr:wsDr>", () => `${["Payments!$A$2", "$C$3", "Payments!$C$3"].map(shape).join("")}</xdr:wsDr>`),
  });
  const of = async (file: Uint8Array, place: Place, name: string): Promise<string> =>
    textOf(unzip(copied(await redactFile(file, [place])).bytes)[name]!);
  assert.deepEqual((await of(drawn, covered, drawing)).match(/<a:t>.*?<\/a:t>/g), [
    `<a:t>${MARK}</a:t>`,
    `<a:t>${MARK}</a:t>`,
    "<a:t>gave</a:t>",
  ]);
  const layout = '<c:layout><c:manualLayout><c:x val="0.8"/></c:manualLayout></c:layout>';
  const laid = changed(book, { [chart]: (s) => s.replace('<c:legendPos val="r"/>', `$&${layout}`) });
  const emptied = await of(laid, covered, chart);
  assert.doesNotMatch(emptied, /Maria|Marsh|Amount|98000|ayout/);
  assert.match(emptied, /<c:cat><c:strRef><c:f>Payments!\$A\$2:\$A\$3<\/c:f><\/c:strRef><\/c:cat>/);
  const note = cells("Payments", "C2");
  assert.equal(await of(book, note, chart), textOf(unzip(book)[chart]!));
  for (const [from, to] of [
    ["<c:f>Payments!$A$2:$A$3", "<c:f>who"],
    ["Payments!B1</c:f>", "$&<c:nf>Payments!B:B</c:nf>"],
  ] as const) {
    const named = changed(book, { [chart]: (s) => s.replace(from, to) });
    assert.doesNotMatch(await of(named, note, chart), /Maria|Marsh|98000/);
  }

  const refusal = async (file: Uint8Array) => refused(await redactFile(file, [covered]));
  const unread = "removal_unproven/part_unread/null";
  // A picture of the cell can't be told what it says; and a part that the markup names can't go without damage.
  const pictured = (cell: string) =>
    changed(book, { [vml]: (s) => s.replace("</xml>", () => `<x:FmlaPict>Payments!${cell}</x:FmlaPict></xml>`) });
  assert.equal(await refusal(pictured("$A$1:$B$3")), "removal_unproven/picture_unread/null");
  copied(await redactFile(pictured("$C$3"), [covered]));
  const active = changed(book, {
    [ofSheet]: leading({ rId76: "xl/activeX/activeX1.xml" }),
    "xl/activeX/activeX1.xml": "<ocx/>",
    [sheet]: beside('<controls><control shapeId="1" r:id="rId76"/></controls>'),
  });
  assert.equal(await refusal(active), unread);
  // Nor can a shape that is as large as the words of the cell it shows.
  const fitted = (cell: string) =>
    changed(book, {
      [drawing]: (s) =>
        s.replace(
          "</xdr:wsDr>",
          () => `${shape(cell).replace("<a:bodyPr/>", "<a:bodyPr><a:spAutoFit/></a:bodyPr>")}</xdr:wsDr>`,
        ),
    });
  assert.equal(await refusal(fitted("Payments!$A$2")), unread);
  copied(await redactFile(fitted("Payments!$C$3"), [covered]));

  // An OpenDocument workbook by the same rule.
  const open = fixture("payments.ods");
  const field = (says: string) => `<form:text form:linked-cell="Other.A1"${says}/>`;
  const list = (option: string) =>
    `<form:listbox form:source-cell-range="Payments.C2:Payments.C3"><form:option${option}/></form:listbox>`;
  const noted = (more: string) => `<form:text form:linked-cell="Other.A1">${more}</form:text>`;
  const properties =
    '<form:properties><form:property form:property-name="Text" office:string-value="gave"/></form:properties>';
  const formed = changed(open, {
    "content.xml": (s) =>
      s
        .replace(
          /<office:forms([^>]*)\/>/,
          (_, attrs) =>
            `<office:forms${attrs}>${field(' form:current-value="gave"')}${list(' form:label="first"')}${noted(properties)}</office:forms>`,
        )
        .replace('<table:table-column table:style-name="co1"', '<table:kept table:value="Mari"/>$&')
        .replace("<table:named-expressions/>", "$&<table:dde-links><text:p>Mari</text:p></table:dde-links>"),
  });
  const ods = await of(formed, covered, "content.xml");
  assert.ok(ods.includes(`${field("")}${list("")}${noted("")}`));
  assert.doesNotMatch(ods, /dde-links|table:kept/);
  const object = "Object 1/content.xml";
  assert.match(await of(open, note, object), /Maria Gonzalez/);
  for (const from of ["Payments.A1:Payments.B3 Payments.C:Payments.C", "local-table.A1:.B3"]) {
    const other = changed(open, { [object]: (s) => s.replace("Payments.A1:Payments.B3", from) });
    const left = await of(other, note, object);
    assert.doesNotMatch(left, /Maria|Marsh|98000|svg:x=|coordinate-region/);
    // The chart is as large as it was; its legend and its axes are placed anew.
    assert.match(left, /<chart:chart svg:width="15cm" svg:height="7.5cm"/);
  }
  for (const [name, from, to] of [
    ["content.xml", "<table:named-expressions/>", "$&<table:data-pilot-tables/>"],
    ["content.xml", '<table:table-column table:style-name="co1"', "<table:scenario/>$&"],
    [object, /<office:chart>.*<\/office:chart>/, "<office:spreadsheet/>"],
  ] as const)
    assert.equal(await refusal(changed(open, { [name]: (s) => s.replace(from, to) })), unread);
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
  assert.match(textOf(unzip(r.bytes)["xl/worksheets/sheet2.xml"]!), /<c r="A9" t="str"><v>█████<\/v><\/c>/);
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

/** `cell` in a row before those of the sheet "Other" of an OpenDocument workbook. */
const odsRow = (cell: string) => (s: string) =>
  s.replace(
    /(<table:table table:name="Other"[^>]*>(?:<table:table-column[^>]*\/>)*)/,
    `$1<table:table-row>${cell}</table:table-row>`,
  );
const kept = '<table:table-cell office:value-type="string"><text:p>Maria Gonzalez</text:p></table:table-cell>';
const inSheet = (row: string) => `<worksheet><sheetData><row r="1">${row}</row></sheetData></worksheet>`;

test("a removed cell's words go from cells no reader is shown: a sheet nobody names, a link's own copy, a text its value stands for", async () => {
  const hidden: readonly (readonly [string, Parameters<typeof changed>[1]])[] = [
    ["payments.xlsx", { "xl/worksheets/sheet9.xml": inSheet('<c r="A1" t="str"><v>Maria Gonzalez</v></c>') }],
    ["payments.xlsx", { "xl/worksheets/sheet9.xml": inSheet('<c r="A1" t="s"><v>3</v></c>') }],
    [
      "payments.ods",
      {
        "content.xml": (s) =>
          s.replace(
            "</office:spreadsheet>",
            `<table:dde-links><table:dde-link><table:table><table:table-row>${kept}</table:table-row></table:table></table:dde-link></table:dde-links></office:spreadsheet>`,
          ),
      },
    ],
    ["payments.ods", { "content.xml": odsRow(kept.replace('"string"', '"float" office:value="3"')) }],
  ];
  for (const [file, changes] of hidden) {
    const r = copied(await redactFile(changed(fixture(file), changes), [cells("Payments", "A2")]));
    assert.doesNotMatch(holds(r.bytes), /Maria/, JSON.stringify(changes));
  }
});

test("a cell that states a removed cell's words beside what it shows refuses the copy", async () => {
  const beside = '<row r="50"><c r="A50"><v>5</v><is><t>Maria Gonzalez</t></is></c></row></sheetData>';
  const file = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet2.xml": (s) => s.replace("</sheetData>", beside),
  });
  assert.equal(refused(await redactFile(file, [cells("Payments", "A2")])), "removal_unproven/still_hidden/null");
});

test("a removed name goes from a package's own lists, an instruction, and wherever it is written by codes", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "[Content_Types].xml": (s) => s.replace("</Types>", "<!-- Maria Gonzalez --></Types>"),
    "xl/_rels/workbook.xml.rels": (s) =>
      s.replace(
        "</Relationships>",
        '<Relationship Id="q" Title="Maria Gonzalez" Target="styles.xml"/></Relationships>',
      ),
    "xl/styles.xml": (s) =>
      s.replace(
        "</styleSheet>",
        '<?xml Maria Gonzalez?><x a="Mari&#x00000061; Gonzalez" b="Maria_x000a_Gonzalez" c="Maria_20_Gonzalez" xmlns:d="Maria Gonzalez"/></styleSheet>',
      ),
  });
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  assert.doesNotMatch(holds(r.bytes), /Mari|Gonzalez/);
  assert.ok(r.leftOut.includes("hidden_words"));
});

test("a passage allowed where a cell shows it still refuses the copy where another cell states it unshown", async () => {
  const [cell, allow] = [cells("Payments", "A2"), { shownElsewhere: "allow" }] as const;
  const row = (c: string) => ({
    "xl/worksheets/sheet2.xml": (s: string) => s.replace("</sheetData>", `<row r="50">${c}</row></sheetData>`),
  });
  const again = '<c r="B50" t="inlineStr"><is><t>Maria Gonzalez</t></is></c>';
  const shown = copied(await redactFile(changed(fixture("payments.xlsx"), row(again)), [cell], allow));
  assert.equal(shown.stillShown.length, 1);
  const beside = `<c r="A50"><v>5</v><is><t>To Maria Gonzalez, 12 May</t></is></c>${again}`;
  const file = changed(fixture("payments.xlsx"), row(beside));
  assert.equal(refused(await redactFile(file, [cell], allow)), "removal_unproven/still_hidden/null");
});

test("a figure shown rounded, and a cell's text that says its shown value again, are no hidden words", async () => {
  const add = '<row r="50"><c r="A50"><v>9876.54</v></c><c r="B50" s="1"><v>9876.54</v></c></row></sheetData>';
  const sheet = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet2.xml": (s) => s.replace("</sheetData>", add),
    "xl/styles.xml": (s) => s.replace(/(<cellXfs[^>]*>\s*<xf [^]*?<xf [^>]*?numFmtId=")\d+"/, '$13"'),
  });
  copied(await redactFile(sheet, [cells("Other", "A50")], { shownElsewhere: "allow" }));
  const value =
    '<table:table-cell office:value-type="float" office:value="98765"><text:p>98,765</text:p></table:table-cell>';
  const r = copied(
    await redactFile(
      changed(fixture("payments.ods"), { "content.xml": odsRow(value + value) }),
      [cells("Other", "A1")],
      {
        shownElsewhere: "allow",
      },
    ),
  );
  assert.match(holds(r.bytes), />98,765</);
  assert.ok(!r.leftOut.includes("hidden_words"));
});

test("a removed name that names an element or an attribute, in no namespace of the format's or as none of it is, refuses the copy", async () => {
  const styled = (x: string) =>
    changed(fixture("payments.xlsx"), { "xl/styles.xml": (s) => s.replace("</styleSheet>", `${x}</styleSheet>`) });
  for (const x of [
    "<Maria_Gonzalez/>",
    '<c:case xmlns:c="http://example.com/case" MariaGonzalez="1"/>',
    '<c:MariaGonzalez xmlns:c="http://example.com/case"/>',
  ])
    assert.equal(
      refused(await redactFile(styled(x), [cells("Payments", "A2")])),
      "removal_unproven/still_hidden/null",
      x,
    );
  // A name of the format's own that says the same is not looked for.
  const own = changed(fixture("report.docx"), {
    "word/document.xml": (s) => s.replace("<w:sectPr", "<w:p><w:r><w:t>Table properties</w:t></w:r></w:p><w:sectPr"),
    "word/styles.xml": (s) => s.replace("</w:styles>", "<w:tableProperties/></w:styles>"),
  });
  const at = (await said(own, "docx")).indexOf("Table properties");
  copied(await redactFile(own, [para(at)]));
  const r = copied(
    await redactFile(styled('<x xmlns:q="http://example.com/Maria-Gonzalez"/>'), [cells("Payments", "A2")]),
  );
  assert.doesNotMatch(holds(r.bytes), /Maria/);
});

test("a workbook's header or footer goes whole", async () => {
  const file = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet2.xml": (s) =>
      s.replace(
        /<headerFooter[^]*<\/headerFooter>|(?=<\/worksheet>)/,
        "<headerFooter><oddHeader>&amp;CMaria Gonzalez</oddHeader><oddFooter>&amp;LOakland</oddFooter></headerFooter>",
      ),
  });
  const units = await read(file, "xlsx");
  const header = units.find((u) => u.text === "Maria Gonzalez" && u.kind === "header")!;
  const r = await redactFile(file, [{ at: "extent", extent: header.place }], { shownElsewhere: "allow" });
  assert.doesNotMatch(holds(copied(r).bytes), /CMaria/);
});

test("the text of a slide's layout goes whole, with a sign that stands alone at its end", async () => {
  const layout = (await read(fixture("deck.pptx"), "pptx")).find(
    (u) => u.kind === "master-text" && /‹#›$/.test(u.text),
  )!;
  const r = await redactFile(fixture("deck.pptx"), [{ at: "extent", extent: layout.place }], {
    shownElsewhere: "allow",
  });
  assert.equal(copied(r).ok, true);
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("what a program notes of a name beside its letters goes too: the copy is the same whatever name stood there", async () => {
  const misspelt = '<w:proofErr w:type="spellStart"/>';
  const word = (inside: string, wide: number) =>
    changed(fixture("report.docx"), {
      "word/document.xml": (s) =>
        s.replace(
          "<w:tbl>",
          `<w:tbl><w:tblGrid><w:gridCol w:w="${wide}"/></w:tblGrid><w:tr><w:tc><w:tcPr><w:tcW w:w="0" w:type="auto"/></w:tcPr><w:p>${inside}</w:p></w:tc></w:tr></w:tbl><w:p/><w:tbl>`,
        ),
    });
  const cell: Place = { at: "extent", extent: { kind: "doc-table", ref: "table 1 A1", table: 0, cell: "A1" } };
  const plain = word("<w:r><w:t>Jane Marsh</w:t></w:r>", 1100);
  const noted = word(
    `<w:r><w:t xml:space="preserve">Jane </w:t></w:r>${misspelt}<w:r><w:rPr><w:lang w:val="vi-VN"/></w:rPr><w:t>Ng</w:t></w:r><w:r><w:t>uyen</w:t></w:r>`,
    1843,
  );
  const [one, other] = [
    copied(await redactFile(plain, [cell], { shownElsewhere: "allow" })),
    copied(await redactFile(noted, [cell])),
  ];
  assert.deepEqual(unzip(one.bytes)["word/document.xml"], unzip(other.bytes)["word/document.xml"]);

  // A table of many columns stays on its page.
  const broad = changed(plain, {
    "word/document.xml": (s) => s.replace('<w:gridCol w:w="1100"/>', '<w:gridCol w:w="1100"/>'.repeat(9)),
  });
  const wide = copied(await redactFile(broad, [cell], { shownElsewhere: "allow" }));
  assert.equal(textOf(unzip(wide.bytes)["word/document.xml"]!).split('<w:gridCol w:w="1000"/>').length, 10);

  const slideOf = (inside: string, wide: number) =>
    changed(fixture("deck.pptx"), {
      "ppt/slides/slide1.xml": (s) =>
        s.replace(
          "</p:spTree>",
          `<p:sp><p:nvSpPr><p:cNvPr id="9" name="TextBox 8"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="1" y="1"/><a:ext cx="${wide}" cy="369332"/></a:xfrm></p:spPr><p:txBody><a:bodyPr wrap="none"><a:spAutoFit/></a:bodyPr><a:p>${inside}</a:p></p:txBody></p:sp></p:spTree>`,
        ),
    });
  const copies: Uint8Array[] = [];
  for (const [inside, wide, length] of [
    ['<a:r><a:rPr lang="en-US"/><a:t>Li Bo</a:t></a:r>', 633_507, 5],
    [
      '<a:r><a:rPr lang="en-US"/><a:t>Oluwaseun </a:t></a:r><a:r><a:rPr lang="yo-NG" err="1"/><a:t>Adeyemi</a:t></a:r>',
      1_893_276,
      17,
    ],
  ] as const) {
    const file = slideOf(inside, wide);
    const at = (await read(file, "pptx")).find(({ text }) => text.includes("Li Bo") || text.includes("Oluwaseun"))!;
    const from = at.text.search(/Li Bo|Oluwaseun/);
    const r = copied(
      await redactFile(file, [{ at: "extent", extent: at.place as never, chars: [from, from + length] } as Place]),
    );
    copies.push(unzip(r.bytes)["ppt/slides/slide1.xml"]!);
  }
  const bare = (b: Uint8Array): string => textOf(b).replaceAll("<a:rPr/>", "<a:rPr />");
  assert.equal(bare(copies[0]!), bare(copies[1]!));
});

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("where a removed cell's link leads, what its column was filtered by and how wide it had to be go with it", async () => {
  // A name of two letters is looked for nowhere else, so what names it beside its cell goes for standing there.
  const file = changed(fixture("payments.xlsx"), {
    "xl/worksheets/sheet1.xml": (s) =>
      s
        .replace(
          "<sheetData>",
          '<cols><col min="1" max="1" width="14.7109375" bestFit="1" customWidth="1"/><col min="3" max="3" width="9.5" bestFit="1"/></cols><sheetData>',
        )
        .replace(
          "</sheetData>",
          '</sheetData><autoFilter ref="A1:C4"><filterColumn colId="0"><filters><filter val="Ng"/></filters></filterColumn><filterColumn colId="2"><filters><filter val="first"/></filters></filterColumn></autoFilter><hyperlinks><hyperlink ref="A2" r:id="rId77"/></hyperlinks>',
        ),
    "xl/worksheets/_rels/sheet1.xml.rels": (s) =>
      s.replace(
        "</Relationships>",
        '<Relationship Id="rId77" TargetMode="External" Target="https://x.org/people/4711" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink"/></Relationships>',
      ),
  });
  const r = copied(await redactFile(file, [cells("Payments", "A2")]));
  const parts = unzip(r.bytes);
  const sheet = textOf(parts["xl/worksheets/sheet1.xml"]!);
  assert.doesNotMatch(sheet, /Ng|hyperlink|14\.71/);
  assert.match(sheet, /<filter val="first"\/>/);
  assert.match(sheet, /width="9\.5"/);
  assert.doesNotMatch(textOf(parts["xl/worksheets/_rels/sheet1.xml.rels"]!), /4711/);
  assert.ok(r.leftOut.includes("links") && r.leftOut.includes("hidden_words"));

  const filtered = changed(fixture("payments.ods"), {
    "content.xml": (s) =>
      s.replace(
        "</office:spreadsheet>",
        '<table:database-ranges><table:database-range table:name="d" table:target-range-address="Payments.A1:Payments.C4"><table:filter><table:filter-condition table:field-number="0" table:value="Ng" table:operator="="/></table:filter></table:database-range></table:database-ranges></office:spreadsheet>',
      ),
  });
  const ods = copied(await redactFile(filtered, [cells("Payments", "A2")]));
  assert.doesNotMatch(textOf(unzip(ods.bytes)["content.xml"]!), /table:filter/);
});
