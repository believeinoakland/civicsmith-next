import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds, type Extent, readExtent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { contentXml, named, odf, readOdf, type Spec, units, unread } from "./support/odf.ts";

const read = (body: string, o: Spec = {}) => readOdf("odt", odf("odt", body, o));
const para = (n: number): Extent => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
const info = (creator: string | null, date: string | null, more = ""): string =>
  `<office:change-info>${creator === null ? "" : `<dc:creator>${creator}</dc:creator>`}${date === null ? "" : `<dc:date>${date}</dc:date>`}${more}</office:change-info>`;
const region = (id: string, what: string): string =>
  `<text:changed-region xml:id="${id}" text:id="${id}">${what}</text:changed-region>`;
const box = (inner: string, attrs = ""): string =>
  `<draw:frame${attrs}><draw:text-box>${inner}</draw:text-box></draw:frame>`;
const note = (id: string, kind: string, inner: string): string =>
  `<text:note text:id="${id}" text:note-class="${kind}"><text:note-citation>1</text:note-citation><text:note-body>${inner}</text:note-body></text:note>`;
const GONE =
  "<table:table table:name='gone'><table:table-row><table:table-cell><text:p>gone cell</text:p></table:table-cell></table:table-row></table:table>";

// One body with every element that is or holds a paragraph: headings, a list, a table, an empty paragraph, a comment's
// own paragraphs and a deleted region's.
const RICH = `<text:tracked-changes>
  ${region("del1", `<text:deletion>${info("Del Author", "2026-01-02T03:04:05")}<text:p>gone one</text:p><text:h>gone two</text:h>${GONE}</text:deletion>`)}
  ${region("ins1", `<text:insertion>${info("Ins Author", "2026-02-03T04:05:06")}</text:insertion>`)}
  ${region("bare", `<text:insertion>${info(null, null)}</text:insertion>`)}
  ${region("nowhere", `<text:deletion>${info("N", "2026-03-04")}<text:p>never marked</text:p></text:deletion>`)}
  ${region("looks", `<text:format-change>${info("F", "2026-03-05")}</text:format-change>`)}
</text:tracked-changes>
<text:h text:outline-level="1">Title</text:h>
<text:p>First <text:change text:change-id="del1"/>para<office:annotation office:name="c1"><dc:creator>Commenter</dc:creator><dc:date>2026-04-05T06:07:08</dc:date><meta:creator-initials>CM</meta:creator-initials><text:p>note line one</text:p><text:p>note line two</text:p></office:annotation> end</text:p>
<text:p>Before <text:change-start text:change-id='ins1'/>inserted words<text:change-end text:change-id='ins1'/> after</text:p>
<text:list><text:list-item><text:p>item <text:change-start text:change-id="bare"/>x<text:change-end text:change-id="bare"/></text:p></text:list-item></text:list>
<text:p/>
<table:table table:name="T1"><table:table-column table:number-columns-repeated="2"/><table:table-row><table:table-cell><text:p>c1</text:p></table:table-cell><table:table-cell><text:p>c2</text:p></table:table-cell></table:table-row></table:table>
<text:p>Spaces<text:s text:c="3"/>and<text:tab/>tab<text:line-break/>break &amp; &lt;ent&gt; &#65;</text:p>
<text:p><office:annotation><text:p>bare comment</text:p></office:annotation>host</text:p>`;

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
test("every paragraph of the body is a unit at its own number, tables included, deletions and comments not", async () => {
  const { piece, structure } = await read(RICH);
  const body = units(piece, "body", "heading", "table-cell");
  assert.deepEqual(
    body.map((u) => [u.place, u.text]),
    [
      [0, "Title"],
      [1, "First para end"],
      [2, "Before inserted words after"],
      [3, "item x"],
      [5, "c1"],
      [6, "c2"],
      [7, "Spaces   and\ttab\nbreak & <ent> A"],
      [8, "host"],
    ].map(([n, text]) => [para(n as number), text]),
  );
  assert.deepEqual([piece.totals?.paragraphs, structure.facts.paragraphs, structure.facts.tables], [9, 9, 1]);
  assert.deepEqual(piece.unread, [unread("list-numbers-unread", { textLost: false, count: 1 })]);
  const empty = await read("");
  assert.deepEqual([empty.piece.units, empty.structure.facts.paragraphs, empty.structure.tables], [[], 0, []]);
});

