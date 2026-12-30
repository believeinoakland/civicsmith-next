// What a Word document shows that its text does not say: the numbers of its lists, which words are hidden, what its
// charts and diagrams say, and what it says of its pictures.
import assert from "node:assert/strict";
import { test } from "node:test";
import { checkExtentBounds } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { chart, chartEx, diagram } from "./support/graphics.ts";
import { whole } from "./support/rows.ts";
import { spent } from "./support/texts.ts";
import { statedOf } from "./support/unread.ts";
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
  assert.deepEqual(piece.unread, [
    statedOf("list-numbers-unread", { textLost: false, part: "word/document.xml", count: 2 }),
  ]);
  // A list whose part is damaged, and one the package does not hold.
  for (const broken of ["<w:abstractNum", undefined]) {
    const { units, unread } = await read(docx(p(list(1), r("a")), { ...(broken ? { numbering: broken } : {}) }));
    assert.equal(units[0]?.lead, "");
    assert.equal(unread.at(-1)?.code, "list-numbers-unread");
  }
});

test("a paragraph said to be in no list wants for no number, in a document that defines no list either", async () => {
  const { unread } = await read(docx(p(list(0), r("a"))));
  assert.deepEqual(unread, []);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a form's drop-down list shows is read as its field's text, where the file writes it nowhere else", async () => {
  const mark = (type: string, inner = ""): string =>
    `<w:r><w:fldChar w:fldCharType="${type}">${inner}</w:fldChar></w:r>`;
  const code = '<w:r><w:instrText xml:space="preserve"> FORMDROPDOWN </w:instrText></w:r>';
  const field = (choice: string, result = ""): string =>
    mark(
      "begin",
      `<w:ffData><w:ddList>${choice}<w:listEntry w:val="Yes"/><w:listEntry w:val="No"/></w:ddList></w:ffData>`,
    ) +
    code +
    result +
    mark("end");
  const body = [
    field('<w:result w:val="1"/><w:default w:val="0"/>'),
    field('<w:default w:val="1"/>'),
    field(""),
    field('<w:result w:val="1"/>', mark("separate") + r("Written")),
  ];
  const { units } = await read(docx(body.map((f) => p("", r("Agreed: "), f, r("."))).join("")));
  assert.deepEqual(
    units.map((u) => u.text),
    ["Agreed: No.", "Agreed: No.", "Agreed: Yes.", "Agreed: Written."],
  );
});

test("a start of its own is where a list begins a level each time, and where a level not yet used stands", async () => {
  const levels = abstract(0, level(0, "decimal", "%1."), level(1, "decimal", "%1.%2"));
  const begins = (n: number, at: number): string =>
    `<w:lvlOverride w:ilvl="${n}"><w:startOverride w:val="${at}"/></w:lvlOverride>`;
  const numbering =
    levels +
    num(1, 0, begins(1, 5)) +
    abstract(3, level(0, "decimal", "%1."), level(1, "decimal", "%1.%2")) +
    num(2, 3, begins(0, 5));
  const body =
    p(list(1), r("A")) +
    p(list(1, 1), r("a")) +
    p(list(1), r("B")) +
    p(list(1, 1), r("b")) +
    p(list(1, 1), r("c")) +
    p(list(2, 1), r("under a level not used"));
  assert.deepEqual(
    (await numbers(body, { numbering })).map(([lead]) => lead),
    ["1.", "1.5", "2.", "2.5", "2.6", "5.1"],
  );
});

