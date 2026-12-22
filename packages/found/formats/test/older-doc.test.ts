// Word's files from before Word 6: Word for Windows 1 and 2, for the Macintosh 1, 3, 4 and 5, and for DOS. The files are
// written here (`support/older-doc.ts`); none is one that Word itself saved.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import * as C from "../contract.ts";
import { cat, noise, served } from "./support/files.ts";
import {
  type Kind,
  order,
  type PagedGiven,
  type PagesGiven,
  p,
  paged,
  type WordGiven,
  word,
} from "./support/older-doc.ts";
import { ole } from "./support/ole.ts";
import { opened, placed, structureOf as structure, told, type Whole, whole } from "./support/rows.ts";

const WINDOWS = ["windows1", "windows2"] as const;
const KINDS: readonly Kind[] = [...WINDOWS, "macintosh3", "macintosh4", "macintosh5"];
const isMac = (kind: Kind): boolean => kind.startsWith("macintosh");
/** What ends a paragraph: Word for Windows writes two marks where the Macintosh writes one. */
const endOf = (kind: Kind): string => (isMac(kind) ? "\r" : "\r\n");
const HEADING_1 = 254;

const read = (bytes: Uint8Array, how?: Parameters<typeof whole>[2]): Promise<Whole> => whole(bytes, "doc", how);
const structureOf = (bytes: Uint8Array): Promise<C.DocumentStructure> => structure(bytes, "doc");
const lines = (r: Whole): string[] => r.units.map((u) => `${u.kind} ${u.place.ref}: ${u.text}`);
const codes = (unread: readonly C.Unread[]): string[] =>
  unread.map((u) => [u.code, u.at?.ref, u.count].filter((x) => x != null).join(" "));

/** The look of a run whose flags are these, by their bits from the lowest. */
const look = (kind: Kind, ...bits: readonly number[]): Uint8Array =>
  order(isMac(kind)).flags(
    bits.reduce((n, bit) => n | (1 << bit), 0),
    2,
  );
const [BOLD, DELETED, HIDDEN, INSERTED, SPECIAL] = [0, 2, 7, 8, 9] as const;

const inCell = { list: [24, 1] };
/** The mark that ends a row of cells, each with its flags. */
function rowEnd(kind: Kind, flags: readonly number[], mark = "\x07") {
  const { u16, flags: bits } = order(isMac(kind));
  const cells = flags.map((f) => cat(bits(f, 2), new Uint8Array(8)));
  const definition = cat(
    [flags.length],
    u16(...Array.from({ length: flags.length + 1 }, (_, i) => 1000 * i)),
    ...cells,
  );
  return p(mark, { list: cat([24, 1, 25, 1, 154], u16(definition.length + 1), definition) });
}