test("a heading is one the file makes, with its level; a cell's paragraph names the cell, repeats and merges counted", async () => {
  const cell = (inner: string, attrs = ""): string => `<table:table-cell${attrs}>${inner}</table:table-cell>`;
  const { piece } = await read(
    `<text:h text:outline-level="3">Deep</text:h><text:h>No level</text:h><text:p text:style-name="Heading_20_1">Looks like one</text:p>
     <table:table><table:table-row table:number-rows-repeated="2">${cell("<text:p>first</text:p>")}</table:table-row>
     <table:table-row>${cell("<text:p>wide</text:p>", ' table:number-columns-spanned="2"')}<table:covered-table-cell/>
       ${cell(`<table:table><table:table-row>${cell("")}${cell("<text:h>inner</text:h>")}</table:table-row></table:table><text:p>after</text:p>`, ' table:number-columns-repeated="3"')}
       ${cell("<text:p>last</text:p>")}</table:table-row>
     <table:table-row table:number-rows-repeated="99999999">${cell("")}</table:table-row>
     <table:table-row>${cell("<text:p>past any grid</text:p>")}</table:table-row></table:table>`,
  );
  assert.deepEqual(
    piece.units.map((u) => [u.kind, u.text, u.level, u.cell?.ref ?? null]),
    [
      ["heading", "Deep", 3, null],
      ["heading", "No level", null, null],
      ["body", "Looks like one", null, null],
      ["table-cell", "first", null, "table 1, A1"],
      ["table-cell", "wide", null, "table 1, A3"],
      ["table-cell", "inner", null, "table 2, B1"],
      ["table-cell", "after", null, "table 1, C3"],
      ["table-cell", "last", null, "table 1, F3"],
      ["table-cell", "past any grid", null, "table 1"],
    ],
  );
});

test("white space in the markup is one space and none at a paragraph's start, and what the file means is kept", async () => {
  const { piece } = await read(
    `<text:p>\n   Wrapped\n   by <text:span>\n a program </text:span> here</text:p><text:p><text:s/>kept<text:s text:c="0"/>x<text:s text:c="no"/>y</text:p><text:h><text:number>1.2</text:number>Scope</text:h><text:p>&#65;&#x42;&#x1F600;&#x10FFFF; &bogus;</text:p>`,
  );
  assert.deepEqual(
    piece.units.map((u) => u.text),
    ["Wrapped by a program here", " kept x y", "1.2 Scope", "AB\u{1F600}\u{10FFFF} &bogus;"],
  );
});

test("a drawing's title is no text of its paragraph, and a script and bytes held in the markup are none at all", async () => {
  const { piece, structure } = await read(
    `<text:p>Seen<draw:frame><draw:image><office:binary-data>iVBORw0KGgo=</office:binary-data></draw:image><svg:title>A map</svg:title><svg:desc>of the ward</svg:desc></draw:frame><text:script script:language="JavaScript">alert(1)</text:script><draw:frame><draw:object><math:math><math:mi>x</math:mi></math:math></draw:object></draw:frame></text:p>`,
  );
  assert.deepEqual(
    piece.units.map((u) => u.text),
    ["Seen", "A map\nof the ward"],
  );
  assert.deepEqual(piece.unread, [
    unread("part-not-opened", { at: para(0) }),
    unread("picture-unread", { at: para(0) }),
  ]);
  assert.deepEqual(structure.active, [{ kind: "script-event", part: "content.xml" }]);
});

// ---- what stands beside the body ----

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("notes, comments, deletions, boxes, headers and footers are units of their own kinds, in none of the body's", async () => {
  const body =
    `<text:tracked-changes>${region("ct1", `<text:deletion>${info("A", "2026-01-01T00:00:00")}<text:p>Removed clause.</text:p></text:deletion>`)}</text:tracked-changes>` +
    `<text:p>Pay is set${note("ftn1", "footnote", "<text:p>The fee is $4,200 a year.</text:p>")} by the board${note("edn1", "endnote", "<text:p>See annex B.</text:p><text:p>Second line.</text:p>")}.</text:p>` +
    `<text:p>Start<text:change text:change-id="ct1"/> <office:annotation><dc:creator>B</dc:creator><text:p>Check this.</text:p></office:annotation>middle${box("<text:p>Boxed words.</text:p>")} end</text:p>`;
  const master = `<style:master-page style:name="Standard"><style:header><text:p>Header words</text:p></style:header><loext:header-first><text:p/><text:p>First page</text:p></loext:header-first><style:footer><text:p>Page <text:page-number>7</text:page-number> footer</text:p></style:footer><style:footer-left><text:p/></style:footer-left></style:master-page>`;
  const { piece, structure } = await read(body, { master });
  assert.deepEqual(
    piece.units.map((u) => [u.kind, named(u.place), u.text, u.anchor?.ref ?? null]),
    [
      ["body", "¶1", "Pay is set by the board.", null],
      ["body", "¶2", "Start middle end", null],
      ["footnote", "¶1", "The fee is $4,200 a year.", "¶1"],
      ["endnote", "¶1 #2", "See annex B.\nSecond line.", "¶1"],
      ["header", "Standard (header)", "Header words", null],
      ["header", "Standard (header-first)", "First page", null],
      ["footer", "Standard (footer)", "Page 7 footer", null],
      ["comment", "¶2", "Check this.", "¶2"],
      ["tracked-deletion", "¶2 #3", "Removed clause.", "¶2"],
      ["text-box", "¶2 #2", "Boxed words.", "¶2"],
    ],
  );
  assert.deepEqual(
    piece.units.map((u) => u.seq),
    piece.units.map((_, i) => i),
  );
  for (const u of piece.units) {
    if (u.place.kind === "doc-part")
      assert.equal(u.place.part, u.kind === "header" || u.kind === "footer" ? "styles.xml" : "content.xml");
    assert.ok(readExtent(u.place).ok);
    assert.ok(checkExtentBounds(u.place, structure.facts).ok, u.place.ref);
  }
});

