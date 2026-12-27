import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { losable, served } from "./support/files.ts";
import { chartOf } from "./support/graphics.ts";
import { cellAt, linesOf, opened, placed, rangeAt, structureOf, told, unreadOf, whole } from "./support/rows.ts";
import { ods } from "./support/zip.ts";

const table = (name: string, rows: string, more = ""): string =>
  `<table:table table:name="${name}"${more}>${rows}</table:table>`;
const row = (cells: string, more = ""): string => `<table:table-row${more}>${cells}</table:table-row>`;
const text = (t: string, more = ""): string =>
  `<table:table-cell office:value-type="string"${more}><text:p>${t}</text:p></table:table-cell>`;
const across = (n: number): string => ` table:number-columns-repeated="${n}"`;
const down = (n: number): string => ` table:number-rows-repeated="${n}"`;
const empty = (n = 1): string => `<table:table-cell${across(n)}/>`;
const DRAW = "urn:oasis:names:tc:opendocument:xmlns:drawing:1.0";
const DC = "http://purl.org/dc/elements/1.1/";

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a tab inside a cell of an ODS stands between no two cells of its row, while the cell keeps its own", async () => {
  const bytes = ods(table("S", row(text("a") + text("c<text:tab/>q") + text("d"))));
  assert.deepEqual(linesOf(await whole(bytes, "ods")), [[1, "a\tc q\td"]]);
  const cells = await C.readCells(bytes, { sheet: "S", range: null });
  assert.deepEqual(cells.ok && cells.rows, [["a", "c\tq", "d"]]);
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("rows are numbered through repeats and covered cells, a cell its text as readCells gives it, hidden sheets marked", async () => {
  const bytes = ods(
    table(
      "S",
      row(empty(4), down(3)) +
        row(
          `${text("wide", ' table:number-columns-spanned="2"')}<table:covered-table-cell/>` +
            '<table:table-cell office:value-type="date" office:date-value="2026-01-02"><text:p>01/02/26</text:p></table:table-cell>' +
            '<table:table-cell table:formula="of:=1+1" office:value-type="float" office:value="2"><text:p>2.00</text:p></table:table-cell>',
        ) +
        row(text("same", across(2)), down(2)) +
        row(text('one</text:p><text:p>two<text:s text:c="2"/>end')) +
        row(empty(16_384), down(1_000_000)),
    ) + table("H", row(text("kept")), ' table:display="false"'),
  );
  const read = await whole(bytes, "ods");
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:D7", "wide\t\t2026-01-02\t2\nsame\tsame\nsame\tsame\none\ntwo  end"],
    ["sheet-rows", "H!A1:A1", "kept"],
  ]);
  assert.deepEqual(read.units[0]?.lineRows, [4, 5, 6, 7, 7]);
  assert.deepEqual(
    read.units.map((u) => u.hidden),
    [false, true],
  );
  assert.deepEqual(read.unread, []);
  const structure = await structureOf(bytes, "ods");
  placed(read, structure);
  assert.deepEqual(
    [...(structure.facts.sheets ?? [])],
    [
      ["S", { formatRows: null, formatColumns: null, usedRange: "A1:D7" }],
      ["H", { formatRows: null, formatColumns: null, usedRange: "A1:A1" }],
    ],
  );
});