/** A document of all that every one of these forms holds. */
function full(kind: Kind): WordGiven {
  const end = endOf(kind);
  const mark = isMac(kind) ? "\x05" : "\x02";
  const noted = { text: mark, ...(isMac(kind) ? {} : { look: look(kind, SPECIAL) }) };
  const body = [
    p(`The heading${end}`, { style: HEADING_1 }),
    {
      runs: [
        { text: "Plain, " },
        { text: "hidden", look: look(kind, HIDDEN) },
        { text: " and " },
        { text: "bold", look: look(kind, BOLD) },
        noted,
        { text: `.${end}` },
      ],
    },
    p("A1\x07", inCell),
    p("B1\x07", inCell),
    rowEnd(kind, [0, 0]),
    p("A2\x07", inCell),
    p("B2\x07", inCell),
    rowEnd(kind, [0, 0]),
    p(`Based on a heading${end}`, { style: 1 }),
    p(`Last${end}`),
  ];
  return {
    body,
    styles: new Map([
      [0, {}],
      [HEADING_1, { base: 0 }],
      [1, { name: "Mine", base: HEADING_1 }],
    ]),
    footnotes: [{ runs: [noted, { text: ` The note${end}` }] }],
    footnoteMarks: [11 + end.length + 7 + 6 + 5 + 4],
    headers: [p(`At the head${end}`)],
    // The one kind of header its section has: that of every page.
    sections: [{ list: [128, 2] }],
  };
}

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("a Word file from before Word 6 is known by its first bytes, whatever is declared", async () => {
  const known = (declared: C.DeclaredAgrees) => ({ ok: true, format: "doc", variant: null, by: "signature", declared });
  const files = [
    ...KINDS.map((kind) => word(kind, full(kind))),
    // Word 1 for OS/2 has a number of its own.
    word("windows1", { ...full("windows1"), mark: 0xa59c }),
    paged("dos", { body: [{ runs: [{ text: "x\r\n" }] }] }),
    paged("macintosh1", { body: [{ runs: [{ text: "x\r" }] }] }),
  ];
  for (const bytes of files) {
    assert.deepEqual(await C.detectFormat(bytes, "application/msword"), known("same"));
    assert.deepEqual(await C.detectFormat(bytes, null), known("none"));
    assert.deepEqual(await C.detectFormat(bytes, "text/plain"), known("other"));
    assert.deepEqual(await C.openDocument(bytes, "xls"), { ok: false, code: "format-differs", detail: "doc" });
    await opened(bytes, "doc");
  }
  // The first two bytes alone are too few: a number none of these programs wrote after them is no such file's.
  const wrong = files[1]?.slice() ?? assert.fail();
  wrong[2] = 44;
  assert.deepEqual(await C.detectFormat(wrong, "application/msword"), {
    ok: true,
    format: null,
    unread: "legacy-word",
    by: "declared-type",
    declared: "same",
  });
});

test("the words, headings, tables, notes and headers of each are read at their own places", async () => {
  for (const kind of KINDS) {
    const bytes = word(kind, full(kind));
    const r = await read(bytes);
    assert.deepEqual(
      lines(r),
      [
        "heading ¶1: The heading",
        "body ¶2: Plain, hidden and bold.",
        "table-cell ¶3: A1",
        "table-cell ¶4: B1",
        "table-cell ¶5: A2",
        "table-cell ¶6: B2",
        "heading ¶7: Based on a heading",
        "body ¶8: Last",
        "footnote footnote 1:  The note",
        "header section 1 header: At the head",
      ],
      kind,
    );
    const cells = r.units.flatMap((u) => (u.cell === null ? [] : [u.cell.cell]));
    assert.deepEqual(cells, ["A1", "B1", "A2", "B2"]);
    assert.equal(r.units.find((u) => u.kind === "footnote")?.anchor?.ref, "¶2", kind);
    // canon:4bc8f8 — A Word document is given with its tracked changes accepted, and its fields as they were last shown
    assert.deepEqual(codes(r.unread), ["hidden-words-kept ¶2"], kind);
    const beside = await structureOf(bytes);
    placed(r, beside);
    assert.deepEqual(beside.unread, [], kind);
    // Read in the smallest pieces, each from the file opened anew, it is the same.
    assert.deepEqual((await read(bytes, { again: true, budget: { units: 1 } })).units, r.units, kind);
  }
});

test("cells merged across, and a row whose end is two marks, are one row's", async () => {
  for (const kind of KINDS)
    for (const mark of isMac(kind) ? ["\x07"] : ["\x07", "\r\n", "\x07\x07"]) {
      const end = endOf(kind);
      const body = [
        p("Wide\x07", inCell),
        p("\x07", inCell),
        p("C1\x07", inCell),
        // The first of the cells merged and the one merged with it.
        rowEnd(kind, [1, 2, 0], mark),
        p("A2\x07", inCell),
        p(`B2${end}`, inCell),
        p("more\x07", inCell),
        p("C2\x07", inCell),
        rowEnd(kind, [0, 0, 0], mark),
        p(`After${end}`),
      ];
      const r = await read(word(kind, { body }));
      assert.deepEqual(
        r.units.map((u) => [u.text, u.cell?.cell]),
        [
          ["Wide", "A1"],
          ["C1", "C1"],
          ["A2", "A2"],
          ["B2", "B2"],
          ["more", "B2"],
          ["C2", "C2"],
          ["After", undefined],
        ],
        `${kind} ${JSON.stringify(mark)}`,
      );
      assert.deepEqual(r.unread, []);
    }
});

