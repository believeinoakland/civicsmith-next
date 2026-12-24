// Files of Word for DOS read through the contract, made here byte by byte. LibreOffice was asked by hand what it reads
// of them.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";
import { readWithin } from "./support/small-heap.ts";
import { open, read } from "./support/texts.ts";
import { type DosFile, dos, HIDDEN, head, INSERTED, MARK, p, STRUCK, styled, summaryOf } from "./support/word-dos.ts";

const line = (u: C.Unit): string => `${u.kind} ${u.place.ref}: ${u.text}`;
const linesOf = async (bytes: Uint8Array): Promise<string[]> => (await read(bytes, "doc")).units.map(line);
const unreadOf = async (bytes: Uint8Array): Promise<string[]> => [
  ...new Set((await read(bytes, "doc")).pieces.flatMap((x) => x.unread.map((u) => u.code))),
];
const body = (...paragraphs: DosFile["body"]): Uint8Array => dos({ body: paragraphs });
const patched = (bytes: Uint8Array, at: number, ...by: number[]): Uint8Array => {
  const out = bytes.slice();
  out.set(by, at);
  return out;
};
const word = (bytes: Uint8Array, at: number): number => (bytes[at] ?? 0) | ((bytes[at + 1] ?? 0) << 8);

const WHOLE: DosFile = {
  body: [
    head(0, "The city clerk"),
    head(0, "Second line"),
    styled(88, "Budget"),
    p("Plain ", ["\x05", MARK], " and ", ["\x04", MARK], " words."),
    head(1, "Page ", ["\x01", MARK]),
    { ...p("Ends a section"), end: "\f" },
    p("Added ", ["new", INSERTED], " and ", ["struck", STRUCK], "."),
    p(["All hidden", HIDDEN]),
    p("Shown, ", ["not shown", HIDDEN]),
    { runs: ["Changed by hand"], record: [0, 0, 89] },
  ],
  notes: [styled(39, "The ", ["footnote", STRUCK], "."), { ...styled(87, "The remark."), end: "\r\n" }],
  sections: true,
  summary: summaryOf(["A title", "Ana", "Op", "", "", "3"], ["05/06/91", "7/4/92"]),
};

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a Word for DOS file is read whole, its headers and notes out of the body", async () => {
  const bytes = dos(WHOLE);
  assert.deepEqual(await C.detectFormat(bytes, null), {
    ok: true,
    format: "doc",
    variant: null,
    by: "signature",
    declared: "none",
  });
  const { units, totals, pieces } = await read(bytes, "doc");
  assert.deepEqual(units.map(line), [
    "heading ¶1: Budget",
    "body ¶2: Plain  and  words.",
    "body ¶3: Ends a section",
    "body ¶4: Added new and struck.",
    "body ¶5: All hidden",
    "body ¶6: Shown, not shown",
    "heading ¶7: Changed by hand",
    "footnote footnote 1: The footnote.",
    "header header 1: The city clerk\nSecond line",
    "footer footer 1: Page ",
    "comment comment 1: The remark.",
  ]);
  assert.equal(totals.paragraphs, 7);
  assert.deepEqual(
    units.map((u) => u.level).filter((level) => level !== null),
    [1, 2],
  );
  assert.deepEqual(
    units.filter((u) => u.hidden).map((u) => u.place.ref),
    ["¶5"],
  );
  assert.deepEqual(
    units.filter((u) => u.anchor !== null).map((u) => `${u.place.ref} ${u.anchor?.ref}`),
    ["footnote 1 ¶2", "header 1 ¶1", "footer 1 ¶3", "comment 1 ¶2"],
  );
  assert.deepEqual(
    pieces.flatMap((x) => x.unread).map((u) => [u.code, u.at?.ref]),
    [
      ["hidden-words-kept", "¶6"],
      ["deleted-words-untold", "¶4"],
      ["hidden-words-untold", undefined],
      ["deleted-words-untold", "footnote 1"],
    ],
  );

  const doc = await open(bytes, "doc");
  assert.equal(doc.head.title, "A title");
  assert.deepEqual(doc.head.encoding, { encoding: "ibm850", assumed: false, replaced: 0, disagree: null });
  const structure = await doc.structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  assert.deepEqual(structure.properties, {
    title: "A title",
    creator: "Ana",
    lastModifiedBy: null,
    created: null,
    modified: null,
    revision: "3",
  });
  assert.deepEqual(
    structure.envelope.map((e) => [e.item, e.at?.ref, e.text]),
    [
      ["tracked-change", "¶4", "new"],
      ["comment", "¶2", "The remark."],
    ],
  );
  assert.deepEqual([structure.images, structure.unread], [[], []]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a code is what it is known to be, and else U+FFFD", async () => {
  const marks = p("a\tb\x0bc\x0ed\x0fe\x1ff\x06g\x01h\x0ci\rj\nk", ["\x02\x03\x07\x08\x09\x06(", MARK], "l");
  const bytes = body(marks);
  assert.deepEqual(await linesOf(bytes), ["body ¶1: a\tb\nc\nd—ef\ufffdg\ufffdh\ni\nj\nk\ufffd\ufffdl"]);
  assert.deepEqual(await unreadOf(bytes), ["part-partly-decoded", "hidden-words-untold"]);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the code page is the file's, and assumed where it states none", async () => {
  // The byte is ø in one, ¢ in the other.
  for (const [codePage, text, encoding, assumed] of [
    [0, "¢", "ibm437", true],
    [437, "¢", "ibm437", false],
    [850, "ø", "ibm850", false],
    [932, "\u611b", "shift_jis", false],
  ] as const) {
    const bytes = dos({ body: [p(codePage === 932 ? "\x88\xa4" : "\x9b")], codePage });
    const { units } = await read(bytes, "doc");
    assert.deepEqual([units[0]?.text], [text]);
    const { head: told } = await open(bytes, "doc");
    assert.deepEqual([told.encoding?.encoding, told.encoding?.assumed], [encoding, assumed]);
  }
  // A page no DOS has is damage, and each word is given once.
  for (const codePage of [1200, 1201, 54936, 65001]) {
    const bytes = dos({ body: [p("\x9b and \xc3\xa9 people of the city")], codePage });
    assert.deepEqual(await linesOf(bytes), ["body ¶1: ¢ and ├⌐ people of the city"]);
    assert.ok((await unreadOf(bytes)).includes("part-malformed"));
    assert.equal((await open(bytes, "doc")).head.encoding?.assumed, true);
  }
});

