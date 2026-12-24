// Files of Word for Windows 1 and 2, read through the contract. They are made here byte by byte: none of their time is at
// hand whose words may be kept with this code.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import * as C from "../contract.ts";
import { plc, time, u16, u32 } from "./support/doc.ts";
import { noise } from "./support/files.ts";
import { ole } from "./support/ole.ts";
import { readWithin } from "./support/small-heap.ts";
import { open, read } from "./support/texts.ts";
import * as W from "./support/word-windows.ts";

const { cell, p, rowEnd, run, wordWindows } = W;
const VERSIONS = [1, 2] as const;

const line = (u: C.Unit): string =>
  `${u.kind} ${u.place.kind === "doc-part" ? u.place.element : u.place.ref}: ${u.text}${u.hidden ? " (hidden)" : ""}`;
const linesOf = async (bytes: Uint8Array): Promise<string[]> => (await read(bytes, "doc")).units.map(line);
const unreadLine = ({ code, part, at, detail, count }: C.Unread): string =>
  [code, part, at?.ref, detail, count].filter((x) => x !== null && x !== undefined).join(" ");
const unreadOf = async (bytes: Uint8Array): Promise<string[]> =>
  (await read(bytes, "doc")).pieces.flatMap((x) => x.unread).map(unreadLine);
