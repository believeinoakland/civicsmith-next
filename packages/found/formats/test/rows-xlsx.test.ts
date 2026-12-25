import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { losable, served } from "./support/files.ts";
import { chart, diagram } from "./support/graphics.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import { readWithin } from "./support/small-heap.ts";
import * as X from "./support/xls.ts";
import { enc, type Member, ods, REL, rels, sheet, sst, styles, type XlsxSpec, xlsx, zip } from "./support/zip.ts";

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

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a tab inside a cell stands between no two cells of its row, and none of its chart's, while the cell keeps its own", async () => {
  const bytes = one(row(3, inline("B3", "2"), '<c r="C3" t="s"><v>0</v></c>', inline("E3", "d")), {
    sharedStrings: sst(["c\tq"]),
    extra: [{ name: "xl/charts/chart1.xml", data: chart.replace("Roads", "Roads\tand&#10;paths") }],
  });
  const read = await whole(bytes, "xlsx");
  assert.deepEqual(linesOf(read), [[3, "\t2\tc q\t\td"]]);
  assert.ok(read.units[1]?.text.split("\n").includes("\t\tRoads and paths\tParks"), read.units[1]?.text);
  const book = await C.readWorkbook(bytes);
  assert.equal(book.ok && book.constants[1]?.value, "c\tq");
});

// canon:vkfdk1 — What the envelope adds
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("what a workbook hides is in its envelope, piece by piece as readWorkbook lists it, and what of it cannot be told is stated", async () => {
  const cells = (name: string, rows: string, more = ""): string =>
    `<table:table table:name="${name}"${more}>${rows}</table:table>`;
  const biff = (n: number, hidden: boolean): Uint8Array =>
    X.rec(0x0208, X.u16(n, 0, 0, 255, 0, 0, hidden ? 0x20 : 0, 0));
  const rowsOf = (sheetOwn: string, first: number, last: number) =>
    ({ sheet: sheetOwn, what: "rows", first, last }) as const;
  const books = {
    xlsx: xlsx({
      sheets: [
        {
          name: "S",
          xml: sheet(
            '<row r="1"><c r="A1"><v>1</v></c></row><row r="2" hidden="1"/><row r="3" hidden="1"/><row r="5" hidden="1"/>',
            '<cols><col min="2" max="3" hidden="1"/><col min="4" max="4" hidden="1"/></cols>',
          ),
        },
        { name: "Kept", xml: sheet(""), state: "hidden" },
        { name: "Rest", xml: sheet('<row r="1"/><row r="2"/>', '<sheetFormatPr zeroHeight="1"/>') },
      ],
    }),
    ods: ods(
      cells(
        "S",
        '<table:table-column/><table:table-column table:visibility="collapse" table:number-columns-repeated="3"/><table:table-row/>' +
          '<table:table-row table:visibility="collapse"/><table:table-row table:visibility="filter"/><table:table-row/>' +
          '<table:table-row-group table:display="false"><table:table-row/></table:table-row-group><table:table-row/>',
      ) +
        '<table:table table:name="Kept" table:display="false"/>' +
        cells("Rest", '<table:table-row table:number-rows-repeated="2"/>') +
        cells("Shown", '<table:table-row table:number-rows-repeated="1048574" table:visibility="collapse"/>'),
    ),
    xls: X.xls({
      sheets: [
        {
          name: "S",
          records: [X.rec(0x007d, X.u16(1, 3, 0, 0, 1, 0)), biff(1, true), biff(2, true), biff(4, true)],
        },
        { name: "Kept", state: 1 },
        { name: "Rest", records: [X.rec(0x0225, X.u16(2, 0)), biff(0, false), biff(1, false)] },
      ],
    }),
  };
  for (const [format, bytes] of Object.entries(books) as [keyof typeof books, Uint8Array][]) {
    const last = {
      xlsx: rowsOf("Rest", 3, 1_048_576),
      ods: rowsOf("Shown", 1, 1_048_574),
      xls: rowsOf("Rest", 3, 65_536),
    };
    const hidden: readonly C.HiddenPart[] = [
      { sheet: "S", what: "columns", first: 2, last: 4 },
      rowsOf("S", 2, 3),
      rowsOf("S", 5, 5),
      { sheet: "Kept", what: "sheet", state: "hidden" },
      last[format],
    ];
    const book = await C.readWorkbook(bytes);
    assert.deepEqual(book.ok && book.hidden, hidden, format);
    const listed: C.EnvelopeRead[] = [];
    let cursor: C.StructureCursor | null = null;
    do {
      const piece: C.StructurePiece | C.DocumentRefusal = await (await opened(bytes, format)).structurePiece(cursor, {
        units: 1,
      });
      assert.ok(piece.ok);
      assert.ok(piece.lists.envelope.length <= 1);
      assert.ok(piece.lists.unread.every((u) => !u.misses.includes("envelope")));
      listed.push(...piece.lists.envelope);
      cursor = piece.next;
    } while (cursor !== null);
    const rest = { place: null, at: null, author: null, date: null, initials: null, text: null };
    assert.deepEqual(
      listed,
      hidden.map((part) => ({ item: "hidden-part", hidden: part, ...rest })),
      format,
    );
  }

  const untold = await structureOf(one('<row r="1" hidden="1"/><row r="x" hidden="1"/>'), "xlsx");
  assert.equal(untold.envelope.length, 1);
  const lost = { part: "xl/worksheets/sheet1.xml", count: 1, textLost: false, misses: ["envelope"] } as const;
  assert.deepEqual(untold.unread, [unreadOf("part-malformed", lost)]);

  // One cut within its last hidden row's record, and one that is no sheet at all.
  const cut = X.stream({ sheets: [{ name: "S", records: [biff(1, true), biff(5, true)] }] });
  const short = await structureOf(X.xls(cut.subarray(0, -14)), "xls");
  assert.deepEqual(
    short.envelope.map((e) => e.item === "hidden-part" && e.hidden),
    [rowsOf("S", 2, 2)],
  );
  assert.deepEqual(short.unread, [unreadOf("markup-unterminated", { part: "Workbook/S" })]);
  for (const xml of ["words", "", "<html/>"]) {
    const none = xlsx({
      sheets: [
        { name: "S", xml: sheet("") },
        { name: "None", xml },
      ],
    });
    const stated = [unreadOf("part-malformed", { part: "xl/worksheets/sheet2.xml", apart: true })];
    assert.deepEqual((await structureOf(none, "xlsx")).unread, stated, xml);
    assert.deepEqual((await whole(none, "xlsx")).unread, stated, xml);
    const book = await C.readWorkbook(none);
    assert.equal(!book.ok && book.code, "part-malformed", xml);
    const bare = await C.readWorkbook(ods("", { content: xml }));
    assert.equal(!bare.ok && bare.code, "part-malformed", xml);
  }
});

