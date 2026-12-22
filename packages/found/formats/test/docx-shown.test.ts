// What a Word document shows that its text does not say: the numbers of its lists, which words are hidden, what its
// charts and diagrams say, and what it says of its pictures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds } from "@civicsmith/found-passages";
import * as C from "../contract.ts";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { chart, chartEx, diagram } from "./support/graphics.ts";
import { type Member, REL, rels } from "./support/zip.ts";

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:wp="w" xmlns:pic="p"';
const part = (root: string, inner: string): string => `<w:${root} ${W}>${inner}</w:${root}>`;
const r = (text: string, props = ""): string =>
  `<w:r>${props === "" ? "" : `<w:rPr>${props}</w:rPr>`}<w:t xml:space="preserve">${text}</w:t></w:r>`;
const p = (props: string, ...inner: readonly string[]): string => `<w:p><w:pPr>${props}</w:pPr>${inner.join("")}</w:p>`;
const list = (id: number, level: number | null = null): string =>
  `<w:numPr>${level === null ? "" : `<w:ilvl w:val="${level}"/>`}<w:numId w:val="${id}"/></w:numPr>`;

type Beside = {
  styles?: string;
  numbering?: string;
  extra?: readonly Member[];
  links?: readonly [string, string, string][];
};
const docx = (body: string, { styles, numbering, extra = [], links = [] }: Beside = {}): Uint8Array =>
  opc(
    DOCX_MAIN,
    "word/document.xml",
    [
      ...(styles === undefined ? [] : [{ name: "word/styles.xml", data: part("styles", styles) }]),
      ...(numbering === undefined ? [] : [{ name: "word/numbering.xml", data: part("numbering", numbering) }]),
      {
        name: "word/_rels/document.xml.rels",
        data: rels(links.map(([id, type, target]) => ({ id, type: `${REL}/${type}`, target }))),
      },
      ...extra,
    ],
    part("document", `<w:body>${body}</w:body>`),
  );

async function read(bytes: Uint8Array): Promise<C.UnitsPiece> {
  const doc = await C.openDocument(bytes, "docx");
  assert.ok(doc.ok, JSON.stringify(doc));
  const piece = await doc.units(null);
  assert.ok(piece.ok && piece.next === null, JSON.stringify(piece));
  const structure = await doc.structure();
  assert.ok(structure.ok);
  for (const { place, anchor } of piece.units)
    for (const at of anchor === null ? [place] : [place, anchor])
      assert.equal(checkExtentBounds(at, structure.facts).ok, true, JSON.stringify(at));
  return piece;
}

// ---- lists ----

const level = (n: number, format: string, text: string, more = ""): string =>
  `<w:lvl w:ilvl="${n}"><w:start w:val="1"/><w:numFmt w:val="${format}"/>${more}<w:lvlText w:val="${text}"/></w:lvl>`;
const abstract = (id: number, ...levels: readonly string[]): string =>
  `<w:abstractNum w:abstractNumId="${id}">${levels.join("")}</w:abstractNum>`;
const num = (id: number, of: number, more = ""): string =>
  `<w:num w:numId="${id}"><w:abstractNumId w:val="${of}"/>${more}</w:num>`;
