// PowerPoint decks, read through the contract.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { checkExtentBounds, type Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { served } from "./support/files.ts";
import { chart, diagram } from "./support/graphics.ts";
import {
  box,
  type DeckSpec,
  either,
  group,
  para,
  picture,
  pptx,
  presentation,
  rel,
  shape,
  tree,
} from "./support/pptx.ts";
import { statedOf as unread } from "./support/unread.ts";
import { enc, type Member, rels } from "./support/zip.ts";

const sha = (s: string): string => createHash("sha256").update(s).digest("hex");
const slide = (n: number, at?: number): Extent => ({
  kind: "slide-shape",
  ref: `slide ${n}`,
  slide: n,
  ...(at === undefined ? {} : { shape: at }),
});
const part = (name: string, element: string, ref = element): Extent => ({ kind: "doc-part", ref, part: name, element });

async function open(deck: DeckSpec | Uint8Array): Promise<C.OpenedDocument> {
  const doc = await C.openDocument(deck instanceof Uint8Array ? deck : pptx(deck), "pptx");
  assert.ok(doc.ok, JSON.stringify(doc));
  return doc;
}
async function whole(deck: DeckSpec | Uint8Array): Promise<C.UnitsPiece> {
  const piece = await (await open(deck)).units(null);
  assert.ok(piece.ok, JSON.stringify(piece));
  assert.equal(piece.next, null);
  return piece;
}
async function structureOf(deck: DeckSpec | Uint8Array): Promise<C.DocumentStructure> {
  const structure = await (await open(deck)).structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  return structure;
}
/** Each unit as its kind, its place's element or slide, and its text. */
const brief = (piece: C.UnitsPiece): string[] =>
  piece.units.map((u) => {
    const at = u.place.kind === "doc-part" ? `${u.place.part}#${u.place.element}` : u.place.ref;
    return `${u.kind} | ${at} | ${u.text}`;
  });

const COMMENT_NS = 'xmlns:p188="http://schemas.microsoft.com/office/powerpoint/2018/8/main"';
const older = (...comments: readonly string[]): string =>
  `<p:cmLst xmlns:p="p">${comments.map((c, i) => `<p:cm authorId="0" dt="2020-01-0${i + 1}T00:00:00" idx="${i + 1}"><p:pos x="1" y="1"/><p:text>${c}</p:text></p:cm>`).join("")}</p:cmLst>`;

/** A deck with one of everything: its files' names say another order than its own. */
const EVERYTHING: DeckSpec = {
  slides: [
    {
      file: "slide2.xml",
      shapes: shape("Budget") + box("Boxed", "words") + shape("web", "rWeb") + shape("jump", "rJump"),
      notes: "Say it slowly",
      rels: [
        rel("rWeb", "hyperlink", "https://example.org/", true),
        rel("rJump", "slide", "slide1.xml"),
        rel("rCom", "comments", "../comments/comment1.xml"),
      ],
    },
    { file: "slide1.xml", shapes: shape("Not shown") + box("Nor this"), show: "0", notes: "Hidden notes" },
  ],
  mainRels: [rel("rAuthors", "commentAuthors", "commentAuthors.xml")],
  extra: [
    { name: "ppt/slideLayouts/slideLayout1.xml", data: tree(shape("Layout words"), "p:sldLayout") },
    { name: "ppt/slideMasters/slideMaster1.xml", data: tree(shape("Master words"), "p:sldMaster") },
    { name: "ppt/comments/comment1.xml", data: older("Is this right?", "Yes") },
    {
      name: "ppt/commentAuthors.xml",
      data: '<p:cmAuthorLst xmlns:p="p"><p:cmAuthor id="0" name="Ana Ruiz" initials="AR"/></p:cmAuthorLst>',
    },
    { name: "ppt/media/image1.png", data: "PNG" },
    {
      name: "docProps/core.xml",
      data: '<cp:coreProperties xmlns:cp="c" xmlns:dc="d"><dc:creator>Ana</dc:creator><dc:title>The  budget</dc:title></cp:coreProperties>',
    },
  ],
};

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
test("a deck is its slides in declared order, each with its text boxes, then its notes, comments and masters, each its own unit", async () => {
  const piece = await whole(EVERYTHING);
  assert.deepEqual(brief(piece), [
    "body | slide 1 | Budget\nweb\njump",
    "text-box | ppt/slides/slide2.xml#slide 1 shape 2 | Boxed\nwords",
    "body | slide 2 | Not shown",
    "text-box | ppt/slides/slide1.xml#slide 2 shape 2 | Nor this",
    "speaker-note | ppt/notesSlides/of-slide2.xml#slide 1 | Say it slowly",
    "speaker-note | ppt/notesSlides/of-slide1.xml#slide 2 | Hidden notes",
    "comment | ppt/comments/comment1.xml#comment 1 | Is this right?",
    "comment | ppt/comments/comment1.xml#comment 2 | Yes",
    "master-text | ppt/slideLayouts/slideLayout1.xml#ppt/slideLayouts/slideLayout1.xml | Layout words",
    "master-text | ppt/slideMasters/slideMaster1.xml#ppt/slideMasters/slideMaster1.xml | Master words",
  ]);
  assert.deepEqual(
    piece.units.map((u) => u.seq),
    piece.units.map((_, i) => i),
  );
  assert.deepEqual(
    piece.units.map((u) => u.hidden),
    [false, false, true, true, false, true, false, false, false, false],
  );
  assert.deepEqual(
    piece.units.map((u) => u.anchor),
    [null, slide(1, 1), null, slide(2, 1), slide(1), slide(2), slide(1), slide(1), null, null],
  );
  // A person reading a citation is told which of a slide's texts it names.
  assert.deepEqual(
    piece.units.slice(4, 8).map((u) => u.place.ref),
    ["slide 1 (notes)", "slide 2 (notes)", "slide 1 (comment 1)", "slide 1 (comment 2)"],
  );
  assert.deepEqual(piece.unread, []);
  assert.deepEqual(piece.totals, { paragraphs: null, rows: null, words: 22, setAside: 0 });
  assert.equal(piece.through, piece.total);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a deck's pieces are its one reading, opened again at each and served by ranges", async () => {
  const long = "word ".repeat(readBounds.reading.unit_chars.standard / 4);
  const bytes = pptx({
    ...EVERYTHING,
    slides: [
      ...(EVERYTHING.slides ?? []),
      { file: "damaged.xml", shapes: shape("bad &#0; reference"), notes: "Still read" },
      { file: "long.xml", shapes: shape(long) + box(long) },
    ],
  });
  const all = await whole(bytes);
  assert.equal(all.unread.length, 1);
  for (const budget of [{ units: 1 }, { units: 4 }, { bytes: 10 }]) {
    const units: C.Unit[] = [];
    const missing: C.Unread[] = [];
    let cursor: C.UnitsCursor | null = null;
    let totals: C.DocumentTotals | null = null;
    do {
      const doc = await C.openDocument(served(bytes), "pptx");
      assert.ok(doc.ok);
      const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor, budget);
      assert.ok(piece.ok);
      units.push(...piece.units);
      missing.push(...piece.unread);
      cursor = piece.next;
      totals = piece.totals;
    } while (cursor !== null);
    assert.deepEqual(units, all.units);
    assert.deepEqual(missing, all.unread);
    assert.deepEqual(totals, all.totals);
  }
});

test("a slide's text is its paragraphs a line each: runs joined, line breaks, fields, tables, formulas and CDATA kept", async () => {
  const cell = (t: string): string => `<a:tc><a:txBody>${para(t)}</a:txBody></a:tc>`;
  const piece = await whole({
    slides: [
      {
        file: "a.xml",
        shapes:
          `<p:sp><p:txBody><a:p><a:r><a:t>One </a:t></a:r><a:r><a:t>&amp; two</a:t></a:r><a:br/><a:r><a:t>three</a:t></a:r></a:p><a:p/>` +
          `<a:p><a:fld type="datetime"><a:t>1 May</a:t></a:fld></a:p><a:p><a:r><a:t><![CDATA[1 < 2]]></a:t></a:r></a:p>` +
          `<a:p><m:oMath><m:r><m:t>x+y</m:t></m:r></m:oMath></a:p></p:txBody></p:sp>` +
          `<p:graphicFrame><a:tbl><a:tr>${cell("A1")}${cell("B1")}</a:tr></a:tbl></p:graphicFrame>`,
      },
    ],
  });
  assert.deepEqual(brief(piece), ["body | slide 1 | One & two\nthree\n1 May\n1 < 2\nx+y\nA1\nB1"]);
  assert.deepEqual(piece.units[0]?.cells, [
    { from: 32, to: 34, table: 0, row: 1, column: 1 },
    { from: 35, to: 37, table: 0, row: 1, column: 2 },
  ]);
});