test("Word for Windows' fields show what they last showed, and its link is told", async () => {
  for (const kind of WINDOWS) {
    const body = [
      p("Page \x13 PAGE \x149\x15 of \x13 NUMPAGES \x15it.\r\n"),
      p('See \x13 HYPERLINK "https://example.org/a" \x14the page\x15.\r\n'),
      p("A field \x13 DATE never ended\r\n"),
    ];
    const bytes = word(kind, { body });
    const r = await read(bytes);
    assert.deepEqual(
      r.units.map((u) => u.text),
      ["Page 9 of it.", "See the page.", "A field  DATE never ended"],
      kind,
    );
    assert.deepEqual(
      (await structureOf(bytes)).links?.map((l) => ["url" in l ? l.url : l.partition, l.from?.ref]),
      [["https://example.org/a", "¶2"]],
    );
  }
});

// canon:4bc8f8 — A Word document is given with its tracked changes accepted, and its fields as they were last shown
test("Word 2's tracked changes are accepted, and what was deleted is given as that", async () => {
  const body = [
    {
      runs: [
        { text: "Kept " },
        { text: "gone ", look: look("windows2", DELETED) },
        { text: "added", look: look("windows2", INSERTED) },
        { text: ".\r\n" },
      ],
    },
  ];
  const bytes = word("windows2", { body });
  assert.deepEqual(lines(await read(bytes)), ["body ¶1: Kept added.", "tracked-deletion ¶1: gone "]);
});

test("comments of Word for Windows are read, each with its author", async () => {
  for (const kind of WINDOWS) {
    const special = { text: "\x05", look: look(kind, SPECIAL) };
    const bytes = word(kind, {
      body: [{ runs: [{ text: "A claim" }, special, { text: ".\r\n" }] }],
      comments: [{ runs: [special, { text: "Is it so?\r\n" }] }],
      commentMarks: [7],
      initials: ["AB"],
      authors: ["Ann Berg"],
    });
    const r = await read(bytes);
    assert.deepEqual(told(r), [
      ["body", "¶1", "A claim."],
      ["comment", "comment 1", "Is it so?"],
    ]);
    assert.equal(r.units[1]?.anchor?.ref, "¶1");
    const envelope = JSON.stringify((await structureOf(bytes)).envelope);
    assert.ok(envelope.includes("Ann Berg"), envelope);
  }
});

test("a file saved in haste is read in its pieces' order, with what each changes", async () => {
  for (const kind of KINDS) {
    const end = endOf(kind);
    const texts = [`Second${end}`, `First${end}`, "Dead", `Third${end}`];
    const at = texts.map((_, i) => texts.slice(0, i).join("").length);
    const piece = (i: number, change?: number) => ({
      from: at[i] ?? 0,
      to: (at[i] ?? 0) + (texts[i] ?? "").length,
      ...(change === undefined ? {} : { change }),
    });
    const given: WordGiven = {
      body: texts.map((text) => p(text)),
      pieces: [piece(1), piece(0, 0), piece(3)],
      // A piece's text is hidden by the change it names.
      lists: [[67, 1]],
    };
    const bytes = word(kind, given);
    // How many characters there are is what the pieces hold.
    const { u32 } = order(isMac(kind));
    const total = texts.join("").length - 4;
    bytes.set(u32(total), isMac(kind) ? (kind === "macintosh3" ? 0x7c : 0x24) : 0x34);
    const r = await read(bytes);
    assert.deepEqual(
      r.units.map((u) => [u.text, u.hidden]),
      [
        ["First", false],
        ["Second", true],
        ["Third", false],
      ],
      kind,
    );
    assert.deepEqual(r.unread, [], kind);
  }
});

