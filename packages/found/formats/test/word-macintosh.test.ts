// Files of Word 1, 3, 4 and 5 for the Macintosh read through the contract, made here byte by byte. LibreOffice was asked
// by hand what it reads of them.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as C from "../contract.ts";
import { readWithin } from "./support/small-heap.ts";
import { open, read } from "./support/texts.ts";
import { b32, first, HIDDEN, head, inFont, type MacFile, mac, p, row, styled } from "./support/word-macintosh.ts";

const line = (u: C.Unit): string => `${u.kind} ${u.place.ref}: ${u.text}`;
const linesOf = async (bytes: Uint8Array): Promise<string[]> => (await read(bytes, "doc")).units.map(line);
const unreadOf = async (bytes: Uint8Array): Promise<string[]> =>
  (await read(bytes, "doc")).pieces.flatMap((x) =>
    x.unread.map((u) => [u.code, u.at?.ref, u.count].filter((one) => one != null).join(" ")),
  );
const patched = (bytes: Uint8Array, at: number, ...by: number[]): Uint8Array => {
  const out = bytes.slice();
  out.set(by, at);
  return out;
};
const VERSIONS = [3, 4, 5] as const;
const EDGES = [0, 1000, 2000, 3000];
/** The mark of a picture, whose record's last bytes say where it is. */
const PICTURE = ["\x01", [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 0]] as const;

const whole = (version: MacFile["version"]): MacFile => ({
  version,
  styles: [
    { code: 0, basedOn: 0 },
    { code: -2, basedOn: 0 },
    { code: -3, basedOn: 0 },
    { code: 1, name: "Secret", basedOn: 0, run: HIDDEN },
    { code: 2, name: "My section", basedOn: -3 },
  ],
  body: [
    styled(-2, "Bridge report"),
    styled(2, "Scope"),
    p("Caf\x8e\x05 on page \x02, \x03 at \x04."),
    p("Some ", ["hidden", HIDDEN], " words"),
    styled(1, "All hidden"),
    styled(1, "Hidden but ", ["this", HIDDEN]),
    ...row(EDGES, [0x8000, 0x4000, 0], "a1", "", "c1"),
    ...row(EDGES, [0, 0, 0], "a2", "b2", "c2"),
    { ...p("See ", PICTURE, "(x)"), end: "\f" },
    p("Last"),
  ],
  notes: [p("\x05 The note")],
  headers: [p("Top"), p("Bottom"), p("Bottom of the second")],
  kinds: [0b1010, 0b1000],
});

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a file of Word 3, 4 or 5 is read whole: headings, tables, notes, headers and hidden words", async () => {
  for (const version of VERSIONS) {
    const bytes = mac(whole(version));
    const { units } = await read(bytes, "doc");
    assert.deepEqual(units.map(line), [
      "heading ¶1: Bridge report",
      "heading ¶2: Scope",
      "body ¶3: Café on page ,  at .",
      "body ¶4: Some hidden words",
      "body ¶5: All hidden",
      "body ¶6: Hidden but this",
      "table-cell ¶7: a1",
      "table-cell ¶9: c1",
      "table-cell ¶10: a2",
      "table-cell ¶11: b2",
      "table-cell ¶12: c2",
      "body ¶13: See (x)",
      "body ¶14: Last",
      "footnote footnote 1:  The note",
      "header section 1 header: Top",
      "footer section 1 footer: Bottom",
      "footer section 2 footer: Bottom of the second",
    ]);
    assert.deepEqual(
      units.flatMap((u) => (u.hidden ? [u.place.ref] : [])),
      ["¶5"],
    );
    assert.deepEqual(
      units.slice(0, 2).map((u) => u.level),
      [1, 2],
    );
    assert.equal(units.find((u) => u.kind === "footnote")?.anchor?.ref, "¶3");
    assert.deepEqual(await unreadOf(bytes), ["picture-unread ¶13", "hidden-words-kept ¶4", "hidden-words-kept ¶6"]);
    const doc = await open(bytes, "doc");
    assert.deepEqual(doc.head.encoding, { encoding: "macintosh", assumed: true, replaced: 0, disagree: null });
    const structure = await doc.structure();
    assert.ok(structure.ok);
    assert.deepEqual(
      structure.tables?.map(({ rows, columns }) => [rows, columns]),
      [[2, 3]],
    );
    assert.equal(structure.images, null);
  }
});