async function structureOf(bytes: Uint8Array): Promise<C.DocumentStructure> {
  const structure = await (await open(bytes, "doc")).structure();
  assert.ok(structure.ok, JSON.stringify(structure));
  return structure;
}
const lengthOf = (version: 1 | 2, ...all: W.ParaSpec[]): number =>
  all.reduce(
    (n, { runs, mark }) =>
      n + runs.reduce((k, r) => k + (typeof r === "string" ? r : r[0]).length, 0) + (mark?.length ?? 3 - version),
    0,
  );

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
test("a file of either version is read whole: its body in order, then each kind of text beside it", async () => {
  for (const version of VERSIONS) {
    const special = run(version, { special: true });
    const sheet = W.styles(
      33,
      new Map<number, W.StyleSpec>([
        [0, { name: "" }],
        [254, { name: "", base: 0 }],
        [253, { name: "", base: 0 }],
        // The user's own: one hides what it is of, one based on it turns that about, and one numbers its paragraphs.
        [1, { name: "Aside", base: 253, run: run(version, { hidden: true }) }],
        [2, { name: "Shown", base: 1, run: run(version, { hidden: true }) }],
        [3, { name: "Counted", base: 0, changes: [13, 10] }],
      ]),
    );
    const first: W.ParaSpec[] = [
      { runs: ["Minutes"], style: 254 },
      p("Plain ", ["unseen", run(version, { hidden: true })], " end", ["\u0002\u0005", special]),
      p(["added", run(version, { inserted: true })], " and \u0013 REF x \u0014shown\u0015"),
      { runs: ["Aside"], style: 1 },
      { runs: ["Turned"], style: 2 },
      { runs: ["Counted"], style: 3 },
      cell("a1"),
      cell("b1"),
      rowEnd(version, [0, 1000, 3000]),
      cell("across"),
      cell(""),
      rowEnd(version, [0, 1000, 3000], [1, 2]),
      { runs: ["Last of the first"], mark: "\f" },
    ];
    const second = [p("caf\u00e9")];
    const [begun, end] = [lengthOf(version, ...first), lengthOf(version, ...first, ...second)];
    const notes = [p(["\u0002", special], " a note"), p(["\u0002", special], " another")];
    const said = [p(["\u0005", special], " a remark")];
    const headers = [p("Odd head"), p("First foot"), p("Second head")];
    const ends = (all: W.ParaSpec[]): number[] => {
      const places = all.map((_, i) => lengthOf(version, ...all.slice(0, i)));
      const whole = lengthOf(version, ...all);
      return [...places, whole, whole + 1];
    };
    const mark = lengthOf(version, first[0] as W.ParaSpec) + "Plain unseen end".length;
    const initials = [2, 0x41, 0x42, ...new Array(17).fill(0)];
    const settings = [
      ...new Array(version === 1 ? 34 : 20).fill(0),
      ...u32(time(1991, 11, 5, 14, 30), time(1992, 2, 3, 9, 5)),
      ...new Array(8).fill(0),
    ];
    if (version === 1) settings[46] = 7;
    const bytes = wordWindows(version, {
      stories: { body: [...first, ...second], footnotes: notes, headers, comments: said },
      sections: [
        [begun, 0b100010],
        [end, 0b000010],
      ],
      tables: {
        styles: sheet,
        footnoteMarks: plc([mark, begun, end], [1, 0], [1, 0]),
        footnoteTexts: plc(ends(notes)),
        headerTexts: plc(ends(headers)),
        commentMarks: plc([mark + 1, end], initials),
        commentTexts: plc(ends(said)),
        ...(version === 2 ? { commentAuthors: [4, ...Array.from("Jane", (c) => c.charCodeAt(0))] } : {}),
        associations: W.texts("", "", "Council minutes", "", "", "", "A Clerk", "B Clerk"),
        settings,
      },
    });
    const found = await C.detectFormat(bytes, null);
    assert.equal(JSON.stringify(found).includes('"doc"'), true, JSON.stringify(found));
    const { head } = await open(bytes, "doc");
    assert.deepEqual([head.format, head.variant, head.title], ["doc", null, "Council minutes"]);
    assert.deepEqual(head.encoding, { encoding: "windows-1252", assumed: true, replaced: 0, disagree: null });
    assert.deepEqual(await linesOf(bytes), [
      "heading ¶1: Minutes",
      "body ¶2: Plain unseen end",
      "body ¶3: added and shown",
      "heading ¶4: Aside (hidden)",
      "heading ¶5: Turned",
      "body ¶6: Counted",
      "table-cell ¶7: a1",
      "table-cell ¶8: b1",
      "table-cell ¶9: across",
      "body ¶11: Last of the first",
      "body ¶12: caf\u00e9",
      "footnote footnote 1:  a note",
      "footnote footnote 2:  another",
      "header section 1 header: Odd head",
      "header section 2 header: Second head",
      "footer section 1 first footer: First foot",
      "comment comment 1:  a remark",
    ]);
    assert.deepEqual(await unreadOf(bytes), [
      "list-numbers-unread WordDocument 1",
      "hidden-words-kept WordDocument ¶2",
    ]);
    const structure = await structureOf(bytes);
    assert.deepEqual(structure.properties, {
      creator: "A Clerk",
      lastModifiedBy: "B Clerk",
      created: "1991-11-05T14:30:00",
      modified: "1992-02-03T09:05:00",
      title: "Council minutes",
      revision: version === 1 ? "7" : null,
    });
    assert.deepEqual(
      structure.tables?.map((t) => [t.rows, t.columns]),
      [[2, 2]],
    );
    // Who commented on a file of Word 1 no description tells.
    const [initial, author] = version === 1 ? [null, null] : ["AB", "Jane"];
    assert.deepEqual(
      structure.envelope.map((e) => [e.item, e.at?.ref, e.text, e.initials, e.author]),
      [
        ["tracked-change", "¶3", "added", null, null],
        ["comment", "¶2", " a remark", initial, author],
      ],
    );
  }
});

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
test("words deleted with changes tracked are given as deletions; Word 1's struck words, which may be either, as text and stated", async () => {
  const made = (version: 1 | 2, one: number[]): Uint8Array =>
    wordWindows(version, { stories: { body: [p("kept ", ["struck", one])] } });
  assert.deepEqual(await linesOf(made(2, run(2, { deleted: true }))), [
    "body ¶1: kept ",
    "tracked-deletion ¶1: struck",
  ]);
  assert.deepEqual(await linesOf(made(2, run(2, { struck: true }))), ["body ¶1: kept struck"]);
  const either = made(1, run(1, { struck: true }));
  assert.deepEqual(await linesOf(either), ["body ¶1: kept struck"]);
  assert.deepEqual(await unreadOf(either), ["deleted-words-untold WordDocument ¶1"]);
});