test("a text box inside a group is its own unit once, and a slide of text boxes alone has no other", async () => {
  const piece = await whole({
    slides: [
      { file: "a.xml", shapes: group(shape("In the group"), box("In the box")) },
      { file: "b.xml", shapes: box("Alone") },
    ],
  });
  assert.deepEqual(brief(piece), [
    "body | slide 1 | In the group",
    "text-box | ppt/slides/a.xml#slide 1 shape 3 | In the box",
    "text-box | ppt/slides/b.xml#slide 2 shape 1 | Alone",
  ]);
  assert.deepEqual(piece.unread, []);
});

test("what a file writes twice for older programs is read once, and shapes are numbered by the branch read", async () => {
  const deck: DeckSpec = {
    slides: [
      {
        file: "a.xml",
        shapes:
          shape("before") +
          either(shape("equation", "rC"), picture("rI") + shape("equation", "rF")) +
          group(shape("in"), either(shape("object"), picture("rG"))) +
          shape("after", "rW"),
        rels: [
          rel("rC", "hyperlink", "https://example.org/choice", true),
          rel("rF", "hyperlink", "https://example.org/fallback", true),
          rel("rW", "hyperlink", "https://example.org/after", true),
          rel("rG", "oleObject", "../embeddings/g.bin"),
        ],
      },
    ],
    extra: [{ name: "ppt/embeddings/g.bin", data: "G" }],
  };
  assert.deepEqual(brief(await whole(deck)), ["body | slide 1 | before\nequation\nin\nobject\nafter"]);
  const { links, facts } = await structureOf(deck);
  assert.equal(facts.shapes?.get(1), 6);
  // What only the branch not read uses hangs where the branches stand: at the slide, or at the group holding them.
  assert.deepEqual(links, [
    { partition: "deferred", url: "https://example.org/choice", from: slide(1, 1) },
    { partition: "deferred", url: "https://example.org/after", from: slide(1, 5) },
    { partition: "deferred", url: "https://example.org/fallback", from: slide(1) },
    { partition: "intra", sha256: sha("G"), part: "ppt/embeddings/g.bin", name: "g.bin", from: slide(1, 2) },
  ]);
});

// ---- the deck's order ----

test("a slot of the order whose slide cannot be found still counts, is stated, and moves no other slide's number", async () => {
  const entries = ["s1", "gone", "lost", "web", "s1", "s2"].map((id) => `<p:sldId id="1" r:id="${id}"/>`).join("");
  const deck: DeckSpec = {
    presentation: presentation(`${entries}<p:sldId id="9"/>`),
    slides: [
      { file: "b.xml", shapes: shape("first") },
      { file: "a.xml", shapes: shape("sixth") },
    ],
    mainRels: [rel("lost", "slide", "slides/lost.xml"), rel("web", "slide", "https://example.org/", true)],
    extra: [{ name: "ppt/slides/stray.xml", data: tree(shape("In no order") + box("Boxed")) }],
  };
  const piece = await whole(deck);
  // A slide the order does not reach is read, and named by its part and never by its file's number.
  assert.deepEqual(brief(piece), [
    "body | slide 1 | first",
    "body | slide 6 | sixth",
    "body | ppt/slides/stray.xml#slide | In no order",
    "text-box | ppt/slides/stray.xml#ppt/slides/stray.xml | Boxed",
  ]);
  const main = "ppt/presentation.xml";
  assert.deepEqual(piece.unread, [
    unread("part-malformed", { part: main, at: slide(2), apart: true }),
    unread("part-unreadable", { part: "ppt/slides/lost.xml", at: slide(3), detail: "part-absent" }),
    unread("part-malformed", { part: main, at: slide(4), apart: true }),
    // One listed twice was given the first time, so nothing is missing for it.
    unread("part-malformed", { textLost: false, part: main, at: slide(5), misses: [] }),
    unread("part-malformed", { part: main, at: slide(7), apart: true }),
  ]);
  // What the deck's whole order leaves out, the deck does not show.
  assert.deepEqual(
    piece.units.map((u) => u.hidden),
    [false, false, true, true],
  );
  const { facts, envelope, unread: lacks } = await structureOf(deck);
  assert.deepEqual(
    envelope.map((e) => [e.item, e.at]),
    [["hidden-slide", part("ppt/slides/stray.xml", "slide", "ppt/slides/stray.xml")]],
  );
  assert.deepEqual(lacks, piece.unread);
  assert.equal(facts.slides, 7);
  assert.deepEqual(
    [...(facts.shapes ?? [])],
    [
      [1, 1],
      [6, 1],
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:2j973e — A container's extents have three states, and are never zero
test("where the deck's order cannot be read, its slides are read with no number, and it says so", async () => {
  const slides = [
    {
      file: "slide1.xml",
      shapes: shape("a", "rJ") + box("x") + box("y"),
      notes: "n",
      rels: [rel("rJ", "slide", "slide2.xml")],
    },
    { file: "slide2.xml", shapes: shape("b"), show: "0" },
  ];
  const main = "ppt/presentation.xml";
  const cases: [string, DeckSpec, C.Unread][] = [
    [
      "no relationships",
      { mainRels: null },
      unread("slide-order-unread", { textLost: false, part: "ppt/_rels/presentation.xml.rels", detail: "part-absent" }),
    ],
    [
      "a damaged main part",
      { presentation: presentation("&#0;") },
      unread("slide-order-unread", { textLost: false, part: main }),
    ],
    [
      "a list never closed",
      { presentation: '<p:presentation xmlns:p="p" xmlns:r="r"><p:sldIdLst><p:sldId id="1" r:id="s1"/>' },
      unread("slide-order-unread", { textLost: false, part: main }),
    ],
    [
      "an entry over the tag limit",
      {
        presentation: presentation(
          `<p:sldId id="1" r:id="s1" x="${"x".repeat(readBounds.xml.tag.standard)}"/><p:sldId id="2" r:id="s2"/>`,
        ),
      },
      unread("slide-order-unread", { textLost: false, part: main }),
    ],
    [
      "an entry that is no markup",
      { presentation: presentation('< p:sldId id="1" r:id="s1"/><p:sldId id="2" r:id="s2"/>') },
      unread("slide-order-unread", { textLost: false, part: main }),
    ],
    [
      "no list",
      { presentation: '<p:presentation xmlns:p="p"/>' },
      unread("slide-order-unread", { textLost: false, part: main }),
    ],
  ];
  for (const [what, spec, why] of cases) {
    const piece = await whole({ slides, ...spec });
    assert.deepEqual(
      brief(piece),
      [
        "body | ppt/slides/slide1.xml#slide | a",
        "text-box | ppt/slides/slide1.xml#ppt/slides/slide1.xml | x",
        "text-box | ppt/slides/slide1.xml#ppt/slides/slide1.xml #2 | y",
        "body | ppt/slides/slide2.xml#slide | b",
        "speaker-note | ppt/notesSlides/of-slide1.xml#ppt/notesSlides/of-slide1.xml | n",
      ],
      what,
    );
    // What of the main part was itself not read is stated before what follows from it.
    assert.deepEqual(piece.unread.at(-1), why, what);
    assert.deepEqual(
      piece.unread.slice(0, -1),
      what === "an entry over the tag limit"
        ? [unread("tag-over-limit", { textLost: false, part: main, count: 1, misses: ["envelope"] })]
        : what === "a list never closed"
          ? [unread("markup-unterminated", { textLost: false, part: main, misses: ["envelope"] })]
          : [],
      what,
    );
    assert.ok(piece.units.every((u) => u.anchor === null));
    const { facts, links, envelope, unread: lacks } = await structureOf({ slides, ...spec });
    assert.deepEqual(lacks, piece.unread, what);
    assert.equal(facts.slides, null, what);
    assert.equal(facts.shapes?.size, 0, what);
    const second = part("ppt/slides/slide2.xml", "slide", "ppt/slides/slide2.xml");
    assert.deepEqual(links, [
      {
        partition: "anchor",
        name: "slide2.xml",
        to: second,
        from: part("ppt/slides/slide1.xml", "slide", "ppt/slides/slide1.xml"),
      },
    ]);
    assert.deepEqual(envelope[0]?.at, second);
  }
});

test("a deck's sections, which list slides under the same names, are not its order", async () => {
  const sections = `<p:extLst><p:ext uri="x"><p14:sectionLst xmlns:p14="p14"><p14:section name="S"><p14:sldIdLst><p14:sldId id="256"/></p14:sldIdLst></p14:section></p14:sectionLst></p:ext></p:extLst>`;
  const deck: DeckSpec = {
    slides: [{ file: "a.xml", shapes: shape("one") }],
    presentation: presentation('<p:sldId id="256" r:id="s1"/>', sections),
  };
  assert.deepEqual((await whole(deck)).unread, []);
  assert.equal((await structureOf(deck)).facts.slides, 1);
});

test("a deck with no slides has no units and a count of slides that is not known, never zero", async () => {
  const piece = await whole({});
  assert.deepEqual([piece.units, piece.unread], [[], []]);
  assert.equal((await structureOf({})).facts.slides, null);
});

test("a part's name is found whatever its case and however its target writes it", async () => {
  const piece = await whole({
    presentation: presentation('<p:sldId id="1" r:id="s"/>'),
    mainRels: [rel("s", "slide", "Slides/my%20slide.xml")],
    extra: [
      { name: "ppt/slides/my slide.xml", data: tree(shape("found")) },
      { name: "ppt/slides/_rels/My slide.xml.rels", data: rels([rel("n", "notesSlide", "../Notes/n.xml")]) },
      { name: "ppt/notes/n.xml", data: tree(shape("said"), "p:notes") },
    ],
  });
  assert.deepEqual(brief(piece), ["body | slide 1 | found", "speaker-note | ppt/notes/n.xml#slide 1 | said"]);
  assert.deepEqual(piece.unread, []);
});

// ---- what is hidden, and what hangs on a slide ----

// canon:vkfdk1 — What the envelope adds
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("a slide is hidden where its own part or the deck's list says so, is read all the same, and is in the envelope", async () => {
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("shown"), show: "1" },
      { file: "b.xml", shapes: shape("root"), show: "false" },
      { file: "c.xml", shapes: shape("listed"), listed: "0" },
    ],
  };
  assert.deepEqual(
    (await whole(deck)).units.map((u) => [u.text, u.hidden]),
    [
      ["shown", false],
      ["root", true],
      ["listed", true],
    ],
  );
  const hidden = { item: "hidden-slide", place: null, author: null, date: null, initials: null, text: null } as const;
  assert.deepEqual((await structureOf(deck)).envelope, [
    { ...hidden, at: slide(2) },
    { ...hidden, at: slide(3) },
  ]);
});

test("notes several slides share, and notes no slide names, are read once and hang on no one slide", async () => {
  const shared = [rel("n", "notesSlide", "../notesSlides/shared.xml")];
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("a"), rels: shared, show: "0" },
      { file: "b.xml", shapes: shape("b"), rels: shared },
      { file: "c.xml", shapes: shape("c"), rels: [rel("n", "notesSlide", "../notesSlides/gone.xml")] },
    ],
    extra: [
      { name: "ppt/notesSlides/orphan.xml", data: tree(shape("orphan"), "p:notes") },
      { name: "ppt/notesSlides/shared.xml", data: tree(shape("shared"), "p:notes") },
      { name: "ppt/notesSlides/blank.xml", data: tree("", "p:notes") },
    ],
  };
  const piece = await whole(deck);
  assert.deepEqual(
    piece.units.slice(3).map((u) => [u.text, u.hidden, u.anchor]),
    [
      ["shared", false, null],
      ["orphan", false, null],
    ],
  );
  assert.deepEqual(piece.unread, [
    unread("part-unreadable", { part: "ppt/notesSlides/gone.xml", at: slide(3), detail: "part-absent" }),
  ]);
  const notes = (await structureOf(deck)).envelope.filter((e) => e.item === "speaker-note");
  assert.deepEqual(
    notes.map((e) => [e.text, e.at, e.place?.at]),
    [
      ["shared", null, null],
      ["orphan", null, null],
    ],
  );
});