// canon:vkfdk1 — What the envelope adds
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
test("a sheet's hidden columns are one run however they are listed, and one with no place refuses no reading of its cells", async () => {
  const hiding = (...columns: readonly string[]): Uint8Array => {
    const cols = columns.map((c) => `<col ${c} hidden="1"/>`).join("");
    return xlsx({
      sheets: [{ name: "S", xml: sheet('<row r="1"><c r="A1"><v>1</v></c></row>', `<cols>${cols}</cols>`) }],
    });
  };
  const overlapping = hiding('min="4" max="5"', 'min="2" max="3"', 'min="3" max="6"');
  const run = { sheet: "S", what: "columns", first: 2, last: 6 } as const;
  const book = await C.readWorkbook(overlapping);
  assert.deepEqual(book.ok && book.hidden, [run]);
  assert.deepEqual(
    (await structureOf(overlapping, "xlsx")).envelope.map((e) => e.item === "hidden-part" && e.hidden),
    [run],
  );

  const placeless = hiding('min="0" max="0"');
  const cells = await C.readCells(placeless, { sheet: "S", range: null });
  assert.deepEqual(cells.ok && cells.rows, [["1"]]);
  const refused = await C.readWorkbook(placeless);
  assert.equal(!refused.ok && refused.code, "part-malformed");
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
  assert.deepEqual([pieces.units, pieces.unread, pieces.totals], [read.units, read.unread, read.totals]);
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
          '<headerFooter><oddHeader>&amp;L&amp;"Arial,Bold"&amp;12City &amp;amp;&amp;amp; County&amp;RDraft &amp;D</oddHeader><evenHeader>_x000a_Even_x005F_x</evenHeader><oddFooter>&amp;P of &amp;N</oddFooter></headerFooter>'.replaceAll(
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
    ["header", "Sheet1 header #2", "Even_x"],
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
    [null, null, cellAt("Sheet1", "B2"), cellAt("Sheet1", "B2"), cellAt("Sheet1", "B5"), null, null, null, null],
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
    unreadOf("part-malformed", { part: "xl/sharedStrings.xml", misses: [] }),
    unreadOf("part-malformed", { part: "xl/worksheets/sheet2.xml", apart: true }),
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
  const far = " ".repeat(readBounds.office.text_bytes.standard);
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

/** A sheet's part as it stands before `mark`, the rest of it lost. */
const cutAt = (xml: string, mark: string): string => xml.slice(0, xml.indexOf(mark));

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a part cut short gives the cells, strings and notes that were whole, and is stated, wherever the cut falls", async () => {
  const full = sheet(
    row(1, inline("A1", "one")) + row(2, inline("A2", "two"), inline("B2", "three"), inline("C2", "4")),
  );
  const part = "xl/worksheets/sheet1.xml";
  const lines = [
    [1, "one"],
    [2, "two\tthree"],
  ];
  // Between two tags, inside a tag, and inside a cell's text.
  for (const mark of ['<c r="C2"', 't="inlineStr"><is><t>4', "4</t>", "</row></sheetData>"]) {
    const read = await whole(xlsx({ sheets: [{ name: "S", xml: cutAt(full, mark) }] }), "xlsx");
    const expected = mark.startsWith("</row>") ? [lines[0], [2, "two\tthree\t4"]] : lines;
    assert.deepEqual(linesOf(read), expected, mark);
    assert.deepEqual(read.unread, [unreadOf("markup-unterminated", { part })], mark);
  }
  const comments = `<comments ${S}><commentList><comment ref="A1"><text><t>whole</t></text></comment><comment ref="A2"><text><t>half`;
  const beside = await whole(
    xlsx({
      sheets: [
        {
          name: "S",
          xml: sheet(row(1, '<c r="A1" t="s"><v>0</v></c>', '<c r="B1" t="s"><v>1</v></c>')),
          rels: rels([{ id: "c", type: `${REL}/comments`, target: "../comments1.xml" }]),
        },
      ],
      sharedStrings: cutAt(sst(["kept", "lost"]), "ost"),
      extra: [{ name: "xl/comments1.xml", data: comments }],
    }),
    "xlsx",
  );
  assert.deepEqual(told(beside), [
    ["sheet-rows", "S!A1:B1", "kept"],
    ["cell-note", "S!A1", "whole"],
  ]);
  assert.deepEqual(beside.unread, [
    unreadOf("markup-unterminated", { part: "xl/sharedStrings.xml", misses: [] }),
    unreadOf("cells-undetermined", { part, at: cellAt("S", "B1"), detail: "shared-string-absent", count: 1 }),
    unreadOf("markup-unterminated", { part: "xl/comments1.xml" }),
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a part that is not opened is stated by the relationship that names it, wherever it stands and whatever its name", async () => {
  const bytes = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(row(1, inline("A1", "x"))),
        rels: rels([
          { id: "d", type: `${REL}/drawing`, target: "/xl/drawings/drawing1.xml" },
          { id: "o", type: `${REL}/oleObject`, target: "../stuff/O%20ne.bin" },
          { id: "w", type: `${REL}/externalLink`, target: "https://x.test/", external: true },
        ]),
      },
    ],
    extra: [
      { name: "xl/drawings/drawing1.xml", data: "<w/>" },
      {
        name: "xl/drawings/_rels/drawing1.xml.rels",
        data: rels([{ id: "g", type: `${REL}/chart`, target: "../graphs/G1.xml" }]),
      },
      { name: "xl/graphs/g1.xml", data: "<c/>" },
      { name: "xl/stuff/o ne.bin", data: "object" },
      { name: "xl/diagrams/data1.xml", data: "<d/>" },
    ],
  });
  assert.deepEqual(
    (await whole(bytes, "xlsx")).unread,
    ["xl/stuff/o ne.bin", "xl/graphs/g1.xml", "xl/diagrams/data1.xml"].map((part) =>
      unreadOf("part-not-opened", { part }),
    ),
  );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("the words of a workbook's charts and what it says of its pictures are units, hidden with their sheet", async () => {
  const said =
    '<xdr:twoCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:row>4</xdr:row></xdr:from><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="2" name="Picture 1" descr="The seal"/></xdr:nvPicPr></xdr:pic></xdr:twoCellAnchor>';
  const bytes = xlsx({
    sheets: [
      { name: "Shown", xml: sheet(row(1, inline("A1", "x"))) },
      {
        name: "Kept",
        state: "hidden",
        xml: sheet(row(1, inline("A1", "y"))),
        rels: rels([{ id: "d", type: `${REL}/drawing`, target: "/xl/drawings/drawing1.xml" }]),
      },
    ],
    extra: [
      { name: "xl/drawings/drawing1.xml", data: `<xdr:wsDr xmlns:xdr="x">${said}</xdr:wsDr>` },
      {
        name: "xl/drawings/_rels/drawing1.xml.rels",
        data: rels([{ id: "g", type: `${REL}/chart`, target: "../charts/Chart1.xml" }]),
      },
      { name: "xl/charts/chart1.xml", data: chart },
      { name: "xl/diagrams/data1.xml", data: diagram("Plan") },
    ],
  });
  const read = await whole(bytes, "xlsx");
  placed(read, await structureOf(bytes, "xlsx"));
  assert.deepEqual(
    read.units.slice(2).map((u) => [u.kind, u.place.ref, u.text.split("\n")[0], u.hidden, u.anchor?.ref ?? null]),
    [
      ["picture-text", "Kept picture", "The seal", true, "Kept!B5"],
      ["graphic-text", "xl/charts/chart1.xml", "Spending by year", true, null],
      ["graphic-text", "xl/diagrams/data1.xml", "Plan", false, null],
    ],
  );
  assert.deepEqual(read.unread, []);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("each picture a workbook shows is said to be unread: at its cell, behind a sheet, or in its header or footer", async () => {
  const at = (row: number, inner: string): string =>
    `<xdr:twoCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:row>${row}</xdr:row></xdr:from>${inner}</xdr:twoCellAnchor>`;
  const blip = '<a:blip r:embed="p"/>';
  const drawing =
    at(
      2,
      `<xdr:pic><xdr:blipFill>${blip}</xdr:blipFill><xdr:spPr><a:blipFill>${blip}</a:blipFill></xdr:spPr></xdr:pic>`,
    ) +
    at(4, `<xdr:sp><xdr:txBody><a:p><a:pPr><a:buBlip>${blip}</a:buBlip></a:pPr></a:p></xdr:txBody></xdr:sp>`) +
    at(6, `<xdr:sp><a:blipFill>${blip}</a:blipFill></xdr:sp>`);
  const own = "<headerFooter><oddHeader>&amp;L&amp;G</oddHeader><oddFooter>&amp;&amp;G</oddFooter></headerFooter>";
  // A person's own view of the sheet states its headers again.
  const more = `<customSheetViews><customSheetView guid="{A}">${own}</customSheetView></customSheetViews>${own}`;
  const bytes = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(row(1, inline("A1", "x")), "", `${more}<picture r:id="b"/>`),
        rels: rels([{ id: "d", type: `${REL}/drawing`, target: "/xl/drawings/drawing1.xml" }]),
      },
    ],
    extra: [
      {
        name: "xl/drawings/drawing1.xml",
        data: `<xdr:wsDr xmlns:xdr="x" xmlns:a="a" xmlns:r="r">${drawing}</xdr:wsDr>`,
      },
      { name: "xl/richData/richValueRel.xml", data: "<richValueRels/>" },
      {
        name: "xl/richData/_rels/richValueRel.xml.rels",
        data: rels([
          { id: "1", type: `${REL}/image`, target: "../media/a.png" },
          { id: "2", type: `${REL}/image`, target: "../media/b.png" },
        ]),
      },
    ],
  });
  const read = await whole(bytes, "xlsx");
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:A1", "x"],
    ["footer", "S footer", "&G"],
  ]);
  const { unread } = read;
  const part = "xl/drawings/drawing1.xml";
  assert.deepEqual(unread, [
    unreadOf("picture-unread", { part: "xl/richData/richValueRel.xml", count: 2 }),
    unreadOf("picture-unread", { part: "xl/worksheets/sheet1.xml", count: 2 }),
    unreadOf("picture-unread", { part, at: cellAt("S", "B3") }),
    unreadOf("picture-unread", { part, at: cellAt("S", "B7") }),
  ]);
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a workbook's chart is at the cell it is drawn at, what of it was not read too, and a shape the file hides is hidden", async () => {
  const at = (row: number, inner: string): string =>
    `<xdr:twoCellAnchor><xdr:from><xdr:col>1</xdr:col><xdr:row>${row}</xdr:row></xdr:from>${inner}</xdr:twoCellAnchor>`;
  const own = (name: string, more = ""): string => `<xdr:cNvPr id="2" name="n" descr="${name}"${more}/>`;
  const drawn = (id: string, more = ""): string =>
    `<xdr:graphicFrame>${own(id, more)}<c:chart xmlns:c="c" r:id="${id}"/></xdr:graphicFrame>`;
  const words = "<xdr:txBody><a:p><a:r><a:t>in a hidden group</a:t></a:r></a:p></xdr:txBody>";
  const drawing =
    at(4, drawn("cut")) +
    at(6, drawn("unseen", ' hidden="1"')) +
    at(8, `<xdr:grpSp>${own("group", ' hidden="true"')}<xdr:sp>${words}</xdr:sp></xdr:grpSp>`) +
    at(9, `<xdr:sp>${own("after")}</xdr:sp>`);
  const bytes = xlsx({
    sheets: [
      {
        name: "S",
        xml: sheet(row(1, inline("A1", "x"))),
        rels: rels([{ id: "d", type: `${REL}/drawing`, target: "/xl/drawings/drawing1.xml" }]),
      },
    ],
    extra: [
      {
        name: "xl/drawings/drawing1.xml",
        data: `<xdr:wsDr xmlns:xdr="x" xmlns:a="a" xmlns:r="r">${drawing}</xdr:wsDr>`,
      },
      {
        name: "xl/drawings/_rels/drawing1.xml.rels",
        data: rels([
          { id: "cut", type: `${REL}/chart`, target: "../charts/chart1.xml" },
          { id: "unseen", type: `${REL}/chart`, target: "../charts/chart2.xml" },
        ]),
      },
      { name: "xl/charts/chart1.xml", data: chart.slice(0, -30) },
      { name: "xl/charts/chart2.xml", data: chart },
      {
        name: "xl/charts/_rels/chart2.xml.rels",
        data: rels([{ id: "u", type: `${REL}/chartUserShapes`, target: "../drawings/drawing2.xml" }]),
      },
      {
        name: "xl/drawings/drawing2.xml",
        data: '<c:userShapes xmlns:c="c" xmlns:a="a"><a:p><a:r><a:t>on the chart</a:t></a:r></a:p></c:userShapes>',
      },
    ],
  });
  const read = await whole(bytes, "xlsx");
  const structure = await structureOf(bytes, "xlsx");
  placed(read, structure);
  assert.deepEqual(
    read.units.slice(1).map((u) => [u.place.ref, u.text.split("\n")[0], u.hidden, u.anchor?.ref ?? null]),
    [
      ["S picture", "cut", false, "S!B5"],
      ["S picture #2", "unseen", true, "S!B7"],
      ["S picture #3", "group", true, "S!B9"],
      ["S text box", "in a hidden group", true, "S!B9"],
      ["S picture #4", "after", false, "S!B10"],
      ["xl/charts/chart1.xml", "Spending by year", false, "S!B5"],
      ["xl/charts/chart2.xml", "Spending by year", true, "S!B7"],
      ["xl/drawings/drawing2.xml", "on the chart", true, "S!B7"],
    ],
  );
  const cut = unreadOf("markup-unterminated", { part: "xl/charts/chart1.xml", at: cellAt("S", "B5") });
  assert.deepEqual(read.unread, [cut]);
  assert.deepEqual(structure.unread, [cut]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a workbook none of whose sheets can be read is refused by what lost its first, and one past what is held whole is read", async () => {
  const bad = sheet(row(1, inline("A1", "bad &#0; mark")));
  const refusal = async (bytes: Uint8Array): Promise<unknown> => (await opened(bytes, "xlsx")).units(null);
  assert.deepEqual(await refusal(xlsx({ sheets: ["A", "B"].map((name) => ({ name, xml: bad })) })), {
    ok: false,
    code: "part-malformed",
    part: "xl/worksheets/sheet1.xml",
    detail: null,
  });
  // A sheet that states more than is ever held whole is passed in pieces, so what is found wrong is that it is shorter.
  const size = readBounds.archive.member_bytes.alpha + 1;
  const large = (n: number): Uint8Array => {
    const main = '<workbook xmlns:r="q"><sheets>';
    const sheets = Array.from({ length: n }, (_, i) => `<sheet name="S${i}" r:id="r${i}"/>`).join("");
    const at = (i: number) => ({ id: `r${i}`, type: `${REL}/worksheet`, target: `s${i}.xml` });
    return zip([
      {
        name: "[Content_Types].xml",
        data: `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/></Types>`,
      },
      { name: "_rels/.rels", data: rels([{ id: "m", type: `${REL}/officeDocument`, target: "xl/workbook.xml" }]) },
      { name: "xl/workbook.xml", data: `${main}${sheets}</sheets></workbook>` },
      { name: "xl/_rels/workbook.xml.rels", data: rels(Array.from({ length: n }, (_, i) => at(i))) },
      { name: "xl/s0.xml", data: new Uint8Array(1 << 19), stored: true, declaredSize: size },
      { name: "xl/s1.xml", data: sheet(row(1, inline("A1", "read"))) },
    ]);
  };
  const read = await whole(large(2), "xlsx");
  assert.deepEqual(told(read), [["sheet-rows", "S1!A1:A1", "read"]]);
  assert.deepEqual(read.unread, [unreadOf("part-unreadable", { part: "xl/s0.xml", detail: "size-mismatch" })]);
  const lost = { ok: false, code: "part-unreadable", part: "xl/s0.xml", detail: "size-mismatch" };
  assert.deepEqual(await refusal(large(1)), lost);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("what a sheet, its strings and its notes hold before an element ends is held to a limit, and a formula is not kept", async () => {
  const { piece_chars: hand, retained_objects: objects } = readBounds.office;
  const long = "word ".repeat(hand.standard / 5 + 1);
  const formula = one(row(1, `<c r="A1"><f>${long}</f><v>7</v></c>`));
  assert.deepEqual(linesOf(await whole(formula, "xlsx")), [[1, "7"]]);
  const with1 = (type: string, name: string, data: string): Uint8Array =>
    xlsx({
      sheets: [{ name: "S", xml: sheet(""), rels: rels([{ id: "c", type: `${REL}/${type}`, target: `/xl/${name}` }]) }],
      extra: [{ name: `xl/${name}`, data }],
    });
  const cases: [string, Uint8Array, { readonly key: string; readonly standard: number }][] = [
    ["a value", one(row(1, `<c r="A1"><v>${long}</v></c>`)), hand],
    ["a string", one("", { sharedStrings: sst([long]) }), hand],
    [
      "a row of long strings",
      one(row(1, '<c r="A1" t="s"><v>0</v></c>', '<c r="B1" t="s"><v>0</v></c>'), {
        sharedStrings: sst([long.slice(0, 5_000_000)]),
      }),
      hand,
    ],
    ["a header", one("", {}, `<headerFooter><oddHeader>${long}</oddHeader></headerFooter>`), hand],
    ["a note", with1("comments", "c.xml", `<comments><comment ref="A1"><t>${long}</t></comment></comments>`), hand],
    ["a shape", with1("drawing", "d.xml", `<w><sp><txBody><p><t>${long}</t></p></txBody></sp></w>`), hand],
    [
      "authors",
      with1("comments", "c.xml", `<comments>${"<author>a</author>".repeat(objects.standard + 1)}</comments>`),
      objects,
    ],
  ];
  for (const [what, bytes, { key, standard }] of cases) {
    const doc = await C.openDocument(bytes, "xlsx");
    const r = doc.ok ? await doc.units(null) : doc;
    assert.ok(!r.ok && r.code === "over-limit", what);
    assert.deepEqual([r.key, r.limit, (r.size ?? 0) > standard], [key, standard, true], what);
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a sheet is read in a small heap: one string in many cells, one cell stated over and over, more text than is held at once", async () => {
  const heap = 80;
  const repeated = one(
    Array.from({ length: 1900 }, (_, i) => row(i + 1, `<c r="A${i + 1}" t="s"><v>0</v></c>`)).join(""),
    { sharedStrings: sst(["日本".repeat(16_000)]) },
  );
  const read = await readWithin(heap, { bytes: repeated, format: "xlsx" });
  assert.ok("units" in read, JSON.stringify(read));
  assert.deepEqual([read.row, read.unread], [1900, []]);
  assert.ok(read.chars >= 1900 * 32_000);

  const stated = 2_500_000;
  const twice = await readWithin(heap, {
    bytes: one(row(1, '<c r="A1"><v>1</v></c>'.repeat(stated))),
    format: "xlsx",
  });
  assert.deepEqual(twice, {
    units: 1,
    chars: 1,
    row: 1,
    unread: [unreadOf("part-malformed", { part: "xl/worksheets/sheet1.xml", count: stated - 1 })],
  });

  const rows = 72_000;
  const text = "a value ".repeat(125);
  const own = one(Array.from({ length: rows }, (_, i) => row(i + 1, inline(`A${i + 1}`, text))).join(""));
  const long = await readWithin(heap, { bytes: own, format: "xlsx" });
  assert.ok("units" in long, JSON.stringify(long));
  assert.ok(long.chars > readBounds.office.decoded_chars.standard);
  assert.deepEqual([long.row, long.unread], [rows, []]);
});

test("a text of several windows is the same whether the file is opened once or anew for each piece", async () => {
  const text = "日本 ".repeat(5000);
  const bytes = one(
    Array.from({ length: 1300 }, (_, i) => row(i + 1, `<c r="A${i + 1}" t="s"><v>0</v></c>`)).join("") +
      row(1301, '<c r="B1301"><f>A1</f></c>'),
    { sharedStrings: sst([text]) },
  );
  const read = await whole(bytes, "xlsx");
  assert.equal(linesOf(read).length, 1300);
  assert.equal(read.unread.length, 1);
  const pieces = await whole(served(bytes), "xlsx", { again: true });
  assert.ok(pieces.pieces > 10);
  assert.deepEqual([pieces.units, pieces.unread, pieces.totals], [read.units, read.unread, read.totals]);
});

test("a source lost after a workbook opened, a part in an encoding not read, and too many sheets are told by code", async () => {
  const bytes = one(row(1, '<c r="A1" t="s"><v>0</v></c>', '<c r="B1"><v>1</v></c>'), {
    sharedStrings: '<?xml version="1.0" encoding="shift_jis"?><sst><si><t>x</t></si></sst>',
    styles: '<?xml version="1.0" encoding="shift_jis"?><styleSheet/>',
  });
  // Any cell may lack its words for the one, and show a date as a number for the other.
  assert.deepEqual((await whole(bytes, "xlsx")).unread, [
    unreadOf("part-undecodable", { part: "xl/sharedStrings.xml", apart: false, misses: [] }),
    unreadOf("part-undecodable", { part: "xl/styles.xml", apart: false, misses: [] }),
    unreadOf("cells-undetermined", {
      part: "xl/worksheets/sheet1.xml",
      at: cellAt("S", "A1"),
      detail: "shared-string-absent",
      count: 1,
    }),
  ]);
  const source = losable(bytes);
  const doc = await opened(source, "xlsx");
  source.lost = true;
  const unreadable = { ok: false, code: "source-unreadable", detail: null };
  assert.deepEqual(await doc.units(null), unreadable);
  assert.deepEqual(await doc.structure(), unreadable);
  const { key, standard: limit } = readBounds.sheet.sheets;
  const sheets = Array.from({ length: limit + 1 }, (_, i) => ({ name: `S${i}`, xml: "<worksheet/>" }));
  assert.deepEqual(await C.openDocument(xlsx({ sheets }), "xlsx"), {
    ok: false,
    code: "over-limit",
    key,
    limit,
    size: limit + 1,
  });
});
