// The numbers the lists and headings of OpenDocument texts and decks are shown with. What is expected here is what
// LibreOffice 24.2 showed of the same files.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type * as C from "../contract.ts";
import { odf, readOdf, stylesXml, unread } from "./support/odf.ts";

const level = (n: number, format: string, more = "", suffix = "."): string =>
  `<text:list-level-style-number text:level="${n}" style:num-format="${format}" style:num-suffix="${suffix}" ${more}/>`;
const style = (name: string, ...levels: readonly string[]): string =>
  `<text:list-style style:name="${name}">${levels.join("")}</text:list-style>`;
const BOTH = 'text:display-levels="2"';
const STYLES = [
  style("L", level(1, "1"), level(2, "a", "", ")"), level(3, "1", 'text:display-levels="3"')),
  style("M", level(1, "I"), level(2, "1", BOTH)),
  style("S", level(1, "1", 'text:start-value="5"'), level(2, "a", `text:start-value="3" ${BOTH}`)),
  style("A", level(1, "a", 'text:start-value="26"')),
  style("Y", level(1, "a", 'text:start-value="26" style:num-letter-sync="true"')),
  style(
    "F",
    level(1, "1", 'style:num-prefix="Art. "', ":"),
    level(2, "1", `loext:num-list-format="(%1%-%2%)" ${BOTH}`),
  ),
  '<style:style style:name="Bare" style:family="paragraph" style:list-style-name=""/>',
  '<style:style style:name="Kid" style:family="paragraph" style:parent-style-name="Bare"/>',
].join("");
const OUTLINE = stylesXml("").replace(
  "<office:master-styles>",
  `<office:styles><text:outline-style style:name="Outline">${level(1, "1")}${level(2, "a", BOTH, "")}${level(3, "")}</text:outline-style></office:styles><office:master-styles>`.replaceAll(
    "list-level-style-number",
    "outline-level-style",
  ),
);

const p = (words: string): string => `<text:p>${words}</text:p>`;
const h = (n: number, words: string, more = ""): string =>
  `<text:h text:outline-level="${n}" ${more}>${words}</text:h>`;
const item = (inner: string, more = ""): string => `<text:list-item ${more}>${inner}</text:list-item>`;
const items = (...inner: readonly string[]): string => inner.map((one) => item(one)).join("");
const list = (name: string, inner: string, more = ""): string =>
  `<text:list text:style-name="${name}" ${more}>${inner}</text:list>`;
const within = (inner: string, more = ""): string => `<text:list ${more}>${inner}</text:list>`;
const ON = 'text:continue-numbering="true"';
/** A paragraph numbered by itself. */
const alone = (name: string, level: number, inner: string, more = ""): string =>
  `<text:numbered-paragraph text:style-name="${name}" text:level="${level}" ${more}>${inner}</text:numbered-paragraph>`;
const Q = 'text:list-id="q"';

/** Each paragraph of the body with its number before it. */
const shown = ({ units }: C.UnitsPiece): string =>
  units
    .filter((u) => u.place.kind === "doc-para")
    .map((u) => `${u.lead} ${u.text}`.trim())
    .join("|");