test("comments are read in both forms PowerPoint writes, a reply after what it answers, with who made each and when", async () => {
  const thread =
    `<p188:cmLst ${COMMENT_NS} xmlns:a="a"><p188:cm id="{1}" authorId="{A}" created="2024-05-01T10:00:00">` +
    `<p188:replyLst><p188:reply id="{2}" authorId="{B}" created="2024-05-02T10:00:00"><p188:txBody>${para("It is")}</p188:txBody></p188:reply></p188:replyLst>` +
    `<p188:txBody>${para("Is the total right?")}${para("I doubt it")}</p188:txBody></p188:cm></p188:cmLst>`;
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("a"), rels: [rel("c", "comments", "../comments/comment1.xml")] },
      { file: "b.xml", shapes: shape("b"), rels: [rel("c", "modern-comments", "../comments/modernComment_1.xml")] },
    ],
    extra: [
      { name: "ppt/comments/comment1.xml", data: older("Old &amp; plain") },
      { name: "ppt/comments/modernComment_1.xml", data: thread },
      {
        name: "ppt/commentAuthors.xml",
        data: '<p:cmAuthorLst xmlns:p="p"><p:cmAuthor id="0" name="Ana" initials="A"/></p:cmAuthorLst>',
      },
      {
        name: "ppt/authors.xml",
        data: `<p188:authorLst ${COMMENT_NS}><p188:author id="{A}" name="Bo" initials="B"/></p188:authorLst>`,
      },
    ],
  };
  const broken = (deck.extra ?? []).map((one) => (one.name === "ppt/authors.xml" ? { ...one, data: "&#0;" } : one));
  assert.deepEqual(
    (await structureOf({ ...deck, extra: broken })).unread.map(({ part, textLost, misses }) => [
      part,
      textLost,
      misses,
    ]),
    [["ppt/authors.xml", false, []]],
  );
  const { envelope, unread: lacks } = await structureOf(deck);
  // The second author is in no list, so who that is cannot be told.
  assert.deepEqual(lacks, [
    unread("part-malformed", {
      ...{ textLost: false, misses: [] },
      ...{ part: "ppt/comments/modernComment_1.xml", at: slide(2), count: 1 },
    }),
  ]);
  const place = (p: string, n: number, ref: string, at: number): unknown => ({
    kind: "envelope",
    ref,
    item: "comment",
    part: `ppt/comments/${p}`,
    at: slide(at),
    name: null,
    n,
  });
  const modern = "modernComment_1.xml";
  assert.deepEqual(envelope, [
    {
      item: "comment",
      place: place("comment1.xml", 0, "slide 1 (comment 1)", 1),
      at: slide(1),
      author: "Ana",
      initials: "A",
      date: "2020-01-01T00:00:00",
      text: "Old & plain",
    },
    {
      item: "comment",
      place: place(modern, 0, "slide 2 (comment 1)", 2),
      at: slide(2),
      author: "Bo",
      initials: "B",
      date: "2024-05-01T10:00:00",
      text: "Is the total right?\nI doubt it",
    },
    {
      item: "comment",
      place: place(modern, 1, "slide 2 (comment 2)", 2),
      at: slide(2),
      author: null,
      initials: null,
      date: "2024-05-02T10:00:00",
      text: "It is",
    },
  ]);
  assert.deepEqual(
    (await whole(deck)).units.filter((u) => u.kind === "comment").map((u) => [u.text, u.anchor]),
    envelope.map((e) => [e.text, e.at]),
  );
});

// ---- what could not be read ----

