// What an OpenDocument text or deck shows, or holds and does not show, beside the words of its paragraphs: what it says
// of its pictures, the words of its charts, and what is formatted as hidden.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { chartOf } from "./support/graphics.ts";
import { named, odf, readOdf, stylesXml, unread } from "./support/odf.ts";

const frame = (inner: string, more = ""): string =>
  `<draw:frame${more}><draw:image xlink:href="Pictures/a.png"/>${inner}</draw:frame>`;
const said = (title: string, desc?: string): string =>
  `<svg:title>${title}</svg:title>${desc === undefined ? "" : `<svg:desc>${desc}</svg:desc>`}`;

/** Each unit that is no paragraph or slide, as its kind, its name, its words, and its anchor's. */
const apart = async (f: "odt" | "odp", bytes: Uint8Array) => {
  const { piece, structure } = await readOdf(f, bytes);
  for (const { place, anchor } of piece.units)
    for (const at of anchor === null ? [place] : [place, anchor])
      assert.equal(checkExtentBounds(at, structure.facts).ok, true, JSON.stringify(at));
  return {
    piece,
    said: piece.units
      .filter((u) => u.kind === "picture-text" || u.kind === "graphic-text")
      .map((u) => [u.kind, named(u.place), u.text, u.anchor?.ref ?? null, u.hidden]),
  };
};

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a text says of its pictures is a unit by its paragraph, a title and its description in one", async () => {
  const body =
    `<text:p>See ${frame(said("Seal", "The city's seal"))}</text:p>` +
    `<text:p>${frame(said("Only a title"))}${frame("<svg:desc>Only a description</svg:desc>")}</text:p>` +
    `<text:p>note<text:note text:note-class="footnote"><text:note-body><text:p>in it ${frame(said("In a note"))}</text:p></text:note-body></text:note></text:p>`;
  const master = `<style:master-page style:name="Standard"><style:header><text:p>City ${frame(said(" ", "Logo"))}</text:p></style:header></style:master-page>`;
  const { said: all, piece } = await apart(
    "odt",
    odf("odt", body, { master, extra: [{ name: "Pictures/a.png", data: "P" }] }),
  );
  assert.deepEqual(all, [
    ["picture-text", "¶1 (picture)", "Seal\nThe city's seal", "¶1", false],
    ["picture-text", "¶2 (picture)", "Only a title", "¶2", false],
    ["picture-text", "¶2 (picture) #2", "Only a description", "¶2", false],
    ["picture-text", "¶3 (picture)", "In a note", "¶3", false],
    ["picture-text", "Standard (header, picture)", "Logo", null, false],
  ]);
  assert.equal(piece.units[0]?.text, "See ");
  assert.equal(piece.units.find((u) => u.kind === "footnote")?.text, "in it ");
});