test("a file of very many paragraphs and looks is read over all of its pages of properties", async () => {
  for (const kind of KINDS) {
    const body = Array.from({ length: 400 }, (_, i) => ({
      runs: [{ text: `n${i} ` }, { text: "b", look: look(kind, BOLD) }, { text: endOf(kind) }],
      ...(i % 50 === 0 ? { style: HEADING_1 } : {}),
    }));
    const styles = new Map([
      [0, {}],
      [HEADING_1, {}],
    ]);
    const r = await read(word(kind, { body, styles }));
    assert.equal(r.units.length, 400, kind);
    assert.deepEqual(
      r.units.flatMap((u, i) => (u.kind === "heading" ? [i] : [])),
      [0, 50, 100, 150, 200, 250, 300, 350],
      kind,
    );
    assert.equal(r.units[399]?.text, "n399 b");
    assert.deepEqual(r.unread, []);
  }
});

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("the encoding is the one the file states, or the system's of its machine, stated as assumed", async () => {
  const encodingOf = async (bytes: Uint8Array) => (await opened(bytes, "doc")).head.encoding;
  const mac = word("macintosh5", { body: [p("caf\x8e \xa5\r")] });
  assert.deepEqual((await read(mac)).units[0]?.text, "café •");
  assert.deepEqual([(await encodingOf(mac))?.encoding, (await encodingOf(mac))?.assumed], ["macintosh", true]);
  // A font of Word 2 states its characters' set: this one is Greek.
  const greek = word("windows2", {
    fonts: [
      { name: "Tms Rmn", charset: 0 },
      { name: "Greek", charset: 161 },
    ],
    body: [
      {
        runs: [{ text: "\xe1 " }, { text: "\xe1", look: [0, 0, 2, 0, 1, 0] }, { text: "\r\n" }],
      },
    ],
  });
  assert.equal((await read(greek)).units[0]?.text, "á α");
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the number of a country, where Word 1 has it, is read as no language", async () => {
  // The United States, Spain, Italy and Norway; as languages 1 would be Arabic and 34 Ukrainian.
  for (const language of [1, 34, 39, 47]) {
    const r = await read(word("windows1", { body: [p("caf\xe9\r\n")], language }));
    assert.deepEqual(
      [r.units[0]?.text, r.head.encoding?.encoding, r.head.encoding?.assumed],
      ["café", "windows-1252", true],
      String(language),
    );
  }
  assert.equal((await read(word("windows1", { body: [p("\xcc\r\n")], language: 0x419 }))).units[0]?.text, "М");
});

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
test("the characters of a font of DOS's own set, whose code page is in no file, are not guessed", async () => {
  const bytes = word("windows2", {
    fonts: [
      { name: "Tms Rmn", charset: 0 },
      { name: "Terminal", charset: 255 },
    ],
    body: [{ runs: [{ text: "\xe9 " }, { text: "ab\x82\x9b", look: [0, 0, 2, 0, 1, 0] }, { text: "\r\n" }] }],
  });
  const r = await read(bytes);
  assert.deepEqual([r.units[0]?.text, codes(r.unread)], ["é ab\ufffd\ufffd", ["part-partly-decoded 2"]]);
});

test("what Word for Windows says of itself beside the text is told", async () => {
  for (const kind of WINDOWS) {
    const settings = cat(
      new Uint8Array(0x14),
      time(1992, 3, 4, 9, 30),
      time(1993, 12, 31, 23, 59),
      new Uint8Array(4),
      [7, 0],
    );
    const bytes = word(kind, {
      body: [p("x\r\n")],
      associations: ["", "NORMAL.DOT", "The title", "", "", "", "Ann", "Ben"],
      settings,
    });
    assert.deepEqual((await structureOf(bytes)).properties, {
      creator: "Ann",
      lastModifiedBy: "Ben",
      created: "1992-03-04T09:30:00",
      modified: "1993-12-31T23:59:00",
      title: "The title",
      revision: "7",
    });
    assert.equal((await opened(bytes, "doc")).head.title, "The title");
    // One that says nothing has none.
    assert.equal((await structureOf(word(kind, { body: [p("x\r\n")] }))).properties, null);
  }
});
/** A time as Word packs it: minute, hour, day, month, and years from 1900. */
const time = (year: number, month: number, day: number, hour: number, minute: number): Uint8Array =>
  order(false).u32(minute | (hour << 6) | (day << 11) | (month << 16) | ((year - 1900) << 20));