test("headers no bits tell of are a header and a footer for each section, or else unnamed and stated", async () => {
  const file: MacFile = { ...whole(4), kinds: [0, 0], headers: [p("A"), p("B"), p("C"), p("D")] };
  const headersOf = async (f: MacFile): Promise<string[]> =>
    (await linesOf(mac(f))).filter((l) => /^(header|footer)/.test(l));
  assert.deepEqual(await headersOf(file), [
    "header section 1 header: A",
    "header section 2 header: C",
    "footer section 1 footer: B",
    "footer section 2 footer: D",
  ]);
  const odd = { ...file, headers: [p("A"), p("B"), p("C")] };
  assert.deepEqual(await headersOf(odd), ["header headers: A", "header headers #2: B", "header headers #3: C"]);
  assert.ok((await unreadOf(mac(odd))).includes("part-malformed"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a file of the first Word is read whole, and which of its words are hidden is said to be untold", async () => {
  const bytes = first(
    [
      head(0, "Top"),
      p("Caf\x8e\x05 here"),
      { ...p("Ends a section\x05"), end: "\f" },
      head(1, "Bottom"),
      p("Shown \x01 (x)\x02"),
      ...Array.from({ length: 200 }, () => p("Many words")),
    ],
    [p("\x05 The note"), p("A second")],
  );
  const lines = await linesOf(bytes);
  assert.deepEqual(
    [...lines.slice(0, 3), ...lines.slice(203)],
    [
      "body ¶1: Café here",
      "body ¶2: Ends a section",
      "body ¶3: Shown  (x)\ufffd",
      "footnote footnote 1:  The note",
      "footnote footnote 2: A second",
      "header header 1: Top",
      "footer footer 1: Bottom",
    ],
  );
  assert.deepEqual(await unreadOf(bytes), ["picture-unread ¶3", "hidden-words-untold"]);
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a fast save is read by its pieces, and what they leave out is not shown", async () => {
  for (const version of VERSIONS) {
    const file: MacFile = {
      version,
      body: [p("one gone two"), p("three"), p("head")],
      styles: [{ code: 0 }, { code: -2 }],
      // The second piece's list hides its words; the third names a paragraph's style by itself.
      pieces: [
        [13, 6, 0x8000],
        [0, 4],
        [9, 4],
        [19, 5, 0x02fe],
      ],
      lists: [[0x43, 1]],
      flags: 0x2000,
    };
    const { units } = await read(mac(file), "doc");
    assert.deepEqual(
      units.map((u) => [line(u), u.hidden]),
      [
        ["body ¶1: three", true],
        ["body ¶2: one two", false],
        ["heading ¶3: head", false],
      ],
    );
    assert.deepEqual(await unreadOf(mac(file)), []);
    // Styles made others by a table, and a heading made deeper, in forms no description gives.
    for (const list of [
      [3, 3, 1, 1, 2],
      [4, 1],
    ])
      assert.deepEqual(await unreadOf(mac({ ...file, lists: [list] })), ["styles-untold"]);
  }
  const lost = await C.openDocument(mac({ version: 5, body: [p("one gone two")], flags: 0x2000 }), "doc");
  assert.ok(!lost.ok && lost.code === "part-malformed", JSON.stringify(lost));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words struck out, which may be deleted ones, are given as text and stated", async () => {
  for (const version of VERSIONS) {
    const bytes = mac({ version, body: [p("shown"), p("kept ", ["struck", [0x20]])] });
    assert.deepEqual(await linesOf(bytes), ["body ¶1: shown", "body ¶2: kept struck"]);
    assert.deepEqual(await unreadOf(bytes), ["deleted-words-untold ¶2"]);
  }
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a font sets its own code page or symbols, by its number and by its name in Word 5, and a mark none knows is U+FFFD", async () => {
  const body = [
    p(
      ["\x82\xa0", inFont(16384)],
      " ",
      ["\x8e", inFont(500)],
      " ",
      ["\x8ea", inFont(16384 + 5 * 512)],
      "\x08\x0e\x1f\x1e\x11",
    ),
    p("a ", ["bc", inFont(23)]),
  ];
  const fonts = { 500: "Geneva CY", 23: "Garamond" };
  assert.deepEqual(await linesOf(mac({ version: 5, body, fonts })), [
    "body ¶1: あ О \ufffda\ufffd\ufffd-⌘",
    "body ¶2: a bc",
  ]);
  const of4 = mac({ version: 4, body, fonts });
  assert.deepEqual(await linesOf(of4), ["body ¶1: あ é \ufffda\ufffd\ufffd-⌘", "body ¶2: a "]);
  assert.ok((await unreadOf(of4)).includes("symbols-unread 2"));
});

test("Word 5's title is given, and its comments, a template and a password are told", async () => {
  const file: MacFile = { version: 5, body: [p("Words")] };
  const told = await open(mac({ ...file, flags: 0x8000, summary: ["A title", "", "Ana"] }), "doc");
  assert.deepEqual([told.head.title, told.head.variant], ["A title", "dot"]);
  assert.deepEqual(await unreadOf(mac({ ...file, objects: [2] })), ["part-not-opened"]);
  assert.deepEqual(await C.openDocument(mac({ ...file, flags: 0x0080 }), "doc"), {
    ok: false,
    code: "part-unreadable",
    part: "WordDocument",
    detail: "member-encrypted",
  });
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("each Word is told by its first bytes, one not known is said to be Word's and is not read", async () => {
  const good = mac({ version: 5, body: [p("Words")] });
  const detected = async (bytes: Uint8Array): Promise<string | null> => {
    const told = await C.detectFormat(bytes, null);
    return told.ok ? told.format : null;
  };
  for (const bytes of [first([p("Words")]), good, ...VERSIONS.map((version) => mac({ version, body: [p("Words")] }))])
    assert.equal(await detected(bytes), "doc");
  const unknown = patched(good, 3, 0x24);
  assert.equal(await detected(unknown), "doc");
  assert.deepEqual(await C.openDocument(unknown, "doc"), { ok: false, code: "format-differs", detail: "legacy-word" });
  // Letters may begin a table in the West's own characters.
  assert.notEqual(await detected(Uint8Array.from({ length: 300 }, (_, i) => [0xfe, 0x37, 0x2c][i] ?? 0x41)), "doc");
});

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("damage is stated, and what words there are are read", async () => {
  const good = mac(whole(5));
  const of1 = first([p("Caf\x8e\x05 here"), head(1, "Bottom")], [p("The note")]);
  const v = new DataView(good.buffer);
  const table = (n: number): number => 0x40 + 6 * n;
  const at = (n: number): number => v.getUint32(table(n));
  const page = (n: number): number => 0x200 * v.getUint16(at(n) + 8);
  const FAR = [0x7f, 0xff, 0xff, 0xff];
  for (const [what, bytes] of [
    ["styles past the end", patched(good, table(1), ...FAR)],
    ["a zone of styles past its table", patched(good, at(1) + 2, 0xff, 0xff)],
    ["paragraph pages past the end", patched(good, at(10) + 8, 0xff, 0xff)],
    ["a page of runs that goes back", patched(good, page(9) + 8, 0, 0, 0, 1)],
    ["a page of too many entries", patched(good, page(10) + 0x1ff, 0xff)],
    ["a page that ends too soon", patched(good, at(9) + 4, ...FAR)],
    ["notes that go back", patched(good, at(3) + 4, 0, 0, 0, 0, ...b32(0))],
    ["a section's changes past the end", patched(good, at(4) + 14, ...FAR)],
    ["the first Word's notes past the end", patched(of1, 0x16, 0xff, 0xff)],
    ["the first Word's page of too many entries", patched(of1, 0x100 + 0x7f, 0xff)],
  ] as const) {
    const { units, pieces } = await read(bytes, "doc");
    assert.ok(
      pieces.some((x) => x.unread.some((u) => u.code === "part-malformed")),
      what,
    );
    const text = units.map((u) => u.text).join("\n");
    for (const words of ["Café", "note", "Bottom"]) assert.ok(text.includes(words), `${what}: ${words}`);
  }
  for (const bytes of [patched(of1, 0x0e, ...FAR), patched(of1, 0x0e, 0, 0, 0, 5), patched(good, 0x18, 0, 0, 0, 1)]) {
    const refused = await C.openDocument(bytes, "doc");
    assert.ok(!refused.ok && refused.code === "part-malformed", JSON.stringify(refused));
  }
  for (const whole of [good, of1])
    for (const size of [0, 5, 0x80, 0x90, 0x140, whole.length - 200]) {
      const doc = await C.openDocument(whole.slice(0, size), "doc");
      if (!doc.ok) continue;
      const piece = await doc.units(null);
      assert.ok(piece.ok && piece.unread.length > 0, `cut to ${size}`);
    }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("words that no page of properties is of are read, and what they hide is stated as damage", async () => {
  for (const version of VERSIONS) {
    const good = mac({ version, body: Array.from({ length: 300 }, () => p("Open ", ["secret", HIDDEN])) });
    const v = new DataView(good.buffer);
    const table = (version === 3 ? 0x1e : 0x40) + 6 * 9;
    const [at, length] = [v.getUint32(table), v.getUint16(table + 4)];
    const pages = (length - 4) / 6;
    const shorter = Uint8Array.from([...good, ...good.slice(at, at + 4 * pages), ...good.slice(at + 4 * (pages + 1))]);
    for (const [what, bytes] of [
      ["no table", patched(good, table + 4, 0, 0)],
      ["a first page that begins late", patched(good, at, ...b32(v.getUint32(at) + 12))],
      ["the last page left out", patched(shorter, table, ...b32(good.length), 0, length - 6)],
    ] as const)
      assert.ok((await unreadOf(bytes)).includes("part-malformed"), `${version}: ${what}`);
    assert.ok(!(await unreadOf(good)).includes("part-malformed"));
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("100,000 paragraphs are read in a small heap, a tenth of them headers in the first Word", async () => {
  const COUNT = 100_000;
  const [plain, above] = [p("The clerk read"), head(0, "Above")];
  const many = (each: (n: number) => typeof plain) => Array.from({ length: COUNT }, (_, n) => each(n));
  for (const [bytes, chars] of [
    [first(many((n) => (n % 10 === 0 ? above : plain))), (COUNT / 10) * (9 * 14 + 5)],
    [mac({ version: 5, body: many(() => plain), short: true }), COUNT * 14],
  ] as const) {
    const came = await readWithin(128, { bytes, format: "doc" });
    assert.ok("units" in came, JSON.stringify(came));
    assert.deepEqual([came.units, came.chars], [COUNT, chars]);
  }
  // A table of pages that names the first page of a long chain again and again.
  const PAGES = 3500;
  const body = Array.from({ length: PAGES }, () => p(["a", HIDDEN], "b".repeat(10)));
  const chain = mac({ version: 5, body, single: true });
  const v = new DataView(chain.buffer);
  const [at, length] = [v.getUint32(0x40 + 6 * 9), v.getUint16(0x40 + 6 * 9 + 4)];
  const pages = (length - 4) / 6;
  for (let n = 1; n < pages; n++) v.setUint16(at + 4 * (pages + 1) + 2 * n, v.getUint16(at + 4 * (pages + 1)));
  const came = await readWithin(128, { bytes: chain, format: "doc" });
  assert.ok("units" in came, JSON.stringify(came));
  assert.equal(came.units, PAGES);
});