test("a file saved in haste is read in the document's order, each piece's own changes with it", async () => {
  for (const version of VERSIONS) {
    const mark = version === 1 ? "\r\n" : "\r";
    const text = [`one${mark}`, "gone", "unseen", ` two${mark}`, `Head${mark}`];
    const ends = text.map((_, i) => text.slice(0, i + 1).join("").length);
    const property = [0, 1 | (0 << 1), (67 << 1) | (1 << 8), 0, 1 | (1 << 1)];
    const spec: W.WindowsSpec = {
      stories: { body: [{ runs: [text.slice(0, 1).join("")], mark: "" }, p(`goneunseen two`), p("Head")] },
      pieces: ends.map((to, i) => [to, property[i] ?? 0]),
      // The first has changes of every kind of length before the one that counts.
      lists: [
        [16, 1, 0, 23, 255, 1, 9, 9, 9, 9, 1, 8, 8, 8, 70, 1, 2, 3, 57, 2, 53, 0, 53, 1],
        [2, 254],
      ],
    };
    const bytes = wordWindows(version, spec);
    assert.deepEqual(await linesOf(bytes), [
      "body ¶1: one",
      "body ¶2: unseen two",
      "heading ¶3: Head",
      "tracked-deletion ¶2: gone",
    ]);
    assert.deepEqual(await unreadOf(bytes), ["hidden-words-kept WordDocument ¶2"]);
    // Changes of styles, and of formatting to the style's, whose form no description gives.
    const restyled = (...lists: number[][]): Promise<string[]> =>
      unreadOf(wordWindows(version, { ...spec, lists: [[53, 1], ...lists] }));
    const kept = "hidden-words-kept WordDocument ¶2";
    assert.deepEqual(await restyled([3, 3, 1, 1, 2]), [kept, "styles-untold WordDocument"]);
    assert.deepEqual(await restyled([4, 1]), [kept, "styles-untold WordDocument"]);
    assert.deepEqual(await restyled([78, 1, 128]), [kept, "hidden-words-untold WordDocument"]);
    // One of its pieces names a list that the file has not.
    assert.deepEqual(await unreadOf(wordWindows(version, { ...spec, lists: [[53, 1]] })), [
      "part-malformed WordDocument",
      kept,
    ]);
    // Pieces that end before the text does: in Word 2 the words there are are read, and Word 1's are not told to be so.
    const cut = await C.openDocument(wordWindows(version, { ...spec, pieces: spec.pieces?.slice(0, 1) ?? [] }), "doc");
    assert.equal(cut.ok, version === 2);
  }
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the text is read in the code page that the head, the country or a run's font names", async () => {
  const said = async (version: 1 | 2, spec: Partial<W.WindowsSpec>, ...runs: W.RunSpec[]) => {
    const bytes = wordWindows(version, { stories: { body: [p(...runs)] }, ...spec });
    const { encoding } = (await open(bytes, "doc")).head;
    return [(await read(bytes, "doc")).units.map((u) => u.text).join(), encoding?.encoding, encoding?.assumed];
  };
  assert.deepEqual(await said(2, { charset: 204 }, "\u00c4\u00e0"), ["Да", "windows-1251", false]);
  assert.deepEqual(await said(2, { language: 0x415 }, "\u00b3"), ["ł", "windows-1250", true]);
  assert.deepEqual(await said(1, { language: 48 }, "\u00b3"), ["ł", "windows-1250", true]);
  assert.deepEqual(await said(1, { language: 0x408 }, "\u00e1"), ["α", "windows-1253", true]);
  assert.deepEqual(await said(2, { charset: 128 }, "\u0082\u00a0x"), ["あx", "shift_jis", false]);
  const fonts = W.fonts(2, ["Tms Rmn", 0], ["Symbol", 2], ["Greek", 161]);
  const own = [p("a", ["\u00e1", run(2, { font: 2 })], ["\u00a8", run(2, { font: 1 })])];
  const bytes = wordWindows(2, { stories: { body: own }, tables: { fonts } });
  assert.deepEqual(await linesOf(bytes), ["body ¶1: aα"]);
  assert.deepEqual(await unreadOf(bytes), ["symbols-unread WordDocument 1"]);
  // Word 1 lists its fonts from the fourth on, and tells those of symbols by their names alone.
  const first = [p("a", ["b", run(1, { font: 1 })], ["c", run(1, { font: 3 })], ["d", run(1, { font: 4 })])];
  const listed = W.fonts(1, ["Courier", 0], ["Wingdings", 0]);
  assert.deepEqual(await linesOf(wordWindows(1, { stories: { body: first }, tables: { fonts: listed } })), [
    "body ¶1: ac",
  ]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a picture is known by its hash or stated, and an object, macros and a template's texts are stated", async () => {
  const metafile = [...noise(60)];
  const sha = createHash("sha256").update(Uint8Array.from(metafile)).digest("hex");
  for (const version of VERSIONS) {
    for (const long of version === 1 ? [{}] : [{}, { long: true } as const]) {
      const at = { special: true, picture: W.EXTRA_AT, ...long } as const;
      const shown = (kind: number, bytes: number[], more = {}): Uint8Array =>
        wordWindows(version, {
          stories: { body: [p("a"), p(["\u0001", run(version, { ...at, ...more })])] },
          extra: W.picture(version, kind, bytes),
        });
      const drawn = await structureOf(shown(8, metafile));
      assert.deepEqual(
        drawn.images?.map((i) => [i.part, i.mime]),
        [[sha, "image/wmf"]],
      );
      assert.deepEqual(await unreadOf(shown(8, metafile)), ["picture-unread WordDocument ¶2"]);
      assert.equal((await structureOf(shown(97, metafile))).images, null);
      assert.deepEqual((await structureOf(shown(98, [5, 97, 46, 98, 109, 112]))).images, []);
      if (version === 2)
        assert.deepEqual(await unreadOf(shown(8, metafile, { object: true })), ["part-not-opened WordDocument ¶2"]);
    }
    const template = wordWindows(version, {
      stories: { body: [p("Words")], macros: [p("Sub MAIN")] },
      flags: 1,
      tables: { macroNames: W.texts("AutoOpen") },
    });
    template.set(u16(4), 8);
    assert.equal((await open(template, "doc")).head.variant, "dot");
    assert.deepEqual(await linesOf(template), ["body ¶1: Words"]);
    const { unread, active } = await structureOf(template);
    assert.deepEqual(unread.map(unreadLine), ["part-not-opened WordDocument"]);
    assert.equal(JSON.stringify(active).includes("macro-not-read"), true, JSON.stringify(active));
  }
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("a file of no known number, one with a password and one that begins like these are told apart", async () => {
  const kept = { ok: false, code: "part-unreadable", part: "WordDocument", detail: "member-encrypted" };
  const unknown = { ok: false, code: "format-differs", detail: "legacy-word" };
  const broken = { ok: false, code: "part-malformed", part: "WordDocument", detail: null };
  for (const version of VERSIONS) {
    const bytes = wordWindows(version, { stories: { body: [p("Words")] } });
    const as = async (at: number, ...values: number[]): Promise<unknown> => {
      const other = bytes.slice();
      other.set(values, at);
      const doc = await C.openDocument(other, "doc");
      return doc.ok ? null : doc;
    };
    assert.deepEqual(await as(0x0b, 1), kept);
    assert.deepEqual(await as(2, 40), unknown);
    assert.deepEqual(await as(0x18, ...u32(0x7fffffff)), broken);
    assert.deepEqual(await as(0x34, ...u32(0)), broken);
    // Text that begins in the head.
    assert.deepEqual(await as(0x18, ...u32(0)), broken);
    const short = await C.openDocument(bytes.subarray(0, 0x30), "doc");
    assert.deepEqual(short, broken);
    // One in a compound file is read as one alone is.
    assert.deepEqual(await linesOf(ole({ WordDocument: bytes }).bytes), ["body ¶1: Words"]);
  }
  const table = Uint8Array.from([0xdb, 0xa5, 0x3b, 0x61, 0x0d, 0x0a, 0x31, 0x3b, 0x32, 0x0d, 0x0a]);
  assert.equal(JSON.stringify(await C.detectFormat(table, "text/csv")).includes("delimited"), true);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("tables that lie cost what they tell and no words, and that is stated", async () => {
  for (const version of VERSIONS) {
    const bytes = wordWindows(version, {
      stories: { body: [p("a ", ["unseen", run(version, { hidden: true })]), p("b")], headers: [p("Head")] },
      sections: [[9, 2]],
      tables: { styles: W.styles(1, new Map([[0, { name: "" }]])), fonts: W.fonts(version, ["x", 0]) },
    });
    const words = ["body ¶1: a unseen", "body ¶2: b", "header headers: Head"];
    // The runs' pages, the paragraphs', the style sheet, the fonts and the sections, each past the file's end.
    for (const at of [0xa0, 0xa6, 0x5e, 0xb2, 0x7c]) {
      const other = bytes.slice();
      other.set(u32(0x7ffffff0), at);
      assert.deepEqual(await linesOf(other), words, `${version} ${at}`);
      assert.ok(
        (await unreadOf(other))
          .concat((await structureOf(other)).unread.map(unreadLine))
          .includes("part-malformed WordDocument"),
        `${version} ${at}`,
      );
    }
    // Text of which the head has more than the file, and pages of properties that end before it does.
    const more = bytes.slice();
    more.set(u32(5000), 0x34);
    assert.ok((await unreadOf(more)).some((one) => one.startsWith("markup-unterminated")));
    // Text of which the parts have less than the file.
    const less = bytes.slice();
    less.set(u32(5), 0x34);
    assert.ok((await unreadOf(less)).includes("part-malformed WordDocument"));
    // A page of runs that begins after the text does: what the words before it hide can't be told.
    const late = bytes.slice();
    const runs = new DataView(bytes.buffer).getUint32(0xa0, true);
    late.set(u32(new DataView(bytes.buffer).getUint32(runs, true) + 5), runs);
    assert.ok((await unreadOf(late)).includes("part-malformed WordDocument"));
    const page = 512 * new DataView(bytes.buffer).getUint16(new DataView(bytes.buffer).getUint32(0xa0, true) + 8, true);
    // Word 2 may leave its table of pages short of those it wrote; the head says where they are.
    if (version === 2) {
      const hidden = ["body ¶1: a (hidden)"];
      const all = wordWindows(2, { stories: { body: [p(["a", run(2, { hidden: true })])] } });
      const first = new DataView(all.buffer).getUint32(0xa0, true) + 8;
      all.set([...all.subarray(first, first + 2)], 0x13e);
      all.set(u16(1), 0x142);
      all.set(u16(0), 0xa4);
      assert.deepEqual([await linesOf(all), await unreadOf(all)], [hidden, []]);
    }
    const none = bytes.slice();
    none[page + 511] = 200;
    assert.deepEqual((await linesOf(none))[0], "body ¶1: a unseen");
    assert.ok((await unreadOf(none)).includes("part-malformed WordDocument"));
  }
});

test("a file damaged anywhere is refused or read with its codes, and never throws", async () => {
  let refused = 0;
  for (const version of VERSIONS) {
    const body = [p("one"), p(["two", run(version, { hidden: true })]), cell("c"), rowEnd(version, [0, 9]), p("end")];
    const length = lengthOf(version, ...body);
    const bytes = wordWindows(version, {
      stories: { body, footnotes: [p("note")] },
      sections: [[length, 2]],
      pieces: [
        [5, 1],
        [length + 7 - version, 0],
      ],
      lists: [[67, 1]],
      tables: {
        styles: W.styles(
          33,
          new Map([
            [0, { name: "" }],
            [1, { name: "Own", base: 0 }],
          ]),
        ),
        footnoteMarks: plc([2, length], [0, 0]),
        footnoteTexts: plc([0, 7 - version, 8 - version]),
        fonts: W.fonts(version, ["Symbol", 2]),
      },
    });
    for (let seed = 1; seed <= 200; seed++) {
      const at = noise(24, seed);
      const other = bytes.slice();
      // Half of them in the head, where every table's place is.
      for (let k = 0; k < 24; k += 4) {
        const place = ((at[k] ?? 0) << 8) | (at[k + 1] ?? 0);
        other[4 + (place % (k % 8 === 0 ? 0x144 : other.length - 4))] = at[k + 2] ?? 0;
      }
      const doc = await C.openDocument(seed % 5 === 0 ? other.subarray(0, 600 + 13 * seed) : other, "doc");
      if (!doc.ok) {
        assert.notEqual(doc.code, "reader-failed", `seed ${seed}`);
        refused++;
        continue;
      }
      for (const a of [await doc.units(null), await doc.structure()])
        assert.ok(a.ok || a.code !== "reader-failed", `seed ${seed}`);
    }
  }
  assert.ok(refused < 300, `${refused}`);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("100,000 paragraphs are read in the memory a Worker has", async () => {
  const COUNT = 100_000;
  const paragraph = p("some words of it ", ["more", run(2, { font: 1 })]);
  const bytes = wordWindows(2, { stories: { body: new Array(COUNT).fill(null).map(() => ({ ...paragraph })) } });
  const came = await readWithin(128, { bytes, format: "doc" });
  assert.ok("units" in came, JSON.stringify(came));
  assert.deepEqual([came.units, came.chars, came.unread], [COUNT, 21 * COUNT, []]);
});
