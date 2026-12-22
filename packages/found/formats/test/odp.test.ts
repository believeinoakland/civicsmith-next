import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds, type Extent, readExtent } from "@civicsmith/found-passages";
import * as C from "../contract.ts";
import { contentXml, named, odf, readOdf, type Spec, units, unread } from "./support/odf.ts";

const read = (body: string, o: Spec = {}) => readOdf("odp", odf("odp", body, o));
const slide = (n: number, shape?: number): Extent => ({
  kind: "slide-shape",
  ref: `slide ${n}`,
  slide: n,
  ...(shape === undefined ? {} : { shape }),
});
const lines = (ps: readonly string[]): string => ps.map((p) => `<text:p>${p}</text:p>`).join("");
/** A placeholder of the layout, and a free text box. */
const held = (...ps: string[]): string =>
  `<draw:frame presentation:class="title"><draw:text-box>${lines(ps)}</draw:text-box></draw:frame>`;
const loose = (...ps: string[]): string => `<draw:frame><draw:text-box>${lines(ps)}</draw:text-box></draw:frame>`;
const notes = (...ps: string[]): string =>
  `<presentation:notes><draw:page-thumbnail/>${loose(...ps)}<draw:frame presentation:class="notes"><draw:text-box/></draw:frame></presentation:notes>`;
const page = (inner: string, attrs = ""): string => `<draw:page ${attrs}>${inner}</draw:page>`;
const hides = (name: string, visibility: string): string =>
  `<style:style style:name="${name}" style:family="drawing-page"><style:drawing-page-properties presentation:visibility="${visibility}"/></style:style>`;
const STYLES = hides("dpHidden", "hidden") + hides("dpShown", "visible");