test("a text box's words are in one unit, and its paragraphs keep their numbers where it stands in no paragraph", async () => {
  const cases = {
    "on the page": [`<text:p>Before</text:p>${box("<text:p>Boxed words.</text:p>")}<text:p>After</text:p>`, "¶2", 3],
    "in a cell": [
      `<table:table><table:table-row><table:table-cell>${box("<text:p>Boxed words.</text:p>")}</table:table-cell></table:table-row></table:table><text:p>After</text:p>`,
      "¶1",
      2,
    ],
    "in a paragraph": [
      `<text:p>Before ${box("<text:p>Boxed words.</text:p>")}after</text:p><text:p>After</text:p>`,
      "¶1",
      2,
    ],
    "in a shape": [
      `<text:p>Before</text:p><draw:custom-shape><text:p>Boxed words.</text:p></draw:custom-shape><text:p>After</text:p>`,
      "¶2",
      3,
    ],
  } as const;
  for (const [where, [body, name, paragraphs]] of Object.entries(cases)) {
    const { piece } = await read(body);
    assert.deepEqual(
      units(piece, "text-box").map((u) => [named(u.place), u.text]),
      [[name, "Boxed words."]],
      where,
    );
    assert.equal(piece.units.filter((u) => u.text.includes("Boxed")).length, 1, where);
    assert.equal(piece.totals?.paragraphs, paragraphs, where);
    assert.deepEqual(units(piece, "body").at(-1)?.place, para(paragraphs - 1), where);
  }
});

test("what stands within a box or a comment is told apart from it", async () => {
  const { piece } = await read(
    `<text:p>Host${box(`<text:p>Outer ${box("<text:p>Inner</text:p>")}box<office:annotation><text:p>Remark</text:p></office:annotation></text:p>`)}</text:p>`,
  );
  assert.deepEqual(
    piece.units.map((u) => [u.kind, u.text]),
    [
      ["body", "Host"],
      ["comment", "Remark"],
      ["text-box", "Outer box"],
      ["text-box", "Inner"],
    ],
  );
});

test("a long note is cut into runs, each named, and the pieces of a reading are the reading", async () => {
  const long = "word ".repeat(readBounds.reading.unit_chars.standard / 4).trimEnd();
  const bytes = odf("odt", `<text:p>a${note("n", "footnote", `<text:p>${long}</text:p>`)}</text:p><text:p>b</text:p>`);
  const { piece } = await readOdf("odt", bytes);
  assert.deepEqual(
    piece.units.map((u) => named(u.place)),
    ["¶1", "¶2", "¶1, part 1", "¶1, part 2"],
  );
  const got: C.Unit[] = [];
  let cursor: C.UnitsCursor | null = null;
  do {
    const doc = await C.openDocument(bytes, "odt");
    assert.ok(doc.ok);
    const next: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor, { units: 1 });
    assert.ok(next.ok);
    got.push(...next.units);
    cursor = next.next;
    if (cursor === null) assert.deepEqual(next.totals, piece.totals);
  } while (cursor !== null);
  assert.deepEqual(got, piece.units);
});

// ---- the envelope ----

// canon:vkfdk1 — What the envelope adds
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("each tracked change is given with who made it, when, where, and the words deleted or inserted", async () => {
  const { structure, piece } = await read(RICH);
  const changes = structure.envelope.flatMap((e) =>
    e.item === "tracked-change" ? [[e.change, e.author, e.date, e.at, e.text]] : [],
  );
  assert.deepEqual(changes, [
    ["deletion", "Del Author", "2026-01-02T03:04:05", para(1), "gone one\ngone two\ngone cell"],
    ["insertion", "Ins Author", "2026-02-03T04:05:06", para(2), "inserted words"],
    ["insertion", null, null, para(3), "x"],
    ["deletion", "N", "2026-03-04", null, "never marked"],
  ]);
  assert.deepEqual(
    units(piece, "tracked-deletion").map((u) => named(u.place)),
    ["¶2 #2", "document"],
  );
  for (const u of units(piece, "body", "heading", "table-cell"))
    assert.doesNotMatch(u.text, /gone|never marked|note line|Commenter|bare comment/);
});