test("a slide, notes, comments or a master that cannot be read is stated at its place, and the rest is read", async () => {
  const bad = "&#xD800;";
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("fine") },
      {
        file: "b.xml",
        shapes: shape(bad) + shape("kept back", "rW"),
        rels: [rel("rW", "hyperlink", "https://example.org/", true)],
      },
      { file: "c.xml", shapes: shape("cut"), declaredSize: 7, notes: bad },
      { file: "d.xml", shapes: `${shape("read")}<p:sp><p:txBody><a:p><a:r><a:t>to here</a:t><a:r x="` },
    ],
    extra: [{ name: "ppt/slideMasters/m.xml", data: tree(shape(bad), "p:sldMaster") }],
  };
  const piece = await whole(deck);
  assert.deepEqual(brief(piece), ["body | slide 1 | fine", "body | slide 4 | read\nto here"]);
  const [b, c, d, n, m] = piece.unread;
  assert.equal(piece.unread.length, 5);
  assert.deepEqual(b, unread("part-malformed", { part: "ppt/slides/b.xml", at: slide(2), apart: true }));
  assert.deepEqual([c?.code, c?.part, c?.at], ["part-unreadable", "ppt/slides/c.xml", slide(3)]);
  assert.notEqual(c?.detail, null);
  assert.deepEqual(d, unread("markup-unterminated", { part: "ppt/slides/d.xml", at: slide(4) }));
  assert.deepEqual(n, unread("part-malformed", { part: "ppt/notesSlides/of-c.xml", at: slide(3), apart: true }));
  assert.deepEqual(m, unread("part-malformed", { part: "ppt/slideMasters/m.xml", apart: true }));

  const s = await structureOf(deck);
  assert.equal(s.facts.slides, 4);
  // A slide read in part holds more shapes than were counted, so no count of them is given.
  assert.deepEqual([...(s.facts.shapes ?? [])], [[1, 1]]);
  assert.deepEqual(s.links, [{ partition: "deferred", url: "https://example.org/", from: slide(2) }]);
  assert.deepEqual(s.unread, [b, c, d, n, m]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("each picture a slide shows is said to be unread, whatever words stand beside it; a picture for a list's mark is none", async () => {
  const background = `<p:bg><a:blipFill><a:blip r:embed="r9"/></a:blipFill></p:bg>`;
  const piece = await whole({
    slides: [
      { file: "a.xml", shapes: background + picture("r1") + group(picture("r2")) },
      { file: "b.xml", shapes: picture("r1") + box("Words") },
      {
        file: "c.xml",
        shapes:
          '<p:sp><p:txBody><a:p><a:pPr><a:buBlip><a:blip r:embed="r1"/></a:buBlip></a:pPr><a:r><a:t>One</a:t></a:r></a:p></p:txBody></p:sp>',
      },
    ],
  });
  // The likeness of an object the file holds is no picture beside the object; that of one kept elsewhere is.
  const object = (held: string): string =>
    `<p:graphicFrame><a:graphicData><p:oleObj><p:${held}/>${picture("r1")}</p:oleObj></a:graphicData></p:graphicFrame>`;
  const drawn = await whole({ slides: [{ file: "a.xml", shapes: object("embed") + object("link") }] });
  assert.deepEqual(
    drawn.unread.map((u) => [u.code, u.at]),
    [["picture-unread", slide(1, 3)]],
  );
  assert.deepEqual(piece.unread, [
    ...[slide(1), slide(1, 0), slide(1, 2)].map((at) => unread("picture-unread", { part: "ppt/slides/a.xml", at })),
    unread("picture-unread", { part: "ppt/slides/b.xml", at: slide(2, 0) }),
  ]);
});

test("an embedded file, and a chart or a diagram that is none, are stated as not opened, at the slide they hang on", async () => {
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("a") },
      {
        file: "b.xml",
        shapes:
          shape("b") +
          `<p:graphicFrame><a:graphicData><c:chart r:id="rCh"/></a:graphicData></p:graphicFrame>` +
          `<p:graphicFrame><a:graphicData><dgm:relIds r:dm="rDg"/></a:graphicData></p:graphicFrame>`,
        rels: [rel("rCh", "chart", "../charts/chart1.xml"), rel("rDg", "diagramData", "../diagrams/data1.xml")],
      },
    ],
    extra: [
      { name: "ppt/charts/chart1.xml", data: "<c/>" },
      { name: "ppt/charts/_rels/chart1.xml.rels", data: rels([rel("w", "package", "../embeddings/Sheet1.xlsx")]) },
      { name: "ppt/charts/style1.xml", data: "<c/>" },
      { name: "ppt/diagrams/data1.xml", data: "<d/>" },
      { name: "ppt/embeddings/Sheet1.xlsx", data: "BOOK" },
      { name: "ppt/embeddings/loose.bin", data: "LOOSE" },
    ],
  };
  const at = slide(2);
  assert.deepEqual((await whole(deck)).unread, [
    unread("part-not-opened", { part: "ppt/embeddings/Sheet1.xlsx", at }),
    unread("part-not-opened", { part: "ppt/embeddings/loose.bin" }),
    unread("part-not-opened", { part: "ppt/charts/chart1.xml", at }),
    unread("part-not-opened", { part: "ppt/diagrams/data1.xml", at }),
  ]);
  // A chart's workbook hangs where the chart does.
  const s = await structureOf(deck);
  assert.deepEqual(s.links, [
    {
      partition: "intra",
      sha256: sha("BOOK"),
      part: "ppt/embeddings/Sheet1.xlsx",
      name: "Sheet1.xlsx",
      from: slide(2, 1),
    },
    { partition: "intra", sha256: sha("LOOSE"), part: "ppt/embeddings/loose.bin", name: "loose.bin", from: null },
  ]);
  assert.deepEqual(s.active, [
    { kind: "embedded-file", part: "ppt/embeddings/Sheet1.xlsx" },
    { kind: "embedded-file", part: "ppt/embeddings/loose.bin" },
  ]);
});

