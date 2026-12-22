import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { served } from "./support/files.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import { enc, type Member, REL, rels, sheet, sst, styles, type XlsxSpec, xlsx, zip } from "./support/zip.ts";

const S = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const inline = (cell: string, text: string): string => `<c r="${cell}" t="inlineStr"><is><t>${text}</t></is></c>`;
const row = (n: number, ...cells: string[]): string => `<row r="${n}">${cells.join("")}</row>`;
const one = (rows: string, more: Partial<XlsxSpec> = {}, after = ""): Uint8Array =>
  xlsx({ sheets: [{ name: "S", xml: sheet(rows, "", after) }], ...more });

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("a sheet's rows are lines numbered by their rows, a cell its text as readCells gives it, an empty one keeping its column", async () => {
  const bytes = one(
    row(2, '<c r="A2" t="s"><v>1</v></c>', '<c r="C2" t="s"><v>0</v></c>') +
      row(
        3,
        '<c r="B3" s="1"><v>45413</v></c>',
        '<c r="C3"><f>SUM(1,2)</f><v>3</v></c>',
        '<c r="D3" t="b"><v>1</v></c>',
      ) +
      row(5, inline("A5", "two\nlines"), '<c r="B5" s="1"/>', '<c r="C5" t="e"><v>#DIV/0!</v></c>') +
      row(9, '<c r="Z9" s="1"/>'),
    { sharedStrings: sst(["count", "region"]), styles: styles({}, [0, 14]) },
  );
  const read = await whole(bytes, "xlsx");
  assert.deepEqual(read.units, [
    {
      seq: 0,
      kind: "sheet-rows",
      place: rangeAt("S", "A1:D5"),
      text: "region\t\tcount\n\t2024-05-01\t3\tTRUE\ntwo\nlines\t\t#DIV/0!",
      lead: "",
      words: 8,
      hidden: false,
      level: null,
      cell: null,
      anchor: null,
      lineRows: [2, 3, 5, 5],
    },
  ]);
  assert.deepEqual(read.totals, { paragraphs: null, rows: null, words: 8, setAside: 0 });
  assert.deepEqual(read.unread, []);
  assert.deepEqual([read.head.dialect, read.head.encoding, read.head.head], [null, null, null]);
});