test("words inserted across paragraphs are a line each, a note's and a box's among them, a comment's not, and unfinished ones unknown", async () => {
  const start = (id: string): string => `<text:change-start text:change-id="${id}"/>`;
  const end = (id: string): string => `<text:change-end text:change-id="${id}"/>`;
  const declared = ["a", "b", "c", "d", "e"].map((id) =>
    region(id, `<text:insertion>${info(id, null)}</text:insertion>`),
  );
  const { structure } = await read(
    `<text:tracked-changes>${declared.join("")}</text:tracked-changes><text:p>x${start("a")}one${note("n", "footnote", "<text:p>note</text:p>")}${start("b")}</text:p><text:p>two${end("a")} three${end("b")}</text:p><text:p>${start("c")}never ends ${end("d")}${start("d")}</text:p><text:p>${start("e")}${box("<text:p>boxed new</text:p>")} on<office:annotation><text:p>remark</text:p></office:annotation>${end("e")}</text:p>`,
  );
  assert.deepEqual(
    structure.envelope.filter((e) => e.item === "tracked-change").map((e) => [e.author, e.text, e.at]),
    [
      ["a", "one\nnote\ntwo", para(0)],
      ["b", "two three", para(0)],
      ["c", null, para(2)],
      ["d", null, para(2)],
      ["e", "boxed new\non", para(3)],
    ],
  );
});