const numbers = async (body: string, beside: Beside): Promise<[string, string][]> =>
  (await read(docx(body, beside))).units.map((u) => [u.lead, u.text]);

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a paragraph in a list is given its number beside its text, counted as a program counts, and the text is as it was", async () => {
  const numbering =
    abstract(
      0,
      level(0, "upperRoman", "Article %1."),
      level(1, "decimalZero", "%1.%2"),
      level(2, "lowerLetter", "(%3)"),
      level(3, "decimal", "%1-%4", "<w:isLgl/>"),
      level(4, "decimal", "[%5]", '<w:lvlRestart w:val="0"/>'),
    ) +
    num(1, 0) +
    num(2, 0, '<w:lvlOverride w:ilvl="0"><w:startOverride w:val="7"/></w:lvlOverride>');
  const body =
    p(list(1), r("one")) +
    p(list(1, 1), r("under")) +
    p(list(1, 1), r("under again")) +
    p(list(1, 2), r("letter")) +
    p(list(1, 4), r("kept")) +
    p("", r("no list")) +
    p(list(1, 0)) +
    p(list(1, 0), r("three, after an empty two")) +
    p(list(1, 1), r("begun again")) +
    p(list(1, 3), r("in figures")) +
    p(list(1, 4), r("goes on")) +
    p(list(2, 0), r("a list of its own begins at seven")) +
    p(list(1, 0), r("and the two count together"));
  assert.deepEqual(await numbers(body, { numbering }), [
    ["Article I.", "one"],
    ["I.01", "under"],
    ["I.02", "under again"],
    ["(a)", "letter"],
    ["[1]", "kept"],
    ["", "no list"],
    ["Article III.", "three, after an empty two"],
    ["III.01", "begun again"],
    ["3-1", "in figures"],
    ["[2]", "goes on"],
    ["Article VII.", "a list of its own begins at seven"],
    ["Article VIII.", "and the two count together"],
  ]);
});