// canon:8ghvb1 — Undetermined is a first-class answer
test("a picture is given where its form is read, and stated where it is not", async () => {
  const special = look("windows2", SPECIAL);
  const metafile = cat([1, 0, 9, 0, 0, 3], noise(94, 3));
  const { u16, u32 } = order(false);
  // The head of a picture: its bytes in all, those before it, and that it is a metafile.
  const head = cat(u32(58 + metafile.length), u16(58, 8), new Uint8Array(50));
  const text = "See \x01.\r\n";
  const at = 0x180 + text.length;
  const windows = word("windows2", {
    body: [
      {
        runs: [{ text: "See " }, { text: "\x01", look: cat(special, new Uint8Array(12), u32(at)) }, { text: ".\r\n" }],
      },
    ],
    after: cat(head, metafile),
  });
  const r = await read(windows);
  assert.deepEqual(told(r), [["body", "¶1", "See ."]]);
  assert.deepEqual(codes(r.unread), ["picture-unread ¶1"]);
  const { images } = await structureOf(windows);
  assert.deepEqual(
    images?.map((i) => i.part),
    [createHash("sha256").update(metafile).digest("hex")],
  );

  // A Macintosh's stands in a form of its own.
  const mac = word("macintosh4", {
    body: [
      {
        runs: [
          { text: "See " },
          { text: "\x01", look: cat([0, 2], new Uint8Array(6), order(true).u32(at)) },
          { text: ".\r" },
        ],
      },
    ],
    after: noise(100, 4),
  });
  assert.deepEqual(codes((await read(mac)).unread), ["picture-unread ¶1"]);
  const beside = await structureOf(mac);
  assert.deepEqual([beside.images, beside.imagesWhy?.code], [null, "media-part-unreadable"]);
});

test("the comments of a Macintosh's file, whose form is not known, are stated as not opened", async () => {
  const bytes = word("macintosh5", full("macintosh5"));
  assert.deepEqual(
    (await read(bytes)).unread.filter((u) => u.code === "part-not-opened"),
    [],
  );
  // The table of the places of comments: one is marked.
  bytes.set(cat(order(true).u32(0x200), order(true).u16(28)), 0x40 + 6 * 6);
  assert.ok(codes((await read(bytes)).unread).includes("part-not-opened"));
});

test("a file under a password, or damaged at its head, is refused with why", async () => {
  const part = (code: C.PartCode, detail: C.PartDetail | null = null) => ({
    ok: false,
    code,
    part: "WordDocument",
    detail,
  });
  const locked = word("windows2", { ...full("windows2"), flags: 0x100 });
  assert.deepEqual(await C.openDocument(locked, "doc"), part("part-unreadable", "member-encrypted"));
  // Word 1's own form has no such flag.
  assert.deepEqual(
    told(await read(word("windows1", { ...full("windows1"), flags: 0x100 }))),
    told(await read(word("windows1", full("windows1")))),
  );
  const good = word("windows2", full("windows2"));
  for (const cut of [40, 0x54, 0x100, 0x145])
    assert.deepEqual(await C.openDocument(good.subarray(0, cut), "doc"), part("part-malformed"), String(cut));
  // One whose pieces are none cannot be put in order.
  const pieces = word("windows2", { body: [p("ab\r\n")], pieces: [{ from: 0, to: 4 }] });
  const { u16 } = order(false);
  const table = new DataView(pieces.buffer).getUint32(0x58 + 6 * 33, true);
  pieces.set(u16(0xffff), table + 1);
  assert.deepEqual(await C.openDocument(pieces, "doc"), part("part-malformed"));
});

test("a file saved by Word 1 or 2 inside a compound file is read as the bare file is", async () => {
  for (const kind of WINDOWS) {
    const bytes = word(kind, full(kind));
    const held = await read(ole({ WordDocument: bytes }).bytes);
    assert.deepEqual(told(held), told(await read(bytes)));
  }
});

// ---- Word for DOS and the first for the Macintosh ----