/** Each paragraph of a unit that has a number, with it. */
const numbered = (u: C.Unit | undefined): string =>
  (u?.numbers ?? []).map(({ at, number }) => `${number} ${u?.text.slice(at).split("\n", 1)[0]}`).join("|");

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a paragraph in a text's list, and a heading, has the number the text is shown with, and its words are as they were", async () => {
  const cases: readonly (readonly [string, string])[] = [
    [
      list("L", items(p("one"), p("two") + within(items(p("x"), p("y") + within(items(p("z"))))), p("three"))),
      "1. one|2. two|a) x|b) y|2.b.1. z|3. three",
    ],
    [list("L", items(p("one"))) + p("mid") + list("L", items(p("new"))), "1. one|mid|1. new"],
    [list("L", items(p("one"))) + p("mid") + list("L", items(p("on")), ON), "1. one|mid|2. on"],
    [list("L", items(p("one"))) + list("M", items(p("other")), ON), "1. one|I. other"],
    [
      list("L", items(p("one") + within(items(p("x")))), 'xml:id="a"') +
        list("M", items(p("other"))) +
        list("L", items(within(items(p("y")))), 'text:continue-list="a" xml:id="b"') +
        list("L", items(p("two")), 'text:continue-list="b"'),
      "1. one|a) x|I. other|b) y|2. two",
    ],
    [list("L", items(within(items(p("x"))), p("then"), within(items(p("y"))), p("last"))), "a) x|2. then|a) y|3. last"],
    [
      list(
        "L",
        items(p("one") + within(items(p("x"))) + p("more") + within(items(p("y"))) + within(items(p("z")), ON)),
      ),
      "1. one|a) x|more|a) y|b) z",
    ],
    [list("L", item(p("one")) + item(p("nine"), 'text:start-value="9"') + items(p("next"))), "1. one|9. nine|10. next"],
    [list("S", items(p("five") + within(items(p("x"), p("y"))), p("six"))), "5. five|5.c. x|5.d. y|6. six"],
    [
      list("L", `<text:list-header>${p("head")}</text:list-header>${items(p("one"), p(""), p("three"))}`),
      "head|1. one|3. three",
    ],
    [
      list("A", items(p("z"), p("a"), p("b"))) + list("Y", items(p("z"), p("a"), p("b"))),
      "z. z|aa. a|ab. b|z. z|aa. a|bb. b",
    ],
    [list("F", items(p("one") + within(items(p("x"), p("y"))))), "Art. 1: one|(1-1) x|(1-2) y"],
    [list("L", items(p("one") + list("M", items(p("x"))))), "1. one|I.1. x"],
    [
      `<table:table>${[list("L", items(p("x"))), list("L", items(p("y")), ON)].map((c) => `<table:table-row><table:table-cell>${c}</table:table-cell></table:table-row>`).join("")}</table:table>`,
      "1. x|2. y",
    ],
    [
      h(1, "One") + h(2, "Sub") + p("words") + h(2, "Sub") + h(3, "None") + h(1, "Two") + h(2, "Sub"),
      "1. One|1.a Sub|words|1.b Sub|None|2. Two|2.a Sub",
    ],
    [h(2, "Sub") + h(1, "Two") + h(1, "") + h(1, "Four"), "1.a Sub|2. Two|4. Four"],
    [
      h(1, "One") +
        h(1, "Five", 'text:restart-numbering="true" text:start-value="5"') +
        h(1, "Six", 'text:start-value="9"'),
      "1. One|5. Five|6. Six",
    ],
    [
      h(1, "One") + h(1, "Bare", 'text:style-name="Bare"') + h(1, "Kid", 'text:style-name="Kid"') + h(1, "Two"),
      "1. One|Bare|Kid|2. Two",
    ],
    [h(1, "One") + list("L", items(h(1, "Listed"))) + list("Outline", items(h(2, "Sub"))), "1. One|1. Listed|1.a Sub"],
  ];
  const extra = [{ name: "styles.xml", data: OUTLINE }];
  for (const [body, wanted] of cases) {
    const { piece } = await readOdf("odt", odf("odt", body, { styles: STYLES, extra }));
    assert.equal(shown(piece), wanted);
    assert.deepEqual(piece.unread, [], wanted);
  }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a level that no paragraph shows, and one that begins under a paragraph with no number, count as the program counts them", async () => {
  const from = (n: number): string => `text:start-value="${n}" text:display-levels="LEVEL"`;
  const starts = (name: string, ...at: readonly number[]): string =>
    style(name, ...at.map((n, k) => level(k + 1, "1", from(n).replace("LEVEL", String(k + 1)))));
  const styles = [starts("L", 1, 1, 1), starts("M", 3, 4, 2), starts("K", 5, 2, 6)].join("");
  const inner = (name: string): string => items(list(name, items(p("in"))), p("then"));
  const cases: readonly (readonly [string, string])[] = [
    // The level above is the outer list's, whichever style begins elsewhere.
    [list("M", inner("L")), "3.1. in|4. then"],
    [list("L", inner("M")), "1.4. in|2. then"],
    [list("M", items(within(items(list("L", items(p("in"))))), p("then"))), "3.4.1. in|4. then"],
    // Only the first list of a style is in the style itself; a later one is in that of its first paragraph.
    [list("M", items(p("first"))) + list("M", inner("K")), "3. first|5.2. in|6. then"],
    // A level under a paragraph begins where that one's style says.
    [
      list("M", items(p("m")), 'xml:id="z"') +
        list("K", items(list("L", items(within(items(p("in")))))), 'text:continue-list="z"'),
      "3. m|3.4.1. in",
    ],
    [
      list(
        "L",
        items(p("a") + within(items(p("b"), p("c") + within(items(p("d"))))) + p("more")) +
          items(within(items(within(items(p("e"))), p("f")))),
      ),
      "1. a|1.1. b|1.2. c|1.2.1. d|more|1.2.1. e|1.3. f",
    ],
    // A second list of an item begins again, unless its first paragraph is a header beside the first list.
    [
      list(
        "L",
        items(
          p("a") +
            within(items(p("b"))) +
            within(items(p("c"))) +
            within(`<text:list-header>${p("head")}</text:list-header>${items(p("d"))}`),
        ),
      ),
      "1. a|1.1. b|1.1. c|head|1.2. d",
    ],
  ];
  for (const [body, wanted] of cases) {
    const { piece } = await readOdf("odt", odf("odt", body, { styles }));
    assert.equal(shown(piece), wanted);
    assert.deepEqual(piece.unread, [], wanted);
  }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a paragraph numbered by itself counts with those of its list, or with the last at its level where it names none", async () => {
  const cases: readonly (readonly [string, string])[] = [
    [
      alone("L", 1, p("a"), Q) +
        alone("L", 2, p("b"), Q) +
        p("mid") +
        alone("L", 2, p("c"), Q) +
        alone("L", 1, p("d"), Q),
      "1. a|a) b|mid|b) c|2. d",
    ],
    [
      alone("L", 1, p("a"), Q) +
        list("L", items(p("x"))) +
        alone("L", 1, p("b"), Q) +
        alone("L", 1, p("r"), 'text:list-id="r"') +
        alone("L", 1, p("c"), `${Q} text:start-value="7"`) +
        alone("L", 1, h(2, "d"), Q),
      "1. a|1. x|2. b|1. r|7. c|8. d",
    ],
    [
      alone("L", 1, p("a"), Q) +
        alone("L", 1, p("b")) +
        alone("M", 1, p("c")) +
        alone("L", 1, p("d")) +
        alone("L", 1, p("e"), Q),
      "1. a|2. b|I. c|1. d|3. e",
    ],
  ];
  for (const [body, wanted] of cases) {
    const { piece } = await readOdf("odt", odf("odt", body, { styles: STYLES }));
    assert.equal(shown(piece), wanted);
    assert.deepEqual(piece.unread, [], wanted);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a paragraph numbered by itself in a style the file does not hold is stated", async () => {
  const body = alone("L", 1, p("a"), Q) + alone("Gone", 1, p("b"), Q) + alone("L", 1, p("c"), Q);
  const { piece } = await readOdf("odt", odf("odt", body, { styles: STYLES }));
  assert.equal(shown(piece), "1. a|b|3. c");
  assert.deepEqual(piece.unread, [unread("list-numbers-unread", { textLost: false, count: 1 })]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a list said to go on from one the file does not hold has no number that can be told, and says so", async () => {
  const body =
    list("L", items(p("one"), p("two")), 'text:continue-list="gone"') + list("L", item(p("x"), 'text:start-value="0"'));
  const { piece } = await readOdf("odt", odf("odt", body, { styles: STYLES }));
  assert.equal(shown(piece), "one|two|0. x");
  assert.deepEqual(piece.unread, [unread("list-numbers-unread", { textLost: false, count: 2 })]);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a note, a header and a box of several paragraphs keep the numbers of each beside their words", async () => {
  const lines = p("Of these") + list("L", items(p("one"), p("two")));
  const note = `<text:note text:note-class="footnote"><text:note-body>${lines}</text:note-body></text:note>`;
  const box = `<draw:frame><draw:text-box>${lines}</draw:text-box></draw:frame>`;
  const master = `<style:master-page style:name="S"><style:header>${p("")}${lines}</style:header></style:master-page>`;
  const styled = stylesXml(master).replace(
    "<office:master-styles>",
    `<office:styles>${STYLES}</office:styles><office:master-styles>`,
  );
  const body = list("L", items(p(`before${note}`), p(`after${box}`)));
  const { piece } = await readOdf(
    "odt",
    odf("odt", body, { styles: STYLES, extra: [{ name: "styles.xml", data: styled }] }),
  );
  assert.equal(shown(piece), "1. before|2. after");
  for (const kind of ["footnote", "header", "text-box"]) {
    const unit = piece.units.find((u) => u.kind === kind);
    assert.equal(unit?.text, "Of these\none\ntwo", kind);
    assert.equal(numbered(unit), "1. one|2. two", kind);
  }
});