test("a sheet of more rows than one unit holds is blocks of whole rows, the same whatever the budget", async () => {
  const rows = Array.from({ length: 30_000 }, (_, i) => row(text(i === 0 ? "item" : `item number ${i}`)));
  const bytes = ods(table("Big", rows.join("")));
  const read = await whole(bytes, "ods");
  assert.ok(read.units.length > 2);
  assert.deepEqual([read.units[0]?.lead, read.units[1]?.lead], ["", "item"]);
  assert.equal(linesOf(read).length, 30_000);
  const pieces = await whole(served(bytes), "ods", { budget: { units: 1 }, again: true });
  assert.deepEqual([pieces.units, pieces.totals], [read.units, read.totals]);
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("notes, the words of shapes, and page headers and footers are units of their own kinds, in no cell's text", async () => {
  const note =
    `<office:annotation><dc:creator xmlns:dc="${DC}">Pat</dc:creator><dc:date xmlns:dc="${DC}">2026-01-02</dc:date>` +
    "<text:p>Check</text:p><text:p>this</text:p></office:annotation>";
  const box = (t: string): string =>
    `<draw:frame xmlns:draw="${DRAW}"><draw:text-box><text:p>${t}</text:p></draw:text-box></draw:frame>`;
  const styles =
    `<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">` +
    '<office:master-styles><style:master-page style:name="Default">' +
    "<style:header><text:p>City of <text:sheet-name>???</text:sheet-name>somewhere</text:p></style:header>" +
    '<style:header-left style:display="false"><text:p>not shown</text:p></style:header-left>' +
    "<style:footer><text:p><text:page-number>1</text:page-number></text:p></style:footer>" +
    "</style:master-page></office:master-styles></office:document-styles>";
  const bytes = ods(
    table(
      "S",
      `<table:shapes>${box("loose")}</table:shapes>` +
        row(
          empty() +
            `<table:table-cell office:value-type="string">${note}<text:p>cell</text:p>${box("boxed")}</table:table-cell>`,
        ),
    ),
    { extra: [{ name: "styles.xml", data: styles }] },
  );
  const read = await whole(bytes, "ods");
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:B1", "\tcell"],
    ["text-box", "S text box", "loose"],
    ["cell-note", "S!B1", "Check\nthis"],
    ["text-box", "S text box #2", "boxed"],
    ["header", "Default header", "City of somewhere"],
  ]);
  assert.deepEqual(
    read.units.map((u) => u.anchor),
    [null, null, cellAt("S", "B1"), cellAt("S", "B1"), null],
  );
  const structure = await structureOf(bytes, "ods");
  placed(read, structure);
  assert.deepEqual(structure.envelope, [
    {
      item: "comment",
      place: {
        kind: "envelope",
        ref: "comment on S!B1",
        item: "comment",
        part: "content.xml",
        at: null,
        name: null,
        n: 0,
      },
      at: cellAt("S", "B1"),
      author: "Pat",
      date: "2026-01-02",
      initials: null,
      text: "Check\nthis",
    },
  ]);
});