test("a summary never written, and bookmarks, are stated", async () => {
  const garbage = dos({ body: [p("x")], summary: [0xf6, 0xf6, ...new Array<number>(40).fill(0xf6)] });
  assert.deepEqual(await unreadOf(garbage), ["properties-unread", "hidden-words-untold"]);
  assert.deepEqual(await unreadOf(dos({ body: [p("x")], bookmarks: [1, 0, 1, 0] })), [
    "part-not-opened",
    "hidden-words-untold",
  ]);
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("Write's files and those of a fast save, or of no Word known, are not read as Word for DOS", async () => {
  const good = body(p("Words"));
  const write = patched(good, 96, 7);
  const told = await C.detectFormat(write, null);
  assert.ok(!told.ok || told.format === null, JSON.stringify(told));
  assert.equal((await C.openDocument(write, "doc")).ok, false);
  for (const bytes of [
    dos({ body: [p("Words")], flags: 2 }),
    dos({ body: [p("Words")], version: 3 }),
    dos({ body: [p("Words")], version: 8 }),
  ])
    assert.deepEqual(await C.openDocument(bytes, "doc"), { ok: false, code: "format-differs", detail: "legacy-word" });
  for (const version of [0, 4, 9])
    assert.deepEqual(await linesOf(dos({ body: [p("Words")], version })), ["body ¶1: Words"]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:8ghvb1 — Undetermined is a first-class answer
test("damage is stated, and what words there are are read", async () => {
  const good = dos(WHOLE);
  const all = await linesOf(good);
  const [paragraphs, notes, sections] = [18, 20, 24].map((at) => 128 * word(good, at)) as [number, number, number];
  const damaged: [string, Uint8Array][] = [
    ["paragraph pages past the end", patched(good, 18, 0xff, 0xff)],
    ["a page that goes back", patched(good, paragraphs + 4, 1, 0, 0, 0)],
    ["too many entries", patched(good, paragraphs + 127, 0xff)],
    ["no entries", patched(good, paragraphs + 127, 0)],
    ["a record past its page", patched(good, paragraphs + 8, 0x7a, 0)],
    ["notes past the end", patched(good, 20, 0xff, 0xff)],
    ["more notes than the file has room for", patched(good, notes, 0xff, 0xff)],
    ["a note before the last", patched(good, notes + 4 + 8 + 4, 1, 0, 0, 0)],
    ["a note's mark past the text", patched(good, notes + 4, 0xff, 0xff, 0xff, 0xff)],
    ["sections that go back", patched(good, sections + 4 + 10, 1, 0, 0, 0)],
    ["a page that begins after its text", patched(good, paragraphs - 128, 200)],
  ];
  for (const [what, bytes] of damaged) {
    const { units, pieces } = await read(bytes, "doc");
    const codes = pieces.flatMap((x) => x.unread.map((u) => u.code));
    assert.ok(codes.includes("part-malformed"), `${what}: ${codes}`);
    const text = units.map((u) => u.text).join("\n");
    for (const one of all.flatMap((l) => l.slice(l.indexOf(": ") + 2).split("\n")))
      assert.ok(text.includes(one), `${what}: ${one} is not in ${JSON.stringify(text)}`);
  }
  for (const size of [0, 5, 100, 128, 200, 400, paragraphs + 60, good.length - 200]) {
    const doc = await C.openDocument(good.slice(0, size), "doc");
    if (!doc.ok) continue;
    const piece = await doc.units(null);
    assert.ok(piece.ok && piece.unread.length > 0, `cut to ${size}`);
  }
  // Where the text ends can't be told: before it begins, or among or past the pages that stand after it.
  for (const bytes of [
    patched(good, 14, 5, 0, 0, 0),
    patched(good, 14, 0xff, 0xff, 0xff, 0xff),
    patched(good, 18, 1, 0),
  ]) {
    const refused = await C.openDocument(bytes, "doc");
    assert.ok(!refused.ok && refused.code === "part-malformed", JSON.stringify(refused));
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("100,000 paragraphs, a tenth of them headers, are read in a small heap", async () => {
  const COUNT = 100_000;
  const [plain, above] = [p("The clerk read"), head(0, "Above")];
  const bytes = dos({ body: Array.from({ length: COUNT }, (_, n) => (n % 10 === 0 ? above : plain)) });
  const came = await readWithin(128, { bytes, format: "doc" });
  assert.ok("units" in came, JSON.stringify(came));
  assert.deepEqual(
    [came.units, came.chars, came.unread.map((u) => u.code)],
    [COUNT, (COUNT / 10) * (9 * 14 + 5), ["hidden-words-untold"]],
  );
});