test("what a deck says of its pictures is a unit by its shape, hidden with it, and one in the notes is the notes'", async () => {
  const body =
    `<draw:page draw:name="a"><draw:frame><draw:text-box><text:p>Words</text:p></draw:text-box></draw:frame>${frame(said("Map"))}${frame(said("Unseen"), ' draw:display="none"')}` +
    `<presentation:notes>${frame(said("Thumb"))}<text:p>Say</text:p></presentation:notes></draw:page>`;
  const { said: all } = await apart("odp", odf("odp", body, { extra: [{ name: "Pictures/a.png", data: "P" }] }));
  assert.deepEqual(all, [
    ["picture-text", "slide 1 shape 1 (picture)", "Map", "slide 1", false],
    ["picture-text", "slide 1 shape 3 (picture)", "Unseen", "slide 1", true],
    ["picture-text", "slide 1 (notes, picture)", "Thumb", "slide 1", false],
  ]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("an embedded chart's titles and figures are a unit where it is drawn; an embedded document is stated as not opened", async () => {
  const object = (n: number): string => `<draw:frame><draw:object xlink:href="./Object ${n}"/></draw:frame>`;
  const extra = [
    {
      name: "Object 1/content.xml",
      data: chartOf("Spending", [
        ["", "Roads"],
        ["2024", "12 <text:s/>m"],
      ]),
    },
    {
      name: "Object 2/content.xml",
      data: '<office:document-content xmlns:office="o"><office:body/></office:document-content>',
    },
    { name: "Object 3/content.xml", data: chartOf("Lost", []).slice(0, -30) },
  ];
  const { said: all, piece } = await apart(
    "odt",
    odf("odt", `<text:p>a</text:p><text:p>${object(1)}</text:p><text:p>${object(2)}${object(3)}</text:p>`, { extra }),
  );
  assert.deepEqual(all, [
    ["graphic-text", "Object 1/content.xml", "Spending\n\tRoads\n2024\t12  m", "¶2", false],
    ["graphic-text", "Object 3/content.xml", "Lost", "¶3", false],
  ]);
  const at = { kind: "doc-para", ref: "¶3", para: 2 } as const;
  assert.deepEqual(piece.unread, [
    unread("part-not-opened", { part: "Object 2/content.xml", at }),
    unread("markup-unterminated", { part: "Object 3/content.xml", at }),
  ]);
  const hidden = `<draw:page presentation:visibility="hidden">${object(1)}</draw:page>`;
  assert.deepEqual((await apart("odp", odf("odp", hidden, { extra: extra.slice(0, 1) }))).said, [
    ["graphic-text", "Object 1/content.xml", "Spending\n\tRoads\n2024\t12  m", "slide 1", true],
  ]);
});

// canon:vkfdk1 — What the envelope adds
test("a text's paragraph, note or box all of whose words are formatted as hidden is marked, by whichever style says so", async () => {
  const style = (family: string, name: string, display: string | null, parent = ""): string =>
    `<style:style style:family="${family}" style:name="${name}"${parent && ` style:parent-style-name="${parent}"`}>${display === null ? "" : `<style:text-properties text:display="${display}"/>`}</style:style>`;
  const styles =
    style("text", "T1", "none") +
    style("text", "T2", "true") +
    style("paragraph", "P1", null, "Aside") +
    style("text", "T3", null, "T1");
  const span = (name: string, words: string): string => `<text:span text:style-name="${name}">${words}</text:span>`;
  const cases: [string, boolean][] = [
    [`<text:p>${span("T1", "all")} ${span("T3", "of it")}</text:p>`, true],
    [`<text:p>${span("T1", "part")} shown</text:p>`, false],
    [`<text:p text:style-name="P1">by a style of the other part</text:p>`, true],
    [`<text:p text:style-name="P1">a ${span("T2", "shown again")}</text:p>`, false],
    [`<text:p>${span("T1", span("T2", "the innermost stands"))}</text:p>`, false],
    [`<text:p>said of itself<text:hidden-paragraph text:is-hidden="true"/></text:p>`, true],
    [`<text:section text:display="none"><text:p>in a hidden section</text:p></text:section>`, true],
    [`<text:p>after it</text:p>`, false],
  ];
  const note = `<text:p>n<text:note text:note-class="footnote"><text:note-body><text:p>${span("T1", "note")}</text:p></text:note-body></text:note></text:p>`;
  const bytes = odf("odt", cases.map(([body]) => body).join("") + note, {
    styles,
    extra: [
      {
        name: "styles.xml",
        data: `<office:document-styles xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0"><office:styles>${style("paragraph", "Aside", "none")}</office:styles></office:document-styles>`,
      },
    ],
  });
  const { piece } = await readOdf("odt", bytes);
  assert.deepEqual(
    piece.units.map((u) => [u.kind, u.hidden]),
    [...cases.map(([, hidden]) => ["body", hidden]), ["body", false], ["footnote", true]],
  );
});

// canon:vkfdk1 — What the envelope adds
test("what stands in a hidden section, a hidden drawing, hidden words or a deletion is hidden, and the deleted at its mark", async () => {
  const object = (n: number): string => `<draw:frame><draw:object xlink:href="./Object ${n}"/></draw:frame>`;
  const box = (words: string, own = ""): string =>
    `<draw:frame${own}><draw:text-box><text:p>${words}</text:p></draw:text-box></draw:frame>`;
  const styles =
    '<style:style style:family="text" style:name="T1"><style:text-properties text:display="none"/></style:style>';
  const body =
    `<text:tracked-changes><text:changed-region text:id="d"><text:deletion><text:p>gone ${frame(said("Deleted"))}${object(1)}</text:p></text:deletion></text:changed-region></text:tracked-changes>` +
    `<text:p>shown ${frame(said("Shown"))}${object(2)}${box("box")}</text:p>` +
    `<text:section text:display="none"><text:p>a ${frame(said("In a section"))}${object(3)}</text:p></text:section>` +
    `<text:p>b <text:span text:style-name="T1">${frame(said("In hidden words"))}${box(`by its place ${frame(said("In that box"))}`)}</text:span></text:p>` +
    `<text:p>c<text:change text:change-id="d"/>${box("hidden itself", ' draw:display="none"')}</text:p>`;
  const extra = [1, 2, 3].map((n) => ({ name: `Object ${n}/content.xml`, data: chartOf(`chart ${n}`, []) }));
  const { piece } = await readOdf("odt", odf("odt", body, { styles, extra }));
  const beside = piece.units.filter((u) => u.kind !== "body");
  assert.deepEqual(
    beside.map((u) => [u.text, named(u.place), u.anchor?.ref ?? null, u.hidden]),
    [
      ["gone ", "¶4 #2", "¶4", false],
      ["box", "¶1", "¶1", false],
      ["by its place ", "¶3", "¶3", true],
      ["hidden itself", "¶4", "¶4", true],
      ["Deleted", "¶4 (picture)", "¶4", true],
      ["Shown", "¶1 (picture)", "¶1", false],
      ["In a section", "¶2 (picture)", "¶2", true],
      ["In hidden words", "¶3 (picture)", "¶3", true],
      ["In that box", "¶3 (picture) #2", "¶3", true],
      ["chart 1", "Object 1/content.xml", "¶4", true],
      ["chart 2", "Object 2/content.xml", "¶1", false],
      ["chart 3", "Object 3/content.xml", "¶2", true],
    ],
  );
});

test("words, a section and a paragraph whose condition hides them are hidden, and one that holds some among others is stated", async () => {
  const hide = (words: string, is: string): string =>
    `<text:hidden-text text:condition="x" text:is-hidden="${is}">${words}</text:hidden-text>`;
  const section = (more: string): string =>
    `<text:section text:display="condition"${more}><text:p>s</text:p></text:section>`;
  const body =
    `<text:p>${hide("all", "true")}</text:p><text:p>${hide("shown", "false")}</text:p>` +
    `<text:p>The bid is ${hide("SECRET 5m", "true")} today</text:p>` +
    section(' text:is-hidden="true"') +
    section("") +
    `<text:p>n<text:note text:note-class="footnote"><text:note-body><text:p>a ${hide("b", "true")}</text:p></text:note-body></text:note></text:p>`;
  const { piece, structure } = await readOdf("odt", odf("odt", body));
  assert.deepEqual(
    piece.units.map((u) => [u.text, u.hidden]),
    [
      ["all", true],
      ["shown", false],
      ["The bid is SECRET 5m today", false],
      ["s", true],
      ["s", false],
      ["n", false],
      ["a b", false],
    ],
  );
  assert.deepEqual(
    piece.unread.map((u) => [u.code, u.part, u.at?.ref]),
    [
      ["hidden-words-kept", "content.xml", "¶3"],
      ["hidden-words-kept", "content.xml", "¶6"],
    ],
  );
  assert.deepEqual(structure.unread, []);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a chain of styles and a nesting of words as long as a file may write are followed once", async () => {
  const LONG = 20_000;
  const chain = (family: string): string =>
    Array.from(
      { length: LONG },
      (_, n) => `<style:style style:family="${family}" style:name="s${n}" style:parent-style-name="s${n + 1}"/>`,
    ).join("");
  const styles = `${chain("text")}<style:style style:family="text" style:name="s${LONG}"><style:text-properties text:display="none"/></style:style>`;
  const two =
    '<text:p><text:span text:style-name="s0">a</text:span><text:span text:style-name="s1">b</text:span></text:p>';
  const deep = `<text:p>${'<text:span text:style-name="s0">x'.repeat(LONG)}${"</text:span>".repeat(LONG)}</text:p>`;
  const { ok, ...piece } = await (async () => {
    const doc = await C.openDocument(odf("odt", deep + two.repeat(3 * LONG), { styles }), "odt");
    assert.ok(doc.ok);
    const first = await doc.units(null);
    assert.ok(first.ok);
    return first;
  })();
  assert.ok(ok && piece.units.length > 1 && piece.units.every((u) => u.hidden));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number that no style of the file tells is stated and never guessed, one the file writes is left in the words, and a bullet is none", async () => {
  const level = (kind: string, n: number, more = ""): string =>
    `<text:list-level-style-${kind} text:level="${n}"${more}/>`;
  const styles = `<text:list-style style:name="L1">${level("number", 1, ' style:num-format="1"')}${level("bullet", 2)}${level("number", 3, ' style:num-format=""')}</text:list-style>`;
  const list = (inner: string, name = ""): string =>
    `<text:list${name && ` text:style-name="${name}"`}>${inner}</text:list>`;
  const item = (inner: string): string => `<text:list-item>${inner}</text:list-item>`;
  const deep = item(`<text:p>mark</text:p>${list(item(`<text:p>no form</text:p>`))}`);
  const lists =
    list(
      item(`<text:p>one</text:p><text:p>its second paragraph</text:p>${list(deep)}`) +
        item("<text:p/>") +
        "<text:list-header><text:p>header</text:p></text:list-header>",
      "L1",
    ) +
    list(item("<text:p>by the other part</text:p>"), "L2") +
    list(item("<text:p>by no style</text:p>")) +
    list(item("<text:p><text:number>4.</text:number>written</text:p>"), "L1");
  const outline = `<text:outline-style style:name="Outline"><text:outline-level-style text:level="1" style:num-format="I"/><text:outline-level-style text:level="2" style:num-format=""/></text:outline-style>`;
  const other = {
    name: "styles.xml",
    data: stylesXml(
      `<style:master-page style:name="Standard"><style:header>${list(item("<text:p>h</text:p>"), "L1")}</style:header></style:master-page>`,
    ).replace(
      "<office:master-styles>",
      `<office:styles>${outline}<text:list-style style:name="L2">${level("bullet", 1)}</text:list-style></office:styles><office:master-styles>`,
    ),
  };
  const headings =
    '<text:h text:outline-level="1">counted</text:h><text:h text:outline-level="2">no form</text:h><text:h text:outline-level="1" text:is-list-header="true">none</text:h>';
  const text = await readOdf("odt", odf("odt", lists + headings, { styles, extra: [other] }));
  assert.deepEqual(text.piece.unread, [
    unread("list-numbers-unread", { textLost: false, count: 1 }),
    unread("list-numbers-unread", { textLost: false, part: "styles.xml", count: 1 }),
  ]);
  assert.deepEqual(
    text.piece.units.flatMap((u) => (u.lead === "" ? [] : [`${u.lead} ${u.text}`])),
    ["1 one", "I counted"],
  );
  const deck = `<draw:page><draw:frame><draw:text-box>${lists}</draw:text-box></draw:frame></draw:page>`;
  const { piece } = await readOdf("odp", odf("odp", deck, { styles }));
  // The style of the other part is not there, and what it says cannot be told.
  assert.deepEqual(piece.unread, [unread("list-numbers-unread", { textLost: false, count: 2 })]);
});

test("a symbol font's characters in a text or a deck are counted, and a text of them alone is kept", async () => {
  const words = "<text:p>\uf0fe</text:p>";
  for (const [format, body] of [
    ["odt", words],
    ["odp", `<draw:page><draw:frame><draw:text-box>${words}</draw:text-box></draw:frame></draw:page>`],
  ] as const) {
    const { piece, structure } = await readOdf(format, odf(format, body));
    assert.deepEqual(
      piece.units.map((u) => u.text),
      ["\uf0fe"],
    );
    assert.deepEqual(piece.unread, [unread("symbols-unread", { textLost: false, count: 1 })]);
    assert.deepEqual(structure.unread, piece.unread);
  }
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a chart's figures keep their columns: a value without words is given, and a repeated cell or row stands as often", async () => {
  const cell = (value: string, more = ""): string =>
    `<table:table-cell office:value-type="float" office:value="${value}"${more}/>`;
  const word = (text: string, more = ""): string =>
    `<table:table-cell${more}><text:p>${text}</text:p></table:table-cell>`;
  const rows =
    `<table:table-row>${cell("7")}<table:table-cell table:number-columns-repeated="2"/>${word("z", ' table:number-columns-repeated="2"')}<table:covered-table-cell/>${word("a")}<table:table-cell table:number-columns-repeated="999999999999"/></table:table-row>` +
    `<table:table-row table:number-rows-repeated="2">${word("b")}</table:table-row>`;
  const of = (table: string): string => chartOf("T", []).replace("</table:table>", `${table}</table:table>`);
  const object = (n: number): string => `<draw:frame><draw:object xlink:href="./Object ${n}"/></draw:frame>`;
  const endless = `<table:table-row>${word("x", ' table:number-columns-repeated="999999999999"')}</table:table-row>`;
  const long = readBounds.office.text_bytes.standard;
  const extra = [
    { name: "Object 1/content.xml", data: of(rows) },
    { name: "Object 2/content.xml", data: of(endless) },
    { name: "Object 3/content.xml", data: chartOf("locked", []) },
    { name: "Object 4/content.xml", data: chartOf("long", []), declaredSize: long + 1 },
  ];
  const listed = [{ encrypted: "Object 3/content.xml" }];
  const body = `<text:p>a</text:p><text:p>${[1, 2, 3, 4].map(object).join("")}</text:p>`;
  const { said: all, piece } = await apart("odt", odf("odt", body, { extra, listed }));
  assert.deepEqual(all, [["graphic-text", "Object 1/content.xml", "T\n7\t\t\tz\tz\t\ta\nb\nb", "¶2", false]]);
  assert.deepEqual(
    piece.unread.map((u) => [u.code, u.part, u.detail, u.at?.ref]),
    [
      ["part-unreadable", "Object 2/content.xml", "over-limit", "¶2"],
      ["part-unreadable", "Object 3/content.xml", "member-encrypted", "¶2"],
      ["part-unreadable", "Object 4/content.xml", "over-limit", "¶2"],
    ],
  );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a text says of a table is a unit named by the table", async () => {
  const table = `<table:table table:name="T"><table:title>Fees</table:title><table:desc>By permit</table:desc><table:table-row><table:table-cell><text:p>x</text:p></table:table-cell></table:table-row></table:table>`;
  const { said: all } = await apart("odt", odf("odt", table));
  assert.deepEqual(all, [["picture-text", "table 1 (description)", "Fees\nBy permit", "table 1", false]]);
});