// canon:trjac3 — A workbook's sheet and a deck's speaker notes each have an indexed unit
test("every sheet is read, hidden ones marked, a large one in blocks of whole rows, the same whatever the budget", async () => {
  const rows = Array.from({ length: 30_000 }, (_, i) =>
    row(i + 1, inline(`A${i + 1}`, i === 0 ? "item" : `item ${i}`), `<c r="B${i + 1}"><v>${i}</v></c>`),
  );
  const bytes = xlsx({
    sheets: [
      { name: "Big", xml: sheet(rows.join("")) },
      { name: "Empty", xml: sheet("") },
      { name: "Kept", xml: sheet(row(1, inline("A1", "hidden words"))), state: "veryHidden" },
    ],
  });
  const read = await whole(bytes, "xlsx");
  assert.ok(read.units.length > 3);
  placed(read, await structureOf(bytes, "xlsx"));
  const big = read.units.slice(0, -1);
  assert.deepEqual(new Set(big.slice(1).map((u) => u.lead)), new Set(["item\t0"]));
  assert.deepEqual(
    linesOf({ ...read, units: big }).map(([n, line]) => [n, line]),
    rows.map((_, i) => [i + 1, i === 0 ? "item\t0" : `item ${i}\t${i}`]),
  );
  const last = read.units.at(-1);
  assert.deepEqual([last?.hidden, last?.text, last?.place], [true, "hidden words", rangeAt("Kept", "A1:A1")]);
  assert.ok(big.every((u) => !u.hidden));
  const pieces = await whole(served(bytes), "xlsx", { budget: { units: 1 }, again: true });
  assert.deepEqual([pieces.units, pieces.totals], [read.units, read.totals]);
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("notes on cells, text boxes, headers and footers are units of their own kinds after the sheets, hung at their cells", async () => {
  const shape = (at: string, text: string): string =>
    `<xdr:twoCellAnchor>${at}<xdr:sp><xdr:txBody><a:bodyPr/>${text}</xdr:txBody></xdr:sp></xdr:twoCellAnchor>`;
  const from = "<xdr:from><xdr:col>1</xdr:col><xdr:colOff>9</xdr:colOff><xdr:row>4</xdr:row></xdr:from>";
  const p = (t: string): string => `<a:p><a:r><a:t>${t}</a:t></a:r></a:p>`;
  const bytes = xlsx({
    sheets: [
      {
        name: "Sheet1",
        xml: sheet(
          row(1, inline("A1", "x")),
          "",
          '<headerFooter><oddHeader>&amp;L&amp;"Arial,Bold"&amp;12City &amp;amp;&amp;amp; County&amp;RDraft &amp;D</oddHeader><oddFooter>&amp;P of &amp;N</oddFooter></headerFooter>'.replaceAll(
            "&amp;amp;",
            "&amp;",
          ),
        ),
        rels: rels([
          { id: "c", type: `${REL}/comments`, target: "../comments1.xml" },
          { id: "d", type: `${REL}/drawing`, target: "/xl/drawings/drawing1.xml" },
        ]),
      },
      { name: "Second", xml: sheet(row(1, inline("A1", "y"))) },
    ],
    extra: [
      {
        name: "xl/comments1.xml",
        data:
          `<comments ${S}><authors><author>Pat</author><author/></authors><commentList>` +
          '<comment ref="B2" authorId="0"><text><r><t>Check the </t></r><r><t>$5,000 total</t></r><rPh><t>no</t></rPh></text></comment>' +
          '<comment ref="B2" authorId="1"><text><t>Again</t></text></comment></commentList></comments>',
      },
      {
        name: "xl/drawings/drawing1.xml",
        data:
          '<xdr:wsDr xmlns:xdr="x" xmlns:a="a" xmlns:mc="m">' +
          shape(from, p("Not") + p("final")) +
          `<mc:AlternateContent><mc:Choice>${shape("", p("once"))}</mc:Choice><mc:Fallback>${shape("", p("once"))}</mc:Fallback></mc:AlternateContent>` +
          "</xdr:wsDr>",
      },
      { name: "xl/charts/chart1.xml", data: "<c/>" },
    ],
  });
  const read = await whole(bytes, "xlsx");
  assert.deepEqual(told(read), [
    ["sheet-rows", "Sheet1!A1:A1", "x"],
    ["sheet-rows", "Second!A1:A1", "y"],
    ["cell-note", "Sheet1!B2", "Check the $5,000 total"],
    ["cell-note", "Sheet1!B2 #2", "Again"],
    ["text-box", "Sheet1 text box", "Not\nfinal"],
    ["text-box", "Sheet1 text box #2", "once"],
    ["header", "Sheet1 header", "City & County\nDraft"],
    ["footer", "Sheet1 footer", "of"],
  ]);
  assert.deepEqual(read.units[2]?.place, {
    kind: "doc-part",
    ref: "Sheet1!B2",
    part: "xl/comments1.xml",
    element: "Sheet1!B2",
  });
  assert.deepEqual(
    read.units.map((u) => u.anchor),
    [null, null, cellAt("Sheet1", "B2"), cellAt("Sheet1", "B2"), cellAt("Sheet1", "B5"), null, null, null],
  );
  assert.deepEqual(read.unread, [unreadOf("part-not-opened", { part: "xl/charts/chart1.xml" })]);
  const structure = await structureOf(bytes, "xlsx");
  placed(read, structure);
  const comment = { item: "comment", date: null, initials: null, at: cellAt("Sheet1", "B2") } as const;
  const place = { kind: "envelope", ref: "comment on Sheet1!B2", item: "comment", part: "xl/comments1.xml" } as const;
  assert.deepEqual(structure.envelope, [
    { ...comment, author: "Pat", text: "Check the $5,000 total", place: { ...place, at: null, name: null, n: 0 } },
    { ...comment, author: null, text: "Again", place: { ...place, at: null, name: null, n: 1 } },
  ]);
  const pieces = await whole(served(bytes), "xlsx", { budget: { units: 1 }, again: true });
  assert.deepEqual([pieces.units, pieces.unread, pieces.totals], [read.units, read.unread, read.totals]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("cells whose text cannot be told are counted for their sheet, and the rest of its rows are read", async () => {
  const bytes = one(
    row(1, '<c r="A1"><f>1+1</f></c>', '<c r="B1" t="s"><v>9</v></c>', '<c r="C1"><v>7</v></c>') +
      row(4, '<c r="D4" t="q"><v>1</v></c>'),
    { sharedStrings: sst(["only"]) },
  );
  const read = await whole(bytes, "xlsx");
  assert.deepEqual(told(read), [["sheet-rows", "S!A1:D4", "\t\t7"]]);
  assert.deepEqual(read.unread, [
    unreadOf("cells-undetermined", {
      part: "xl/worksheets/sheet1.xml",
      at: cellAt("S", "A1"),
      detail: "formula-uncached",
      count: 3,
    }),
  ]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("rows and cells with no reference stand by their position; those with no place of their own are counted, the rest read", async () => {
  const bare = (t: string): string => `<c t="inlineStr"><is><t>${t}</t></is></c>`;
  const plain = one(
    `<row>${bare("a")}${bare("b")}</row><row r="4">${inline("C4", "c")}${bare("d")}</row><row>${bare("e")}</row>`,
  );
  assert.deepEqual(linesOf(await whole(plain, "xlsx")), [
    [1, "a\tb"],
    [4, "\t\tc\td"],
    [5, "e"],
  ]);
  const damaged = one(
    row(3, inline("B3", "b"), inline("A3", "a"), inline("B3", "twice"), inline("A9", "elsewhere")) +
      row(2, inline("A2", "back"), '<c r="B2" s="0"/>') +
      row(5, inline("A5", "z")),
  );
  const read = await whole(damaged, "xlsx");
  assert.deepEqual(linesOf(read), [
    [3, "a\tb"],
    [5, "z"],
  ]);
  assert.deepEqual(read.unread, [unreadOf("part-malformed", { part: "xl/worksheets/sheet1.xml", count: 3 })]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a sheet that cannot be read is stated and the others are read; a workbook that cannot is refused", async () => {
  const sheets = [
    { name: "Good", xml: sheet(row(1, inline("A1", "good"))) },
    { name: "Bad", xml: sheet(row(1, inline("A1", "bad &#0; mark"))) },
  ];
  const read = await whole(xlsx({ sheets, sharedStrings: "<sst>&#0;</sst>" }), "xlsx");
  assert.deepEqual(told(read), [["sheet-rows", "Good!A1:A1", "good"]]);
  assert.deepEqual(read.unread, [
    unreadOf("part-malformed", { part: "xl/sharedStrings.xml" }),
    unreadOf("part-malformed", { part: "xl/worksheets/sheet2.xml" }),
  ]);
  const structure = await structureOf(xlsx({ sheets }), "xlsx");
  assert.deepEqual(
    [...(structure.facts.sheets ?? [])].map(([name, f]) => [name, f.formatRows, f.formatColumns, f.usedRange]),
    [
      ["Good", 1_048_576, 16_384, "A1:A1"],
      ["Bad", 1_048_576, 16_384, null],
    ],
  );
  const malformed = { ok: false, code: "part-malformed", part: "xl/workbook.xml", detail: null };
  assert.deepEqual(await C.openDocument(xlsx({ sheets: [] }), "xlsx"), malformed);
  const twice = sheets.map((s) => ({ ...s, name: "Same" }));
  assert.deepEqual(await C.openDocument(xlsx({ sheets: twice }), "xlsx"), malformed);
});

// canon:2c79mb — Every link is put in one of four partitions
test("each link is given from its cells: an address outside, a place inside, or why it leads nowhere", async () => {
  const link = (ref: string, more: string): string => `<hyperlink ref="${ref}" ${more}/>`;
  const bytes = xlsx({
    sheets: [
      {
        name: "One",
        xml: sheet(
          row(1, inline("A1", "x")),
          "",
          `<hyperlinks>${[
            link("A1", 'r:id="web" location="part"'),
            link("A2:B2", 'r:id="mail"'),
            link("A3", `location="'Two words'!$B$2:C4"`),
            link("A4", 'location="Total"'),
            link("A5", 'location="Gone!A1"'),
            link("A6", 'r:id="none"'),
            link("A7", 'location="B9"'),
            link("A8", 'location="Nothing"'),
          ].join("")}</hyperlinks>`,
        ),
        rels: rels([
          { id: "web", type: `${REL}/hyperlink`, target: "https://x.test/a", external: true },
          { id: "mail", type: `${REL}/hyperlink`, target: "mailto:a@x.test", external: true },
          { id: "loose", type: `${REL}/hyperlink`, target: "https://x.test/loose", external: true },
        ]),
      },
      { name: "Two words", xml: sheet("") },
    ],
    workbookExtra: '<definedNames><definedName name="Total">SUM(One!A1:A2)</definedName></definedNames>',
    extra: [{ name: "xl/embeddings/Book1.xlsx", data: "embedded" }],
  });
  const { links } = await structureOf(bytes, "xlsx");
  assert.deepEqual(links, [
    { partition: "deferred", url: "https://x.test/a#part", from: cellAt("One", "A1") },
    { partition: "refused", url: "mailto:a@x.test", from: rangeAt("One", "A2:B2") },
    {
      partition: "anchor",
      name: "'Two words'!$B$2:C4",
      to: rangeAt("Two words", "B2:C4"),
      from: cellAt("One", "A3"),
    },
    { partition: "anchor", name: "Total", to: null, from: cellAt("One", "A4") },
    { partition: "undetermined", why: "place-absent", target: "Gone!A1", from: cellAt("One", "A5") },
    { partition: "undetermined", why: "target-absent", target: "none", from: cellAt("One", "A6") },
    { partition: "anchor", name: "B9", to: rangeAt("One", "B9:B9"), from: cellAt("One", "A7") },
    { partition: "undetermined", why: "place-absent", target: "Nothing", from: cellAt("One", "A8") },
    { partition: "deferred", url: "https://x.test/loose", from: null },
    {
      partition: "intra",
      sha256: createHash("sha256").update("embedded").digest("hex"),
      part: "xl/embeddings/Book1.xlsx",
      name: "Book1.xlsx",
      from: null,
    },
  ]);
});

test("the names and tables that are one rectangle of one sheet are given with their place, and no other", async () => {
  const names: [string, string][] = [
    ["Budget", "Data!$C$9:$A$2"],
    ["Cell", "'It''s'!B2"],
    ["Cased", "data!A1"],
    ["Areas", "Data!A1,Data!B2"],
    ["Column", "Data!A:A"],
    ["Broken", "Data!#REF!"],
    ["Span", "Data:Other!A1"],
    ["Outside", "[1]Data!A1"],
    ["Past", "Data!XFE1"],
    ["Gone", "Nope!A1"],
    ["Formula", "OFFSET(Data!A1,1,1)"],
  ];
  const bytes = xlsx({
    sheets: [
      {
        name: "Data",
        xml: sheet(""),
        rels: rels([{ id: "t", type: `${REL}/table`, target: "../tables/table1.xml" }]),
      },
      { name: "It's", xml: sheet("") },
    ],
    workbookExtra: `<definedNames>${names.map(([n, ref]) => `<definedName name="${n}">${ref}</definedName>`).join("")}</definedNames>`,
    extra: [{ name: "xl/tables/table1.xml", data: `<table ${S} name="T1" displayName="Costs" ref="B2:D8"/>` }],
  });
  assert.deepEqual((await structureOf(bytes, "xlsx")).named, [
    { name: "Budget", place: rangeAt("Data", "A2:C9") },
    { name: "Cell", place: rangeAt("It's", "B2:B2") },
    { name: "Cased", place: rangeAt("Data", "A1:A1") },
    { name: "Costs", place: rangeAt("Data", "B2:D8") },
  ]);
});

// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("a workbook's properties, title, images and what can act are told", async () => {
  const image = enc("a picture's bytes");
  const extra: Member[] = [
    {
      name: "docProps/core.xml",
      data: '<cp:coreProperties xmlns:cp="c" xmlns:dc="d"><dc:creator>Clerk</dc:creator><dc:title> Budget  2026 </dc:title></cp:coreProperties>',
    },
    { name: "xl/media/image1.png", data: image },
    { name: "xl/vbaProject.bin", data: "no project" },
  ];
  const bytes = one(row(1, inline("A1", "x")), { extra });
  assert.equal((await opened(bytes, "xlsx")).head.title, "Budget 2026");
  const structure = await structureOf(bytes, "xlsx");
  assert.equal(structure.properties?.creator, "Clerk");
  const sha256 = createHash("sha256").update(image).digest("hex");
  assert.deepEqual(
    structure.images?.map((i) => [i.part, i.mime]),
    [[sha256, "image/png"]],
  );
  assert.ok(structure.facts.parts?.includes(sha256) && structure.facts.parts.includes("xl/workbook.xml"));
  assert.deepEqual(
    structure.active?.map((a) => [a.kind, a.kind === "external" ? null : a.part]),
    [["macros", "xl/vbaProject.bin"]],
  );
  assert.deepEqual(structure.tables, []);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a workbook whose few bytes stand for more text than may be held is refused with the limit", async () => {
  const { standard, key } = readBounds.office.decoded_chars;
  const refusal = async (bytes: Uint8Array): Promise<C.UnitsPiece | C.DocumentRefusal> =>
    (await opened(bytes, "xlsx")).units(null);
  const long = "w".repeat(1 << 20);
  const strings = one(
    Array.from({ length: 80 }, (_, i) => row(i + 1, `<c r="A${i + 1}" t="s"><v>0</v></c>`)).join(""),
    { sharedStrings: sst([long]) },
  );
  const columns = one(Array.from({ length: 5000 }, (_, i) => row(i + 1, `<c r="XFD${i + 1}"><v>1</v></c>`)).join(""));
  for (const bytes of [strings, columns]) {
    const r = await refusal(bytes);
    assert.ok(!r.ok && r.code === "over-limit");
    assert.deepEqual([r.key, r.limit, (r.size ?? 0) > standard], [key, standard, true]);
  }
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a sheet is not refused for the size of its markup alone", async () => {
  const far = " ".repeat(readBounds.office.streamed_text_bytes.standard);
  const bytes = one(row(1, inline("A1", "first")) + far + row(2, inline("A2", "last")));
  assert.deepEqual(linesOf(await whole(bytes, "xlsx")), [
    [1, "first"],
    [2, "last"],
  ]);
});

test("the workbook is found where its package names it, and its strings and sheets by relationship", async () => {
  const at = (target: string, type: string, id: string) => ({ id, type: `${REL}/${type}`, target });
  const main = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml";
  const bytes = zip([
    {
      name: "[Content_Types].xml",
      data: `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="xml" ContentType="application/xml"/><Override PartName="/book/main.xml" ContentType="${main}"/></Types>`,
    },
    { name: "_rels/.rels", data: rels([at("book/main.xml", "officeDocument", "r")]) },
    {
      name: "book/main.xml",
      data: `<workbook ${S} xmlns:q="${REL}"><sheets><sheet name="S" sheetId="1" q:id="a"/></sheets></workbook>`,
    },
    {
      name: "book/_rels/main.xml.rels",
      data: rels([at("one.xml", "worksheet", "a"), at("words.xml", "sharedStrings", "b")]),
    },
    { name: "book/one.xml", data: sheet(row(1, '<c r="A1" t="s"><v>0</v></c>')) },
    { name: "book/words.xml", data: sst(["found"]) },
  ]);
  assert.deepEqual(told(await whole(bytes, "xlsx")), [["sheet-rows", "S!A1:A1", "found"]]);
});