const AT = 16;
const SPECIAL_LOOK = { dos: [27, 0, 24, 0x40], macintosh1: [27, 0, 24, 2] } as const;
type Pages = "dos" | "macintosh1";
/** A paragraph's record: its style, or on which pages it is a header's or a footer's. */
const styled = (style: number): readonly number[] => [(style << 1) | 1];
const running = (of: Pages, bits: number): readonly number[] => [
  ...new Array(AT).fill(0),
  of === "dos" ? bits : bits << 4,
];
const [ON_ALL_PAGES, FOOTER] = [6, 1] as const;

function pages(form: Pages): PagesGiven {
  const end = form === "dos" ? "\r\n" : "\r";
  const mark = { text: "\x05", look: SPECIAL_LOOK[form] };
  const body: PagedGiven[] = [
    { runs: [{ text: `At the head${end}` }], record: running(form, ON_ALL_PAGES) },
    { runs: [{ text: `The heading${end}` }], record: styled(88) },
    { runs: [{ text: "Words" }, mark, { text: ` and\tmore${end}` }] },
    { runs: [{ text: `At the foot${end}` }], record: running(form, ON_ALL_PAGES | FOOTER) },
    { runs: [{ text: `Last${end}` }] },
  ];
  const at = 2 * (11 + end.length) + 5;
  return { body, notes: [{ mark: at, text: [{ runs: [mark, { text: ` The note${end}` }], record: styled(39) }] }] };
}

test("a file of DOS and of the first Word for the Macintosh gives its headers, notes and headings", async () => {
  for (const form of ["dos", "macintosh1"] as const) {
    const bytes = paged(form, pages(form));
    const r = await read(bytes);
    assert.deepEqual(
      lines(r),
      [
        "heading ¶1: The heading",
        "body ¶2: Words and\tmore",
        "body ¶3: Last",
        "footnote footnote 1:  The note",
        "header header 1: At the head",
        "footer footer 1: At the foot",
      ],
      form,
    );
    assert.deepEqual(
      r.units.slice(3).map((u) => u.anchor?.ref),
      ["¶2", "¶1", "¶3"],
      form,
    );
    assert.deepEqual(r.unread, []);
    placed(r, await structureOf(bytes));
    assert.deepEqual((await read(bytes, { again: true, budget: { units: 1 } })).units, r.units, form);
  }
});

test("a comment of DOS is a comment, its hidden words are stated, and its properties told", async () => {
  const bytes = paged("dos", {
    body: [
      {
        runs: [
          { text: "A " },
          { text: "claim", look: [0, 0, 24, 0x80] },
          { text: "\x04", look: SPECIAL_LOOK.dos },
          { text: ".\r\n" },
        ],
      },
    ],
    notes: [
      {
        mark: 7,
        text: [{ runs: [{ text: "\x04", look: SPECIAL_LOOK.dos }, { text: " Is it?\r\n" }], record: styled(87) }],
      },
    ],
    summary: ["The title", "Ann", "Op", "keys", "say", "3", "01/02/92"],
  });
  const r = await read(bytes);
  assert.deepEqual(lines(r), ["body ¶1: A claim.", "comment comment 1:  Is it?"]);
  assert.deepEqual(codes(r.unread), ["hidden-words-kept ¶1"]);
  // Which of the two dates is which is not known, so neither is told.
  assert.deepEqual((await structureOf(bytes)).properties, {
    creator: "Ann",
    lastModifiedBy: null,
    created: null,
    modified: null,
    title: "The title",
    revision: "3",
  });
});