test("each comment is given with its author, date and initials, and its place; one written of a change is one too", async () => {
  const { structure } = await read(RICH);
  const comments = structure.envelope.filter((e) => e.item === "comment");
  assert.deepEqual(comments, [
    {
      item: "comment",
      place: {
        kind: "envelope",
        ref: "envelope: comment at ¶2",
        item: "comment",
        part: "content.xml",
        at: para(1),
        name: null,
        n: 0,
      },
      at: para(1),
      author: "Commenter",
      date: "2026-04-05T06:07:08",
      initials: "CM",
      text: "note line one\nnote line two",
    },
    { ...comments[1], at: para(8), author: null, date: null, initials: null, text: "bare comment" },
  ]);
  const two = await read(
    `<text:tracked-changes>${region("i", `<text:insertion>${info("I", "D", "<text:p>Why I added it</text:p>")}</text:insertion>`)}</text:tracked-changes><text:p>x<office:annotation><dc:creator>A</dc:creator><loext:sender-initials>S</loext:sender-initials><text:p>one</text:p></office:annotation><text:change-start text:change-id="i"/>y<text:change-end text:change-id="i"/></text:p>`,
  );
  assert.deepEqual(
    two.structure.envelope
      .filter((e) => e.item === "comment")
      .map((e) => [e.author, e.date, e.initials, e.text, e.place?.n]),
    [
      ["A", null, "S", "one", 0],
      ["I", "D", null, "Why I added it", 1],
    ],
  );
  assert.deepEqual(
    units(two.piece, "comment").map((u) => [named(u.place), u.text]),
    [
      ["¶1", "one"],
      ["¶1 #2", "Why I added it"],
    ],
  );
  for (const e of [...structure.envelope, ...two.structure.envelope]) {
    assert.ok(e.place !== null && readExtent(e.place).ok);
    assert.ok(checkExtentBounds(e.place, structure.facts).ok);
  }
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:vkfdk1 — What the envelope adds
test("a comment and the changes tracked in a header are none of its words, and are units and envelope items of their own", async () => {
  const remark = `<office:annotation><dc:creator>Ann</dc:creator><dc:date>D1</dc:date><text:p>secret remark</text:p></office:annotation>`;
  const tracked = `<text:tracked-changes>${region("d", `<text:deletion>${info("Del", "D2")}<text:p>gone words</text:p></text:deletion>`)}${region("i", `<text:insertion>${info("Ins", "D3")}</text:insertion>`)}</text:tracked-changes>`;
  const { piece, structure } = await read("<text:p>x</text:p>", {
    master: `<style:master-page style:name="S"><style:header>${tracked}<text:p>Kept<text:change text:change-id="d"/>${remark} <text:change-start text:change-id="i"/>new<text:change-end text:change-id="i"/> header</text:p></style:header></style:master-page>`,
  });
  assert.deepEqual(
    piece.units.slice(1).map((u) => [u.kind, u.place, u.text]),
    [
      ["header", "S (header)", "Kept new header"],
      ["comment", "S (header, comment)", "secret remark"],
      ["tracked-deletion", "S (header, deletion)", "gone words"],
    ].map(([kind, name = "", text]) => [
      kind,
      { kind: "doc-part", ref: name, part: "styles.xml", element: name },
      text,
    ]),
  );
  assert.deepEqual(
    structure.envelope.map((e) => [e.item, "change" in e ? e.change : null, e.author, e.date, e.text, e.at]),
    [
      ["tracked-change", "deletion", "Del", "D2", "gone words", null],
      ["tracked-change", "insertion", "Ins", "D3", "new", null],
      ["comment", null, "Ann", "D1", "secret remark", null],
    ],
  );
  for (const { place } of structure.envelope) {
    assert.equal(place?.part, "styles.xml");
    assert.ok(checkExtentBounds(place, structure.facts).ok);
  }
});

// A place's name is part of the addresses of content already cited, so a kind of piece added since never takes one.
test("a note, a comment and a box keep their paragraph's name whatever shape or nested piece stands before them", async () => {
  const names = async (body: string): Promise<object> =>
    (await read(body)).piece.units.filter((u) => u.place.kind === "doc-part").map((u) => [u.text, named(u.place)]);
  const remark = (words: string): string => `<office:annotation><text:p>${words}</text:p></office:annotation>`;
  assert.deepEqual(
    await names(
      `<text:p>x<draw:custom-shape><text:p>label</text:p></draw:custom-shape>${remark("remark")}${box("<text:p>box</text:p>")}</text:p>`,
    ),
    [
      ["remark", "¶1"],
      ["label", "¶1 #3"],
      ["box", "¶1 #2"],
    ],
  );
  assert.deepEqual(
    await names(`<text:p>x${box(`<text:p>outer${remark("within")}</text:p>`)}${remark("after")}</text:p>`),
    [
      ["within", "¶1 #3"],
      ["after", "¶1 #2"],
      ["outer", "¶1"],
    ],
  );
});

test("two names told apart by the white space around them alone are not one place", async () => {
  const page = (name: string): string =>
    `<style:master-page style:name="${name}"><style:header><text:p>w</text:p></style:header></style:master-page>`;
  const { piece } = await read("", { master: page("S") + page(" S") });
  assert.deepEqual(
    piece.units.map((u) => named(u.place)),
    ["S (header)", "S (header) #2"],
  );
});

// ---- structure ----

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
test("tables are numbered as they open, their repeats counted, a deleted one in no count", async () => {
  const body = `<table:table table:name="A"><table:table-column table:number-columns-repeated="3"/><table:table-column/>
      <table:table-row table:number-rows-repeated="2"><table:table-cell><text:p>x</text:p>
        <table:table><table:table-column/><table:table-row><table:table-cell/></table:table-row></table:table></table:table-cell></table:table-row>
      <table:table-header-rows><table:table-row><table:table-cell/></table:table-row></table:table-header-rows></table:table>
    <table:table><table:table-row table:number-rows-repeated="-5"><table:table-cell table:number-columns-repeated="abc"/></table:table-row></table:table>
    <table:table>${'<table:table-row table:number-rows-repeated="999999999999999"/>'.repeat(10)}</table:table>`;
  const want = [
    [0, "table 1", 3, 4],
    [1, "table 2", 1, 1],
    [2, "table 3", 1, null],
    [3, "table 4", null, null],
  ];
  const gone = `<text:tracked-changes>${region("d", `<text:deletion>${info("a", "b")}${GONE}</text:deletion>`)}</text:tracked-changes>`;
  for (const before of ["", gone]) {
    const { structure } = await read(before + body);
    assert.deepEqual(
      structure.tables?.map((t) => [t.place.table, t.place.ref, t.rows, t.columns]),
      want,
    );
    assert.equal(structure.facts.tables, 4);
  }
});

// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("each link is put in its partition at its paragraph, and one within the document at the place it names", async () => {
  const links: readonly (readonly [string, object])[] = [
    ["#mark", { partition: "anchor", name: "mark", to: para(0) }],
    ["#two%20words", { partition: "anchor", name: "two%20words", to: para(0) }],
    [
      "#Budget|table",
      { partition: "anchor", name: "Budget|table", to: { kind: "doc-table", ref: "table 1", table: 0 } },
    ],
    ["#1.Scope|outline", { partition: "anchor", name: "1.Scope|outline", to: null }],
    [
      "#head",
      {
        partition: "anchor",
        name: "head",
        to: { kind: "doc-part", ref: "S (header)", part: "styles.xml", element: "S (header)" },
      },
    ],
    ["#nowhere", { partition: "undetermined", why: "place-absent", target: "#nowhere" }],
    ["#Gone|table", { partition: "undetermined", why: "place-absent", target: "#Gone|table" }],
    ["https://example.org/a?b=1", { partition: "deferred", url: "https://example.org/a?b=1" }],
    ["relative/page.html", { partition: "deferred", url: "relative/page.html" }],
    ["mailto:someone@example.org", { partition: "refused", url: "mailto:someone@example.org" }],
    ["file:///etc/passwd", { partition: "refused", url: "file:///etc/passwd" }],
  ];
  const { structure } = await read(
    `<text:p><text:bookmark-start text:name="mark"/>none<text:bookmark-end text:name="mark"/><text:bookmark text:name="two words"/></text:p>${links
      .map(([href]) => `<text:p>p <text:a xlink:href="${href}">link</text:a></text:p>`)
      .join("")}<table:table table:name="Budget"/>`,
    {
      master: `<style:master-page style:name="S"><style:header><text:p>w<text:bookmark text:name="head"/></text:p></style:header></style:master-page>`,
    },
  );
  assert.deepEqual(
    structure.links,
    links.map(([, link], i) => ({ ...link, from: para(i + 1) })),
  );
});