test("a list is taken from a paragraph's style, its level from the level that names the style, and none where it is taken out", async () => {
  const styles =
    `<w:style w:type="paragraph" w:styleId="Clause"><w:name w:val="Clause"/><w:pPr>${list(5)}</w:pPr></w:style>` +
    '<w:style w:type="paragraph" w:styleId="Sub"><w:basedOn w:val="Clause"/><w:pPr><w:numPr><w:ilvl w:val="1"/></w:numPr></w:pPr></w:style>' +
    `<w:style w:type="paragraph" w:styleId="Named"><w:pPr>${list(5)}</w:pPr></w:style>`;
  const numbering =
    '<w:abstractNum w:abstractNumId="3"><w:numStyleLink w:val="Outline"/></w:abstractNum>' +
    `<w:abstractNum w:abstractNumId="4"><w:styleLink w:val="Outline"/>${level(0, "decimal", "%1.")}${level(1, "lowerRoman", "%1(%2)")}${level(2, "upperLetter", "%3)", '<w:pStyle w:val="Named"/>')}</w:abstractNum>` +
    num(5, 3);
  const style = (id: string): string => `<w:pStyle w:val="${id}"/>`;
  const body =
    p(style("Clause"), r("a")) +
    p(style("Sub"), r("b")) +
    p(style("Named"), r("c")) +
    p(style("Clause") + list(0), r("d")) +
    p(style("Clause"), r("e"));
  assert.deepEqual(await numbers(body, { styles, numbering }), [
    ["1.", "a"],
    ["1(i)", "b"],
    ["A)", "c"],
    ["", "d"],
    ["2.", "e"],
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a number that cannot be told is stated and never guessed, and a bullet is no number", async () => {
  const custom = (format: string): string =>
    `<mc:AlternateContent><mc:Choice Requires="w14"><w:numFmt w:val="custom" w:format="${format}"/></mc:Choice><mc:Fallback><w:numFmt w:val="decimal"/></mc:Fallback></mc:AlternateContent>`;
  const numbering =
    abstract(0, level(0, "bullet", "o"), level(1, "thaiLetters", "%2"), level(2, "none", "Note")) +
    abstract(1, `<w:lvl w:ilvl="0"><w:start w:val="1"/>${custom("001, 002, 003")}<w:lvlText w:val="%1"/></w:lvl>`) +
    num(1, 0) +
    num(2, 1);
  const body =
    p(list(1), r("mark")) +
    p(list(1, 1), r("Thai")) +
    p(list(1, 2), r("word")) +
    p(list(9), r("gone")) +
    p(list(2), r("zeros"));
  const piece = await read(docx(body, { numbering }));
  assert.deepEqual(
    piece.units.map((u) => u.lead),
    ["", "", "Note", "", "001"],
  );
  const stated = { part: "word/document.xml", at: null, detail: null } as const;
  assert.deepEqual(piece.unread, [{ code: "list-numbers-unread", ...stated, count: 2 }]);
  // A list whose part is damaged, and one the package does not hold.
  for (const broken of ["<w:abstractNum", undefined]) {
    const { units, unread } = await read(docx(p(list(1), r("a")), { ...(broken ? { numbering: broken } : {}) }));
    assert.equal(units[0]?.lead, "");
    assert.equal(unread.at(-1)?.code, "list-numbers-unread");
  }
});

// ---- hidden words ----

// canon:vkfdk1 — What the envelope adds
test("a paragraph all of whose words are formatted as hidden is marked so, and one that shows a word is not", async () => {
  const styles =
    '<w:style w:type="paragraph" w:styleId="Aside"><w:rPr><w:vanish/></w:rPr></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Under"><w:basedOn w:val="Aside"/></w:style>' +
    '<w:style w:type="character" w:styleId="Hide"><w:rPr><w:vanish w:val="1"/></w:rPr></w:style>';
  const hide = "<w:vanish/>";
  const of = (id: string): string => `<w:pStyle w:val="${id}"/>`;
  const run = '<w:rStyle w:val="Hide"/>';
  const cases: [string, boolean][] = [
    [p("", r("all", hide), r(" "), r("of it", hide)), true],
    [p("", r("part", hide), r("shown")), false],
    [p("<w:rPr><w:vanish/></w:rPr>", r("only its end")), false],
    [p("", r("not at all", '<w:vanish w:val="0"/>')), false],
    [p(of("Aside"), r("by its style")), true],
    [p(of("Under"), r("by the style its own is based on")), true],
    [p(of("Aside"), r("a"), r("shown again", '<w:vanish w:val="false"/>')), false],
    [p("", r("by its runs' style", run)), true],
    [p(of("Aside"), r("turned about", run)), false],
  ];
  const { units } = await read(docx(cases.map(([body]) => body).join(""), { styles }));
  assert.deepEqual(
    units.map((u) => [u.text, u.hidden]),
    cases.map(([, hidden], k) => [units[k]?.text, hidden]),
  );
});

test("a hidden note and a hidden box are marked, and a hidden paragraph whose end is hidden too takes no number", async () => {
  const hide = "<w:vanish/>";
  const box = (inner: string): string => `<w:r><w:drawing><w:txbxContent>${inner}</w:txbxContent></w:drawing></w:r>`;
  const body =
    p(list(1) + `<w:rPr>${hide}</w:rPr>`, r("unseen", hide)) +
    p(list(1), r("seen"), box(p("", r("x", hide)) + p("", r("y", hide))), box(p("", r("x", hide)) + p("", r("z"))));
  const notes = part(
    "footnotes",
    `<w:footnote w:id="1">${p("", r("n", hide))}</w:footnote><w:footnote w:id="2">${p("", r("m"))}</w:footnote>`,
  );
  const { units } = await read(
    docx(body, {
      numbering: abstract(0, level(0, "decimal", "%1.")) + num(1, 0),
      extra: [{ name: "word/footnotes.xml", data: notes }],
    }),
  );
  assert.deepEqual(
    units.map((u) => [u.kind, u.lead, u.text, u.hidden]),
    [
      ["body", "", "unseen", true],
      ["body", "1.", "seen", false],
      ["footnote", "", "n", true],
      ["footnote", "", "m", false],
      ["text-box", "", "x\ny", true],
      ["text-box", "", "x\nz", false],
    ],
  );
});

// ---- pictures, charts and diagrams ----

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a file says of its pictures is a unit of its own kind, once for a picture, and never the paragraph's", async () => {
  const inline = (own: string, picture: string): string =>
    `<w:r><w:drawing><wp:inline><wp:docPr id="1" name="Picture 1"${own}/><pic:cNvPr id="0" name="a.png"${picture}/><a:blip xmlns:a="a" r:embed="x"/></wp:inline></w:drawing></w:r>`;
  const body =
    p("", r("See "), inline(' descr="A map of the site"', ' descr="A map of the site"')) +
    p("", inline(' title="Seal" descr="The city&#39;s seal"', ' descr=" "'), inline("", ' descr="A second"')) +
    p("", inline("", "")) +
    p("", '<w:r><w:pict><v:shape id="s" alt="An older drawing"/></w:pict></w:r>');
  const header = part("hdr", p("", r("City"), inline(' descr="Logo"', "")));
  const { units, unread } = await read(docx(body, { extra: [{ name: "word/header1.xml", data: header }] }));
  const said = units.filter((u) => u.kind === "picture-text");
  assert.deepEqual(
    said.map((u) => [u.place.kind === "doc-part" && [u.place.part, u.place.element], u.text, u.anchor?.ref ?? null]),
    [
      [["word/header1.xml", "¶1 (picture)"], "Logo", null],
      [["word/document.xml", "¶1 (picture)"], "A map of the site", "¶1"],
      [["word/document.xml", "¶2 (picture)"], "Seal\nThe city's seal", "¶2"],
      [["word/document.xml", "¶2 (picture) #2"], "A second", "¶2"],
      [["word/document.xml", "¶4 (picture)"], "An older drawing", "¶4"],
    ],
  );
  assert.equal(C.unitKinds["picture-text"].says, "envelope");
  assert.deepEqual(units.find((u) => u.place.kind === "doc-para")?.text, "See ");
  // The pictures themselves are unread all the same.
  assert.equal(unread.filter((u) => u.code === "picture-unread").length, 2);
});