// A deck with every rule of its shapes: a placeholder, a custom shape's own words, a group whose shapes hold the text,
// links on words and on a whole shape, notes with a shape and a link of their own, and slides hidden by both ways.
const DECK = [
  page(
    `${held("Title one")}<draw:custom-shape><text:p>custom <text:a xlink:href="https://example.org/s1">link</text:a></text:p><draw:enhanced-geometry/></draw:custom-shape>${notes("note for one", `<text:a xlink:href="https://notes.example">in notes</text:a>`)}`,
    'draw:name="slide1"',
  ),
  page(
    `<draw:g>${held("in group A")}<draw:g>${held("in group B")}<draw:rect><text:p>rect text</text:p></draw:rect></draw:g></draw:g><draw:a xlink:href="#slide1"><draw:frame><draw:image xlink:href="Pictures/x.png"><text:p>caption</text:p></draw:image></draw:frame></draw:a>`,
    'draw:style-name="dpHidden"',
  ),
  page(notes(""), 'presentation:visibility="hidden"'),
  page(held("four") + notes("   ", "n4"), 'draw:style-name="dpHidden" presentation:visibility="visible"'),
  page("", 'draw:style-name="dpShown"'),
].join("");

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
test("each slide is one unit in the deck's order, a group's text once, hidden slides marked, and notes in none", async () => {
  const { piece, structure } = await read(DECK, { styles: STYLES });
  assert.deepEqual(
    units(piece, "body").map((u) => [u.place, u.hidden, u.text]),
    [
      [slide(1), false, "Title one\ncustom link"],
      [slide(2), true, "in group A\nin group B\nrect text\ncaption"],
      [slide(4), false, "four"],
    ],
  );
  assert.deepEqual(
    units(piece, "speaker-note").map((u) => [named(u.place), u.anchor, u.text]),
    [
      ["slide 1 (notes)", slide(1), "note for one\nin notes"],
      ["slide 4 (notes)", slide(4), "\nn4"],
    ],
  );
  assert.equal(structure.facts.slides, 5);
  assert.deepEqual(
    [...(structure.facts.shapes ?? [])],
    [
      [1, 2],
      [2, 7],
      [3, 0],
      [4, 1],
      [5, 0],
    ],
  );
  assert.deepEqual([piece.totals?.paragraphs, structure.facts.tables, structure.tables], [null, null, null]);
  const empty = await read("");
  assert.deepEqual([empty.piece.units, empty.structure.facts.slides], [[], 0]);
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("text boxes, notes, comments, the deck's footers and its masters are units of their own after the slides", async () => {
  const one = (name: string, attrs = ""): string =>
    page(
      `${held(`${name} title`)}${loose(`${name} loose box`)}<officeooo:annotation><dc:creator>B</dc:creator><text:p>${name} remark</text:p></officeooo:annotation>${notes(`${name} said`)}`,
      attrs,
    );
  const master =
    `<style:handout-master>${loose("<presentation:header/>")}</style:handout-master>` +
    `<style:master-page style:name="Default">${loose("Master words")}${loose("<text:page-number>&lt;number&gt;</text:page-number>")}<presentation:notes>${loose("On every note")}</presentation:notes></style:master-page>`;
  const decls = `<presentation:footer-decl presentation:name="ftr1">Ward 3 budget</presentation:footer-decl><presentation:date-time-decl presentation:name="dtd1" presentation:source="fixed">May 2026</presentation:date-time-decl><presentation:header-decl presentation:name="hdr1"/>`;
  const { piece, structure } = await read(decls + one("one") + one("two", 'presentation:visibility="hidden"'), {
    master,
  });
  assert.deepEqual(
    piece.units.map((u) => [u.kind, named(u.place), u.text, u.hidden, u.anchor]),
    [
      ["body", "slide 1", "one title", false, null],
      ["body", "slide 2", "two title", true, null],
      ["text-box", "slide 1 shape 1", "one loose box", false, slide(1, 1)],
      ["speaker-note", "slide 1 (notes)", "one said", false, slide(1)],
      ["comment", "slide 1 (comment)", "one remark", false, slide(1)],
      ["text-box", "slide 2 shape 1", "two loose box", true, slide(2, 1)],
      ["speaker-note", "slide 2 (notes)", "two said", true, slide(2)],
      ["comment", "slide 2 (comment)", "two remark", true, slide(2)],
      ["footer", "ftr1 (footer)", "Ward 3 budget", false, null],
      ["footer", "dtd1 (date)", "May 2026", false, null],
      ["master-text", "Default (master)", "Master words\nOn every note", false, null],
    ],
  );
  for (const u of piece.units) {
    assert.ok(readExtent(u.place).ok);
    assert.ok(checkExtentBounds(u.place, structure.facts).ok, u.place.ref);
  }
});

test("a slide's table and words in a shape that has no number are the slide's own", async () => {
  const { piece } = await read(
    page(
      `<draw:frame><table:table><table:table-row><table:table-cell><text:p>a</text:p></table:table-cell><table:table-cell><text:p>b</text:p></table:table-cell></table:table-row></table:table><draw:image xlink:href="Pictures/TablePreview1.svm"/></draw:frame><draw:regular-polygon><text:p>six sides</text:p></draw:regular-polygon>${held("last <text:page-number>3</text:page-number>")}`,
    ),
  );
  assert.deepEqual(
    piece.units.map((u) => [u.kind, u.text]),
    [["body", "a\nb\nsix sides\nlast "]],
  );
});

// canon:vkfdk1 — What the envelope adds
test("the envelope holds each slide's notes, each comment and each hidden slide", async () => {
  const { structure } = await read(
    DECK +
      page(`<office:annotation><dc:creator>A</dc:creator><dc:date>D</dc:date><text:p>c</text:p></office:annotation>`),
    { styles: STYLES },
  );
  assert.deepEqual(
    structure.envelope.map((e) => [e.item, e.at, e.author, e.date, e.text, e.place?.ref ?? null]),
    [
      ["speaker-note", slide(1), null, null, "note for one\nin notes", "envelope: speaker note at slide 1"],
      ["hidden-slide", slide(2), null, null, null, null],
      ["hidden-slide", slide(3), null, null, null, null],
      ["speaker-note", slide(4), null, null, "\nn4", "envelope: speaker note at slide 4"],
      ["comment", slide(6), "A", "D", "c", "envelope: comment at slide 6"],
    ],
  );
  for (const { place } of structure.envelope) assert.ok(place === null || checkExtentBounds(place, structure.facts).ok);
});

// canon:2c79mb — Every link is put in one of four partitions
test("a link is made once, from the shape that owns it, and one in the notes from the notes", async () => {
  const made = async (body: string, o: Spec = {}) => {
    const { structure } = await read(body, o);
    return structure.links?.map((l) => ["name" in l ? `#${l.name}` : "url" in l ? l.url : l.target, l.from]);
  };
  assert.deepEqual(await made(DECK, { styles: STYLES }), [
    ["https://example.org/s1", slide(1, 1)],
    [
      "https://notes.example",
      { kind: "doc-part", ref: "slide 1 (notes)", part: "content.xml", element: "slide 1 (notes)" },
    ],
    ["#slide1", slide(2, 5)],
  ]);
  const a = (href: string, inner = ""): string => `<draw:a xlink:href="${href}">${inner}</draw:a>`;
  assert.deepEqual(
    await made(
      page(
        `<draw:g><draw:frame/><draw:g><draw:custom-shape><text:p><text:a xlink:href="mailto:a@b.example">m</text:a></text:p></draw:custom-shape></draw:g></draw:g>`,
      ),
    ),
    [["mailto:a@b.example", slide(1, 3)]],
  );
  assert.deepEqual(
    await made(
      page(a("#g", "<draw:g><draw:rect/></draw:g>") + `<draw:frame>${a("#inside")}</draw:frame>${a("#pageLevel")}`),
    ),
    [
      ["#g", slide(1, 0)],
      ["#inside", slide(1, 2)],
      ["#pageLevel", slide(1)],
    ],
  );
  const words = (href: string): string => held(`<text:a xlink:href="${href}">w</text:a>`);
  assert.deepEqual(await made(page(words("#a")) + page(held("x") + words("#b"))), [
    ["#a", slide(1, 0)],
    ["#b", slide(2, 1)],
  ]);
});

test("a click that shows a slide is a link to it, and one that starts a program is what can act", async () => {
  const click = (action: string, href: string): string =>
    `<draw:rect><office:event-listeners><presentation:event-listener script:event-name="dom:click" presentation:action="${action}" xlink:href="${href}"/></office:event-listeners></draw:rect>`;
  const { structure } = await read(
    page(click("show", "#page2") + click("show", "#gone") + click("next-page", "") + click("execute", "../../bin/sh")) +
      page("", 'draw:name="page2"'),
  );
  assert.deepEqual(structure.links, [
    { partition: "anchor", name: "page2", to: slide(2), from: slide(1, 0) },
    { partition: "undetermined", why: "place-absent", target: "#gone", from: slide(1, 1) },
  ]);
  assert.deepEqual(structure.active, [
    { kind: "script-event", part: "content.xml" },
    { kind: "external", link: { part: "content.xml", type: "execute", target: "../../bin/sh" } },
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a slide that shows only pictures is stated, each at its shape, and a hidden or broken deck is read all the same", async () => {
  const picture = `<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>`;
  const { piece } = await read(page(picture + picture) + page(held("words") + picture) + page(loose("box") + picture));
  assert.deepEqual(piece.unread, [
    unread("picture-unread", { at: slide(1, 0) }),
    unread("picture-unread", { at: slide(1, 2) }),
  ]);
  const broken = await read(`<draw:page><draw:g><draw:g>${held("kept")}</draw:page></draw:g>${page(held("next"))}`);
  assert.deepEqual(
    broken.piece.units.map((u) => [u.place, u.text]),
    [
      [slide(1), "kept"],
      [slide(2), "next"],
    ],
  );
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a deck whose part holds no deck is refused and never an empty one", async () => {
  const doc = await C.openDocument(odf("odp", "", { content: contentXml("odt", "<text:p>x</text:p>") }), "odp");
  assert.ok(doc.ok);
  const want = { ok: false, code: "part-malformed", part: "content.xml", detail: null };
  assert.deepEqual([await doc.units(null), await doc.structure()], [want, want]);
});