test("a link in a note, a box or a header is made from the unit that holds its words, and a deleted one is none", async () => {
  const a = (href: string): string => `<text:a xlink:href="https://${href}.example">w</text:a>`;
  const { structure, piece } = await read(
    `<text:tracked-changes>${region("d", `<text:deletion>${info("a", "b")}<text:p>${a("gone")}</text:p></text:deletion>`)}</text:tracked-changes><text:p>x${note("n", "footnote", `<text:p>${a("note")}</text:p>`)}${box(`<text:p>${a("box")}</text:p>`)}<draw:a xlink:href="https://shape.example"><draw:frame/></draw:a></text:p>`,
    {
      master: `<style:master-page style:name="S"><style:header><text:p>${a("head")}</text:p></style:header></style:master-page>`,
    },
  );
  const at = (kind: C.UnitKind): Extent | undefined => units(piece, kind)[0]?.place;
  assert.deepEqual(
    structure.links?.map((l) => ["url" in l ? l.url : null, l.from]),
    [
      ["https://note.example", at("footnote")],
      ["https://box.example", at("text-box")],
      ["https://shape.example", para(0)],
      ["https://head.example", at("header")],
    ],
  );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a place that shows a picture is stated, alone or with words beside it", async () => {
  const picture = `<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>`;
  const { piece } = await read(
    `<text:p>${picture}</text:p><text:p>words ${picture}</text:p><text:p>${box(`<text:p>${picture}Caption</text:p>`)}</text:p><text:p>${box(`<text:p>${picture}</text:p>`)}</text:p>${picture}`,
  );
  assert.deepEqual(piece.unread, [
    ...[0, 1, 2, 3].map((n) => unread("picture-unread", { at: para(n) })),
    unread("picture-unread"),
  ]);
});

test("a picture among deleted words is stated where the change is marked, and in a header as in the body", async () => {
  const picture = `<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>`;
  const gone = (id: string): string =>
    region(id, `<text:deletion>${info("a", "b")}<text:p>${picture} gone ${picture}</text:p></text:deletion>`);
  const changes = (id: string): string => `<text:tracked-changes>${gone(id)}</text:tracked-changes>`;
  const { piece } = await read(
    `${changes("d")}<text:p>one</text:p><text:p>two<text:change text:change-id="d"/></text:p>`,
    {
      master: `<style:master-page style:name="S"><style:header>${changes("h")}<text:p>w</text:p></style:header></style:master-page>`,
    },
  );
  const name = "S (header, deletion)";
  assert.deepEqual(piece.unread, [
    unread("picture-unread", { at: para(1) }),
    unread("picture-unread", {
      part: "styles.xml",
      at: { kind: "doc-part", ref: name, part: "styles.xml", element: name },
    }),
  ]);
});

test("a picture that fills a shape, or stands behind a paragraph, a table or the page by its style, is stated", async () => {
  const image = '<style:background-image xlink:href="Pictures/a.png"/>';
  const style = (name: string, family: string, inner: string, more = ""): string =>
    `<style:style style:name="${name}" style:family="${family}"${more}>${inner}</style:style>`;
  const styles =
    style("P1", "paragraph", `<style:paragraph-properties>${image}</style:paragraph-properties>`) +
    style("P2", "paragraph", "", ' style:parent-style-name="P1"') +
    style(
      "P3",
      "paragraph",
      "<style:paragraph-properties><style:background-image/></style:paragraph-properties>",
      ' style:parent-style-name="P1"',
    ) +
    style("gr1", "graphic", '<style:graphic-properties draw:fill="bitmap" draw:fill-image-name="a"/>') +
    style("gr2", "graphic", '<style:graphic-properties draw:fill="solid"/>', ' style:parent-style-name="gr1"') +
    style("ce1", "table-cell", `<style:table-cell-properties>${image}</style:table-cell-properties>`);
  const p = (inner: string, own = ""): string =>
    `<text:p${own === "" ? "" : ` text:style-name="${own}"`}>${inner}</text:p>`;
  const cell = `<table:table-cell table:style-name="ce1">${p("c")}</table:table-cell>`;
  const { piece } = await read(
    p("a", "P1") +
      p("b", "P2") +
      p("c", "P3") +
      p('<draw:rect draw:style-name="gr1"/>') +
      p('<draw:rect draw:style-name="gr2"/>') +
      `<table:table><table:table-row>${cell}${cell}</table:table-row></table:table>`,
    {
      styles,
      master: '<style:master-page style:name="S" style:page-layout-name="none"/>',
    },
  );
  const table: Extent = { kind: "doc-table", ref: "table 1", table: 0 };
  assert.deepEqual(piece.unread, [
    ...[0, 1, 3].map((n) => unread("picture-unread", { at: para(n) })),
    unread("picture-unread", { at: table }),
  ]);
  const page = await read(p("a"), {
    master: `<style:page-layout style:name="pm"><style:page-layout-properties>${image}</style:page-layout-properties></style:page-layout><style:master-page style:name="S" style:page-layout-name="pm"/>`,
  });
  assert.deepEqual(page.piece.unread, [unread("picture-unread", { part: "styles.xml" })]);
});