// canon:66ax1y — What an OpenDocument reader does not open, stated
test("what is not read is stated: an embedded object, the log of changes, a cell with no text of its own", async () => {
  const bytes = ods(
    `<table:tracked-changes><table:cell-content-change><table:previous><table:change-track-table-cell><text:p>was</text:p></table:change-track-table-cell></table:previous></table:cell-content-change></table:tracked-changes>${table(
      "S",
      row(`${text("now")}<table:table-cell table:formula="of:=1"/>`),
    )}`,
    { extra: [{ name: "Object 1/content.xml", data: "<x/>" }] },
  );
  const read = await whole(bytes, "ods");
  assert.deepEqual(told(read), [["sheet-rows", "S!A1:B1", "now"]]);
  assert.deepEqual(read.unread, [
    unreadOf("cells-undetermined", {
      part: "content.xml",
      at: cellAt("S", "B1"),
      detail: "formula-uncached",
      count: 1,
    }),
    unreadOf("part-not-opened", { part: "content.xml", count: 1 }),
    unreadOf("part-not-opened", { part: "Object 1/content.xml" }),
  ]);
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("links, names, embedded files, properties and what can act are told from the package's parts", async () => {
  const a = (href: string): string => `<text:a xlink:href="${href}">l</text:a>`;
  const manifest = (list: string): string =>
    `<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.spreadsheet"/>${list}</manifest:manifest>`;
  const meta =
    `<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:dc="${DC}"><office:meta>` +
    "<dc:title>A plan</dc:title><meta:initial-creator>Ana</meta:initial-creator><dc:creator>Ben</dc:creator><dc:date>2026-02-03</dc:date><meta:creation-date>2026-01-01</meta:creation-date><meta:editing-cycles>4</meta:editing-cycles></office:meta></office:document-meta>";
  const bytes = ods(
    table(
      "My sheet",
      row(
        text(a("https://x.test/")) +
          text(a("#'My sheet'.B2")) +
          text(a("#Other.A1")) +
          text(a("#Costs")) +
          text(a("file:///c:/x")),
      ),
    ) +
      `<table:table table:name="Linked"><table:table-source xlink:href="other.ods"/>${row(text("copy"))}</table:table>` +
      '<table:named-expressions><table:named-range table:name="Costs" table:cell-range-address="$\'My sheet\'.$A$1:.$B$3"/>' +
      '<table:named-range table:name="Two" table:cell-range-address="$\'My sheet\'.A1:$Linked.B2"/></table:named-expressions>' +
      '<table:database-ranges><table:database-range table:name="Db" table:target-range-address="Linked.A1:Linked.C4"/></table:database-ranges>',
    {
      before: '<office:scripts><script:event-listener script:event-name="dom:load"/></office:scripts>',
      extra: [
        { name: "meta.xml", data: meta },
        { name: "Basic/Standard/Module1.xml", data: "<m/>" },
        { name: "Object 1/content.xml", data: "object" },
        { name: "Pictures/a.png", data: "picture" },
        { name: "settings.xml", data: "<s/>" },
      ],
    },
  );
  assert.equal((await opened(bytes, "ods")).head.title, "A plan");
  const structure = await structureOf(bytes, "ods");
  assert.deepEqual(structure.properties, {
    creator: "Ana",
    lastModifiedBy: "Ben",
    created: "2026-01-01",
    modified: "2026-02-03",
    title: "A plan",
    revision: "4",
  });
  const from = (cell: string) => ({ from: cellAt("My sheet", cell) });
  assert.deepEqual(structure.links, [
    { partition: "deferred", url: "https://x.test/", ...from("A1") },
    { partition: "anchor", name: "#'My sheet'.B2", to: rangeAt("My sheet", "B2:B2"), ...from("B1") },
    { partition: "undetermined", why: "place-absent", target: "#Other.A1", ...from("C1") },
    { partition: "anchor", name: "#Costs", to: null, ...from("D1") },
    { partition: "refused", url: "file:///c:/x", ...from("E1") },
    {
      partition: "intra",
      sha256: createHash("sha256").update("object").digest("hex"),
      part: "Object 1/content.xml",
      name: "content.xml",
      from: null,
    },
  ]);
  assert.deepEqual(structure.named, [
    { name: "Costs", place: rangeAt("My sheet", "A1:B3") },
    { name: "Db", place: rangeAt("Linked", "A1:C4") },
  ]);
  assert.deepEqual(
    structure.images?.map((i) => i.name),
    ["a.png"],
  );
  assert.deepEqual(
    structure.active?.map((x) => (x.kind === "external" ? [x.kind, x.link.target] : [x.kind, x.part])),
    [
      ["script-event", "content.xml"],
      ["external", "other.ods"],
      ["macros", "Basic/Standard/Module1.xml"],
      ["embedded-file", "Object 1/content.xml"],
    ],
  );
  // A file the manifest names and the package lacks, and one it holds encrypted, are links that say so.
  const listed = ods(table("S", ""), {
    extra: [{ name: "Object 2/content.xml", data: "cipher" }],
    manifest: manifest(
      '<manifest:file-entry manifest:full-path="Object 9/content.xml"/><manifest:file-entry manifest:full-path="Object 2/content.xml"><manifest:encryption-data/></manifest:file-entry>',
    ),
  });
  assert.deepEqual((await structureOf(listed, "ods")).links, [
    { partition: "undetermined", why: "target-absent", target: "Object 9/content.xml", from: null },
    { partition: "undetermined", why: "embedded-unreadable", target: "Object 2/content.xml", from: null },
  ]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// canon:66ax1y — What an OpenDocument reader does not open, stated
test("a workbook's package is read as any OpenDocument's: charts, pictures, files, properties, and what is missing or locked", async () => {
  const say = (title: string): string => `<svg:title>${title}</svg:title>`;
  const frame = (inner: string): string => `<draw:frame xmlns:draw="${DRAW}">${inner}</draw:frame>`;
  const extra = [
    { name: "Object 1/content.xml", data: chartOf("Spending", [["2024", "12"]]) },
    { name: "Object 2", data: "another program's" },
    { name: "note.txt", data: "kept" },
  ];
  const cell =
    `<table:table-cell office:value-type="string">${frame('<draw:object xlink:href="./Object 1"/>' + say("How it was spent"))}` +
    '<text:p><text:a xlink:href="note.txt">the note</text:a></text:p></table:table-cell>';
  const shapes = `<table:shapes>${frame(`<draw:object-ole xlink:href="Object 2"/>`)}${frame(say("Seal"))}${frame("<draw:object><math/></draw:object>")}</table:shapes>`;
  const dde =
    '<table:dde-links><table:dde-link><office:dde-source office:dde-application="soffice" office:dde-topic="a.ods" office:dde-item="A1"/></table:dde-link></table:dde-links>';
  const svg = 'xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"';
  const bytes = ods(table("S", shapes + row(empty() + cell), ` table:display="false" ${svg}`) + dde, { extra });
  const read = await whole(bytes, "ods");
  assert.deepEqual(
    read.units.map((u) => [u.kind, u.place.ref, u.text, u.hidden, u.anchor?.ref ?? null]),
    [
      ["sheet-rows", "S!A1:B1", "\tthe note", true, null],
      ["picture-text", "S picture", "Seal", true, null],
      ["picture-text", "S picture #2", "How it was spent", true, "S!B1"],
      ["graphic-text", "Object 1/content.xml", "Spending\n2024\t12", true, "S!B1"],
    ],
  );
  assert.deepEqual(read.unread, [
    unreadOf("part-not-opened", { part: "content.xml", count: 1 }),
    unreadOf("part-not-opened", { part: "content.xml", count: 1 }),
    unreadOf("part-not-opened", { part: "Object 2" }),
  ]);
  const structure = await structureOf(bytes, "ods");
  placed(read, structure);
  assert.deepEqual(
    structure.links?.map((l) => [l.partition, "part" in l ? l.part : null, l.from?.ref ?? null]),
    [
      ["intra", "note.txt", "S!B1"],
      ["intra", "Object 1/content.xml", "S!B1"],
      ["intra", "Object 2", null],
    ],
  );
  assert.deepEqual(structure.active, [
    { kind: "external", link: { part: "content.xml", type: "dde-source", target: "soffice|a.ods!A1" } },
    { kind: "embedded-file", part: "Object 1/content.xml" },
    { kind: "object", part: "Object 2" },
  ]);
  // A workbook without the part that holds its properties says so.
  assert.deepEqual(structure.unread, [
    unreadOf("part-not-opened", { part: "content.xml", count: 1 }),
    unreadOf("part-not-opened", { part: "content.xml", count: 1 }),
    unreadOf("part-not-opened", { part: "Object 2" }),
    unreadOf("properties-unread", { textLost: false, part: "meta.xml", detail: "part-absent" }),
  ]);
  const manifest =
    '<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.spreadsheet"/><manifest:file-entry manifest:full-path="content.xml"><manifest:encryption-data/></manifest:file-entry></manifest:manifest>';
  assert.deepEqual(await C.openDocument(ods(table("S", ""), { manifest }), "ods"), {
    ok: false,
    code: "part-unreadable",
    part: "content.xml",
    detail: "member-encrypted",
  });
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("each picture a workbook shows is said to be unread, at its cell or in its header, and an object's likeness is none", async () => {
  const frame = (inner: string): string => `<draw:frame xmlns:draw="${DRAW}">${inner}</draw:frame>`;
  const image = '<draw:image xlink:href="Pictures/a.png"/>';
  const cell = `<table:table-cell office:value-type="string">${frame(image + image)}<text:p>seal</text:p></table:table-cell>`;
  const shapes = `<table:shapes>${frame(image)}${frame(`<draw:object xlink:href="./Object 1"/>${image}`)}</table:shapes>`;
  const extra = [
    { name: "Object 1/content.xml", data: chartOf("Spending", []) },
    {
      name: "styles.xml",
      data: `<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:draw="${DRAW}" xmlns:xlink="x"><office:master-styles><style:master-page style:name="Default"><style:header>${frame(image)}</style:header></style:master-page></office:master-styles></office:document-styles>`,
    },
  ];
  const { unread } = await whole(ods(table("S", shapes + row(empty() + cell)), { extra }), "ods");
  const styled = async (styles: string): Promise<readonly C.Unread[]> =>
    (
      await whole(
        ods(table("S", row(empty())), {
          extra: [
            {
              name: "styles.xml",
              data: `<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:draw="${DRAW}" xmlns:xlink="x">${styles}</office:document-styles>`,
            },
          ],
        }),
        "ods",
      )
    ).unread;
  const masters = (inner: string, more = ""): string =>
    `<office:master-styles><style:master-page style:name="Default"${more}>${inner}</style:master-page></office:master-styles>`;
  // The likeness of an object in a header is none either, and a picture behind the pages is one.
  const likeness = frame(`<draw:object xlink:href="./Object 9"/>${image}`);
  assert.deepEqual(await styled(masters(`<style:header>${likeness}</style:header>`)), []);
  const layout =
    '<office:automatic-styles><style:page-layout style:name="pm1"><style:page-layout-properties><style:background-image xlink:href="Pictures/a.png"/></style:page-layout-properties></style:page-layout></office:automatic-styles>';
  assert.deepEqual(await styled(layout + masters("", ' style:page-layout-name="pm1"')), [
    unreadOf("picture-unread", { part: "styles.xml", count: 1 }),
  ]);
  const at = { kind: "sheet-cell", ref: "S!B1", sheet: "S", cell: "B1" } as const;
  assert.deepEqual(unread, [
    unreadOf("picture-unread", { part: "content.xml" }),
    unreadOf("picture-unread", { part: "content.xml", at }),
    unreadOf("picture-unread", { part: "styles.xml", count: 1 }),
  ]);
});

// canon:vkfdk1 — What the envelope adds
test("a drawing the file hides on a sheet that is shown is hidden, with what is said of it and its chart", async () => {
  const frame = (inner: string, own = ""): string => `<draw:frame xmlns:draw="${DRAW}"${own}>${inner}</draw:frame>`;
  const of = (own: string, n: number): string =>
    frame(`<draw:object xlink:href="./Object ${n}"/><svg:title>${n}</svg:title>`, own) +
    frame(`<draw:text-box><text:p>box ${n}</text:p></draw:text-box>`, own);
  const svg = ' xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0"';
  const shapes = `<table:shapes>${of(' draw:display="none"', 1)}${of("", 2)}</table:shapes>`;
  const extra = [1, 2].map((n) => ({ name: `Object ${n}/content.xml`, data: chartOf(`chart ${n}`, []) }));
  const { units } = await whole(ods(table("S", shapes, svg), { extra }), "ods");
  assert.deepEqual(
    units.map((u) => [u.text, u.hidden]),
    [
      ["1", true],
      ["box 1", true],
      ["2", false],
      ["box 2", false],
      ["chart 1", true],
      ["chart 2", false],
    ],
  );
});

test("elements are told by their namespace, whatever prefix the file writes, and another namespace's are passed over", async () => {
  const content =
    '<o:document-content xmlns:o="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:t="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:x="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:other">' +
    '<o:body><o:spreadsheet><t:table t:name="S"><t:table-row><table:table-cell><x:p>other</x:p></table:table-cell>' +
    '<t:table-cell o:value-type="string"><x:p>own</x:p></t:table-cell></t:table-row></t:table></o:spreadsheet></o:body></o:document-content>';
  assert.deepEqual(told(await whole(ods("", { content }), "ods")), [["sheet-rows", "S!A1:A1", "own"]]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("content with no spreadsheet, with a sheet's name twice, or with a far cell is refused by code", async () => {
  const malformed = { ok: false, code: "part-malformed", part: "content.xml", detail: null };
  const refusal = async (bytes: Uint8Array): Promise<unknown> => (await opened(bytes, "ods")).units(null);
  assert.deepEqual(await refusal(ods("", { content: "<x/>" })), malformed);
  assert.deepEqual(await refusal(ods(table("S", "") + table("s", ""))), malformed);
  const columns = readBounds.sheet.columns.standard;
  const wide = (n: number): Uint8Array => ods(table("S", row(empty(n - 1) + text("x"))));
  assert.equal((await whole(wide(columns), "ods")).units.length, 1);
  assert.deepEqual(await refusal(wide(columns + 1)), {
    ok: false,
    code: "over-limit",
    key: "limit.sheet.columns",
    limit: columns,
    size: columns + 1,
  });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a few bytes that stand for more text than may be held are refused; as many cells as a real sheet has are read", async () => {
  const { standard, key } = readBounds.office.decoded_chars;
  const refusal = async (body: string): Promise<C.UnitsPiece | C.DocumentRefusal> =>
    (await opened(ods(body), "ods")).units(null);
  for (const body of [
    table("S", row(text("word", across(16_384)), down(1_048_576))),
    table("S", row(text('a<text:s text:c="999999999"/>'))),
    Array.from({ length: 20 }, (_, i) => table(`S${i}`, row(empty(16_383) + text("x"), down(1000)))).join(""),
  ]) {
    const r = await refusal(body);
    assert.ok(!r.ok && r.code === "over-limit");
    assert.deepEqual([r.key, r.limit], [key, standard]);
  }
  const cells = table("S", row(text("7", across(5)), down(100_000)));
  assert.equal(linesOf(await whole(ods(cells), "ods")).length, 100_000);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a cell that a merge covers keeps its text, its note and its link at its own place", async () => {
  const under =
    '<table:covered-table-cell office:value-type="string"><office:annotation><text:p>why</text:p></office:annotation>' +
    '<text:p><text:a xlink:href="https://x.test/">under</text:a></text:p></table:covered-table-cell>';
  const bytes = ods(table("S", row(text("a", ' table:number-columns-spanned="2"') + under + text("c"))));
  const read = await whole(bytes, "ods");
  assert.deepEqual(told(read), [
    ["sheet-rows", "S!A1:C1", "a\tunder\tc"],
    ["cell-note", "S!B1", "why"],
  ]);
  assert.deepEqual([read.units[1]?.anchor, read.unread], [cellAt("S", "B1"), []]);
  assert.deepEqual((await structureOf(bytes, "ods")).links?.[0]?.from, cellAt("S", "B1"));
});

test("content cut short gives the cells that were whole and is stated, wherever the cut falls; a row left open ends where the next begins", async () => {
  const content = (rows: string): string =>
    '<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">' +
    `<office:body><office:spreadsheet><table:table table:name="S">${rows}`;
  const rows = row(text("one")) + row(text("two") + text("three") + text("4four"));
  for (const mark of ["4", "/text:p></table:table-cell></table:table-row>"]) {
    const until = mark === "4" ? rows.indexOf(mark) : rows.lastIndexOf(mark);
    const at = mark === "4" ? rows.lastIndexOf("<table:table-cell", until) : until;
    const read = await whole(ods("", { content: content(rows.slice(0, at)) }), "ods");
    assert.deepEqual(told(read), [["sheet-rows", "S!A1:B2", "one\ntwo\tthree"]], mark);
    assert.deepEqual(read.unread, [unreadOf("markup-unterminated", { part: "content.xml" })], mark);
  }
  const open = `<table:table-row>${text("a")}${row(text("b"))}`;
  const read = await whole(ods(table("S", open)), "ods");
  assert.deepEqual(linesOf(read), [
    [1, "a"],
    [2, "b"],
  ]);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("cells with no text repeated over a sheet, and text that never ends, are held to a limit in the units and the structure", async () => {
  const { decoded_chars: given, piece_chars: hand } = readBounds.office;
  const blank = `<table:table-cell table:formula="of:=1"${across(16_384)}/>`;
  const cases: [string, { readonly key: string; readonly standard: number }][] = [
    [row(blank, down(1_048_576)), given],
    [row(text("word ".repeat(hand.standard / 5 + 1))), hand],
    [row(text("word", across(16_384)).replace("word", "w".repeat(600))), hand],
  ];
  for (const [rows, { key, standard }] of cases) {
    const doc = await opened(ods(table("S", rows)), "ods");
    for (const r of [await doc.units(null), await doc.structure()]) {
      assert.ok(!r.ok && r.code === "over-limit");
      assert.deepEqual([r.key, r.limit, (r.size ?? 0) > standard], [key, standard, true]);
    }
  }
});

test("a source lost after a workbook opened, content in an encoding not read, and too many sheets are refused by code", async () => {
  const source = losable(ods(table("S", row(text("x")))));
  const doc = await opened(source, "ods");
  source.lost = true;
  const unreadable = { ok: false, code: "source-unreadable", detail: null };
  assert.deepEqual(await doc.units(null), unreadable);
  assert.deepEqual(await doc.structure(), unreadable);
  const refusal = async (bytes: Uint8Array): Promise<unknown> => (await opened(bytes, "ods")).units(null);
  assert.deepEqual(await refusal(ods("", { content: '<?xml version="1.0" encoding="shift_jis"?><x/>' })), {
    ok: false,
    code: "part-undecodable",
    part: "content.xml",
    detail: null,
  });
  const { key, standard: limit } = readBounds.sheet.sheets;
  assert.deepEqual(await refusal(ods(Array.from({ length: limit + 1 }, (_, i) => table(`S${i}`, "")).join(""))), {
    ok: false,
    code: "over-limit",
    key,
    limit,
    size: limit + 1,
  });
});