test("a deck's lists are counted by the paragraphs of a shape, as the program that shows them does", async () => {
  const cases: readonly (readonly [string, string])[] = [
    [
      list("L", items(p("one"), p("two") + within(items(p("x"), p("y"))), p("three"))),
      "1. one|2. two|a) x|b) y|3. three",
    ],
    [list("L", items(p("one"))) + p("mid") + list("L", items(p("two"))), "1. one|2. two"],
    [
      list("L", items(p("one") + within(items(p("x"))))) +
        list("L", items(within(items(p("y"))))) +
        list("L", items(p("two"))),
      "1. one|a) x|b) y|2. two",
    ],
    [
      list("L", items(p("one"))) + list("M", items(p("other"))) + list("L", items(p("again"))),
      "1. one|I. other|1. again",
    ],
    [list("M", items(p("one") + within(items(p("x"))))), "I. one|1. x"],
    [
      list("L", item(p("one")) + item(p("seven"), 'text:start-value="7"') + items(p("eight"))),
      "1. one|7. seven|8. eight",
    ],
    // The start an item states is counted from its style's, which is 5.
    [
      list("S", item(p("x")) + item(p("y"), 'text:start-value="8"') + items(p("z"))) +
        list("L", items(p("on"))) +
        list("S", items(p("anew"))),
      "5. x|12. y|13. z|14. on|5. anew",
    ],
    [alone("L", 1, p("a"), Q) + alone("L", 2, p("b"), Q) + alone("L", 1, p("c"), Q), "1. a|a) b|2. c"],
  ];
  const page = (inner: string): string =>
    `<draw:page><draw:frame><draw:text-box>${inner}</draw:text-box></draw:frame></draw:page>`;
  const { piece } = await readOdf("odp", odf("odp", cases.map(([body]) => page(body)).join(""), { styles: STYLES }));
  assert.deepEqual(
    piece.units.map(numbered),
    cases.map(([, wanted]) => wanted),
  );
  assert.deepEqual(piece.unread, []);
});

test("a long unit's numbers go with the run their paragraphs begin in", async () => {
  const long = "word ".repeat(readBounds.reading.unit_chars.standard / 5).trimEnd();
  const body = `<draw:page><draw:frame><draw:text-box>${list("L", items(p("short"), p(long), p("last")))}</draw:text-box></draw:frame></draw:page>`;
  const { piece } = await readOdf("odp", odf("odp", body, { styles: STYLES }));
  assert.equal(piece.units.length, 2);
  assert.deepEqual(
    piece.units.map((u) => (u.numbers ?? []).map(({ at, number }) => `${number} ${u.text.slice(at, at + 5).trim()}`)),
    [["1. short", "2. word"], ["3. last"]],
  );
});