test("a note, a comment, a header or a footer that shows a picture is stated, and so is an object kept in the markup", async () => {
  const picture = `<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>`;
  const object = `<draw:frame><draw:object><math:math/></draw:object><draw:image xlink:href="Pictures/a.png"/></draw:frame>`;
  const p = (inner: string): string => `<text:p>${inner}</text:p>`;
  const { piece } = await read(
    `${p(`a${note("f", "footnote", p(picture))}`)}${p(`b${note("e", "endnote", p(picture))}`)}${p(`c<office:annotation>${p(picture)}</office:annotation>`)}${p(`d${note("w", "footnote", p(`words ${picture}`))}`)}`,
    {
      master: `<style:master-page style:name="S"><style:header>${p(picture)}</style:header><style:footer>${p(`words ${picture}`)}</style:footer><style:footer-first>${p(object)}</style:footer-first></style:master-page>`,
    },
  );
  const inStyles = (code: C.UnreadCode, name: string): C.Unread =>
    unread(code, { part: "styles.xml", at: { kind: "doc-part", ref: name, part: "styles.xml", element: name } });
  assert.deepEqual(piece.unread, [
    ...[0, 1, 2, 3].map((n) => unread("picture-unread", { at: para(n) })),
    inStyles("picture-unread", "S (header)"),
    inStyles("picture-unread", "S (footer)"),
    inStyles("part-not-opened", "S (footer-first)"),
  ]);
});

// ---- damage and limits ----

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a file whose text part cannot be read, or holds no text body, is refused and never an empty document", async () => {
  const refusal = (code: string, detail: string | null): object => ({ ok: false, code, part: "content.xml", detail });
  const cases: readonly (readonly [string, Spec, object])[] = [
    ["no body", { content: "<office:document-content/>" }, refusal("part-malformed", null)],
    ["another body", { content: contentXml("odp", "") }, refusal("part-malformed", null)],
    ["no markup", { content: "not xml at all" }, refusal("part-malformed", null)],
    [
      "a reference naming no character",
      { content: contentXml("odt", "<text:p>&#xD800;</text:p>") },
      refusal("part-malformed", null),
    ],
    [
      "an encoding not read",
      { content: '<?xml version="1.0" encoding="EBCDIC-CP-US"?><x/>' },
      refusal("part-undecodable", null),
    ],
    ["bytes that are not the member", { broken: ["content.xml"] }, refusal("part-unreadable", "size-mismatch")],
  ];
  for (const [what, spec, want] of cases) {
    const doc = await C.openDocument(odf("odt", "<text:p>x</text:p>", spec), "odt");
    assert.ok(doc.ok, what);
    assert.deepEqual(await doc.units(null), want, what);
    assert.deepEqual(await doc.structure(), want, what);
  }
  const locked = odf("odt", "", { listed: [{ encrypted: "content.xml" }] });
  assert.deepEqual(await C.openDocument(locked, "odt"), refusal("part-unreadable", "member-encrypted"));
});

