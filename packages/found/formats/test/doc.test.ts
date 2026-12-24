// Word files from before 2007 read through the contract: one another program wrote, and files made here byte by byte
// for what that one does not hold and for every damage.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { deflateSync } from "node:zlib";
import { checkExtentBounds } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import * as D from "./support/doc.ts";
import { losable, noise, served } from "./support/files.ts";
import { ole, patched } from "./support/ole.ts";
import { open, read } from "./support/texts.ts";

const { cell, field, inCell, p, plc, rowEnd, sprm, u16, u32, wide } = D;

/** Written by LibreOffice 24.2 from `libreoffice.fodt` beside it. */
const WRITTEN = new Uint8Array(readFileSync(new URL("./support/word/libreoffice.doc", import.meta.url)));

const sha = (b: Uint8Array): string => createHash("sha256").update(b).digest("hex");
const imagePlace = ({ kind, ref, part }: { kind: "image"; ref: string; part: string }) => ({ kind, ref, part });
const refOf = (e: C.Unit["place"] | null): string | null => (e === null ? null : e.ref);
/** A unit in one line: its kind, its place and its words. */
const line = (u: C.Unit): string => `${u.kind} ${u.place.ref}: ${u.text}`;
const linesOf = async (bytes: Uint8Array): Promise<string[]> => (await read(bytes, "doc")).units.map(line);
/** What was not read, each in one line; of a part, or of markup, it ends in `no-text-lost` where it says so, and in
 * `rested-on` where a part was not read by which the text that is given was. */
const unreadOf = async (bytes: Uint8Array): Promise<string[]> =>
  (await read(bytes, "doc")).pieces
    .flatMap((x) => x.unread)
    .map((u) => {
      const isPart = /^part-(?:un|not)/.test(u.code);
      const lost = isPart && !u.apart ? "rested-on" : null;
      const none = /^(?:part|markup)-/.test(u.code) && !u.textLost ? "no-text-lost" : lost;
      return [u.code, u.part, refOf(u.at), u.detail, u.count, none];
    })
    .map((said) => said.filter((x) => x !== null).join(" "));
async function structureOf(bytes: Uint8Array): Promise<C.DocumentStructure> {
  const structure = await (await open(bytes, "doc")).structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  return structure;
}
const body = (...stories: D.ParaSpec[]): D.DocFile => D.doc({ stories: { body: stories } });

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
test("a file another program wrote is read whole: its body in order, then each kind of text beside it", async () => {
  const { units, totals } = await read(WRITTEN, "doc");
  assert.deepEqual(units.map(line), [
    "heading ¶1: Bridge report",
    "heading ¶2: Scope of work",
    "body ¶3: Plain words with café, “quotes” and 漢字 and 😀.\ttabbed\nnext line",
    "body ¶4: A note and an end note and more.",
    "body ¶5: Kept added words then end.",
    "body ¶6: See the site or the scope.",
    "body ¶7: A remark here.",
    "body ¶8: Wholly hidden",
    "body ¶9: Partly hidden shown",
    "heading ¶10: The table",
    "table-cell ¶11: a1",
    "table-cell ¶12: b1 wide",
    "table-cell ¶13: a2 tall",
    "table-cell ¶14: b2",
    "table-cell ¶15: b2 again",
    "table-cell ¶16: c2",
    "table-cell ¶17: in a",
    "table-cell ¶18: in b",
    "table-cell ¶19: after in",
    "table-cell ¶21: b3",
    "table-cell ¶22: c3",
    "body ¶23: After the table, bold.",
    "body ¶24: Box here",
    "body ¶26: First item",
    "body ¶27: Second item",
    "body ¶28: sub one",
    "body ¶29: sub two",
    "body ¶30: Third item",
    "body ¶31: Last paragraph.",
    "footnote footnote 1: \tFirst footnote.\nIts second paragraph.",
    "footnote footnote 2: \tSecond footnote.",
    "endnote endnote 1: \tThe endnote.",
    "header section 1 even header: Left header",
    "header section 1 header: The header words",
    "footer section 1 even footer: Footer words 2\nsecond line",
    "footer section 1 footer: Footer words 2\nsecond line",
    "comment comment 1: Please check.\nTwice.",
    "text-box text box 1: Words in a box\nand more",
    "tracked-deletion ¶5: struck out ",
  ]);
  assert.equal(totals.paragraphs, 31);
  const at = (n: number): C.Unit => units.find((u) => u.place.kind === "doc-para" && u.place.para === n - 1) as C.Unit;
  assert.deepEqual([at(1).level, at(2).level, at(10).level], [null, 1, 2]);
  assert.deepEqual(
    units.filter((u) => u.hidden).map((u) => u.place.ref),
    ["¶8"],
  );
  assert.deepEqual(
    [11, 12, 13, 15, 17, 18, 19, 21, 22].map((n) => at(n).cell?.ref),
    ["A1", "B1", "A2", "B2", "2, A1", "2, B1", "C2", "B3", "C3"].map((c) => `table ${c.includes(",") ? c : `1, ${c}`}`),
  );
  assert.deepEqual(
    [26, 27, 28, 29, 30, 31].map((n) => at(n).lead),
    ["1.", "2.", "(a)", "(b)", "3.", ""],
  );
  assert.deepEqual(
    units.filter((u) => u.anchor !== null).map((u) => `${u.kind} ${refOf(u.anchor)}`),
    ["footnote ¶4", "footnote ¶4", "endnote ¶4", "comment ¶7", "text-box ¶24", "tracked-deletion ¶5"],
  );
  assert.deepEqual(await unreadOf(WRITTEN), ["picture-unread WordDocument ¶25", "hidden-words-kept WordDocument ¶9"]);
});