test("a chart of a hidden shape is hidden on a slide that is shown, and one cut short is stated with the structure too", async () => {
  const drawn = (id: string, more = ""): string =>
    `<p:grpSp><p:cNvPr id="1" name="g"${more}/><p:graphicFrame><c:chart r:id="${id}"/></p:graphicFrame></p:grpSp>`;
  const deck: DeckSpec = {
    slides: [
      {
        file: "a.xml",
        shapes: drawn("r1", ' hidden="1"') + drawn("r2"),
        rels: [rel("r1", "chart", "../charts/chart1.xml"), rel("r2", "chart", "../charts/chart2.xml")],
      },
    ],
    extra: [
      { name: "ppt/charts/chart1.xml", data: chart },
      { name: "ppt/charts/chart2.xml", data: chart.slice(0, -30) },
    ],
  };
  const piece = await whole(deck);
  assert.deepEqual(
    piece.units.map((u) => u.hidden),
    [true, false],
  );
  const cut = [unread("markup-unterminated", { part: "ppt/charts/chart2.xml", at: slide(1) })];
  assert.deepEqual(piece.unread, cut);
  assert.deepEqual((await structureOf(deck)).unread, cut);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a slide's numbered paragraphs keep their numbers beside its text, counted as PowerPoint counts them", async () => {
  const line = (words: string, type = "", more = "", level = 0): string =>
    `<a:p><a:pPr lvl="${level}">${type && `<a:buAutoNum type="${type}"${more}/>`}</a:pPr><a:r><a:t>${words}</a:t></a:r></a:p>`;
  const [one, sub] = ["arabicPeriod", "alphaLcParenBoth"];
  const lines = [
    line("Bridge", one),
    line("Road", one),
    line("Deck", sub, "", 1),
    line("Rail", sub, "", 1),
    line("School", one),
    line("Roof", sub, "", 1),
    line("", one),
    line("Library", one),
    line("Notes"),
    line("Again", one),
    line("Fifth", "romanUcParenR", ' startAt="5"'),
    line("Sixth", "romanUcParenR", ' startAt="5"'),
    line("Plain", "arabicPlain"),
    line("Capital", "alphaUcPeriod"),
  ];
  const text = (inner: string): string => `<p:sp><p:txBody>${inner}</p:txBody></p:sp>`;
  const boxed = `<p:sp><p:nvSpPr><p:cNvPr id="2" name="B"/><p:cNvSpPr txBox="1"/></p:nvSpPr><p:txBody>${line("In a box", one)}</p:txBody></p:sp>`;
  const { units, unread: stated } = await whole({
    slides: [{ file: "a.xml", shapes: text(lines.join("")) + text(line("Another shape", one)) + boxed }],
  });
  const numbered = (u: C.Unit | undefined): string[] =>
    (u?.numbers ?? []).map(({ at, number }) => `${number} ${u?.text.slice(at).split("\n", 1)[0]}`);
  assert.deepEqual(numbered(units[0]), [
    "1. Bridge",
    "2. Road",
    "(a) Deck",
    "(b) Rail",
    "3. School",
    "(a) Roof",
    "4. Library",
    "1. Again",
    "V) Fifth",
    "VI) Sixth",
    "1 Plain",
    "A. Capital",
    "1. Another shape",
  ]);
  assert.deepEqual(numbered(units[1]), ["1. In a box"]);
  assert.deepEqual(stated, []);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a paragraph that states no mark is numbered by its shape's layout, its master, the master's styles or the deck", async () => {
  const auto = (type: string, more = ""): string => `<a:buAutoNum type="${type}"${more}/>`;
  const level = (n: number, mark: string): string => `<a:lvl${n}pPr>${mark}</a:lvl${n}pPr>`;
  const line = (words: string, more = "", mark = ""): string =>
    `<a:p><a:pPr${more}>${mark}</a:pPr><a:r><a:t>${words}</a:t></a:r></a:p>`;
  const holds = (ph: string, own: string, ...lines: readonly string[]): string =>
    `<p:sp><p:nvSpPr><p:cNvPr id="2" name="B"/><p:cNvSpPr/><p:nvPr>${ph}</p:nvPr></p:nvSpPr><p:txBody><a:lstStyle>${own}</a:lstStyle>${lines.join("")}</p:txBody></p:sp>`;
  const two = [line("one"), line("two"), line("sub", ' lvl="1"')];
  const layout = tree(
    holds('<p:ph type="body" idx="1"/>', level(1, auto("arabicPeriod")) + level(2, auto("alphaLcParenR"))) +
      holds('<p:ph type="body" idx="2"/>', level(2, "<a:buNone/>")),
    "p:sldLayout",
  );
  const master = tree(holds('<p:ph type="body" idx="1"/>', level(1, auto("romanUcPeriod"))), "p:sldMaster").replace(
    "</p:sldMaster>",
    `<p:txStyles><p:titleStyle>${level(1, auto("arabicParenBoth"))}</p:titleStyle><p:bodyStyle>${level(2, auto("arabicPlain"))}</p:bodyStyle></p:txStyles></p:sldMaster>`,
  );
  const notesMaster = tree(holds('<p:ph type="body" idx="3"/>', ""), "p:notesMaster").replace(
    "</p:notesMaster>",
    `<p:notesStyle>${level(1, auto("alphaUcPeriod"))}</p:notesStyle></p:notesMaster>`,
  );
  const shapes = [
    holds('<p:ph idx="1"/>', "", ...two),
    // Its layout says that its second level has no mark, and leaves the first to the master.
    holds('<p:ph type="body" idx="2"/>', "", ...two),
    // Its layout holds no shape for it.
    holds('<p:ph type="title"/>', "", ...two),
    holds('<p:ph idx="1"/>', level(1, auto("arabicPeriod", ' startAt="4"')), ...two, line("none", "", "<a:buNone/>")),
    holds("", "", ...two),
  ];
  const drawn = (id: string, kind: string, folder: string): ReturnType<typeof rel> =>
    rel(id, kind, `../${folder}/${kind}1.xml`);
  const { units, unread: stated } = await whole({
    slides: [
      {
        file: "slide1.xml",
        shapes: shapes.join(""),
        rels: [drawn("l", "slideLayout", "slideLayouts"), drawn("n", "notesSlide", "notesSlides")],
      },
    ],
    presentation: presentation(
      '<p:sldId id="256" r:id="s1"/>',
      `<p:defaultTextStyle>${level(1, auto("romanLcPeriod"))}</p:defaultTextStyle>`,
    ),
    extra: [
      { name: "ppt/slideLayouts/slideLayout1.xml", data: layout },
      { name: "ppt/slideLayouts/_rels/slideLayout1.xml.rels", data: rels([drawn("m", "slideMaster", "slideMasters")]) },
      { name: "ppt/slideMasters/slideMaster1.xml", data: master },
      {
        name: "ppt/notesSlides/notesSlide1.xml",
        data: tree(holds('<p:ph type="body" idx="1"/>', "", ...two), "p:notes"),
      },
      { name: "ppt/notesSlides/_rels/notesSlide1.xml.rels", data: rels([drawn("m", "notesMaster", "notesMasters")]) },
      { name: "ppt/notesMasters/notesMaster1.xml", data: notesMaster },
    ],
  });
  const numbered = (u: C.Unit | undefined): string =>
    (u?.numbers ?? []).map(({ at, number }) => `${number} ${u?.text.slice(at).split("\n", 1)[0]}`).join("|");
  assert.equal(
    numbered(units[0]),
    ["1. one|2. two|a) sub", "I. one|II. two", "(1) one|(2) two", "4. one|5. two|a) sub", "i. one|ii. two"].join("|"),
  );
  assert.equal(numbered(units.find((u) => u.kind === "speaker-note")), "A. one|B. two");
  assert.deepEqual(stated, []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number in a form that is not read and a symbol font's characters are stated where they stand, and a bullet or a slide with neither is not", async () => {
  const line = (words: string, own = ""): string => `<a:p>${own}<a:r><a:t>${words}</a:t></a:r></a:p>`;
  const auto = '<a:buAutoNum type="thaiNumPeriod"/>';
  const styles = `<a:lstStyle><a:lvl1pPr>${auto}</a:lvl1pPr><a:lvl2pPr><a:buChar char="o"/></a:lvl2pPr></a:lstStyle>`;
  const text = (...lines: readonly string[]): string => `<p:sp><p:txBody>${lines.join("")}</p:txBody></p:sp>`;
  const { units, unread: stated } = await whole({
    slides: [
      {
        file: "a.xml",
        shapes:
          text(
            line("one", `<a:pPr>${auto}</a:pPr>`),
            line("mark", '<a:pPr><a:buChar char="o"/></a:pPr>'),
            line("plain"),
          ) +
          text(
            styles,
            line("by its box"),
            line("a level of marks", '<a:pPr lvl="1"/>'),
            line("none", "<a:pPr><a:buNone/></a:pPr>"),
            line(" "),
          ),
      },
      { file: "b.xml", shapes: text(line("\uf0fe yes")) },
    ],
  });
  assert.equal(units[1]?.text, "\uf0fe yes");
  assert.deepEqual(stated, [
    unread("list-numbers-unread", { textLost: false, part: "ppt/slides/a.xml", at: slide(1), count: 2 }),
    unread("symbols-unread", { textLost: false, part: "ppt/slides/b.xml", at: slide(2), count: 1 }),
  ]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("the words of charts and diagrams and what a deck says of its pictures are units apart from the slides' own", async () => {
  const told = (descr: string, more = ""): string =>
    `<p:pic><p:nvPicPr><p:cNvPr id="4" name="Picture 3" descr="${descr}"${more}/></p:nvPicPr><p:blipFill><a:blip r:embed="x"/></p:blipFill></p:pic>`;
  const drawn =
    '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="5" name="Chart" title="Budget" descr="Two lines"/></p:nvGraphicFramePr><a:graphicData><c:chart r:id="rCh"/></a:graphicData></p:graphicFrame>';
  const deck: DeckSpec = {
    slides: [
      { file: "a.xml", shapes: shape("a") + told("The seal") + told("Unseen", ' hidden="1"') },
      {
        file: "b.xml",
        show: "0",
        shapes: shape("b") + drawn,
        rels: [rel("rCh", "chart", "../charts/chart1.xml"), rel("rDg", "diagramData", "../diagrams/data1.xml")],
      },
    ],
    extra: [
      { name: "ppt/charts/chart1.xml", data: chart },
      { name: "ppt/diagrams/data1.xml", data: diagram("Plan") },
      { name: "ppt/slideMasters/slideMaster1.xml", data: tree(told("Logo"), "p:sldMaster") },
    ],
  };
  const piece = await whole(deck);
  assert.deepEqual(
    brief(piece).map((line) => line.split("\n")[0]),
    [
      "body | slide 1 | a",
      "picture-text | ppt/slides/a.xml#slide 1 shape 2 (picture) | The seal",
      "picture-text | ppt/slides/a.xml#slide 1 shape 3 (picture) | Unseen",
      "body | slide 2 | b",
      "picture-text | ppt/slides/b.xml#slide 2 shape 2 (picture) | Budget",
      "picture-text | ppt/slideMasters/slideMaster1.xml#shape 1 (picture) | Logo",
      "graphic-text | ppt/charts/chart1.xml#ppt/charts/chart1.xml | Spending by year",
      "graphic-text | ppt/diagrams/data1.xml#ppt/diagrams/data1.xml | Plan",
    ],
  );
  assert.deepEqual(
    piece.units.map((u) => [u.hidden, u.anchor]),
    [
      [false, null],
      [false, slide(1, 1)],
      [true, slide(1, 2)],
      [true, null],
      [true, slide(2, 1)],
      [false, null],
      [true, slide(2)],
      [true, slide(2)],
    ],
  );
  const master = "ppt/slideMasters/slideMaster1.xml";
  assert.deepEqual(piece.unread, [
    unread("picture-unread", { part: "ppt/slides/a.xml", at: slide(1, 1) }),
    unread("picture-unread", { part: "ppt/slides/a.xml", at: slide(1, 2) }),
    unread("picture-unread", {
      part: master,
      at: { kind: "doc-part", ref: master, part: master, element: master },
    }),
  ]);
});

// ---- links ----

// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("a link is given at each shape it is made at, in its partition, and one that leads nowhere says why", async () => {
  const hover = `<p:sp><p:nvSpPr><p:cNvPr id="1" name="n"><a:hlinkHover r:id="rWeb"/></p:cNvPr></p:nvSpPr></p:sp>`;
  const next = `<p:sp><p:nvSpPr><p:cNvPr id="1" name="n"><a:hlinkClick r:id="" action="ppaction://hlinkshowjump?jump=nextslide"/></p:cNvPr></p:nvSpPr></p:sp>`;
  const { links } = await structureOf({
    slides: [
      { file: "b.xml", shapes: shape("first in the deck") },
      {
        file: "a.xml",
        shapes: [
          shape("web", "rWeb"),
          shape("jump", "rJump"),
          shape("gone", "rGone"),
          shape("nothing", "rNone"),
          shape("file", "rFile"),
          hover,
          next,
          shape("theme", "rTheme"),
        ].join(""),
        notes: "n",
        rels: [
          rel("rWeb", "hyperlink", "https://example.org/", true),
          rel("rJump", "slide", "b.xml"),
          rel("rGone", "slide", "slide9.xml"),
          rel("rFile", "hyperlink", "file:///C:/budget.xlsx", true),
          rel("rUnused", "hyperlink", "ftp://example.org/unused", true),
          rel("rTheme", "theme", "../theme/none.xml"),
        ],
      },
    ],
    extra: [
      {
        name: "ppt/notesSlides/_rels/of-a.xml.rels",
        data: rels([rel("x", "hyperlink", "https://example.org/n", true)]),
      },
      { name: "ppt/slideMasters/m.xml", data: tree("", "p:sldMaster") },
      { name: "ppt/slideMasters/_rels/m.xml.rels", data: rels([rel("x", "hyperlink", "https://example.org/m", true)]) },
    ],
  });
  const at = (n: number): Extent => slide(2, n);
  assert.deepEqual(links, [
    { partition: "deferred", url: "https://example.org/", from: at(0) },
    { partition: "anchor", name: "b.xml", to: slide(1), from: at(1) },
    { partition: "undetermined", why: "place-absent", target: "slide9.xml", from: at(2) },
    { partition: "undetermined", why: "target-absent", target: "rNone", from: at(3) },
    { partition: "refused", url: "file:///C:/budget.xlsx", from: at(4) },
    { partition: "deferred", url: "https://example.org/", from: at(5) },
    { partition: "undetermined", why: "target-absent", target: "../theme/none.xml", from: at(7) },
    { partition: "refused", url: "ftp://example.org/unused", from: slide(2) },
    {
      partition: "deferred",
      url: "https://example.org/n",
      from: part("ppt/notesSlides/of-a.xml", "slide 2", "slide 2 (notes)"),
    },
    {
      partition: "deferred",
      url: "https://example.org/m",
      from: part("ppt/slideMasters/m.xml", "ppt/slideMasters/m.xml"),
    },
  ]);
});

test("relationships that cannot be read are stated as links that may be missing, and no link of theirs is called absent", async () => {
  const relsPart = "ppt/slides/_rels/a.xml.rels";
  const deck = {
    slides: [{ file: "a.xml", shapes: shape("web", "rWeb") }],
    extra: [{ name: relsPart, data: "<nope/>" }],
  };
  const s = await structureOf(deck);
  assert.deepEqual(s.links, []);
  assert.deepEqual(s.unread, [unread("links-unread", { part: relsPart, detail: "rels-unparseable" })]);
  assert.deepEqual(s.active, [{ kind: "unread", part: relsPart, code: "rels-unparseable" }]);
  assert.deepEqual((await whole(deck)).unread, s.unread, "notes and charts may be missing with them");
});

// ---- the rest of the structure ----

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("every place a deck's reading gives lies inside the deck by its own facts, and one past it is refused", async () => {
  const s = await structureOf(EVERYTHING);
  const { units } = await whole(EVERYTHING);
  const places = [
    ...units.flatMap((u) => [u.place, u.anchor]),
    ...(s.links ?? []).map((l) => l.from),
    ...s.envelope.flatMap((e) => [e.place, e.at]),
    ...(s.images ?? []).map(({ kind, ref, part }): Extent => ({ kind, ref, part })),
  ].filter((p) => p !== null);
  assert.ok(places.length > 20);
  for (const place of places) {
    const judged = checkExtentBounds(place, s.facts);
    assert.ok(judged.ok, JSON.stringify([place, judged]));
  }
  for (const [place, figure] of [
    [slide(3), 2],
    [slide(1, 4), 4],
    [part("ppt/notesSlides/none.xml", "slide 1"), null],
  ] as const) {
    const judged = checkExtentBounds(place, s.facts);
    assert.ok(!judged.ok && "figure" in judged, JSON.stringify(judged));
    assert.equal(judged.figure, figure);
  }
});

test("a deck's title, properties, images and facts are given, and what a deck has none of is null", async () => {
  const doc = await open(EVERYTHING);
  assert.deepEqual([doc.head.format, doc.head.variant, doc.head.title], ["pptx", null, "The budget"]);
  const s = await doc.structure();
  assert.ok(s.ok);
  assert.deepEqual(s.properties, {
    creator: "Ana",
    lastModifiedBy: null,
    created: null,
    modified: null,
    title: "The  budget",
    revision: null,
  });
  assert.deepEqual(
    s.images?.map((i) => [i.part, i.name]),
    [[sha("PNG"), "image1.png"]],
  );
  assert.equal(s.imagesWhy, null);
  assert.deepEqual([s.tables, s.named, s.active, s.unread], [null, [], [], []]);
  const { parts: _, shapes: __, ...facts } = s.facts;
  assert.deepEqual(facts, {
    container: "presentation",
    pages: null,
    pageBoxes: null,
    paragraphs: null,
    slides: 2,
    tables: null,
    sheets: null,
    pageImages: null,
  });
});

test("where an image cannot be read the list is null with why, and no part is refused for want of the list", async () => {
  const s = await structureOf({ extra: [{ name: "ppt/media/a.png", data: "PNG", declaredSize: 9 }] });
  assert.equal(s.images, null);
  assert.equal(s.imagesWhy?.code, "media-part-unreadable");
  assert.equal(s.facts.parts, null);
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("a macro-enabled deck is read as a deck, its variant told and its macros listed, never run", async () => {
  const doc = await open({
    mainType: "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml",
    slides: [{ file: "a.xml", shapes: shape("words") }],
    extra: [{ name: "ppt/vbaProject.bin", data: "not a project" }],
  });
  assert.equal(doc.head.variant, "pptm");
  const s = await doc.structure();
  assert.ok(s.ok);
  assert.deepEqual(
    s.active?.map((a) => a.kind),
    ["macros"],
  );
});

test("the words of a hidden shape are a unit of their own, marked, and what is hidden is in the envelope", async () => {
  const named = (attrs: string, inner: string): string =>
    `<p:nvSpPr><p:cNvPr id="1" name="n"${attrs}/></p:nvSpPr>${inner}`;
  const slides = [
    {
      file: "a.xml",
      shapes:
        shape("seen") +
        `<p:sp>${named(' hidden="1"', `<p:txBody>${para("secret")}</p:txBody>`)}</p:sp>` +
        group(named(' hidden="true"', ""), shape("within"), box("boxed")) +
        `<p:sp>${named(' hidden="0"', `<p:txBody>${para("shown")}</p:txBody>`)}</p:sp>`,
    },
  ];
  const told = (piece: C.UnitsPiece): unknown[] => piece.units.map((u) => [u.kind, u.place, u.text, u.hidden]);
  const file = "ppt/slides/a.xml";
  assert.deepEqual(told(await whole({ slides })), [
    ["body", slide(1), "seen\nshown", false],
    ["body", slide(1, 1), "secret", true],
    ["body", slide(1, 3), "within", true],
    ["text-box", part(file, "slide 1 shape 5"), "boxed", true],
  ]);
  const { envelope, facts } = await structureOf({ slides });
  assert.deepEqual(
    envelope.map((e) => [e.item, e.place, e.at]),
    [
      ["hidden-shape", null, slide(1, 1)],
      ["hidden-shape", null, slide(1, 2)],
    ],
  );
  for (const e of envelope) assert.ok(e.at !== null && checkExtentBounds(e.at, facts).ok);
  assert.deepEqual(told(await whole({ slides, presentation: '<p:presentation xmlns:p="p"/>' })), [
    ["body", part(file, "slide", file), "seen\nshown", false],
    ["body", part(file, file), "secret", true],
    ["body", part(file, `${file} #2`), "within", true],
    ["text-box", part(file, `${file} #3`), "boxed", true],
  ]);
});

test("a paragraph damaged markup leaves open ends with its shape, and its words are in no other's", async () => {
  const piece = await whole({
    slides: [
      {
        file: "a.xml",
        shapes: `<p:sp><p:nvSpPr><p:cNvSpPr txBox="1"/></p:nvSpPr><a:p><a:r><a:t>Boxed</p:sp>${shape("next")}`,
      },
    ],
  });
  assert.deepEqual(brief(piece), ["body | slide 1 | next", "text-box | ppt/slides/a.xml#slide 1 shape 1 | Boxed"]);
});

test("notes and handout masters are master text, and a comment on a hidden slide is hidden", async () => {
  const piece = await whole({
    slides: [
      {
        file: "a.xml",
        shapes: shape("a"),
        show: "0",
        rels: [rel("c", "comments", "../comments/c.xml")],
      },
    ],
    extra: [
      { name: "ppt/comments/c.xml", data: older("remark") },
      { name: "ppt/notesMasters/n.xml", data: tree(shape("notes master"), "p:notesMaster") },
      { name: "ppt/handoutMasters/h.xml", data: tree(shape("handout master"), "p:handoutMaster") },
    ],
  });
  assert.deepEqual(
    piece.units.map((u) => [u.kind, u.text, u.hidden]),
    [
      ["body", "a", true],
      ["comment", "remark", true],
      ["master-text", "notes master", false],
      ["master-text", "handout master", false],
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a slide, notes, comments, authors, a master or a chart that is not there is stated in the text and in the structure", async () => {
  const deck: DeckSpec = {
    slides: [
      {
        file: "a.xml",
        shapes: shape("a"),
        rels: [
          rel("n", "notesSlide", "../notesSlides/n.xml"),
          rel("c", "comments", "../comments/c.xml"),
          rel("k", "comments", "../comments/kept.xml"),
          rel("l", "slideLayout", "../slideLayouts/l.xml"),
          rel("h", "chart", "../charts/chart1.xml"),
        ],
      },
    ],
    presentation: presentation('<p:sldId id="1" r:id="s1"/><p:sldId id="2" r:id="s"/>'),
    mainRels: [rel("s", "slide", "slides/gone.xml"), rel("w", "commentAuthors", "commentAuthors.xml")],
    extra: [{ name: "ppt/comments/kept.xml", data: older("whose?") }],
  };
  const { unread: lacks } = await structureOf(deck);
  assert.deepEqual(
    new Map(lacks.map((u) => [u.part, u.at])),
    new Map<string | null, Extent | null>([
      ["ppt/slides/gone.xml", slide(2)],
      ["ppt/notesSlides/n.xml", slide(1)],
      ["ppt/comments/c.xml", slide(1)],
      ["ppt/commentAuthors.xml", null],
      ["ppt/slideLayouts/l.xml", slide(1)],
      ["ppt/charts/chart1.xml", slide(1)],
    ]),
  );
  assert.ok(lacks.every((u) => u.code === "part-unreadable" && u.detail === "part-absent"));
  assert.deepEqual(lacks.find((u) => u.part === "ppt/commentAuthors.xml")?.misses, []);
  assert.deepEqual((await whole(deck)).unread, lacks);
});

test("a slide with a tag over the limit or bytes no encoding reads is stated in part, with no count of its shapes", async () => {
  const s = await structureOf({
    slides: [
      { file: "a.xml", shapes: shape("fine") },
      { file: "b.xml", shapes: `${shape("b")}<p:sp x="${"x".repeat(readBounds.xml.tag.standard)}"></p:sp>` },
    ],
    extra: [],
  });
  assert.deepEqual(s.unread, [unread("tag-over-limit", { part: "ppt/slides/b.xml", at: slide(2), count: 1 })]);
  assert.deepEqual([...(s.facts.shapes ?? [])], [[1, 1]]);

  const file = "ppt/slides/c.xml";
  const deck: DeckSpec = {
    presentation: presentation('<p:sldId id="1" r:id="c"/>'),
    mainRels: [rel("c", "slide", "slides/c.xml")],
    extra: [
      {
        name: file,
        data: new Uint8Array([...enc(tree(shape("half read@@@@@@@@@@@@")))].map((b) => (b === 64 ? 255 : b))),
      },
    ],
  };
  const why = unread("part-partly-decoded", { part: file, at: slide(1), count: 12 });
  assert.deepEqual((await whole(deck)).unread, [why]);
  const partly = await structureOf(deck);
  assert.deepEqual([partly.unread, partly.facts.shapes?.size], [[why], 0]);
});

test("a picture beside no words but the slide's number is unread all the same", async () => {
  const number = '<p:sp><p:txBody><a:p><a:fld type="slidenum"><a:t>7</a:t></a:fld></a:p></p:txBody></p:sp>';
  const piece = await whole({ slides: [{ file: "a.xml", shapes: picture("r1") + number }] });
  assert.deepEqual(brief(piece), ["body | slide 1 | 7"]);
  assert.deepEqual(piece.unread, [unread("picture-unread", { part: "ppt/slides/a.xml", at: slide(1, 0) })]);
});

test("a slide of more pictures than are stated one by one gives the rest as a count", async () => {
  const pictures = 200_000;
  const piece = await whole({ slides: [{ file: "a.xml", shapes: "<p:pic/>".repeat(pictures) }] });
  assert.ok(piece.unread.length < 5000);
  const last = piece.unread.at(-1);
  assert.deepEqual(last?.at, slide(1));
  assert.equal(piece.unread.length - 1 + (last?.count ?? 0), pictures);
});

// canon:2c79mb — Every link is put in one of four partitions
test("links made in notes, masters and comments are given at each use, a jump and a missing one too", async () => {
  const words = shape("web", "w") + shape("again", "w") + shape("jump", "j") + shape("none", "x");
  const own = rels([
    rel("w", "hyperlink", "https://example.org/", true),
    rel("j", "slide", "../slides/a.xml"),
    rel("s", "slide", "../slides/a.xml"),
  ]);
  const thread = `<p188:cmLst ${COMMENT_NS} xmlns:a="a" xmlns:r="r"><p188:cm id="{1}"><p188:txBody>${para("see", "w")}${para("none", "x")}</p188:txBody></p188:cm></p188:cmLst>`;
  const { links, unread: lacks } = await structureOf({
    slides: [
      {
        file: "a.xml",
        rels: [rel("n", "notesSlide", "../notesSlides/n.xml"), rel("c", "modern-comments", "../comments/c.xml")],
      },
    ],
    extra: [
      { name: "ppt/notesSlides/n.xml", data: tree(words, "p:notes") },
      { name: "ppt/notesSlides/_rels/n.xml.rels", data: own },
      { name: "ppt/slideMasters/m.xml", data: tree(words, "p:sldMaster") },
      { name: "ppt/slideMasters/_rels/m.xml.rels", data: own },
      { name: "ppt/comments/c.xml", data: thread },
      { name: "ppt/comments/_rels/c.xml.rels", data: own },
    ],
  });
  const web = { partition: "deferred", url: "https://example.org/" };
  const jump = { partition: "anchor", name: "../slides/a.xml", to: slide(1) };
  const none = { partition: "undetermined", why: "target-absent", target: "x" };
  const at = (from: Extent, ...made: object[]): object[] => made.map((l) => ({ ...l, from }));
  assert.deepEqual(links, [
    ...at(part("ppt/notesSlides/n.xml", "slide 1", "slide 1 (notes)"), web, web, jump, none),
    ...at(part("ppt/slideMasters/m.xml", "ppt/slideMasters/m.xml"), web, web, jump, none),
    ...at(slide(1), web, none),
  ]);
  assert.deepEqual(lacks, []);
});

// ---- limits, and a source that is lost ----

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a deck is held to the office limits by its text declared and by what one slide holds, never by how many slides", async () => {
  const { retained_objects, streamed_text_bytes } = readBounds.office;
  const over = (bound: { key: string; standard: number }, size: number): unknown => ({
    ok: false,
    code: "over-limit",
    key: bound.key,
    limit: bound.standard,
    size,
  });
  const half = Math.ceil(streamed_text_bytes.standard / 2) + 1;
  const declared = pptx({
    slides: ["a.xml", "b.xml"].map((file) => ({ file, declaredSize: half })),
  });
  assert.deepEqual(await C.openDocument(declared, "pptx"), over(streamed_text_bytes, 2 * half));

  const many = "<a:p/>".repeat(retained_objects.standard + 1);
  const crowded = await open({ slides: [{ file: "a.xml", shapes: many }] });
  assert.deepEqual(await crowded.units(null), over(retained_objects, retained_objects.standard + 1));

  const most = "<a:p/>".repeat(retained_objects.standard - 10) + shape("last");
  const piece = await whole({
    slides: ["a.xml", "b.xml", "c.xml"].map((file) => ({ file, shapes: most })),
  });
  assert.equal(piece.units.length, 3);
});

test("a deck whose source is lost at any read is refused as unreadable, never answered as a shorter deck", async () => {
  const bytes = pptx({
    ...EVERYTHING,
    extra: [...(EVERYTHING.extra ?? []), { name: "ppt/embeddings/e.bin", data: "E" } satisfies Member],
  });
  const lost = { ok: false, code: "source-unreadable", detail: null };
  const whole = await open(bytes);
  const answers = [await whole.units(null), await whole.structure()];
  for (const ask of [0, 1]) {
    let completed = false;
    for (let good = 0; !completed; good++) {
      let asked = 0;
      const source = {
        size: bytes.length,
        read: async (at: number, n: number): Promise<Uint8Array> => {
          if (asked++ >= good) throw new Error("lost");
          return bytes.slice(at, at + n);
        },
      };
      const doc = await C.openDocument(source, "pptx");
      const answer = doc.ok ? await (ask === 0 ? doc.units(null) : doc.structure()) : doc;
      completed = asked <= good;
      assert.deepEqual(answer, completed ? answers[ask] : lost, `after ${good} reads`);
    }
  }
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a deck's structure is refused where its text is, and by one part's figures, never by the deck's sum", async () => {
  const { retained_objects, decoded_chars } = readBounds.office;
  const refusal = (bound: { key: string; standard: number }, size: number): unknown => ({
    ok: false,
    code: "over-limit",
    key: bound.key,
    limit: bound.standard,
    size,
  });
  const both = async (deck: DeckSpec): Promise<unknown[]> => {
    const doc = await open(deck);
    return [await doc.units(null), await doc.structure()];
  };
  const crowd = retained_objects.standard + 1;
  // Shapes left open are held as long as they stand, so they are counted as paragraphs are.
  for (const markup of ["<a:p/>", "<p:sp>", "<mc:AlternateContent>"]) {
    const over = refusal(retained_objects, markup === "<a:p/>" ? crowd : crowd + 1);
    assert.deepEqual(await both({ slides: [{ file: "a.xml", shapes: markup.repeat(crowd) }] }), [over, over], markup);
  }
  const long = "x".repeat(1 << 20);
  const runs = Math.floor(decoded_chars.standard / long.length) + 1;
  const wordy = shape("@").replace("@", Array(runs).fill(long).join("</a:t><a:t>"));
  const refused = await both({ slides: [{ file: "a.xml", shapes: wordy }] });
  for (const r of refused as C.OverLimit[]) assert.deepEqual([r.code, r.key], ["over-limit", decoded_chars.key]);

  const empty = "<a:p/>".repeat(100_000);
  const notes = ["a", "b", "c"].map((n) => ({
    name: `ppt/notesSlides/${n}.xml`,
    data: tree(empty + shape(n), "p:notes"),
  }));
  const s = await structureOf({ extra: notes });
  assert.deepEqual(
    s.envelope.map((e) => e.text),
    ["a", "b", "c"],
  );
  assert.deepEqual(s.unread, []);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("links and comments past what is held of one deck at once are all given, a stretch of its parts at a time", async () => {
  const most = Math.floor(readBounds.office.retained_objects.standard / 8) + 1;
  const links = '<a:hlinkClick r:id="w"/>'.repeat(most);
  const own = [rel("w", "slide", "a.xml")];
  const comments = `<p:cmLst xmlns:p="p">${"<p:cm></p:cm>".repeat(most)}</p:cmLst>`;
  const names = ["a", "b", "c"];
  const doc = await open({
    slides: names.map((n) => ({
      file: `${n}.xml`,
      shapes: links,
      rels: [...own, rel("c", "comments", `../comments/${n}.xml`)],
    })),
    extra: names.map((n) => ({ name: `ppt/comments/${n}.xml`, data: comments })),
  });
  const from = new Map<string, number>();
  const places = new Set<string>();
  let [items, end]: [number, C.StructureEnd | null] = [0, null];
  for (let cursor: C.StructureCursor | null = null; end === null; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    assert.ok(piece.ok);
    for (const link of piece.lists.links) from.set(link.from?.ref ?? "-", (from.get(link.from?.ref ?? "-") ?? 0) + 1);
    for (const { place } of piece.lists.envelope) places.add(JSON.stringify(place));
    items += piece.lists.envelope.length;
    assert.deepEqual(piece.lists.unread, []);
    ({ next: cursor, end } = piece);
  }
  assert.deepEqual(
    [...from],
    names.map((_, k) => [`slide ${k + 1}`, most]),
  );
  assert.deepEqual([items, places.size], [names.length * most, names.length * most]);
  assert.equal(end.facts.slides, names.length);
  // One answer of all of them is more than is held.
  const all = await doc.structure();
  assert.ok(!all.ok && all.code === "over-limit" && all.key === readBounds.office.retained_objects.key);
});

test("a piece in a new opening reads its own part, and of the slide it hangs on alone", async () => {
  // Words that do not deflate, so what is read of the file tells which parts were.
  const noise = (seed: string): string =>
    Array.from({ length: 600 }, (_, i) => createHash("sha256").update(`${seed}${i}`).digest("hex")).join(" ");
  const count = 20;
  const shared = Array.from({ length: count }, (_, i) => ({
    file: `s${i}.xml`,
    shapes: shape(noise(`s${i}`)),
    show: "0",
    rels: [rel("n", "notesSlide", "../notesSlides/shared.xml")],
  }));
  const bytes = pptx({
    slides: shared,
    extra: [
      { name: "ppt/notesSlides/shared.xml", data: tree(shape("shared"), "p:notes") },
      { name: "ppt/slideMasters/m.xml", data: tree(shape("master"), "p:sldMaster") },
    ],
  });
  let most = 0;
  let pieces = 0;
  let cursor: C.UnitsCursor | null = null;
  do {
    let read = 0;
    const source = {
      size: bytes.length,
      read: async (at: number, n: number): Promise<Uint8Array> => {
        read += n;
        return bytes.slice(at, at + n);
      },
    };
    const doc = await C.openDocument(source, "pptx");
    assert.ok(doc.ok);
    read = 0;
    const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor, { units: 1 });
    assert.ok(piece.ok);
    assert.equal(piece.units.length, 1);
    most = Math.max(most, read);
    pieces++;
    cursor = piece.next;
  } while (cursor !== null);
  assert.equal(pieces, count + 2);
  assert.ok(most < (3 * bytes.length) / count, `${most} of ${bytes.length} bytes in one piece`);
});