test("damaged markup is read to where it breaks and stated, and no number moves", async () => {
  const cases: readonly (readonly [string, readonly string[], readonly C.UnreadCode[]])[] = [
    [
      "<text:p>one</text:p></text:p></text:span><text:p>two<office:annotation><text:p>unclosed",
      ["two", "unclosed"],
      ["markup-unterminated"],
    ],
    ["<text:p>one<text:p>inner</text:p> on</text:p><text:p>two</text:p>", ["oneinner on", "two"], []],
    [
      "<text:p>one</text:p><text:p>two</text:p><!-- never closed <text:p>three</text:p>",
      ["one", "two"],
      ["markup-unterminated"],
    ],
    [
      `<text:p>one</text:p><text:p text:style-name="${"x".repeat(70_000)}">in</text:p><text:p>two</text:p>`,
      ["one", "two"],
      ["tag-over-limit"],
    ],
    [`${"<text:span>".repeat(60_000)}<text:p>deep</text:p>`, ["deep"], ["markup-unterminated"]],
  ];
  for (const [body, texts, codes] of cases) {
    const { piece } = await read(body);
    const got = piece.units.map((u) => u.text);
    for (const text of texts) assert.ok(got.includes(text), `${text} in ${got.slice(0, 5)}`);
    assert.deepEqual(
      piece.unread.map((u) => u.code),
      codes,
    );
  }
  const whole = contentXml("odt", "<text:p>one</text:p><text:p>two</text:p><text:p>three</text:p>");
  for (const [at, texts] of [
    ["<text:p>three", ["one", "two"]],
    ["ree</text:p>", ["one", "two", "th"]],
  ] as const) {
    const { piece } = await read("", { content: whole.slice(0, whole.indexOf(at)) });
    assert.deepEqual(
      piece.units.map((u) => u.text),
      texts,
    );
    assert.deepEqual(piece.unread, [unread("markup-unterminated")]);
  }
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("what a file would make the reader hold is refused with the limit it is over", async () => {
  const { decoded_chars, retained_objects } = readBounds.office;
  const over = (bound: { readonly key: string; readonly standard: number }, size: number | null): object => ({
    ok: false,
    code: "over-limit",
    key: bound.key,
    limit: bound.standard,
    size,
  });
  const running = "<text:change-start text:change-id='c";
  const cases: readonly (readonly [string, object])[] = [
    ['<text:p><text:s text:c="2000000000"/></text:p>', over(decoded_chars, 2_000_000_000)],
    [`<text:p><text:s text:c="${"9".repeat(400)}"/></text:p>`, over(decoded_chars, null)],
    [box("<text:p/>".repeat(retained_objects.standard)), over(retained_objects, retained_objects.standard + 1)],
    ["<text:span>".repeat(retained_objects.standard), over(retained_objects, retained_objects.standard + 2)],
  ];
  for (const [body, want] of cases) {
    const doc = await C.openDocument(odf("odt", body), "odt");
    assert.ok(doc.ok);
    assert.deepEqual(await doc.units(null), want, body.slice(0, 60));
  }
  // Places no link goes to, and the words between marks of changes that nothing declares, are not held, however many.
  const marks = (count: number, one: (i: number) => string): string =>
    Array.from({ length: count }, (_, i) => one(i)).join("");
  for (const body of [
    `<text:p>${marks(retained_objects.standard / 2 + 1, (i) => `<text:bookmark text:name='${i}'/>`)}x</text:p>`,
    `<text:p>x${marks(20_000, (i) => `${running}${i}'/>`)}</text:p>${"<text:p/>".repeat(4000)}`,
  ]) {
    const doc = await C.openDocument(odf("odt", body), "odt");
    assert.ok(doc.ok);
    const piece = await doc.units(null);
    assert.ok(piece.ok && piece.next === null);
    assert.deepEqual(
      piece.units.map((u) => u.text),
      ["x"],
    );
  }
  const name = "n".repeat(60_000);
  const page = `<style:master-page style:name="${name}"><style:header><text:p>x</text:p></style:header></style:master-page>`;
  const doc = await C.openDocument(
    odf("odt", "", { master: page.repeat(decoded_chars.standard / name.length) }),
    "odt",
  );
  assert.ok(doc.ok);
  const answer = await doc.units(null);
  assert.ok(!answer.ok && answer.code === "over-limit" && answer.key === decoded_chars.key);
});

test("a part is read in the encoding it declares", async () => {
  const xml = contentXml("odt", "<text:p>Café r\u00e9sumé</text:p>");
  const latin = Uint8Array.from([...xml.replace("UTF-8", "ISO-8859-1")].map((c) => c.charCodeAt(0)));
  const wide = new Uint8Array(
    new Uint16Array([0xfeff, ...[...xml.replace("UTF-8", "UTF-16")].map((c) => c.charCodeAt(0))]).buffer,
  );
  for (const content of [latin, wide]) {
    const { piece } = await read("", { content });
    assert.deepEqual(
      piece.units.map((u) => u.text),
      ["Café résumé"],
    );
  }
});

test("an element is known by its namespace, whatever prefix the file binds, and by the usual prefix where it binds none", async () => {
  const content = contentXml("odt", '<t:p>one<t:s/>two</t:p><x:p xmlns:x="urn:other">not one</x:p>').replace(
    "xmlns:text=",
    "xmlns:t=",
  );
  assert.deepEqual(
    (await read("", { content })).piece.units.map((u) => u.text),
    ["one two"],
  );
  const bare =
    "<office:document-content><office:body><office:text><text:p>bare</text:p></office:text></office:body></office:document-content>";
  assert.deepEqual(
    (await read("", { content: bare })).piece.units.map((u) => u.text),
    ["bare"],
  );
});