test("a paragraph whose end is deleted is one with the next: it takes no number, and one that shows words says so", async () => {
  const gone = '<w:rPr><w:del w:id="1"/></w:rPr>';
  const deleted = '<w:del w:id="2"><w:r><w:delText>gone</w:delText></w:r></w:del>';
  const body =
    p(list(1), r("first")) +
    p(list(1) + gone, deleted) +
    p(list(1), r("second")) +
    p(list(1) + gone, r("joined to")) +
    p(list(1), r("third"));
  const numbering = abstract(0, level(0, "decimal", "%1.")) + num(1, 0);
  const { units, unread } = await read(docx(body, { numbering }));
  assert.deepEqual(
    units.filter((u) => u.kind === "body").map((u) => [u.lead, u.text]),
    [
      ["1.", "first"],
      ["2.", "second"],
      ["", "joined to"],
      ["3.", "third"],
    ],
  );
  assert.deepEqual(
    unread.map((u) => [u.code, u.count]),
    [["list-numbers-unread", 1]],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("numbers in a note, a header or a box are not given and are stated by their part, a bullet's never", async () => {
  const numbering = abstract(0, level(0, "decimal", "%1."), level(1, "bullet", "o")) + num(1, 0);
  const box = (inner: string): string => `<w:r><w:drawing><w:txbxContent>${inner}</w:txbxContent></w:drawing></w:r>`;
  const notes = part("footnotes", `<w:footnote w:id="1">${p(list(1), r("n"))}${p(list(1, 1), r("m"))}</w:footnote>`);
  const { unread } = await read(
    docx(p(list(1), r("a"), box(p(list(1), r("b")) + p(list(1, 1), r("c")) + p(list(1)))), {
      numbering,
      extra: [
        { name: "word/footnotes.xml", data: notes },
        { name: "word/header1.xml", data: part("hdr", p(list(1, 1), r("h"))) },
      ],
    }),
  );
  assert.deepEqual(
    unread.map((u) => [u.code, u.part, u.count]),
    [
      ["list-numbers-unread", "word/document.xml", 1],
      ["list-numbers-unread", "word/footnotes.xml", 1],
    ],
  );
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a chain of styles or a number as long as a file may write is followed once, whatever number of paragraphs asks", async () => {
  const LONG = 20_000;
  const chain = Array.from(
    { length: LONG },
    (_, n) => `<w:style w:type="paragraph" w:styleId="s${n}"><w:basedOn w:val="s${n + 1}"/></w:style>`,
  ).join("");
  const styles = `${chain}<w:style w:type="paragraph" w:styleId="s${LONG}"><w:pPr>${list(1)}</w:pPr><w:rPr><w:vanish/></w:rPr></w:style>`;
  const numbering =
    abstract(
      0,
      level(0, "decimal", "%1."),
      level(1, "decimal", "%1".repeat(30_000)),
      level(2, `${"0".repeat(60_000)}1`, "%3"),
    ) + num(1, 0);
  const each = [p('<w:pStyle w:val="s0"/>', r("a")), p(list(1, 1), r("b")), p(list(1, 2), r("c"))].join("");
  const doc = await C.openDocument(docx(each.repeat(LONG), { styles, numbering }), "docx");
  assert.ok(doc.ok);
  const piece = await doc.units(null);
  assert.ok(piece.ok);
  assert.deepEqual(
    piece.units.slice(0, 4).map((u) => [u.lead, u.hidden]),
    [
      ["1.", true],
      ["", false],
      ["", false],
      ["2.", true],
    ],
  );
  assert.deepEqual(
    piece.unread.map((u) => [u.code, u.count]),
    [["list-numbers-unread", 2 * LONG]],
  );
});

test("a numbering part over its limit is stated, with the paragraphs left without a number", async () => {
  const numbering = `${abstract(0, level(0, "decimal", "%1."))}${num(1, 0)}<!--${" ".repeat(readBounds.office.structural_part_bytes.standard)}-->`;
  const { units, unread } = await read(docx(p(list(1), r("a")), { numbering }));
  assert.equal(units[0]?.lead, "");
  assert.deepEqual(
    unread.map((u) => [u.code, u.part, u.detail, u.count, u.misses]),
    [
      ["part-unreadable", "word/numbering.xml", "over-limit", null, []],
      ["list-numbers-unread", "word/document.xml", null, 1, []],
    ],
  );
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

// canon:vkfdk1 — What the envelope adds
test("words hidden among others are in the text, and each paragraph, note or box that holds some is stated at its place", async () => {
  const secret = [r("The bid is "), r("SECRET 5m", "<w:vanish/>"), r(" today")];
  const styles = '<w:style w:type="character" w:styleId="Hide"><w:rPr><w:vanish/></w:rPr></w:style>';
  const box = `<w:r><w:drawing><w:txbxContent>${p("", ...secret)}</w:txbxContent></w:drawing></w:r>`;
  const body =
    p("", ...secret) +
    p("", r("all shown")) +
    p("", r("by a style", '<w:rStyle w:val="Hide"/>'), r(" and not")) +
    p("", r("x"), box);
  const notes = part("footnotes", `<w:footnote w:id="1">${p("", ...secret)}</w:footnote>`);
  const { units, unread } = await read(docx(body, { styles, extra: [{ name: "word/footnotes.xml", data: notes }] }));
  assert.equal(units[0]?.text, "The bid is SECRET 5m today");
  assert.ok(units.every((u) => !u.hidden));
  assert.deepEqual(
    unread.map((u) => [u.code, u.part, u.at?.ref]),
    [
      ["hidden-words-kept", "word/document.xml", "¶1"],
      ["hidden-words-kept", "word/document.xml", "¶3"],
      ["hidden-words-kept", "word/footnotes.xml", "footnote 1"],
      ["hidden-words-kept", "word/document.xml", "¶5"],
    ],
  );
});

test("a picture, a box or a chart is hidden with its shape, its run, the box around it or a deletion", async () => {
  const drawing = (inner: string, own = ""): string =>
    `<w:drawing><wp:inline><wp:docPr id="1" name="d"${own}/>${inner}</wp:inline></w:drawing>`;
  const told = (words: string, own = ""): string => drawing("", ` descr="${words}"${own}`);
  const box = (inner: string): string => `<w:txbxContent>${p("", inner)}</w:txbxContent>`;
  const run = (inner: string, props = ""): string => `<w:r><w:rPr>${props}</w:rPr>${inner}</w:r>`;
  const hide = "<w:vanish/>";
  const chartOf = (id: string): string => drawing(`<c:chart xmlns:c="c" r:id="${id}"/>`);
  const body =
    p("", run(told("shown") + drawing(box(r("shown box"))))) +
    p("", run(told("hidden drawing", ' hidden="1"') + drawing(box(r("in a hidden shape")), ' hidden="true"'))) +
    p("", run(told("hidden run") + drawing(box(r("in a hidden run") + run(told("in its box")))), hide)) +
    p("", `<w:del w:id="1">${run(told("deleted"))}${run(chartOf("rId2"))}</w:del>`) +
    p(
      "",
      '<w:r><w:pict><v:rect style="left:0;visibility:hidden" alt="older"><v:textbox>' +
        box(r("older box")) +
        "</v:textbox></v:rect></w:pict></w:r>",
    ) +
    p("", run(chartOf("rId1"), hide), run(chartOf("rId3")));
  const { units } = await read(
    docx(body, {
      links: [1, 2, 3].map((n): [string, string, string] => [`rId${n}`, "chart", `charts/chart${n}.xml`]),
      extra: [1, 2, 3].map((n) => ({ name: `word/charts/chart${n}.xml`, data: chart })),
    }),
  );
  const [shown, hidden] = [false, true].map((h) =>
    units
      .filter((u) => u.kind !== "body" && u.hidden === h)
      .map((u) => (u.kind === "graphic-text" ? u.place.ref : u.text)),
  );
  assert.deepEqual(shown, ["shown box", "shown", "word/charts/chart3.xml"]);
  assert.deepEqual(hidden, [
    "in a hidden shape",
    "in a hidden run",
    "older box",
    "hidden drawing",
    "hidden run",
    "in its box",
    "deleted",
    "older",
    "word/charts/chart1.xml",
    "word/charts/chart2.xml",
  ]);
});

// ---- pictures, charts and diagrams ----

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a file says of a table is a unit named by the table, apart from its cells", async () => {
  const table = (said: string, words: string): string =>
    `<w:tbl><w:tblPr>${said}</w:tblPr><w:tr><w:tc>${p("", r(words))}</w:tc></w:tr></w:tbl>`;
  const said = '<w:tblCaption w:val="Fees"/><w:tblDescription w:val="What each permit costs"/>';
  const header = part("hdr", table('<w:tblCaption w:val="Seal"/>', "h"));
  const { units } = await read(
    docx(table("", "a") + table(said, "b"), { extra: [{ name: "word/header1.xml", data: header }] }),
  );
  assert.deepEqual(
    units.filter((u) => u.kind === "picture-text").map((u) => [u.place.ref, u.text, u.anchor?.ref ?? null]),
    [
      ["table 1 (description)", "Seal", null],
      ["table 2 (description)", "Fees\nWhat each permit costs", "table 2"],
    ],
  );
});

test("equal words of a diagram are each given, and a title kept twice is given once", async () => {
  const { units } = await read(
    docx(p("", r("a")), {
      extra: [{ name: "word/diagrams/data1.xml", data: diagram("Director", "Vacant", "Vacant", "Clerk") }],
    }),
  );
  assert.equal(units.at(-1)?.text, "Director\nVacant\nVacant\nClerk");
});

// canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
test("dates among a chart's figures are given as dates, by the form the chart states for all of them or for one", async () => {
  const points = (code: string, ...of: readonly string[]): string =>
    `<c:numRef><c:numCache><c:formatCode>${code}</c:formatCode>${of.join("")}</c:numCache></c:numRef>`;
  const pt = (n: number, value: string, own = ""): string => `<c:pt idx="${n}"${own}><c:v>${value}</c:v></c:pt>`;
  const of = (more: string): string =>
    `<c:chartSpace xmlns:c="c">${more}<c:chart><c:ser><c:cat>${points("m/d/yyyy", pt(0, "45292"), pt(1, "45292.5"), pt(2, "x"), pt(3, "7", ' formatCode="0"'))}</c:cat><c:val>${points("0.0%", pt(0, "0.123"))}</c:val></c:ser></c:chart></c:chartSpace>`;
  const { units } = await read(
    docx(p("", r("a")), {
      extra: [
        { name: "word/charts/chart1.xml", data: of("") },
        { name: "word/charts/chart2.xml", data: of('<c:date1904 val="1"/>') },
      ],
    }),
  );
  assert.deepEqual(
    units.slice(1).map((u) => u.text.split("\n")),
    [
      ["2024-01-01\t0.123", "2024-01-01T12:00:00", "x", "7"],
      ["2028-01-02\t0.123", "2028-01-02T12:00:00", "x", "7"],
    ],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a symbol font's characters written among the words stay there and are counted with those named apart", async () => {
  const { units, unread } = await read(
    docx(p("", r("\uf0fe yes \uf0a8 no"), '<w:r><w:sym w:font="Wingdings" w:char="F0FE"/></w:r>')),
  );
  assert.equal(units[0]?.text, "\uf0fe yes \uf0a8 no");
  assert.deepEqual(
    unread.map((u) => [u.code, u.count]),
    [["symbols-unread", 3]],
  );
});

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
  assert.deepEqual(
    unread.filter((u) => u.code === "picture-unread").map((u) => u.at?.ref),
    ["¶1", "¶2", "¶3", "word/header1.xml"],
  );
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

// canon:vkfdk1 — What the envelope adds
test("text boxes in one another cost their number, and are all hidden with the outermost", async () => {
  const many = 40_000;
  const opens = (props: string): string => `<w:p><w:r><w:rPr>${props}</w:rPr><w:pict><w:txbxContent>`;
  const closes = `${p("", r("words"))}</w:txbxContent></w:pict></w:r></w:p>`;
  const nested = opens("<w:vanish/>") + opens("").repeat(many - 1) + closes.repeat(many);
  const beside = (opens("<w:vanish/>") + closes).repeat(many);
  // Each asked anew of all around it took thirty times as long as the same side by side.
  const least = await spent(() => hidesAll(beside));
  const took = await spent(() => hidesAll(nested));

  assert.ok(took < 5 * least + 500_000, `${took} beside ${least}`);

  async function hidesAll(body: string): Promise<void> {
    const { units } = await whole(docx(body), "docx");
    assert.equal(units.filter((u) => u.kind === "text-box" && u.hidden && u.text === "words").length, many);
  }
});