// canon:vkfdk1 — What the envelope adds
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:2c79mb — Every link is put in one of four partitions
test("what that file holds beside its text is told: who wrote and changed it, its tables, links and pictures", async () => {
  const doc = await open(WRITTEN, "doc");
  assert.deepEqual([doc.head.format, doc.head.variant, doc.head.title], ["doc", null, "Bridge report"]);
  const s = await structureOf(WRITTEN);
  assert.deepEqual(s.properties, {
    creator: "Ada Clerk",
    lastModifiedBy: "Bo Editor",
    created: "2003-04-05T06:07:08Z",
    modified: "2004-05-06T07:08:09Z",
    title: "Bridge report",
    revision: "7",
  });
  assert.deepEqual(
    s.envelope.map((e) => [e.item, "change" in e ? e.change : null, refOf(e.at), e.author, e.date, e.initials, e.text]),
    [
      ["tracked-change", "insertion", "¶5", "Bo Editor", "2004-01-02T03:04:00", null, "added words"],
      ["tracked-change", "deletion", "¶5", "Cy Third", "2004-02-03T04:05:00", null, "struck out "],
      ["comment", null, "¶7", "Dee Reviewer", "2004-03-04T05:06:00", "DR", "Please check.\nTwice."],
    ],
  );
  assert.deepEqual(
    s.tables?.map((t) => [t.place.ref, t.rows, t.columns]),
    [
      ["table 1", 3, 3],
      ["table 2", 1, 2],
    ],
  );
  assert.deepEqual(
    s.links?.map((l) => [l.partition, "url" in l ? l.url : "name" in l ? l.name : null, refOf(l.from)]),
    [
      ["deferred", "http://example.org/a?b=1", "¶6"],
      ["anchor", "scope", "¶6"],
    ],
  );
  const anchor = s.links?.[1];
  assert.ok(anchor?.partition === "anchor");
  assert.equal(refOf(anchor.to), "¶2");
  const picture = /<office:binary-data>([^<]*)/.exec(
    readFileSync(new URL("./support/word/libreoffice.fodt", import.meta.url), "utf8"),
  )?.[1];
  assert.deepEqual(
    s.images?.map((i) => [i.part, i.mime]),
    [[sha(Buffer.from(picture ?? "", "base64")), "image/png"]],
  );
  assert.deepEqual([s.active, s.imagesWhy], [[], null]);
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("every place a unit or an item is cited by lies in its document, and no two units share one", async () => {
  const { units } = await read(WRITTEN, "doc");
  const { facts, envelope, images } = await structureOf(WRITTEN);
  const places = [
    ...units.flatMap((u) => [u.place, u.anchor, u.cell]),
    ...envelope.map((e) => e.place),
    ...(images ?? []).map(imagePlace),
  ].filter((e) => e !== null);
  for (const place of places) assert.equal(checkExtentBounds(place, facts).ok, true, place.ref);
  assert.equal(new Set(units.map((u) => JSON.stringify(u.place))).size, units.length);
  const past = { kind: "doc-para", ref: "¶32", para: 31 } as const;
  assert.equal(checkExtentBounds(past, facts).ok, false);
});

test("a document read in pieces, opened again for each and served by ranges, gives the units of one reading", async () => {
  const whole = await read(WRITTEN, "doc");
  for (const units of [1, 7]) {
    const pieces = await read(served(WRITTEN), "doc", { budget: { units }, again: true });
    assert.deepEqual(pieces.units, whole.units);
    assert.deepEqual(pieces.totals, whole.totals);
    assert.deepEqual(
      pieces.pieces.flatMap((x) => x.unread),
      whole.pieces.flatMap((x) => x.unread),
    );
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a long document is asked for by windows, and no more of it than its text and tables", async () => {
  const words = "All that the council said of the bridge that day. ".repeat(40);
  const { bytes } = D.doc({
    stories: { body: Array.from({ length: 500 }, () => p(words)) },
    streams: { Data: new Uint8Array(3_000_000) },
  });
  const source = served(bytes);
  const { units } = await read(source, "doc");
  assert.equal(units.length, 500);
  assert.equal(units[499]?.text, words);
  assert.ok(Math.max(...source.asked.map(([, n]) => n)) <= 256 * 1024);
  assert.ok(source.asked.reduce((n, [, length]) => n + length, 0) < 2.5 * (bytes.length - 3_000_000));
});

// ---- the text ----

test("a file saved in haste is read in the document's order, each piece's own changes with it", async () => {
  const paragraphs = [p("One café ", "two"), p("Second"), p("Third"), p("Fourth")];
  const text = D.doc({ stories: { body: paragraphs } }).text;
  const at = (s: string): number => text.indexOf(s);
  const { bytes } = D.doc({
    stories: { body: paragraphs },
    lists: [sprm(0x4600, ...u16(1)), D.deletedBy(0, D.time(2001, 2, 3, 4, 5))],
    // The changes: a style by the list's number, a deletion by the other's, and hiding by its own short code.
    pieces: [
      { to: at("two"), narrow: true },
      { to: at("Second") },
      { to: at("Third"), change: 1 },
      { to: at("Fourth"), narrow: true, change: 3 },
      { to: text.length, change: (92 << 1) | (1 << 8) },
    ],
    tables: { styles: D.styles([{ name: "Normal" }, { name: "x", id: 1 }]), authors: D.texts("Ada") },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(units.map(line), [
    "body ¶1: One café two",
    "heading ¶2: Second",
    "body ¶4: Fourth",
    "tracked-deletion ¶3: Third",
  ]);
  assert.deepEqual(
    units.map((u) => u.hidden),
    [false, false, true, false],
  );
  const { envelope } = await structureOf(bytes);
  assert.deepEqual([envelope[0]?.author, envelope[0]?.date], ["Ada", "2001-02-03T04:05:00"]);
});

test("a piece's changes that make styles others, and headings deeper, and that take formatting away are followed", async () => {
  const names = ["Kept", "Mapped", "Deeper", "Deepest", "Level", "Outline", "Hid", "Alike", "Unlike", "Cleared"];
  const words = names.map((name) => `${name}\r`);
  const ends = words.map((_, i) => words.slice(0, i + 1).join("").length);
  for (const old of [false, true]) {
    const code = (now: number, then: number): number[] => (old ? [then] : u16(now));
    // The table of styles, behind the one byte or the two it is told to have before it.
    const mapped = (spare: number, from: number, ...to: number[]): number[] => {
      const table = [...Array(spare).fill(0), ...u16(from, from + to.length - 1, ...to)];
      return [table.length, ...table];
    };
    const [style, map, deeper] = [code(0x4600, 2), code(0xc601, 3), code(0x2602, 4)];
    const [runMap, clear, like] = [code(0xca31, 81), code(0x2a32, 82), code(0xca47, 103)];
    const hides = (says: number): number[] => [...code(0x083c, 92), says];
    const lists = [
      [...style, ...u16(4), ...map, ...mapped(1, 5, 1, 1)],
      [...style, ...u16(5), ...map, ...mapped(2, 4, 0, 2)],
      [...style, ...u16(1), ...deeper, 2],
      [...style, ...u16(8), ...deeper, 5],
      [...style, ...u16(10), ...deeper, 0xff],
      // The plain style of runs is made one that hides.
      [...runMap, ...mapped(1, 10, 11)],
      [...hides(1), ...like, hides(1).length, ...hides(1)],
      [...hides(1), ...like, hides(0).length, ...hides(0)],
      [...hides(1), ...clear, 0],
    ];
    const styles = Array.from({ length: 12 }, (_, id): D.StyleSpec => {
      if (id === 10) return { name: "Outlined", paragraph: D.outline(3) };
      if (id === 11) return { kind: 2, name: "Unseen", run: hides(1) };
      return { name: id === 0 ? "Normal" : `s${id}`, id: id > 9 ? 0xffe : id };
    });
    if (old) styles[10] = { name: "heading 4", id: 4 };
    const { bytes } = D.doc({
      stories: { body: names.map((name) => p(name)) },
      lists,
      pieces: ends.map((to, i) => ({ to, change: i === 5 ? (120 << 1) | (1 << 8) : 1 | ((i > 5 ? i - 1 : i) << 1) })),
      tables: { styles: D.styles(styles, old) },
      ...(old ? { old: { language: 0x0409, pieces: true } } : {}),
    });
    const { units } = await read(bytes, "doc");
    assert.deepEqual(
      units.map((u) => [u.text, u.level]),
      [
        ["Kept", 4],
        ["Mapped", 2],
        ["Deeper", 3],
        ["Deepest", 9],
        ["Level", 3],
        // A short change of the outline level is Word 97's alone.
        ["Outline", old ? null : 2],
        ["Hid", null],
        ["Alike", null],
        ["Unlike", null],
        ["Cleared", null],
      ],
    );
    assert.deepEqual(
      units.flatMap((u) => (u.hidden ? [u.text] : [])),
      ["Hid", "Unlike"],
    );
    assert.deepEqual(await unreadOf(bytes), []);
    const cut = D.doc({
      stories: { body: [p("Words")] },
      lists: [[...map, 5, 0, ...u16(1, 9)]],
      pieces: [{ to: 6, change: 1 }],
      ...(old ? { old: { language: 0x0409, pieces: true } } : {}),
    });
    const malformed = [`part-malformed ${old ? "WordDocument" : "1Table"}`];
    assert.deepEqual(await unreadOf(cut.bytes), malformed);
    // The one list of these is of another number than the piece names.
    const none = { stories: { body: [p("Words")] }, lists: [hides(1)], pieces: [{ to: 6, change: 3 }] };
    const lost = D.doc({ ...none, ...(old ? { old: { language: 0x0409, pieces: true } } : {}) });
    assert.deepEqual(await unreadOf(lost.bytes), malformed);
  }
});

test("marks in the text are read as what they stand for, and those that stand for nothing leave no trace", async () => {
  const spec: D.DocSpec = {
    stories: {
      body: [
        p("a\tb\u000bc\u000cd\u000ee"),
        p("co\u001fop\u001eerate"),
        p("page ", ["\u0000", D.SPECIAL], "x", ["\u0001", D.SPECIAL], "\u0001y (z)"),
        p(["(", [...D.SPECIAL, ...sprm(0x6a09, ...u16(1, 0x2192))]], " to ", [
          "((",
          [...D.SPECIAL, ...sprm(0x6a09, ...u16(1, 0xf0a8))],
        ]),
        { ...p("Section one"), mark: "\u000c" },
        p("two\u000cpage"),
      ],
    },
  };
  const { text } = D.doc(spec);
  const ends = [0, text.indexOf("two"), text.length];
  const { bytes } = D.doc({
    ...spec,
    tables: { sections: plc(ends, new Array(12).fill(0xff), new Array(12).fill(0xff)) },
  });
  assert.deepEqual(await linesOf(bytes), [
    "body ¶1: a\tb\nc\nd\ne",
    "body ¶2: coop-erate",
    "body ¶3: page xy (z)",
    "body ¶4: → to ",
    "body ¶5: Section one",
    "body ¶6: two\npage",
  ]);
  assert.deepEqual(await unreadOf(bytes), ["symbols-unread WordDocument 2"]);
});

test("a field gives its result as text and its code as a link or an act, and one nothing ends hides no words", async () => {
  const { bytes } = body(
    p("See ", ...field(' HYPERLINK "http://x.org/a" \\l "part" ', "the site"), "."),
    p("To ", ...field(' HYPERLINK \\l "none" ', "nowhere")),
    p("Mail ", ...field('HYPERLINK "mailto:a@b.org"', "Ada")),
    p("Sum ", ["\u0013", D.SPECIAL], " IF ", ...field(" PAGE ", "4"), " = 4 ", ["\u0014", D.SPECIAL], "yes", [
      "\u0015",
      D.SPECIAL,
    ]),
    p("Now ", ...field(' DDEAUTO excel "C:\\\\a.xls" r1 ', "7")),
    p("Pic ", ...field(' INCLUDEPICTURE "http://x.org/p.gif" \\d ')),
    p("Open ", ["\u0013", D.SPECIAL], " HYPERLINK and then"),
    p("the rest"),
  );
  assert.deepEqual(await linesOf(bytes), [
    "body ¶1: See the site.",
    "body ¶2: To nowhere",
    "body ¶3: Mail Ada",
    "body ¶4: Sum yes",
    "body ¶5: Now 7",
    "body ¶6: Pic ",
    "body ¶7: Open  HYPERLINK and then",
    "body ¶8: the rest",
  ]);
  assert.deepEqual(await unreadOf(bytes), ["markup-unterminated WordDocument ¶7 no-text-lost"]);
  const { links, active, facts } = await structureOf(bytes);
  assert.deepEqual(links, [
    { partition: "deferred", url: "http://x.org/a#part", from: { kind: "doc-para", ref: "¶1", para: 0 } },
    { partition: "undetermined", why: "place-absent", target: "none", from: { kind: "doc-para", ref: "¶2", para: 1 } },
    { partition: "refused", url: "mailto:a@b.org", from: { kind: "doc-para", ref: "¶3", para: 2 } },
    { partition: "deferred", url: "http://x.org/p.gif", from: { kind: "doc-para", ref: "¶6", para: 5 } },
  ]);
  assert.deepEqual(active, [
    { kind: "external", link: { part: "WordDocument", type: "DDEAUTO", target: "excel C:\\a.xls r1" } },
    { kind: "external", link: { part: "WordDocument", type: "INCLUDEPICTURE", target: "http://x.org/p.gif" } },
  ]);
  // The text is whole, so its paragraphs are counted all the same.
  assert.equal(facts.paragraphs, 8);
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:vkfdk1 — What the envelope adds
test("after a field nothing ends, words are still deleted, added or hidden as their runs say", async () => {
  const at = D.time(2001, 1, 1, 1, 1);
  const { bytes } = D.doc({
    stories: {
      body: [
        p(
          ["cut ", D.deletedBy(0, at)],
          "Before",
          ["\u0013", D.SPECIAL],
          " code ",
          ["GONE", D.deletedBy(0, at)],
          ["SECRET", D.hidden()],
          ...field(' HYPERLINK "http://x.org" ', " site"),
        ),
        p(["hidden para", D.hidden()]),
        { runs: [["gone para", D.deletedBy(0, at)]], markProperties: D.deletedBy(0, at) },
        p([" and on", D.deletedBy(0, at)], ["new", D.insertedBy(0, at)]),
        p("last"),
      ],
    },
    tables: { authors: D.texts("Ada") },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [line(u), u.hidden]),
    [
      ["body ¶1: Before code SECRET site", false],
      ["body ¶2: hidden para", true],
      ["body ¶4: new", false],
      ["body ¶5: last", false],
      ["tracked-deletion ¶1: cut ", false],
      ["tracked-deletion ¶1 #2: GONE", false],
      ["tracked-deletion ¶3: gone para\n and on", false],
    ],
  );
  const { envelope } = await structureOf(bytes);
  assert.deepEqual(
    envelope.map((e) => ["change" in e ? e.change : "", e.author, e.text]),
    [
      ["deletion", "Ada", "cut "],
      ["deletion", "Ada", "GONE"],
      ["deletion", "Ada", "gone para\n and on"],
      ["insertion", "Ada", "new"],
    ],
  );
  // A deletion the field begins within is one still.
  const within = p(["one ", D.DELETED], ["\u0013", [...D.SPECIAL, ...D.DELETED]], ["two", D.DELETED]);
  assert.deepEqual(await linesOf(body(within).bytes), ["tracked-deletion ¶1: one two"]);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("fields that nothing ends take no more time for each word after them", async () => {
  // Asked again for each tab, this many fields would take minutes.
  const { bytes } = body(p(["\u0013\u0014".repeat(20_000), D.SPECIAL], "\t".repeat(200_000), "end"));
  const begun = performance.now();
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => u.text.trim()),
    ["end"],
  );
  assert.ok(performance.now() - begun < 20_000);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("what a form's drop-down list shows is read as its field's text, and one that cannot be told is stated", async () => {
  const text = (s: string): number[] => [...u16(s.length), ...wide(s), 0, 0];
  const record = (choice: number, first: number, entries: string[]): number[] => {
    const inside = [
      ...u32(0xffffffff),
      ...u16(2 | (choice << 2) | 0x8000, 0, 0),
      ...text("Dropdown1"),
      ...u16(first),
      ...["", "Help", "", "", ""].flatMap(text),
      ...u16(0xffff, entries.length, 0),
      ...entries.flatMap((e) => [...u16(e.length), ...wide(e)]),
    ];
    return [...u32(68 + inside.length), ...u16(68), ...new Array(62).fill(0), ...inside];
  };
  const records = [record(1, 0, ["North", "South"]), record(25, 2, ["a", "b", "Third"]), record(9, 0, ["a"])];
  const at = records.map((_, i) => records.slice(0, i).reduce((n, r) => n + r.length, 0));
  const list = (offset: number): D.RunSpec[] => [
    ["\u0013", D.SPECIAL],
    " FORMDROPDOWN ",
    ["\u0001", [...D.pictureAt(offset), ...sprm(0x0806, 1)]],
    ["\u0014", D.SPECIAL],
    ["\u0015", D.SPECIAL],
  ];
  const file = (...offsets: number[]): Uint8Array =>
    D.doc({
      stories: { body: offsets.map((o) => p("Choice: ", ...list(o), ".")) },
      streams: { Data: Uint8Array.from([...records.flat(), ...new Array(4100).fill(0)]) },
    }).bytes;
  assert.deepEqual(await linesOf(file(at[0] ?? 0, at[1] ?? 0)), ["body ¶1: Choice: South.", "body ¶2: Choice: Third."]);
  assert.deepEqual(await unreadOf(file(at[0] ?? 0, at[1] ?? 0)), []);
  for (const damaged of [at[2] ?? 0, 3, 90_000]) {
    assert.deepEqual(await linesOf(file(damaged)), ["body ¶1: Choice: ."]);
    assert.deepEqual(await unreadOf(file(damaged)), ["part-malformed Data"]);
  }
  // The word is missing from the paragraph itself.
  const choice = {
    old: old6(0x0409),
    stories: { body: [p(["\u0013", S6], "FORMDROPDOWN", ["\u0015", S6], "x")] },
  };
  const old = D.doc(choice);
  assert.deepEqual(await unreadOf(old.bytes), ["part-not-opened WordDocument rested-on"]);
  // Macros not opened, which no unit is of, are another loss and say nothing of it.
  const both = D.doc({ ...choice, tables: { oldMacros: [1, 0] } });
  assert.deepEqual(await unreadOf(both.bytes), [
    "part-not-opened WordDocument",
    "part-not-opened WordDocument rested-on",
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a story of macros, whose text is not read, is stated", async () => {
  const { bytes } = D.doc({ stories: { body: [p("a")], macros: [p("MACRO STORY")] } });
  assert.deepEqual(await linesOf(bytes), ["body ¶1: a"]);
  assert.deepEqual(await unreadOf(bytes), ["part-not-opened WordDocument"]);
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("a tracked change is one, however many runs and paragraphs it takes, and deleted words are in no other unit", async () => {
  const [now, then] = [D.time(1999, 12, 31, 23, 59), D.time(2000, 1, 1, 0, 0)];
  const bold = sprm(0x0835, 1);
  const { bytes } = D.doc({
    stories: {
      body: [
        {
          runs: ["Kept ", ["gone ", D.deletedBy(1, now)], ["too", [...D.deletedBy(1, now), ...bold]]],
          markProperties: D.deletedBy(1, now),
        },
        p([" and on", D.deletedBy(1, now)], ["later", D.deletedBy(1, then)], " end"),
        p(["added", D.insertedBy(0, now)], ["both", [...D.insertedBy(0, now), ...D.deletedBy(1, then)]]),
        // Word 97 keeps one name and one time for either.
        p(["old", [...D.DELETED, ...sprm(0x4804, ...u16(0)), ...sprm(0x6805, ...u32(then))]]),
        { runs: ["No words"], markProperties: D.insertedBy(0, now) },
        p(["unknown", D.deletedBy(9, 0)]),
      ],
    },
    tables: { authors: D.texts("Ada", "Bo") },
  });
  assert.deepEqual(await linesOf(bytes), [
    "body ¶1: Kept ",
    "body ¶2:  end",
    "body ¶3: added",
    "body ¶5: No words",
    "tracked-deletion ¶1: gone too\n and on",
    "tracked-deletion ¶2: later",
    "tracked-deletion ¶3: both",
    "tracked-deletion ¶4: old",
    "tracked-deletion ¶6: unknown",
  ]);
  const { envelope } = await structureOf(bytes);
  assert.deepEqual(
    envelope.map((e) => ["change" in e ? e.change : "", e.author, e.date, e.text]),
    [
      ["deletion", "Bo", "1999-12-31T23:59:00", "gone too\n and on"],
      ["deletion", "Bo", "2000-01-01T00:00:00", "later"],
      ["insertion", "Ada", "1999-12-31T23:59:00", "added"],
      ["deletion", "Bo", "2000-01-01T00:00:00", "both"],
      ["deletion", "Ada", "2000-01-01T00:00:00", "old"],
      ["deletion", null, null, "unknown"],
    ],
  );
});

// canon:vkfdk1 — What the envelope adds
test("a paragraph is hidden where every word of it is, by its runs' own word or by their styles'", async () => {
  const { bytes } = D.doc({
    stories: {
      body: [
        p(["all", D.hidden()], " ", ["of it", D.hidden()]),
        p(["some", D.hidden()], " of it"),
        { ...p("by its style"), style: 1 },
        { ...p("by a style on it"), style: 2 },
        { ...p(["shown after all", D.hidden(0)]), style: 1 },
        { ...p(["turned about", D.hidden(0x81)]), style: 1 },
        { ...p(["as its style says", D.hidden(0x80)]), style: 1 },
        p(["by the run's style", D.characterStyle(3)]),
        { ...p(["turned by the run's style", D.characterStyle(3)]), style: 1 },
        { ...p("not hidden by a turned style"), style: 4 },
      ],
    },
    tables: {
      styles: D.styles([
        { name: "Normal" },
        { name: "Secret", basedOn: 0, run: D.hidden() },
        { name: "Deeper", basedOn: 1 },
        { name: "Run", kind: 2, run: D.hidden() },
        { name: "Not", basedOn: 1, run: D.hidden(0x81) },
      ]),
    },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => u.hidden),
    [true, false, true, true, false, false, true, true, false, false],
  );
  assert.deepEqual(await unreadOf(bytes), ["hidden-words-kept WordDocument ¶2"]);
});

test("a heading is told by its own level, its style's or its style's base, in any language, and never by its looks", async () => {
  const { bytes } = D.doc({
    stories: {
      body: [
        { ...p("built in"), style: 1 },
        { ...p("on it"), style: 2 },
        { ...p("by level"), style: 3 },
        { ...p("own level"), properties: D.outline(4) },
        { ...p("own word that it is none"), style: 1, properties: D.outline(9) },
        { ...p("title"), style: 4 },
        { ...p("named one"), style: 5 },
        { ...p("in a ring"), style: 6 },
        { ...p("a place left empty"), style: 8 },
        p(["bold", sprm(0x0835, 1)]),
      ],
    },
    tables: {
      styles: D.styles([
        { name: "Standard", id: 0 },
        { name: "Überschrift 2", id: 2 },
        { name: "Mine", basedOn: 1 },
        { name: "Clause", basedOn: 0, paragraph: D.outline(2) },
        { name: "Titel", id: 62 },
        { name: "heading 5" },
        { name: "a", basedOn: 7 },
        { name: "b", basedOn: 6 },
        null,
      ]),
    },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => (u.kind === "heading" ? u.level : "none")),
    [2, 2, 3, 5, "none", null, 5, "none", "none", "none"],
  );
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a paragraph's number in a list is what stands before it, and one that cannot be told is stated", async () => {
  const inList = (list: number, level: number, text: string): D.ParaSpec => ({
    ...p(text),
    properties: [...sprm(0x260a, level), ...sprm(0x460b, ...u16(list))],
  });
  const level = (start: number, format: number, text: string, flags = 0): number[] => [
    ...u32(start),
    format,
    flags,
    ...new Array(9).fill(0),
    0,
    ...u32(0, 0),
    3,
    4,
    0,
    0,
    ...sprm(0x2602, 0, 0),
    ...sprm(0x0835, 1),
    ...u16(text.length),
    ...wide(text),
  ];
  const list = (id: number, simple: boolean): number[] => [
    ...u32(id, 0),
    ...new Array(18).fill(0xff),
    simple ? 1 : 0,
    0,
  ];
  const use = (id: number, changes = 0): number[] => [...u32(id, 0, 0), changes, 0, 0, 0];
  const nine = [level(1, 0, "\u0000."), level(1, 4, "(\u0001)"), level(1, 2, "\u0000.\u0002", 4)];
  const lists = [...u16(2), ...list(77, false), ...list(88, true)];
  const levels = [
    ...nine.flat(),
    ...Array.from({ length: 6 }, () => level(1, 0, "")).flat(),
    ...level(1, 23, "\uf0b7"),
  ];
  const uses = [
    ...u32(3),
    ...use(77),
    ...use(88),
    ...use(77, 1),
    ...u32(0xffffffff),
    ...u32(0xffffffff),
    ...u32(0xffffffff),
    ...u32(7),
    ...[0x10, 0, 0, 0],
  ];
  const spec: D.DocSpec = {
    stories: {
      body: [
        inList(1, 0, "one"),
        inList(1, 1, "a"),
        inList(1, 1, "b"),
        inList(1, 2, "deep"),
        inList(1, 0, "two"),
        inList(1, 1, "a again"),
        inList(2, 0, "bullet"),
        inList(3, 0, "begun at seven"),
        { ...p("by its style"), style: 1 },
        { ...inList(0, 0, "out of its style's"), style: 1 },
        inList(9, 0, "of no list"),
        inList(0xf801, 0, "taken out of its list"),
        // The list of the opposite number.
        inList(0xffff, 0, "nine"),
        inList(0xf802, 0, "of a list that is not there"),
      ],
    },
    levels,
    tables: {
      listUses: uses,
      lists,
      styles: D.styles([{ name: "Normal" }, { name: "Numbered", paragraph: sprm(0x460b, ...u16(1)) }]),
    },
  };
  const { bytes } = D.doc(spec);
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => u.lead),
    ["1.", "(a)", "(b)", "1.1", "2.", "(a)", "", "7.", "8.", "", "", "", "9.", ""],
  );
  assert.deepEqual(await unreadOf(bytes), ["list-numbers-unread WordDocument 2"]);
  // A paragraph whose end is deleted is one with the next, and takes no number of its own.
  const joined = D.doc({
    ...spec,
    stories: {
      body: [inList(1, 0, "one"), { ...inList(1, 0, "two"), markProperties: D.DELETED }, inList(1, 0, "three")],
    },
  }).bytes;
  assert.deepEqual(
    (await read(joined, "doc")).units.map((u) => u.lead),
    ["1.", "", "2."],
  );
  assert.deepEqual(await unreadOf(joined), ["list-numbers-unread WordDocument 1"]);
  // Beside the body no number is given, and each is stated; a bullet is none.
  const noted = [inList(1, 0, "in a note"), inList(2, 0, "a bullet"), inList(0, 0, "in none"), p("")];
  const n = lengthOf(...noted.slice(0, 3));
  const beside = D.doc({
    ...spec,
    stories: { body: [p("Body")], footnotes: noted },
    tables: { ...spec.tables, footnoteMarks: plc([1, 5], [0, 0]), footnoteTexts: plc([0, n, n + 1]) },
  }).bytes;
  assert.deepEqual(await unreadOf(beside), ["list-numbers-unread WordDocument 1"]);
  const cut = D.doc({ ...spec, tables: { ...spec.tables, listUses: uses.slice(0, 50) } });
  assert.deepEqual(await unreadOf(cut.bytes), [
    "part-malformed 1Table no-text-lost",
    "list-numbers-unread WordDocument 12",
  ]);
});

// ---- tables ----

// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a cell is named by its table's grid, a merged one by its first, a table inside it apart", async () => {
  const { bytes } = body(
    p("before"),
    cell(1, "a1"),
    cell(1, "c1"),
    rowEnd(1, D.definition([0, 2000, 3000], [0, 0x60])),
    cell(1, "a2"),
    cell(1, "b2"),
    cell(1, "under c1"),
    rowEnd(1, D.definition([0, 1000, 2000, 3000], [1, 2, 0x20])),
    inCell(1, "a3"),
    inCell(2, "inner"),
    cell(2, "x"),
    cell(2, "y"),
    rowEnd(2, D.definition([100, 200, 300])),
    cell(1, "a3 on"),
    cell(1, "later"),
    rowEnd(1, [...D.definition([0, 1000, 3000]), ...sprm(0x5624, 0, 2)]),
    p("between"),
    cell(1, "second"),
    rowEnd(1, D.definition([0, 500])),
    cell(1, "a row that says nothing of itself"),
    cell(1, "its next"),
    rowEnd(1, []),
  );
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [u.text, u.cell?.ref ?? null]),
    [
      ["before", null],
      ["a1", "table 1, A1"],
      ["c1", "table 1, C1"],
      ["a2", "table 1, A2"],
      ["b2", "table 1, A2"],
      ["under c1", "table 1, C1"],
      ["a3", "table 1, A3"],
      ["inner", "table 2, A1"],
      ["x", "table 2, A1"],
      ["y", "table 2, B1"],
      ["a3 on", "table 1, A3"],
      ["later", "table 1, A3"],
      ["between", null],
      ["second", "table 3, A1"],
      ["a row that says nothing of itself", "table 3, A2"],
      ["its next", "table 3, B2"],
    ],
  );
  // A row's end is no paragraph, so the numbers run on over it.
  assert.deepEqual(
    units.map((u) => u.place.ref),
    units.map((_, i) => `¶${i + 1}`),
  );
  const { tables, facts } = await structureOf(bytes);
  assert.deepEqual(
    tables?.map((t) => [t.rows, t.columns]),
    [
      [3, 3],
      [1, 2],
      [2, 2],
    ],
  );
  assert.equal(facts.tables, 3);
});

test("a row's definition too long for its page is read where it stands, and one that is not there is stated", async () => {
  const edges = Array.from({ length: 31 }, (_, i) => 100 * i);
  const list = D.definition(edges);
  const row = [...Array.from({ length: 30 }, (_, i) => cell(1, `c${i}`)), rowEnd(1, sprm(0x646b, ...u32(6)))];
  const long = D.doc({
    stories: { body: row },
    streams: {
      Data: Uint8Array.from([...new Array(6).fill(0), ...u16(list.length), ...list, ...new Array(4200).fill(0)]),
    },
  });
  const { units } = await read(long.bytes, "doc");
  assert.equal(units[29]?.cell?.ref, "table 1, AD1");
  assert.deepEqual(await unreadOf(long.bytes), []);
  assert.deepEqual((await structureOf(long.bytes)).tables?.[0]?.columns, 30);
  const lost = D.doc({ stories: { body: row } });
  assert.deepEqual(await unreadOf(lost.bytes), ["part-malformed Data"]);
  assert.equal((await read(lost.bytes, "doc")).units.length, 30);

  // A paragraph's whole list may stand there too, under either of its two codes.
  const whole = [...sprm(0x2416, 1), ...sprm(0x2417, 1), ...D.definition([0, 500, 900])];
  for (const code of [0x6646, 0x6645]) {
    const { bytes } = D.doc({
      stories: {
        body: [cell(1, "a"), cell(1, "b"), { runs: [], mark: "\u0007", properties: sprm(code, ...u32(0)) }, p("after")],
      },
      streams: { Data: Uint8Array.from([...u16(whole.length), ...whole, ...new Array(4200).fill(0)]) },
    });
    assert.deepEqual(await linesOf(bytes), ["table-cell ¶1: a", "table-cell ¶2: b", "body ¶3: after"]);
    assert.deepEqual(await unreadOf(bytes), []);
    assert.deepEqual((await structureOf(bytes)).tables?.[0]?.columns, 2);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("lists of changes that lead to one another are followed a few times and no more, and that is stated", async () => {
  // Each of its changes leads to the list itself, as many as one may hold.
  const n = 2700;
  const list = Array.from({ length: n }, () => sprm(0x6646, ...u32(0))).flat();
  const { bytes } = D.doc({
    stories: { body: [{ ...p("Words"), properties: sprm(0x6646, ...u32(0)) }] },
    streams: { Data: Uint8Array.from([...u16(list.length), ...list]) },
  });
  let yields = 0;
  const doc = await C.openDocument(bytes, "doc", { yieldNow: () => yields++ });
  assert.ok(doc.ok);
  const piece = await doc.units(null);
  assert.ok(piece.ok);
  assert.deepEqual(piece.units.map(line), ["body ¶1: Words"]);
  assert.deepEqual(
    piece.unread.map((u) => [u.code, u.part]),
    [["part-malformed", "Data"]],
  );
  assert.ok(yields < 100, `${yields}`);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("words before a mark that ends a table's row are a paragraph all the same, and the damage is stated", async () => {
  const { bytes } = body(p("a"), { ...p("LOST WORDS"), properties: [...sprm(0x2416, 1), ...sprm(0x2417, 1)] }, p("b"));
  const { units, totals } = await read(bytes, "doc");
  assert.deepEqual(units.map(line), ["body ¶1: a", "table-cell ¶2: LOST WORDS", "body ¶3: b"]);
  assert.equal(totals.paragraphs, 3);
  assert.deepEqual(await unreadOf(bytes), ["part-malformed WordDocument no-text-lost"]);
});

// ---- beside the body ----

const lengthOf = (...paragraphs: D.ParaSpec[]): number => body(...paragraphs).text.length;

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("each section's own headers and footers are named by it, headers first, those it takes from the one before left out", async () => {
  const [first, second] = [{ ...p("One"), mark: "\u000c" }, p("Two")];
  const texts = [
    ["sep"],
    [],
    [],
    [],
    [],
    ["more notes overleaf"],
    ["even h"],
    ["h1"],
    [],
    ["f1"],
    ["first h"],
    [],
    [],
    ["h2", "more"],
    [],
    [],
    [],
    ["last f"],
  ];
  const stories = texts.map((t) => (t.length === 0 ? [] : [...t.map((x) => p(x)), p("")]));
  let at = 0;
  const cps = [0, ...stories.map((s) => (at += lengthOf(...s))), at + 1];
  const { bytes } = D.doc({
    stories: { body: [first, second], headers: [...stories.flat(), p("")] },
    tables: {
      headerTexts: u32(...cps),
      sections: plc(
        [0, 4, 8],
        [0, 0, ...u32(0xffffffff), 0, 0, ...u32(0)],
        [0, 0, ...u32(0xffffffff), 0, 0, ...u32(0)],
      ),
    },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.slice(2).map((u) => [line(u), refOf(u.anchor)]),
    [
      // The words an author put for the line above the notes and for the notice that they go on.
      ["footnote footnote separator: sep", null],
      ["endnote endnote continuation notice: more notes overleaf", null],
      ["header section 1 even header: even h", "¶1"],
      ["header section 1 header: h1", "¶1"],
      ["header section 1 first header: first h", "¶1"],
      ["header section 2 header: h2\nmore", null],
      ["footer section 1 footer: f1", "¶1"],
      ["footer section 2 first footer: last f", null],
    ],
  );
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a deletion, a link and a picture in a note are told as the note's", async () => {
  const note = p(["\u0002", D.SPECIAL], "Note ", ["cut", D.DELETED], " ", ...field('HYPERLINK "http://x.org"', "x"));
  const pictured = p(["\u0001", D.pictureAt(0)]);
  const [a, b] = [lengthOf(note), lengthOf(pictured)];
  const { bytes } = D.doc({
    stories: {
      body: [p("A", ["\u0002", D.SPECIAL]), p("B", ["\u0002", D.SPECIAL])],
      footnotes: [note, pictured, p("")],
    },
    tables: { footnoteMarks: plc([1, 4, 6], u16(1), u16(1)), footnoteTexts: u32(0, a, a + b, a + b + 1) },
    streams: { Data: Uint8Array.from([...u32(68), ...u16(68, 0x64), ...new Array(4100).fill(0)]) },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [line(u), refOf(u.anchor)]),
    [
      ["body ¶1: A", null],
      ["body ¶2: B", null],
      ["footnote footnote 1: Note  x", "¶1"],
      ["tracked-deletion footnote 1 deletion: cut", "¶1"],
    ],
  );
  assert.deepEqual(await unreadOf(bytes), ["picture-unread WordDocument footnote 2"]);
  const { links, envelope } = await structureOf(bytes);
  assert.equal(refOf(links?.[0]?.from ?? null), "footnote 1");
  assert.deepEqual(
    [refOf(envelope[0]?.place ?? null), refOf(envelope[0]?.at ?? null)],
    ["tracked change footnote 1", "¶1"],
  );
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("text beside the body whose places are damaged is read all the same, and the damage is stated", async () => {
  const stories: D.DocSpec["stories"] = {
    body: [p("Body")],
    footnotes: [p("First"), p("Second"), p("")],
    headers: [p("Head")],
  };
  const { bytes } = D.doc({
    stories,
    tables: { footnoteTexts: u32(0, 6, 90, 91), footnoteMarks: plc([1, 2], u16(1)) },
  });
  assert.deepEqual(await linesOf(bytes), [
    "body ¶1: Body",
    "footnote footnote 1: First",
    "footnote footnote 2: Second",
    "header headers: Head",
  ]);
  assert.deepEqual(await unreadOf(bytes), ["part-malformed 1Table no-text-lost"]);

  const short = D.doc({ stories, tables: { footnoteTexts: u32(0, 6, 7), footnoteMarks: plc([1, 2], u16(1)) } }).bytes;
  assert.deepEqual((await linesOf(short)).slice(1, 3), ["footnote footnote 1: First", "footnote footnote 2: Second"]);
  assert.deepEqual(await unreadOf(short), ["part-malformed 1Table no-text-lost"]);
});

// ---- drawings and pictures ----

const record = (type: number, data: readonly number[], instance = 0, version = 0): number[] => [
  ...u16((instance << 4) | version, type),
  ...u32(data.length),
  ...data,
];
const holder = (type: number, ...inside: number[][]): number[] => record(type, inside.flat(), 0, 15);
const shape = (
  id: number,
  {
    words,
    says,
    picture,
    hidden,
    all,
  }: Partial<{ words: string; says: string; picture: true; hidden: true; all: true }> = {},
): number[] => {
  const long: [number, number[]][] = [];
  if (words !== undefined) long.push([0xc0 | 0x8000, [...wide(words), 0, 0]]);
  if (says !== undefined) long.push([0x381 | 0x8000, [...wide(says), 0, 0]]);
  const own: [number, number][] = [
    ...(picture ? [[0x4104, 1] as [number, number]] : []),
    ...(hidden ? [[0x3bf, 0x20002] as [number, number]] : []),
    ...long.map(([i, b]) => [i, b.length] as [number, number]),
  ];
  const properties = [...own.flatMap(([i, v]) => [...u16(i), ...u32(v)]), ...long.flatMap(([, b]) => b)];
  return holder(0xf004, record(0xf00a, u32(id, all ? 5 : 0), 1, 2), record(0xf00b, properties, own.length, 3));
};
const PNG = noise(90, 4);
const png = (instance = 0x6e0): number[] =>
  record(0xf01e, [...new Array(instance & 1 ? 32 : 16).fill(1), 0xff, ...PNG], instance);
const METAFILE = Uint8Array.from({ length: 4000 }, (_, i) => i % 7);
const emf = (size = METAFILE.length): number[] => {
  const packed = deflateSync(METAFILE);
  const head = [...u32(size), ...new Array(24).fill(0), ...u32(packed.length), 0, 0xfe];
  return record(0xf01a, [...new Array(16).fill(1), ...head, ...packed], 0x3d4);
};
/** A store's entry: with its picture after it, or kept in the main stream at an offset. */
const entry = (picture: readonly number[] | null, at = 0xffffffff, length = 0, uses = 1): number[] =>
  record(
    0xf007,
    [6, 6, ...new Array(18).fill(0), ...u32(picture?.length ?? length, uses, at), 0, 0, 0, 0, ...(picture ?? [])],
    6,
    2,
  );
const drawings = (store: number[][], ...documents: number[][][]): number[] => [
  ...holder(0xf000, holder(0xf001, ...store)),
  ...documents.flatMap((shapes, i) => [i, ...holder(0xf002, holder(0xf003, ...shapes))]),
];
const mark = (id: number): number[] => [...u32(id), ...new Array(22).fill(0)];
const DRAWN: D.RunSpec = ["\u0008", D.SPECIAL];

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
test("every picture is known by its hash, wherever the file keeps it, and a packed one by what it unpacks to", async () => {
  const inline = (kind: number, ...after: number[]): number[] => [
    ...u32(68 + after.length),
    ...u16(68, kind),
    ...new Array(60).fill(0),
    ...after,
  ];
  const parts = [
    inline(
      0x64,
      ...shape(1, { picture: true, words: "SOUTH", says: "The bridge from the south" }),
      ...entry(png(0x6e1)),
    ),
    inline(0x66, 3, 97, 98, 99, ...shape(2, { picture: true }), ...png()),
    inline(8, ...METAFILE.subarray(0, 50)),
  ];
  const at = [0, parts[0]?.length ?? 0, (parts[0]?.length ?? 0) + (parts[1]?.length ?? 0)];
  const spec: D.DocSpec = {
    stories: {
      body: [p("In line ", ...at.map((a): D.RunSpec => ["\u0001", D.pictureAt(a)])), p(DRAWN), p("Words ", DRAWN)],
    },
    extra: emf(),
    tables: {
      drawings: drawings(
        [entry(null, D.EXTRA_AT, emf().length), entry(null), entry(null, 5, 9, 0), entry(png())],
        [[...shape(100)], shape(101, { picture: true, says: "A plan" }), shape(102)],
      ),
      shapes: plc([12, 20, 22], mark(100), mark(102)),
    },
    streams: { Data: Uint8Array.from([...parts.flat(), ...new Array(4100).fill(0)]) },
  };
  const { bytes } = D.doc(spec);
  const s = await structureOf(bytes);
  assert.deepEqual(
    s.images?.map((i) => [i.part, i.mime]),
    [
      [sha(METAFILE), "image/emf"],
      [sha(PNG), "image/png"],
      [sha(PNG), "image/png"],
      [sha(PNG), "image/png"],
      [sha(METAFILE.subarray(0, 50)), "image/wmf"],
    ],
  );
  for (const image of s.images ?? []) assert.equal(checkExtentBounds(imagePlace(image), s.facts).ok, true);
  // Pictures stand in line among the first paragraph's words, and the second's group shows one; the shape in the third
  // shows none.
  assert.deepEqual(await unreadOf(bytes), ["picture-unread WordDocument ¶1", "picture-unread WordDocument ¶2"]);
  assert.deepEqual((await linesOf(bytes)).slice(2), [
    "text-box ¶1 (drawn text): SOUTH",
    "picture-text ¶1 (picture): The bridge from the south",
    "picture-text ¶2 (picture): A plan",
  ]);

  const why = async (change: Partial<D.DocSpec>): Promise<unknown> => {
    const { images, imagesWhy, facts } = await structureOf(D.doc({ ...spec, ...change }).bytes);
    assert.deepEqual([images, facts.parts], [null, null]);
    return imagesWhy;
  };
  const lost = (name: string, cause: string) => ({ code: "media-part-unreadable", name, cause });
  assert.deepEqual(await why({ extra: emf(3999) }), lost("WordDocument", "size-mismatch"));
  assert.deepEqual(
    await why({ extra: emf().map((b, i) => (i > 70 ? b ^ 0x55 : b)) }),
    lost("WordDocument", "inflate-failed"),
  );
  assert.deepEqual(
    await why({ extra: noise(2000).reduce((a: number[], b) => (a.push(b), a), []) }),
    lost("WordDocument", "size-mismatch"),
  );
  assert.deepEqual(await why({ streams: {} }), lost("Data", "size-mismatch"));
  assert.deepEqual(await why({ extra: emf(2 ** 31) }), {
    code: "media-over-size-bound",
    size: 2 ** 31 + 3 * PNG.length + 50,
    bound: readBounds.office.text_bytes.standard,
  });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("one drawing that many marks point into is not read again for each, and one of too many shapes is refused", async () => {
  const words = "w".repeat(20_000);
  const drawn = shape(1, { words });
  const marks = 300;
  // Each head stands eight bytes after the last, and all lead to the one drawing after them.
  const heads = Array.from({ length: marks }, (_, i) => {
    const before = 8 * (marks - i);
    return [...u32(before + drawn.length), ...u16(before, 0x64)];
  });
  const { bytes } = D.doc({
    stories: { body: [p("a", ...heads.map((_, i): D.RunSpec => ["\u0001", D.pictureAt(8 * i)]))] },
    streams: { Data: Uint8Array.from([...heads.flat(), ...drawn]) },
  });
  const { units, pieces } = await read(bytes, "doc");
  assert.ok(units.reduce((n, u) => n + u.text.length, 0) < 3 * words.length);
  assert.deepEqual(
    pieces.flatMap((x) => x.unread).map((u) => [u.code, u.part]),
    [
      ["picture-unread", "WordDocument"],
      ["part-malformed", "Data"],
    ],
  );
  const { images, unread } = await structureOf(bytes);
  assert.deepEqual([images, unread.map((u) => u.code)], [null, ["picture-unread", "part-malformed"]]);

  // Shapes may be many in a few bytes each, and count as any other thing kept does.
  const { standard, key } = readBounds.office.retained_objects;
  const small = Uint8Array.from([...u16(0x000f, 0xf004), ...u32(0)]);
  const many = new Uint8Array(68 + 8 + (standard + 1) * small.length);
  many.set([...u32(many.length), ...u16(68, 0x64)]);
  many.set([...u16(0x000f, 0xf003), ...u32((standard + 1) * small.length)], 68);
  for (let i = 0; i <= standard; i++) many.set(small, 76 + i * small.length);
  const crowded = D.doc({ stories: { body: [p("a", ["\u0001", D.pictureAt(0)])] }, streams: { Data: many } }).bytes;
  const doc = await open(crowded, "doc");
  const over = { ok: false, code: "over-limit", key, limit: standard, size: standard + 2 };
  assert.deepEqual(await doc.units(null), over);
  assert.deepEqual(await doc.structure(), over);
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a picture in a form that is not read leaves the images untold, and one that is a file's name is no image here", async () => {
  const picture = (kind: number, flags = 0, bytes = [...noise(40)]): number[] => [
    ...u32(68 + bytes.length),
    ...u16(68, kind),
    ...new Array(36).fill(0),
    flags,
    ...new Array(23).fill(0),
    ...bytes,
  ];
  const held = async (...said: Parameters<typeof picture>) => {
    const { images, imagesWhy } = await structureOf(
      D.doc({
        stories: { body: [p("a", ["\u0001", D.pictureAt(0)])] },
        streams: { Data: Uint8Array.from([...picture(...said), ...new Array(4100).fill(0)]) },
      }).bytes,
    );
    return images === null ? imagesWhy : images.map((i) => [i.part, i.mime]);
  };
  const untold = { code: "media-part-unreadable", name: "Data", cause: "size-mismatch" };
  assert.deepEqual(await held(8, 0x20), untold);
  assert.deepEqual(await held(70), untold);
  assert.deepEqual(await held(0), untold);
  assert.deepEqual(await held(1), [[sha(noise(40)), "image/wmf"]]);
  assert.deepEqual(await held(94, 0, [5, 97, 46, 98, 109, 112]), []);
  assert.deepEqual(await held(99, 0, [5, 97, 46, 116, 105, 102]), []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a header that shows only a floating picture says that it is not read", async () => {
  const header = [p(DRAWN), p("")];
  const h = lengthOf(...header);
  const { bytes } = D.doc({
    stories: { body: [p("Body")], headers: [...header, p("")] },
    tables: {
      headerTexts: u32(0, 0, 0, 0, 0, 0, 0, 0, h, h, h, h, h, h + 1),
      sections: plc([0, 5], new Array(12).fill(0xff)),
      drawings: drawings([], [shape(1)], [shape(9), shape(10, { picture: true })]),
      headerShapes: plc([0, h], mark(10)),
    },
  });
  assert.deepEqual(await unreadOf(bytes), ["picture-unread WordDocument section 1 header"]);
  assert.deepEqual(
    (await structureOf(bytes)).unread.map((u) => [u.code, refOf(u.at)]),
    [["picture-unread", "section 1 header"]],
  );
});

// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("the words a watermark draws and those of each box are units of their own, at the place they hang from", async () => {
  const boxes = [p("Box one"), p(""), p("Box two"), p("")];
  const a = lengthOf(p("Box one"), p(""));
  const b = lengthOf(...boxes);
  const box = (id: number): number[] => [...new Array(14).fill(0), ...u32(id), ...u32(0)];
  const header = [p("Head", DRAWN), p("")];
  const h = lengthOf(...header);
  const { bytes } = D.doc({
    stories: {
      body: [p("First"), p("Second ", DRAWN), p(DRAWN)],
      headers: [...header, p("")],
      boxes: [...boxes, p("")],
      headerBoxes: [p("In the header"), p(""), p("")],
    },
    tables: {
      headerTexts: u32(0, 0, 0, 0, 0, 0, 0, 0, h, h, h, h, h, h + 1),
      sections: plc([0, 17], new Array(12).fill(0xff)),
      drawings: drawings(
        [],
        [shape(1), shape(2), shape(3)],
        [shape(9), shape(10, { words: "DRAFT", says: "A stamp" }), shape(11)],
      ),
      shapes: plc([13, 15, 17], mark(2), mark(3)),
      headerShapes: plc([4, 4, 6], mark(9), mark(11)),
      boxTexts: plc([0, a, b, b + 1], box(3), box(2), box(0)),
      headerBoxTexts: plc([0, 15, 16], box(11), box(0)),
    },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [line(u), refOf(u.anchor)]),
    [
      ["body ¶1: First", null],
      ["body ¶2: Second ", null],
      ["header section 1 header: Head", null],
      ["text-box text box 1: Box one", "¶3"],
      ["text-box text box 2: Box two", "¶2"],
      ["text-box text box 4: In the header", null],
      ["text-box drawn text 1: DRAFT", null],
      ["picture-text section 1 header (drawing): A stamp", null],
    ],
  );
  // A box is no picture, so its paragraph wants for nothing.
  assert.deepEqual(await unreadOf(bytes), []);
});

// canon:vkfdk1 — What the envelope adds
test("what is drawn where the text shows nothing is hidden: by its shape, its group, its mark or a deletion", async () => {
  const boxes = [p("In a deleted box"), p("In a hidden box"), p("Shown ", ["in part", D.hidden()])];
  const [a, b, c] = [1, 2, 3].map((n) => lengthOf(...boxes.slice(0, n))) as [number, number, number];
  const box = (id: number): number[] => [...new Array(14).fill(0), ...u32(id), ...u32(0)];
  const inline = [
    ...u32(68 + shape(1, { says: "In line" }).length),
    ...u16(68, 0x64),
    ...new Array(60).fill(0),
    ...shape(1, { says: "In line" }),
  ];
  const drawn = (...more: number[]): D.RunSpec => ["\u0008", [...D.SPECIAL, ...more]];
  const groupIn = holder(0xf003, shape(30, { hidden: true }), holder(0xf003, shape(31), shape(32, { says: "Deep" })));
  const header = [p("Head", drawn(...D.hidden())), p("")];
  const h = lengthOf(...header);
  const { bytes } = D.doc({
    stories: {
      body: [
        // The marks stand at 1 to 7.
        p("x", drawn(...D.DELETED), drawn(), drawn(), drawn(), drawn(...D.hidden()), drawn(), [
          "\u0001",
          [...D.pictureAt(0), ...D.hidden()],
        ]),
        p("last"),
      ],
      headers: [...header, p("")],
      boxes: [...boxes, p("")],
    },
    tables: {
      headerTexts: u32(0, 0, 0, 0, 0, 0, 0, 0, h, h, h, h, h, h + 1),
      sections: plc([0, 14], new Array(12).fill(0xff)),
      drawings: drawings(
        [],
        [
          shape(9, { all: true }),
          shape(10),
          shape(11, { hidden: true }),
          shape(12),
          groupIn,
          shape(13, { says: "By its mark" }),
          shape(14, { says: "Shown" }),
        ],
        [shape(20, { all: true }), shape(21, { says: "In the header" })],
      ),
      shapes: plc([1, 2, 3, 4, 5, 6, 14], mark(10), mark(11), mark(12), mark(30), mark(13), mark(14)),
      headerShapes: plc([4, h], mark(21)),
      boxTexts: plc([0, a, b, c, c + 1], box(10), box(11), box(12), box(0)),
    },
    streams: { Data: Uint8Array.from([...inline, ...new Array(4100).fill(0)]) },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [line(u), refOf(u.anchor), u.hidden]),
    [
      ["body ¶1: x", null, false],
      ["body ¶2: last", null, false],
      ["header section 1 header: Head", null, false],
      ["text-box text box 1: In a deleted box", "¶1", true],
      ["text-box text box 2: In a hidden box", "¶1", true],
      ["text-box text box 3: Shown in part", "¶1", false],
      ["picture-text ¶1 (picture): In line", "¶1", true],
      ["picture-text ¶1 (picture) #2: By its mark", "¶1", true],
      ["picture-text ¶1 (picture) #3: Shown", "¶1", false],
      ["picture-text ¶1 (picture) #4: Deep", "¶1", true],
      ["picture-text section 1 header (drawing): In the header", null, true],
    ],
  );
  assert.deepEqual(await unreadOf(bytes), [
    "picture-unread WordDocument ¶1",
    "hidden-words-kept WordDocument text box 3",
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("characters of a symbol font written among the words stay there, and are counted", async () => {
  const { bytes } = body(p("\uf0fe agreed"));
  assert.deepEqual(await linesOf(bytes), ["body ¶1: \uf0fe agreed"]);
  assert.deepEqual(await unreadOf(bytes), ["symbols-unread WordDocument 1"]);
});

// ---- what is embedded, and what can act ----

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("what other programs made is known by its hash and place, and stated as not opened", async () => {
  const file = noise(9000, 11);
  const native = [
    ...u16(2),
    ...[..."plan.pdf\0C:\\in\\plan.pdf\0"].map((c) => c.charCodeAt(0)),
    ...[0, 0, 3, 0],
    ...u32(4),
    ...[97, 98, 99, 0],
    ...u32(file.length),
    ...file,
    7,
    7,
  ];
  const sheet = noise(5000, 12);
  const { bytes } = D.doc({
    stories: {
      body: [
        p(
          "Zip ",
          ...field(" EMBED Word.Document.12 ", "").slice(0, 2),
          ["\u0014", D.objectAt(11)],
          ["\u0001", D.SPECIAL],
          ["\u0015", D.SPECIAL],
        ),
        p("Gone ", ["\u0001", D.objectAt(99)]),
      ],
    },
    streams: {
      ObjectPool: {
        _11: { "\u0001CompObj": noise(80), Package: file },
        _12: { "\u0001Ole10Native": Uint8Array.from([...u32(native.length), ...native]) },
        _13: { "\u0003ObjInfo": noise(6), Workbook: sheet, Small: noise(100) },
        _14: { "\u0003OCXNAME": noise(20), contents: noise(90) },
        _15: { "\u0003ObjInfo": noise(6) },
        _16: { "\u0001Ole10Native": noise(300) },
      },
    },
  });
  const { links, active, facts } = await structureOf(bytes);
  const para = { kind: "doc-para", ref: "¶1", para: 0 } as const;
  const pool = (n: number, stream = ""): string => `ObjectPool/_${n}${stream}`;
  assert.deepEqual(links, [
    { partition: "intra", sha256: sha(file), part: pool(11, "/Package"), name: "_11", from: para },
    { partition: "intra", sha256: sha(file), part: pool(12, "/\u0001Ole10Native"), name: "plan.pdf", from: null },
    { partition: "intra", sha256: sha(sheet), part: pool(13, "/Workbook"), name: "_13", from: null },
    { partition: "undetermined", why: "embedded-unreadable", target: pool(15), from: null },
    { partition: "intra", sha256: sha(noise(300)), part: pool(16, "/\u0001Ole10Native"), name: "_16", from: null },
  ]);
  assert.deepEqual(active, [
    { kind: "embedded-file", part: pool(11) },
    { kind: "embedded-file", part: pool(12) },
    { kind: "object", part: pool(13) },
    { kind: "control", part: pool(14) },
    { kind: "object", part: pool(15) },
    { kind: "embedded-file", part: pool(16) },
  ]);
  assert.ok(facts.parts?.includes(pool(13, "/Workbook")));
  assert.deepEqual(await unreadOf(bytes), [
    `part-unreadable ${pool(99)} ¶2 part-absent`,
    `part-not-opened ${pool(11)} ¶1`,
    ...[12, 13, 14, 15, 16].map((n) => `part-not-opened ${pool(n)}`),
  ]);
});

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("a file's macros are read for their names, and a template it is fetched with from elsewhere is told", async () => {
  // A chunk that is not compressed holds 4,096 bytes as they are.
  const packed = (b: readonly number[]): Uint8Array =>
    Uint8Array.from([1, ...u16(0x3fff), ...b, ...new Array(4096 - b.length).fill(0x20)]);
  const ascii = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));
  const rec = (id: number, data: readonly number[]): number[] => [...u16(id), ...u32(data.length), ...data];
  const dir = [
    ...rec(0x19, ascii("ThisDocument")),
    ...rec(0x1a, ascii("ThisDocument")),
    ...rec(0x31, u32(0)),
    ...rec(0x2b, []),
    ...rec(0x10, []),
  ];
  const VBA = { dir: packed(dir), ThisDocument: packed(ascii('Sub Document_Open()\r\nShell "x"\r\n')) };
  const spec = (template: string, macros: unknown): Uint8Array =>
    D.doc({
      stories: { body: [p("x")] },
      flags: 1,
      tables: { associations: D.texts("", template) },
      streams: { Macros: macros as never },
    }).bytes;
  const acts = async (bytes: Uint8Array) => (await structureOf(bytes)).active;
  const none = { parts: ["Macros"], modules: [], autoRun: [], suspicious: [], events: [] };
  assert.deepEqual(await acts(spec("Normal.dot", { VBA })), [
    {
      kind: "macros",
      part: "Macros",
      macros: {
        ...none,
        modules: ["ThisDocument"],
        autoRun: ["Document_Open"],
        suspicious: ["Shell"],
        unread: [],
      },
    },
  ]);
  assert.deepEqual(await acts(spec("\\\\host\\t.dot", { VBA: { dir: noise(90) } })), [
    { kind: "macros", part: "Macros", macros: { ...none, unread: [{ part: "Macros", code: "vba-dir-unreadable" }] } },
    { kind: "external", link: { part: "WordDocument", type: "attachedTemplate", target: "\\\\host\\t.dot" } },
  ]);
  assert.equal((await open(spec("", {}), "doc")).head.variant, "dot");
  // A stream of theirs is held to the limit of any small part, and is not asked for over it.
  const { standard } = readBounds.office.structural_part_bytes;
  const source = served(spec("", { VBA: { dir: new Uint8Array(standard + 1) } }));
  const large = await (await open(source, "doc")).structure();
  assert.ok(large.ok);
  assert.deepEqual(large.active, [
    { kind: "macros", part: "Macros", macros: { ...none, unread: [{ part: "Macros", code: "over-limit" }] } },
  ]);
  assert.ok(Math.max(...source.asked.map(([, n]) => n)) <= 256 * 1024);
});

// ---- Word 6 and 95 ----

const S6 = [117, 1];
const old6 = (language: number, encode?: (s: string) => number[]): NonNullable<D.DocSpec["old"]> => ({
  language,
  ...(encode === undefined ? {} : { encode }),
});

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
test("a file Word 6 or 95 wrote is read as later ones are", async () => {
  const table = [24, 1];
  const stamp = (code: number, author: number, time: number): number[] => [
    code,
    1,
    69,
    ...u16(author),
    70,
    ...u32(time),
  ];
  const row = [3, ...u16(0, 100, 300, 400), ...[1, 2, 0].flatMap((f) => [...u16(f), ...new Array(8).fill(0)])];
  const ref: D.RunSpec = ["\u0002", S6];
  const comment = p(["\u0005", S6], "Remark");
  const spec: D.DocSpec = {
    old: old6(0x0409),
    stories: {
      body: [
        { ...p("Heading"), style: 1 },
        p("A note", ref, ", an end note", ref, ", a remark", ["\u0005", S6], " and ", ["hidden", [92, 1]]),
        { runs: ["a1"], mark: "\u0007", properties: table },
        { runs: ["merged"], mark: "\u0007", properties: table },
        { runs: ["c1"], mark: "\u0007", properties: table },
        { runs: [], mark: "\u0007", properties: [...table, 25, 1, 190, ...u16(row.length + 1), ...row] },
        p("Kept ", ["new", stamp(66, 1, D.time(1996, 5, 6, 7, 8))], ["old", stamp(65, 1, D.time(1996, 5, 6, 7, 9))]),
        p(
          ["\u0013", S6],
          'HYPERLINK "http://x.org"',
          ["\u0014", S6],
          "caf\u00e9",
          ["\u0015", S6],
          ["(", [...S6, 74, 3, 1, 0, 0xa8]],
        ),
        { ...p("Numbered"), properties: [13, 10] },
        { ...p("Numbered by its style"), style: 3 },
        { ...p("End"), mark: "\u000c", style: 3, properties: [13, 0] },
        p("Next section"),
      ],
      footnotes: [p(ref, "Foot"), p("")],
      headers: [p("sep"), p("Head"), p("")],
      comments: [comment, p("")],
      endnotes: [p(ref, "End note"), p("")],
      boxes: [p("Boxed")],
    },
  };
  const { text } = D.doc(spec);
  const marks = [...text.matchAll(/[\u0002\u0005]/g)].map((m) => m.index);
  const at = (s: string): number => text.indexOf(s);
  const end = at("Next section");
  // Which headers a section has is said in its own list of properties, in the main stream.
  const extra = [...u16(5), 143, 1, 153, 0b0010, 0, 0];
  const strings = (all: string[], extra: number): number[] => {
    const b = all.flatMap((s) => [s.length, ...[...s].map((c) => c.charCodeAt(0)), ...new Array(extra).fill(0)]);
    return [...u16(b.length + 2), ...b];
  };
  const [note, remark, endnote] = [6, 8, 10];
  const { bytes } = D.doc({
    ...spec,
    extra,
    tables: {
      styles: D.styles(
        [
          { name: "Normal" },
          { name: "Kop", id: 1 },
          { name: "Clause", paragraph: [13, 1] },
          { name: "On it", basedOn: 2 },
        ],
        true,
      ),
      footnoteMarks: plc([marks[0] ?? 0, text.length], u16(1)),
      footnoteTexts: u32(0, note, note + 1),
      endnoteMarks: plc([marks[1] ?? 0, text.length], u16(1)),
      endnoteTexts: u32(0, endnote, endnote + 1),
      commentMarks: plc(
        [marks[2] ?? 0, text.length],
        [2, 68, 82, ...new Array(7).fill(0), ...u16(0), ...new Array(8).fill(0)],
      ),
      commentTexts: u32(0, remark, remark + 1),
      commentAuthors: [3, 68, 101, 101],
      authors: strings(["Unknown", "Bo"], 2),
      settings: [0, 1, ...new Array(80).fill(0)],
      sections: plc(
        [0, end, end + 13],
        [0, 0, ...u32(D.EXTRA_AT), 0, 0, ...u32(0)],
        [0, 0, ...u32(0xffffffff), 0, 0, ...u32(0)],
      ),
      headerTexts: u32(0, 4, 9, 10),
    },
  });
  const { units } = await read(bytes, "doc");
  assert.deepEqual(
    units.map((u) => [line(u), refOf(u.anchor)]),
    [
      ["heading ¶1: Heading", null],
      ["body ¶2: A note, an end note, a remark and hidden", null],
      ["table-cell ¶3: a1", null],
      ["table-cell ¶4: merged", null],
      ["table-cell ¶5: c1", null],
      ["body ¶6: Kept new", null],
      ["body ¶7: caf\u00e9", null],
      ["body ¶8: Numbered", null],
      ["body ¶9: Numbered by its style", null],
      ["body ¶10: End", null],
      ["body ¶11: Next section", null],
      ["footnote footnote 1: Foot", "¶2"],
      ["footnote footnote separator: sep", null],
      ["endnote endnote 1: End note", "¶2"],
      ["header section 1 header: Head", "¶10"],
      ["comment comment 1: Remark", "¶2"],
      ["text-box text box 1: Boxed", null],
      ["tracked-deletion ¶6: old", "¶6"],
    ],
  );
  assert.deepEqual(
    units.slice(2, 5).map((u) => u.cell?.ref),
    ["table 1, A1", "table 1, A1", "table 1, C1"],
  );
  assert.deepEqual(await unreadOf(bytes), [
    "symbols-unread WordDocument 1",
    "list-numbers-unread WordDocument 2",
    "hidden-words-kept WordDocument ¶2",
  ]);
  const macros = D.doc({ ...spec, tables: { oldMacros: [1, 0] } });
  assert.ok((await unreadOf(macros.bytes)).includes("part-not-opened WordDocument"));
  const seen = { parts: ["WordDocument"], modules: [], autoRun: [], suspicious: [], events: [] };
  assert.deepEqual((await structureOf(macros.bytes)).active, [
    {
      kind: "macros",
      part: "WordDocument",
      macros: { ...seen, unread: [{ part: "WordDocument", code: "macro-not-read" }] },
    },
  ]);
  const { envelope, links } = await structureOf(bytes);
  assert.deepEqual(
    envelope.map((e) => [e.author, e.initials, e.date]),
    [
      ["Bo", null, "1996-05-06T07:08:00"],
      ["Bo", null, "1996-05-06T07:09:00"],
      ["Dee", "DR", null],
    ],
  );
  assert.equal(links?.[0]?.partition, "deferred");
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a Word 6 file's text is read in the code page of its language", async () => {
  // Each of the two spells a word its own code page alone holds.
  const cyrillic = (s: string): number[] =>
    Array.from(s, (c) => (c >= "А" ? c.charCodeAt(0) - 0x410 + 0xc0 : c.charCodeAt(0)));
  const russian = D.doc({ old: old6(0x0419, cyrillic), stories: { body: [p("Мост"), p("и дорога")] } });
  assert.deepEqual(await linesOf(russian.bytes), ["body ¶1: Мост", "body ¶2: и дорога"]);
  // Two bytes of one character are two places of the text, so what follows them is where it was.
  const japanese = D.doc({
    old: { ...old6(0x0411, (s) => Array.from({ length: s.length }, (_, i) => s.charCodeAt(i))), pieces: true },
    stories: { body: [p("\u008b\u00b4 x"), p("\u0089\u00bb")] },
    pieces: [{ to: 1 }, { to: 8 }],
  });
  assert.deepEqual((await linesOf(japanese.bytes)).slice(1), ["body ¶2: 化"]);
  const whole = D.doc({ old: old6(0x0411), stories: { body: [p("\u008b\u00b4 x"), p("\u0089\u00bb")] } });
  assert.deepEqual(await linesOf(whole.bytes), ["body ¶1: 橋 x", "body ¶2: 化"]);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a Word 6 file's code page is told: the head's own character set, or its language's as assumed", async () => {
  const file = (charset: number, language = 0x0409): Uint8Array =>
    D.doc({ old: { ...old6(language), charset }, stories: { body: [p("caf\u008e")] } }).bytes;
  const told = async (bytes: Uint8Array) => {
    const { encoding } = (await open(bytes, "doc")).head;
    return [encoding?.encoding, encoding?.assumed, ...(await linesOf(bytes))];
  };
  assert.deepEqual(await told(file(256)), ["macintosh", false, "body ¶1: café"]);
  assert.deepEqual(await told(file(0)), ["windows-1252", true, "body ¶1: cafŽ"]);
  assert.deepEqual(await told(file(0, 0x0419)), ["windows-1251", true, "body ¶1: cafЋ"]);
  assert.deepEqual(await told(file(204)), ["windows-1251", false, "body ¶1: cafЋ"]);
  // The character set of DOS says no code page, so none is guessed.
  assert.deepEqual(await told(file(255)), ["code page 1", false, "body ¶1: caf\ufffd"]);
  // A later file states it of each piece of its text.
  assert.equal((await open(body(p("x")).bytes, "doc")).head.encoding, null);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a run in a font of another character set is read in that one, whoever names the font", async () => {
  const most = "\u00cc\u00ee\u00f1\u00f2";
  const font = (n: number): number[] => [93, ...u16(n)];
  const { bytes } = D.doc({
    old: old6(0x0409),
    stories: {
      body: [
        p("caf\u00e9 ", [most, font(1)], " caf\u00e9"),
        p([most, [80, ...u16(2)]]),
        { ...p(most), style: 3 },
        // One that says no more than the document does leaves it to the styles.
        { ...p([most, font(0)]), style: 1 },
        // A run's own character set goes before its font's.
        p([most, [73, 1, 161, 0, ...font(1)]]),
        p("tick ", ["\u00fc \u00a8", font(2)], " done"),
      ],
    },
    tables: {
      fonts: D.fonts(0, 204, 2),
      styles: D.styles(
        [
          { name: "Normal" },
          { name: "Cyr", run: font(1) },
          { name: "Run", kind: 2, run: font(1) },
          { name: "On it", basedOn: 1 },
        ],
        true,
      ),
    },
  });
  assert.deepEqual(await linesOf(bytes), [
    "body ¶1: café Мост café",
    "body ¶2: Мост",
    "body ¶3: Мост",
    "body ¶4: Мост",
    "body ¶5: Μξρς",
    "body ¶6: tick   done",
  ]);
  assert.deepEqual(await unreadOf(bytes), ["symbols-unread WordDocument 2"]);
});

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:8ghvb1 — Undetermined is a first-class answer
test("Word 95's text of two bytes a character is read in its code page, and stated where none is known", async () => {
  // A character of two bytes has its first in the higher half; the others stand alone in the lower.
  const pairs: Record<string, number> = { 橋: 0x8bb4, 化: 0x89bb };
  const encode = (s: string): number[] => Array.from(s, (c) => u16(pairs[c] ?? c.charCodeAt(0))).flat();
  const file = (language: number, more: Partial<D.DocSpec> = {}, pieces = false): Uint8Array =>
    D.doc({
      old: { language, encode, extended: true, pieces },
      stories: { body: [p("橋 x化"), p("abc", ["化", [92, 1]])] },
      ...more,
    }).bytes;
  const wanted = ["body ¶1: 橋 x化", "body ¶2: abc化"];
  assert.deepEqual(await linesOf(file(0x0411)), wanted);
  assert.deepEqual(await linesOf(file(0x0411, { pieces: [{ to: 3 }, { to: 9 }] }, true)), wanted);
  assert.deepEqual(await linesOf(file(0x0409, { tables: { fonts: D.fonts(0, 128) } })), wanted);
  assert.deepEqual(await linesOf(file(0x0409)), ["body ¶1: \ufffd x\ufffd", "body ¶2: abc\ufffd"]);
  assert.deepEqual(await unreadOf(file(0x0409)), [
    "part-partly-decoded WordDocument 3",
    "hidden-words-kept WordDocument ¶2",
  ]);
});

// ---- refusals and damage ----

const refusal = (code: C.DocumentCode, detail: string | null = null): C.DocumentRefusal => ({
  ok: false,
  code,
  detail,
});
const part = (code: C.PartCode, name: string, detail: C.PartDetail | null = null) => ({
  ok: false,
  code,
  part: name,
  detail,
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
// canon:8ghvb1 — Undetermined is a first-class answer
test("a file that cannot be read is refused by why", async () => {
  const good = body(p("Words"));
  const { tree, main, tables } = good;
  const head = (at: number, ...bytes: number[]): Uint8Array => {
    const b = main.slice();
    b.set(bytes, at);
    return b;
  };
  const clx = new DataView(main.buffer).getUint32(0x9a + 8 * 33, true);
  const broken = tables.slice();
  broken[clx] = 9;
  const long = readBounds.office.structural_part_bytes;
  const cases: [string, Uint8Array, unknown][] = [
    ["a workbook", ole({ Workbook: noise(5000) }).bytes, refusal("format-differs", "xls")],
    ["another program's", ole({ Contents: noise(5000) }).bytes, refusal("format-differs", "legacy-office")],
    ["words", new TextEncoder().encode("plain words"), refusal("format-differs", "no-evidence")],
    ["a web page", new TextEncoder().encode("<html><p>x"), refusal("format-differs", "html")],
    [
      "a damaged container",
      good.bytes.subarray(0, 700),
      part("part-unreadable", "allocation table", "member-truncated"),
    ],
    [
      "encrypted",
      ole({ ...tree, WordDocument: head(0x0b, 0x13) }).bytes,
      part("part-unreadable", "WordDocument", "member-encrypted"),
    ],
    [
      "older than its container",
      ole({ ...tree, WordDocument: head(2, 45, 0) }).bytes,
      refusal("format-differs", "legacy-word"),
    ],
    ["a head cut", ole({ ...tree, WordDocument: main.slice(0, 40) }).bytes, part("part-malformed", "WordDocument")],
    [
      "a head that runs on",
      ole({ ...tree, WordDocument: head(0x20, 0xff, 0xff) }).bytes,
      part("part-malformed", "WordDocument"),
    ],
    ["no tables", ole({ WordDocument: main }).bytes, part("part-unreadable", "1Table", "part-absent")],
    ["a table of pieces that is none", ole({ ...tree, "1Table": broken }).bytes, part("part-malformed", "1Table")],
    ["tables cut", ole({ ...tree, "1Table": tables.slice(0, 40) }).bytes, part("part-malformed", "1Table")],
    [
      "a table over a part's limit",
      ole({ ...tree, WordDocument: head(0x9a + 8 * 33 + 4, ...u32(long.standard + 1)) }).bytes,
      { ok: false, code: "over-limit", key: long.key, limit: long.standard, size: long.standard + 1 },
    ],
  ];
  for (const [what, bytes, wanted] of cases) assert.deepEqual(await C.openDocument(bytes, "doc"), wanted, what);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a body of any number of paragraphs is read, and more things beside them than may be held are refused with the limit", async () => {
  const { standard, key } = readBounds.office.retained_objects;
  assert.equal((await read(body(p("\r".repeat(standard))).bytes, "doc")).totals.paragraphs, standard + 1);
  // A field that ends is let go, and one that nothing ends is held.
  const fields = body(p(["\u0013\u0015".repeat(standard / 2 + 1), D.SPECIAL], "end"));
  assert.deepEqual(
    (await read(fields.bytes, "doc")).units.map((u) => u.text),
    ["end"],
  );
  const { bytes } = body(p("\u0013".repeat(standard / 2 + 1)));
  const doc = await open(bytes, "doc");
  const wanted = { ok: false, code: "over-limit", key, limit: standard, size: standard + 2 };
  assert.deepEqual(await doc.units(null), wanted);
  assert.deepEqual(await doc.structure(), wanted);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:2j973e — A container's extents have three states, and are never zero
test("a text that runs past what the file holds is read to there and stated, and its paragraphs are not counted", async () => {
  const good = body(p("Words"), p("and more"));
  const main = good.main.slice();
  new DataView(main.buffer).setUint32(0x4c, 900, true);
  const cut = ole({ ...good.tree, WordDocument: main }).bytes;
  const { units, totals } = await read(cut, "doc");
  assert.deepEqual(
    units.map((u) => u.text),
    ["Words", "and more"],
  );
  assert.equal(totals.paragraphs, null);
  assert.deepEqual(await unreadOf(cut), ["markup-unterminated WordDocument"]);
  const { facts } = await structureOf(cut);
  assert.deepEqual([facts.paragraphs, facts.tables], [null, null]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("pages of properties and tables that are damaged cost their properties and no words", async () => {
  const good = D.doc({
    stories: { body: [{ ...p("Words"), style: 1 }, cell(1, "in a cell"), rowEnd(1, D.definition([0, 9]))] },
    tables: { styles: D.styles([{ name: "a" }, { name: "b", id: 1 }]), authors: D.texts("A") },
  });
  const view = new DataView(good.main.buffer);
  const at = (index: number): number => 0x9a + 8 * index;
  const words = ["Words", "in a cell"];
  const damaged = async (...changes: (readonly [number, number])[]): Promise<string[]> => {
    const bytes = ole({ ...good.tree, WordDocument: patched(good.main, ...changes) }).bytes;
    assert.deepEqual(
      (await read(bytes, "doc")).units.map((u) => u.text),
      words,
    );
    // Said by each reading that meets it, and by the structure too.
    const { unread } = await structureOf(bytes);
    const said = await unreadOf(bytes);
    assert.deepEqual(
      unread.map((u) => u.code),
      said.map((s) => s.split(" ")[0]),
    );
    return said;
  };
  // A style's name is no word of the text; by the pages of properties words are told apart and decoded.
  assert.deepEqual(await damaged([at(1), 900_000]), ["part-malformed 1Table no-text-lost"]);
  // Nor does it list anything; the page a template is fetched from is told by its table alone.
  const missing = async (index: number): Promise<unknown> => {
    const main = patched(good.main, [at(index), 900_000], [at(index) + 4, 9]);
    return (await structureOf(ole({ ...good.tree, WordDocument: main }).bytes)).unread.map((u) => u.misses);
  };
  assert.deepEqual([await missing(1), await missing(32)], [[[]], [["active"]]]);
  for (const index of [12, 13])
    assert.deepEqual(await damaged([at(index), 900_000]), ["part-malformed 1Table"], `table ${index}`);
  const pages = view.getUint32(at(13), true);
  const table = good.tables.slice();
  new DataView(table.buffer).setUint32(pages + 8, 90_000, true);
  const lost = ole({ ...good.tree, "1Table": table }).bytes;
  assert.deepEqual(
    (await read(lost, "doc")).units.map((u) => u.text),
    words,
  );
  assert.deepEqual(await unreadOf(lost), ["part-malformed WordDocument"]);
});

// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("a file's own properties are read as it writes them, and where they are damaged that is stated", async () => {
  const property = (id: number, value: number[]) => ({ id, value });
  const set = (...all: { id: number; value: number[] }[]): Uint8Array => {
    let at = 8 + 8 * all.length;
    const places = all.flatMap(({ id, value }) => {
      const place = [...u32(id, at)];
      at += value.length;
      return place;
    });
    return Uint8Array.from([
      ...u16(0xfffe, 0),
      ...new Array(20).fill(0),
      ...u32(1),
      ...new Array(16).fill(0),
      ...u32(48),
      ...u32(at, all.length),
      ...places,
      ...all.flatMap((x) => x.value),
    ]);
  };
  const said = (...bytes: number[]): number[] => [...u32(0x1e, bytes.length), ...bytes];
  const file = (summary: Uint8Array): Uint8Array =>
    D.doc({ stories: { body: [p("x")] }, streams: { "\u0005SummaryInformation": summary } }).bytes;
  const cyrillic = set(
    property(1, [...u32(2), ...u16(1251), 0, 0]),
    property(2, said(0xcc, 0xee, 0xf1, 0xf2, 0)),
    property(4, [...u32(0x1f, 3), ...wide("Ян\0")]),
    property(9, said(0x33, 0)),
    property(12, [...u32(0x40), ...u32(0, 0)]),
    property(8, said()),
  );
  const none = { lastModifiedBy: null, created: null, modified: null };
  assert.deepEqual((await structureOf(file(cyrillic))).properties, {
    ...none,
    title: "Мост",
    creator: "Ян",
    revision: "3",
  });
  assert.equal((await open(file(cyrillic), "doc")).head.title, "Мост");
  for (const damaged of [noise(300), cyrillic.subarray(0, 100), set(property(2, [...u32(0x1e, 900), 65]))]) {
    const bytes = file(damaged);
    assert.equal((await structureOf(bytes)).properties, null);
    assert.deepEqual(await unreadOf(bytes), ["properties-unread \u0005SummaryInformation"]);
  }
  // Of a text in a code page that is not read, what is not ASCII is not guessed at; the rest is given.
  for (const page of [1, 10006, 10029, 37]) {
    const bytes = file(
      set(
        property(1, [...u32(2), ...u16(page), 0, 0]),
        property(4, said(0x4a, 0x8e, 0)),
        property(9, [...u32(0x1f, 2), ...wide("3\0")]),
      ),
    );
    assert.deepEqual((await structureOf(bytes)).properties, { ...none, title: null, creator: null, revision: "3" });
    assert.deepEqual(await unreadOf(bytes), ["properties-unread \u0005SummaryInformation encoding-undetermined"]);
  }
  const plain = file(set(property(1, [...u32(2), ...u16(850), 0, 0]), property(4, said(0x4a, 0x6f, 0))));
  assert.equal((await structureOf(plain)).properties?.creator, "Jo");
  assert.deepEqual(await unreadOf(plain), []);
  const bare = await structureOf(body(p("x")).bytes);
  assert.deepEqual([bare.properties, bare.unread], [null, []]);
});

test("a source lost at any time is unreadable, and never an exception or a shorter document", async () => {
  const { bytes } = D.doc({
    stories: { body: Array.from({ length: 300 }, (_, i) => p(`Paragraph ${i} ${"x".repeat(900)}`)) },
  });
  const lost = refusal("source-unreadable");
  for (let good = 0; ; good++) {
    let asked = 0;
    const source = {
      size: bytes.length,
      read: async (at: number, n: number): Promise<Uint8Array> => {
        if (asked++ >= good) throw new Error("lost");
        return bytes.slice(at, at + n);
      },
    };
    const doc = await C.openDocument(source, "doc");
    if (!doc.ok) {
      assert.deepEqual(doc, lost);
      continue;
    }
    const piece = await doc.units(null);
    if (asked > good) assert.deepEqual(piece, lost);
    else break;
  }
  const source = losable(bytes);
  const doc = await open(source, "doc");
  source.lost = true;
  assert.deepEqual(await doc.structure(), lost);
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a file damaged anywhere is refused or read with its codes, and never throws", async () => {
  let refused = 0;
  for (let seed = 1; seed <= 240; seed++) {
    const at = noise(40, seed);
    const bytes = WRITTEN.slice();
    for (let k = 0; k < 40; k += 4) bytes[(((at[k] ?? 0) << 8) | (at[k + 1] ?? 0)) % bytes.length] = at[k + 2] ?? 0;
    const doc = await C.openDocument(bytes, "doc");
    if (!doc.ok) {
      assert.notEqual(doc.code, "reader-failed", `seed ${seed}`);
      refused++;
      continue;
    }
    const answers = [await doc.units(null), await doc.structure()];
    for (const a of answers) assert.ok(a.ok || a.code !== "reader-failed", `seed ${seed}`);
  }
  assert.ok(refused < 200);
});
