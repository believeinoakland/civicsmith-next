// What an OpenDocument text or deck shows, or holds and does not show, beside the words of its paragraphs: what it says
// of its pictures, the words of its charts, and what is formatted as hidden.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds } from "@civicsmith/found-passages";
import { chartOf } from "./support/graphics.ts";
import { named, odf, readOdf, unread } from "./support/odf.ts";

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