test("the characters of DOS are those of the code page stated, or of the first one, stated as assumed", async () => {
  const text = "\x82\x84\x9b\xe1\xf8 \xab\r\n";
  const at = async (codePage?: number) => {
    const bytes = paged("dos", { body: [{ runs: [{ text }] }], ...(codePage === undefined ? {} : { codePage }) });
    const { head } = await opened(bytes, "doc");
    const r = await read(bytes);
    return [r.units[0]?.text, head.encoding?.encoding, head.encoding?.assumed, codes(r.unread)];
  };
  assert.deepEqual(await at(), ["éä¢ß° ½", "ibm437", true, []]);
  assert.deepEqual(await at(437), ["éä¢ß° ½", "ibm437", false, []]);
  assert.deepEqual(await at(850), ["éäøß° ½", "ibm850", false, []]);
  assert.deepEqual(await at(852), ["éäŤß° ź", "ibm852", false, []]);
  // Of a page that is not read, what cannot be told is not guessed.
  const [words, , , why] = await at(864);
  assert.deepEqual([words, why], ["\ufffd\ufffd\ufffd\ufffd\ufffd \ufffd", ["part-partly-decoded 6"]]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a code of DOS that is not known to be a mark or a sign is shown as unread, and the program's marks as nothing", async () => {
  const body = [
    {
      runs: [
        { text: "See \x15 12\x0f\x143" },
        { text: "\x01\x02\x03\x07\x08\x09", look: SPECIAL_LOOK.dos },
        { text: " so\x1fft.\r\n" },
      ],
    },
  ];
  const r = await read(paged("dos", { body }));
  assert.deepEqual([lines(r), codes(r.unread)], [["body ¶1: See \ufffd 12—\ufffd3 soft."], ["part-partly-decoded 2"]]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a picture of the first Word for the Macintosh is stated where its mark is, whatever the mark's run", async () => {
  const mark = "\x01";
  for (const look of [undefined, SPECIAL_LOOK.macintosh1]) {
    const pictured = { text: `${mark}${mark}`, ...(look === undefined ? {} : { look }) };
    const bytes = paged("macintosh1", {
      body: [{ runs: [{ text: "None\r" }] }, { runs: [{ text: "See (it) " }, pictured, { text: " (here)\r" }] }],
    });
    const r = await read(bytes);
    assert.deepEqual(
      [lines(r), codes(r.unread)],
      [["body ¶1: None", "body ¶2: See (it)  (here)"], ["picture-unread ¶2"]],
    );
    const beside = await structureOf(bytes);
    assert.deepEqual([beside.images, beside.imagesWhy?.code], [null, "media-part-unreadable"]);
  }
});

test("a header of odd pages and the one of even pages after it are two", async () => {
  for (const form of ["dos", "macintosh1"] as const) {
    const end = form === "dos" ? "\r\n" : "\r";
    const at = (text: string, bits: number): PagedGiven => ({
      runs: [{ text: `${text}${end}` }],
      record: running(form, bits),
    });
    const body = [at("Odd", 2), at("and more", 2), at("Even", 4), { runs: [{ text: `Words${end}` }] }];
    assert.deepEqual(
      lines(await read(paged(form, { body }))),
      ["body ¶1: Words", "header header 1: Odd\nand more", "header header 2: Even"],
      form,
    );
  }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a file of DOS or of the first Macintosh Word that lost its properties or its notes says so", async () => {
  for (const form of ["dos", "macintosh1"] as const) {
    const whole = paged(form, pages(form));
    const v = new DataView(whole.buffer);
    const [paragraphs = 0, notes = 0] = [18, 20].map((at) => 128 * v.getUint16(at, form === "dos"));
    // Before its first page of properties, before that of its paragraphs, and before the table of its notes.
    for (const cut of [Math.ceil(v.getUint32(14, form === "dos") / 128) * 128, paragraphs, notes]) {
      const r = await read(whole.slice(0, cut));
      assert.ok(codes(r.unread).includes("part-malformed"), `${form} ${cut}`);
      assert.ok(r.units.some((u) => u.text === "Last"));
    }
    // A page that says it has more entries than it can hold is one page lost, and not the document.
    const many = whole.slice();
    many[paragraphs + 127] = 32;
    assert.ok(codes((await read(many)).unread).includes("part-malformed"), form);
  }
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("paragraphs said to lie over one another are not each read as the whole text", async () => {
  for (const form of ["dos", "macintosh1"] as const) {
    const end = form === "dos" ? "\r\n" : "\r";
    const body = Array.from({ length: 6 }, (_, i) => ({
      runs: [{ text: `n${i}${end}` }],
      record: running(form, ON_ALL_PAGES).slice(0, i === 0 ? 17 : 0),
    }));
    const bytes = paged(form, { body });
    const v = new DataView(bytes.buffer);
    const little = form === "dos";
    const page = 128 * v.getUint16(18, little);
    const [all, header] = [v.getUint32(14, little), v.getUint16(page + 8, little)];
    // Every other entry goes back to the beginning, and each is a header.
    for (let i = 0; i < 5; i++) {
      v.setUint32(page + 4 + 6 * i, i % 2 === 0 ? all : 129, little);
      v.setUint16(page + 8 + 6 * i, header, little);
    }
    const r = await read(bytes);
    assert.deepEqual(
      [r.units.map((u) => u.text), codes(r.unread)],
      [["n0", "n1", "n2", "n3", "n4", "n5"], ["part-malformed"]],
    );
  }
});

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("a file of DOS is opened by few requests, however many its pages and its notes", async () => {
  const mark = { text: "\x05", look: SPECIAL_LOOK.dos };
  const body = Array.from({ length: 1000 }, (_, i) => ({ runs: [{ text: `${i % 10}` }, mark, { text: "\r\n" }] }));
  const notes = body.map((_, i) => ({
    mark: 4 * i + 1,
    text: [{ runs: [mark, { text: "n\r\n" }], record: styled(39) }],
  }));
  const source = served(paged("dos", { body, notes }));
  await opened(source, "doc");
  assert.ok(source.asked.length < 20, String(source.asked.length));
});

test("a file of DOS saved in haste is refused, since no one has told that form", async () => {
  const bytes = paged("dos", { ...pages("dos"), status: 2 });
  assert.deepEqual(await C.openDocument(bytes, "doc"), { ok: false, code: "format-differs", detail: "legacy-word" });
});

test("a long file of DOS is read over all of its pages of properties", async () => {
  for (const form of ["dos", "macintosh1"] as const) {
    const end = form === "dos" ? "\r\n" : "\r";
    const body = Array.from({ length: 300 }, (_, i) => ({
      runs: [{ text: `n${i} ` }, { text: "b", look: [0, 0x80] }, { text: end }],
      record: i % 50 === 0 ? styled(88 + ((i / 50) % 7)) : styled(30),
    }));
    const r = await read(paged(form, { body }));
    assert.equal(r.units.length, 300, form);
    assert.deepEqual(
      r.units.flatMap((u, i) => (u.kind === "heading" ? [i] : [])),
      [0, 50, 100, 150, 200, 250],
    );
    assert.equal(r.units[299]?.text, "n299 b");
    assert.deepEqual(r.unread, []);
  }
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("no damage makes a reader fail otherwise than by a refusal or a stated gap, nor keeps it", async () => {
  const files = [
    ...KINDS.map((kind) => word(kind, full(kind))),
    paged("dos", { ...pages("dos"), summary: ["t", "a", "o", "k", "c", "1"] }),
    paged("macintosh1", pages("macintosh1")),
  ];
  let seed = 7;
  const next = (below: number): number => {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    return (seed >>> 8) % below;
  };
  for (const [n, whole] of files.entries())
    for (let k = 0; k < 120; k++) {
      const bytes = k % 10 === 0 ? whole.slice(0, 7 + next(whole.length - 7)) : whole.slice();
      // Half the damage is where the head says where everything is.
      for (let i = 0; i < 4; i++)
        bytes[7 + next(i % 2 === 0 ? 0x170 : bytes.length - 7)] = [0, 1, 0x7f, 0xff][next(4)] ?? 0;
      const doc = await C.openDocument(bytes, "doc");
      const sound = (answer: { readonly ok: true } | C.DocumentRefusal): void =>
        assert.ok(answer.ok || answer.code !== "reader-failed", `file ${n}, damage ${k}`);
      sound(doc);
      if (!doc.ok) continue;
      let cursor: C.UnitsCursor | null = null;
      let pieces = 0;
      do {
        const piece: C.UnitsPiece | C.DocumentRefusal = await doc.units(cursor);
        sound(piece);
        cursor = piece.ok ? piece.next : null;
        assert.ok(++pieces < 50, `file ${n}, damage ${k}`);
      } while (cursor !== null);
      sound(await doc.structure());
    }
});