test("the words of charts and diagrams are units, each by its part and at the paragraph that draws it", async () => {
  const draw = (id: string): string => `<w:r><c:chart xmlns:c="c" r:id="${id}"/></w:r>`;
  const body = p("", r("The budget:"), draw("rId1")) + p("", `<w:r><dgm:relIds xmlns:dgm="d" r:dm="rId2"/></w:r>`);
  const piece = await read(
    docx(body, {
      links: [
        ["rId1", "chart", "charts/chart1.xml"],
        ["rId2", "diagramData", "diagrams/data1.xml"],
      ],
      extra: [
        { name: "word/charts/chart1.xml", data: chart },
        { name: "word/charts/chartEx1.xml", data: chartEx },
        { name: "word/diagrams/data1.xml", data: diagram("Plan", "Build") },
      ],
    }),
  );
  assert.deepEqual(
    piece.units.filter((u) => u.kind === "graphic-text").map((u) => [u.place.ref, u.text, u.anchor?.ref ?? null]),
    [
      [
        "word/charts/chart1.xml",
        "Spending by year\nDollars\nCouncil draft\n\t\tRoads\tParks\nPast\t2023\t10.5\t3\nPast\t2024\t12\nNext\t2025\t\t4\nReserve",
        "¶1",
      ],
      ["word/charts/chartEx1.xml", "Where it goes\nShare\nRoads\t60\nParks\t40", null],
      ["word/diagrams/data1.xml", "Plan\nBuild", "¶2"],
    ],
  );
  assert.deepEqual(piece.unread, []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a chart or a diagram that cannot be read, or whose table would pass the limit, is stated and the text is read", async () => {
  const wide = Array.from(
    { length: 9000 },
    (_, n) =>
      `<c:ser><c:cat><c:strLit><c:pt idx="${n}"><c:v>c${n}</c:v></c:pt></c:strLit></c:cat><c:val><c:numLit><c:pt idx="${n}"><c:v>1</c:v></c:pt></c:numLit></c:val></c:ser>`,
  ).join("");
  const same = wide.replace(/<c:cat>.*?<\/c:cat>/g, "");
  const { units, unread } = await read(
    docx(p("", r("a")), {
      extra: [
        { name: "word/charts/chart1.xml", data: `<c:chartSpace xmlns:c="c">${same}</c:chartSpace>` },
        { name: "word/charts/chart2.xml", data: "<other/>" },
        { name: "word/charts/chart3.xml", data: chart, declaredSize: 9 },
        { name: "word/charts/chart4.xml", data: '<c:chartSpace xmlns:c="c"/>' },
      ],
    }),
  );
  assert.deepEqual(units.length, 1);
  assert.deepEqual(
    unread.map((u) => [u.code, u.part, u.detail]),
    [
      ["part-unreadable", "word/charts/chart1.xml", "over-limit"],
      ["part-not-opened", "word/charts/chart2.xml", null],
      ["part-unreadable", "word/charts/chart3.xml", "size-mismatch"],
    ],
  );
});
