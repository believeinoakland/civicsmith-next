import assert from "node:assert/strict";
import { test } from "node:test";
import { decodeText } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import { cat, served } from "./support/files.ts";
import { open, paragraphOf, read, textsOf } from "./support/texts.ts";
import { statedOf } from "./support/unread.ts";
import {
  activeIn,
  base64,
  lines,
  mixed,
  OBJECT,
  PDF,
  packed,
  png,
  prose,
  untold,
  uuencoded,
} from "./support/within.ts";
import { enc } from "./support/zip.ts";

const { window_bytes, unit_chars, piece_units } = readBounds.reading;
const WINDOW = window_bytes.standard;
/** What of a file is judged by itself for its encoding. */
const PART = 65_536;
const ROOM = unit_chars.standard;

/** A text in UTF-16, after its mark. */
const utf16 = (text: string, big: boolean): Uint8Array =>
  Uint8Array.from(
    Array.from({ length: text.length + 1 }, (_, i) => (i === 0 ? 0xfeff : text.charCodeAt(i - 1))).flatMap((c) =>
      big ? [c >> 8, c & 255] : [c & 255, c >> 8],
    ),
  );
const latin = (text: string): Uint8Array => new Uint8Array(Buffer.from(text, "latin1"));

const ORDER = [
  "Bus shelter repair log, fiscal year 2025",
  "Public Works received 85 shelter repair requests in 2025.",
  "The contract was valued at $240,000 and paid on 12 June 2025.",
];

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
test("a text is its paragraphs between blank lines, and its lines where it has no blank line", async () => {
  const [title = "", ...rest] = ORDER;
  const cases: [string, string, string[]][] = [
    [
      "paragraphs, a wrapped one whole",
      "First line\nstill the first\n\n   \t\nSecond\r\n\r\nThird  \n",
      ["First line\nstill the first", "Second", "Third"],
    ],
    ["a no-break space is no word", "One\n \u00a0 \nTwo", ["One", "Two"]],
    ["lines", `${ORDER.join("\n")}\n`, ORDER],
    ["lines ended by both characters", ORDER.join("\r\n"), ORDER],
    ["lines, each without the space around it", `  ${title}  \n\t${rest.join("\t\n")}`, ORDER],
    ["a blank line at the start", "\n\nline one\nline two", ["line one\nline two"]],
    ["one line end at the start", "\nline one\nline two", ["line one", "line two"]],
    ["a blank line at the end", "line one\nline two\n \n", ["line one\nline two"]],
    ["one line", "just one line\n", ["just one line"]],
    ["markup, which is text here", "<main>Kept</main>\n\n{1}", ["<main>Kept</main>", "{1}"]],
    ["white space alone", " \n\n\t\n", []],
  ];
  for (const [what, text, want] of cases)
    for (const format of ["text", "json", "xml"] as const) {
      const { units, totals } = await read(text, format);
      assert.deepEqual(
        units.map((u) => u.text),
        want,
        `${what}, ${format}`,
      );
      assert.deepEqual(
        units.map(paragraphOf),
        want.map((_, i) => [i, null]),
        what,
      );
      assert.deepEqual(
        units.map((u) => u.seq),
        want.map((_, i) => i),
        what,
      );
      assert.ok(units.every((u) => u.kind === "body" && u.lead === "" && !u.hidden));
      assert.equal(totals.paragraphs, want.length);
      assert.equal(totals.words, C.countWords(want.join(" ")));
      assert.deepEqual([totals.rows, totals.setAside], [null, 0]);
    }
});

test("a paragraph that shows nothing is counted and is no unit", async () => {
  const { units, totals } = await read("One\n\n\u200b\u200b\n\nTwo", "text");
  assert.deepEqual(
    units.map((u) => [u.text, u.seq, ...paragraphOf(u)]),
    [
      ["One", 0, 0, null],
      ["Two", 1, 2, null],
    ],
  );
  assert.equal(totals.paragraphs, 3);
});

test("a text's head is its first window as it reads, with no title, and its structure counts its paragraphs", async () => {
  const doc = await open("\uFEFFNotice\n\n<title>Not markup here</title>", "text");
  assert.deepEqual(doc.head, {
    format: "text",
    variant: null,
    title: null,
    dialect: null,
    encoding: { encoding: "utf-8", assumed: false, replaced: 0, disagree: [] },
    head: "Notice\n\n<title>Not markup here</title>",
  });
  const structure = await doc.structure();
  assert.ok(structure.ok);
  assert.deepEqual(
    [structure.facts.container, structure.facts.paragraphs, structure.facts.pages],
    ["plain-text", 2, null],
  );
  assert.deepEqual([structure.links, structure.images, structure.tables, structure.active], [[], [], [], []]);
});

// ---- pieces ----

const shape = (units: readonly C.Unit[]) => units.map((u) => [...paragraphOf(u), u.seq, u.text, u.lead, u.words]);

/** The pieces of a file are one reading: the whole's units under any budget, the file opened again for each. */
async function sameInPieces(bytes: Uint8Array, format: C.DocumentFormat, budgets: readonly C.PieceBudget[]) {
  const whole = await read(bytes, format);
  for (const budget of budgets) {
    const pieces = await read(served(bytes), format, { budget, again: true });
    assert.ok(pieces.pieces.length > 1);
    assert.deepEqual(shape(pieces.units), shape(whole.units));
    assert.deepEqual(pieces.totals, whole.totals);
    const through = pieces.pieces.map((p) => p.through);
    assert.deepEqual(
      [...through].sort((a, b) => a - b),
      through,
    );
    assert.deepEqual([through.at(-1), pieces.last.total], [bytes.length, bytes.length]);
  }
  return whole;
}

test("the pieces of a text are its one reading, wherever its windows and pieces end", async () => {
  await sameInPieces(enc(ORDER.join("\n")), "text", [{ units: 1 }, { bytes: 1 }]);
  await sameInPieces(enc(ORDER.join("\n\n")), "text", [{ units: 1 }, { units: 2 }]);
  const words = "élan €5 😀 line of words that crosses a window's edge several times over; ";
  const lines = Array.from({ length: 9000 }, (_, i) => `row ${i} ${words.repeat(1 + (i % 4))}`).join("\n");
  for (const shift of [0, 1, 2, 3]) {
    const text = `${"x".repeat(shift)}${lines}\nThe end`;
    const whole = await sameInPieces(enc(text), "text", [{ bytes: 700_000 }]);
    assert.deepEqual(
      whole.units.map((u) => u.text),
      text.split("\n").map((l) => l.trim()),
    );
    assert.equal(whole.totals.encoding?.replaced, 0);
  }
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a line longer than a window is given whole in runs, the same wherever a piece ends, in any width of encoding", async () => {
  const text = `{${Array.from({ length: 160_000 }, (_, i) => `"é${i}":"v${i}"`).join(", ")}}`;
  assert.ok(text.length > 2 * WINDOW);
  const files: [string, Uint8Array][] = [
    ["alone", enc(text)],
    ["among others", enc(`first\n${text}  \nlast`)],
    ["utf-16", utf16(`first\n\n${text}\n\nlast`, false)],
  ];
  for (const [what, bytes] of files) {
    const { units } = await sameInPieces(bytes, "json", [{ units: 1 }, { units: 7 }]);
    const long = units.filter((u) => paragraphOf(u)[1] !== null);
    assert.equal(long.map((u) => u.text).join(""), text, what);
    assert.deepEqual(
      long.map((u) => paragraphOf(u)[1]),
      long.map((_, i) => i),
    );
    assert.equal(new Set(long.map((u) => u.seq)).size, 1);
    assert.deepEqual(
      long.map(({ text: t, lead, words }) => ({ text: t, lead, words })),
      [...C.textRuns(text)],
      what,
    );
    if (what !== "alone") assert.deepEqual([units[0]?.text, units.at(-1)?.text], ["first", "last"]);
  }
});

test("a word with no end is cut into runs and counted once", async () => {
  const { units, totals } = await sameInPieces(enc("x".repeat(3 * WINDOW)), "text", [{ units: 5 }]);
  assert.equal(units.length, (3 * WINDOW) / ROOM);
  assert.equal(totals.words, 1);
});

test("white space longer than a window is passed over, between paragraphs and inside one", async () => {
  const space = " ".repeat(WINDOW + 10);
  assert.deepEqual(await textsOf(`one\n${space}\n${space}\ntwo\nthree`, "text"), ["one", "two\nthree"]);
  assert.deepEqual(await textsOf(`${space}one\n${space}two${space}`, "text"), ["one", "two"]);
  const { units, totals } = await read(`one${space}two`, "text");
  assert.deepEqual(
    units.map((u) => u.text.trim()),
    ["one", "two"],
  );
  assert.deepEqual(
    units.map((u) => u.lead),
    ["", "one"],
  );
  assert.deepEqual([totals.paragraphs, totals.words], [1, 2]);
  const hidden = await read(`one\n${"\u200b".repeat(WINDOW)}\ntwo`, "text");
  assert.deepEqual(
    hidden.units.map((u) => [u.seq, paragraphOf(u)[0]]),
    [
      [0, 0],
      [1, 2],
    ],
  );
});

test("a blank line past the first window still makes the text one of paragraphs", async () => {
  const lines = "a line of words\n".repeat(100_000);
  const { units } = await read(`${lines}\nThe last paragraph`, "text");
  assert.equal(units.at(-1)?.text, "The last paragraph");
  assert.equal(units.at(-1)?.seq, 1);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a large text is read in windows, never whole, and its pieces do not read it over and over", async () => {
  const line = "line of council minutes padded to a fixed width of characters";
  const bytes = enc(`${line}\n`.repeat(200_000));
  const source = served(bytes);
  const { units, pieces } = await read(source, "text", { again: true });
  assert.equal(units.length, 200_000);
  assert.ok(pieces.length >= 200_000 / piece_units.standard);
  assert.ok(Math.max(...source.asked.map(([, n]) => n)) <= WINDOW);
  // Each opening reads the first window again; a caller that keeps the document open does not.
  const kept = served(bytes);
  await read(kept, "text");
  const pulled = kept.asked.reduce((n, [, length]) => n + length, 0);
  assert.ok(pulled <= 3.5 * bytes.length, `${pulled} of ${bytes.length}`);
});

test("a cursor that names no place is refused, and a source lost in a piece may be asked again", async () => {
  const text = enc(`${"words of a line\n".repeat(200_000)}`);
  let lost = false;
  const source = {
    size: text.length,
    read: async (at: number, n: number): Promise<Uint8Array> => {
      if (lost) throw new Error("lost");
      return text.slice(at, at + n);
    },
  };
  const doc = await open(source, "text");
  assert.deepEqual(await doc.units("nothing" as C.UnitsCursor), { ok: false, code: "cursor-differs", detail: null });
  lost = true;
  const refused = { ok: false, code: "source-unreadable", detail: null };
  assert.deepEqual(await doc.units(null), refused);
  assert.deepEqual(await doc.structure(), refused);
  lost = false;
  const piece = await doc.units(null);
  assert.ok(piece.ok && piece.next !== null);
  let more = await doc.units(piece.next);
  while (more.ok && more.through < WINDOW) more = await doc.units(more.next);
  assert.ok(more.ok && more.next !== null);
  lost = true;
  assert.deepEqual(await doc.units(more.next), refused);
});

// ---- encodings ----

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a text is read in the encoding its mark, its source or its prolog states, else the one its bytes are, assumed", async () => {
  const text = "Café résumé\n\nsecond";
  const cases: [string, Uint8Array, C.DocumentFormat, string | null, string, boolean][] = [
    ["utf-8", enc(text), "text", null, "utf-8", true],
    ["utf-8 with a mark", enc(`\uFEFF${text}`), "text", "windows-1252", "utf-8", false],
    ["utf-16, little end first", utf16(text, false), "text", null, "utf-16le", false],
    ["utf-16, big end first", utf16(text, true), "json", null, "utf-16be", false],
    ["utf-16 with no mark", utf16(text, false).subarray(2), "text", null, "utf-16le", true],
    ["windows-1252, unstated", latin(text), "text", null, "windows-1252", true],
    ["windows-1252, by its source", latin(text), "text", "latin1", "windows-1252", false],
    ["another, by its source", latin("Caf\xe9 r\xe9sum\xe9\n\nsecond"), "text", "iso-8859-2", "iso-8859-2", false],
  ];
  for (const [what, bytes, format, charset, encoding, assumed] of cases) {
    const { units, totals } = await read(bytes, format, { options: { charset } });
    assert.deepEqual(
      units.map((u) => u.text),
      text.split("\n\n"),
      what,
    );
    const disagree = encoding.startsWith("utf-16") ? null : [];
    assert.deepEqual(totals.encoding, { encoding, assumed, replaced: 0, disagree }, what);
    assert.deepEqual((await open(bytes, format, { charset })).head.encoding, totals.encoding, what);
  }
  const prolog = '<?xml version="1.0" encoding="iso-8859-2"?>';
  assert.deepEqual(await textsOf(latin(`${prolog}\n<a>\xb1</a>`), "xml"), [prolog, "<a>ą</a>"]);
  const refusal = { ok: false, code: "encoding-unsupported", detail: "shift_jis" };
  assert.deepEqual(await C.openDocument(enc("words"), "text", { charset: "shift_jis" }), refusal);
  assert.deepEqual(await C.openDocument(enc('<?xml version="1.0" encoding="shift_jis"?><a/>'), "xml"), refusal);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a text that is ASCII past its first window is judged where it first is not, and its end says how it was read", async () => {
  const ascii = "plain words on a line\n".repeat(60_000);
  const last = "Café, the résumé";
  // One stray byte does not settle what follows it, there as in a first window.
  const tail = `${"words\n".repeat(12_000)}${"Café résumé São\n".repeat(5000)}`;
  for (const before of ["", ascii]) {
    const { units, totals } = await read(cat(before, [0xe9], "\n", tail), "text");
    assert.equal(units.at(-1)?.text, "Café résumé São");
    const disagree = [before.length - (before.length % PART)];
    assert.deepEqual(totals.encoding, { encoding: "utf-8", assumed: true, replaced: 1, disagree });
  }
  for (const [encoding, bytes] of [
    ["windows-1252", cat(ascii, latin(last))],
    ["utf-8", enc(ascii + last)],
  ] as const) {
    const whole = await sameInPieces(bytes, "text", [{}, { bytes: 300_000 }]);
    assert.equal(whole.units.at(-1)?.text, last);
    assert.deepEqual(whole.totals.encoding, { encoding, assumed: true, replaced: 0, disagree: [] });
  }
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("the parts of a text or a page whose own bytes say another encoding are told, however it is cut into pieces", async () => {
  // Each stretch is a window of the file, of many parts; the lines are of the same length in both encodings but for the accents.
  const part = (line: Uint8Array): Uint8Array => {
    const bytes = new Uint8Array(WINDOW).fill(0x20);
    for (let at = 0; at + line.length <= WINDOW; at += line.length) bytes.set(line, at);
    return bytes;
  };
  const ascii = part(enc("plain words\n"));
  const one = part(latin("Café à la carte\n"));
  const other = part(enc("Café à la carte\n"));
  const mixed = cat(other, one, ascii, other, one, enc("end"));
  const budgets = [{}, { bytes: 300_000 }, { units: 7 * piece_units.standard }];
  const parts = (...windows: number[]): number[] =>
    windows.flatMap((w) => Array.from({ length: WINDOW / PART }, (_, k) => w * WINDOW + k * PART));
  const { totals } = await sameInPieces(mixed, "text", budgets);
  assert.equal(totals.encoding?.encoding, "utf-8");
  assert.deepEqual(totals.encoding?.disagree, parts(1, 4));
  const legacy = await read(cat(ascii, one, other, one), "text");
  assert.deepEqual([legacy.totals.encoding?.encoding, legacy.totals.encoding?.disagree], ["windows-1252", parts(2)]);
  // One paragraph longer than all its parts.
  const long = mixed.map((b) => (b === 10 ? 0x20 : b));
  assert.deepEqual((await read(long, "text")).totals.encoding?.disagree, parts(1, 4));
  const page = await read(cat("<p>", mixed.subarray(3)), "html");
  assert.deepEqual(page.totals.encoding?.disagree, parts(1, 4));
  // A text shorter than a window, and a few stray bytes among many good ones: as the container's decoder tells them.
  const lines = (encode: (text: string) => Uint8Array, bytes: number): Uint8Array => {
    const line = encode("Café à la carte\n");
    return cat(...Array.from({ length: Math.floor(bytes / line.length) }, () => line));
  };
  for (const [bytes, encoding] of [
    [cat(lines(enc, 396_000), lines(latin, 80_000)), "utf-8"],
    [cat(lines(enc, 313_000), lines(latin, 313_000)), "windows-1252"],
    [cat(lines(enc, 1_400_000), latin("é ".repeat(2000)), lines(enc, 1_400_000)), "utf-8"],
  ] as const) {
    const decoded = decodeText(bytes);
    assert.ok(decoded.ok && decoded.disagree.length > 0);
    const told = (await sameInPieces(bytes, "text", [{}, { bytes: 100_000 }])).totals.encoding;
    assert.deepEqual([told?.encoding, told?.disagree], [encoding, decoded.disagree]);
    assert.deepEqual((await read(cat(bytes), "html")).totals.encoding?.disagree, decoded.disagree);
  }
  // What the source states is told against the bytes too, from the head on.
  const stated = await open(enc("Café à la carte"), "text", { charset: "iso-8859-1" });
  assert.deepEqual(stated.head.encoding, { encoding: "windows-1252", assumed: false, replaced: 0, disagree: [0] });
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("characters no byte could be read for are counted, and a text with many says it was read in part", async () => {
  const bad = cat("é".repeat(40), [0xff, 0xe2, 0x82], " words\nand \uFFFD spelled");
  const { units, totals, last } = await read(bad, "text");
  assert.deepEqual(
    units.map((u) => u.text),
    [`${"é".repeat(40)}\uFFFD\uFFFD words`, "and \uFFFD spelled"],
  );
  assert.equal(totals.encoding?.replaced, 2);
  assert.deepEqual(last.unread, [statedOf("part-partly-decoded", { count: 2 })]);
  const few = await read(cat("é words ".repeat(200), [0xff]), "text");
  assert.deepEqual([few.totals.encoding?.replaced, few.last.unread], [1, []]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a byte left over at the end of UTF-16 is a character replaced, in a file of any size", async () => {
  for (const big of [false, true])
    for (const text of ["A\n", `${"words of a line\n".repeat(50_000)}`]) {
      const { units, totals, last } = await read(served(cat(utf16(text, big), [0x42])), "text");
      assert.equal(units.at(-1)?.text, "\uFFFD");
      assert.equal(totals.encoding?.replaced, 1);
      assert.equal(last.through, last.total);
    }
  const cut = await open(cat(utf16("A\n", false), [0x42]), "text");
  const structure = await cut.structure();
  assert.ok(structure.ok);
  assert.deepEqual(structure.unread, [statedOf("part-partly-decoded", { count: 1 })]);
  // Half a character before it is another.
  const both = await read(cat(utf16("A\n", false), [0x3d, 0xd8, 0x42]), "text");
  assert.equal(both.units.at(-1)?.text, "\uFFFD\uFFFD");
});

test("a long line with bytes that cannot be read keeps its places", async () => {
  const part = cat("é word ".repeat(30_000), [0xe2, 0x82], " ", [0xf0, 0x9f, 0x98], "😀 ", [0xff], " ");
  await sameInPieces(cat(part, part, part, part, part, part, "end"), "text", [{ units: 1 }, { units: 3 }]);
});

// ---- files within a text ----

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:8ghvb1 — Undetermined is a first-class answer
test("an object within an office document written as one XML file is told, and any schema's file by its first bytes", async () => {
  const bytes = (name: string, held: string): string => `<${name}>${lines(held)}</${name}>`;
  const cases: [string, string, readonly string[]][] = [
    ["an object of OpenDocument's", bytes("office:binary-data", OBJECT), ["embedded-file ¶2 (office:binary-data)"]],
    ["one of no kind known", bytes("office:binary-data", untold(90)), ["embedded-file ¶2 (office:binary-data)"]],
    [
      "a picture of a page",
      bytes("office:binary-data", png(1240, 1754, 6000)),
      ["embedded-file ¶2 (office:binary-data)"],
    ],
    ["a small picture", bytes("office:binary-data", png(90, 90, 600)), []],
    [
      "a document within, and a chart, whose words are here",
      '<draw:object><office:document office:mimetype="application/vnd.oasis.opendocument.spreadsheet"/></draw:object>' +
        '<draw:object><office:document office:mimetype="application/vnd.oasis.opendocument.chart"/></draw:object>',
      ["object ¶2 (office:document)"],
    ],
    [
      "OpenDocument's macros",
      '<ooo:module ooo:name="M"><ooo:source-code>Sub</ooo:source-code></ooo:module>',
      ["macros ¶2 (ooo:module)"],
    ],
    [
      "Word's macros and objects",
      `<w:binData w:name="editdata.mso">${base64(`ActiveMime${"\0".repeat(90)}`)}</w:binData><w:binData w:name="oledata.mso">${OBJECT}</w:binData>`,
      ["macros ¶2 (w:binData)", "embedded-file ¶2 (w:binData)"],
    ],
    ["Word's control", `<w:ocx w:data="DATA:application/x-oleobject;BASE64,${OBJECT}"/>`, ["embedded-file ¶2 (w:ocx)"]],
    [
      "a package written flat",
      `<pkg:part pkg:name="/word/vbaProject.bin"><pkg:binaryData>${OBJECT}</pkg:binaryData></pkg:part>` +
        `<pkg:part pkg:name="/word/embeddings/a.bin"><pkg:binaryData>${OBJECT}</pkg:binaryData></pkg:part>`,
      ["macros ¶2 (pkg:binaryData)", "embedded-file ¶2 (pkg:binaryData)"],
    ],
    ["digits by sixteen", `<a>${Buffer.from(PDF, "base64").toString("hex")}</a>`, ["embedded-file ¶2 (a)"]],
    [
      "a drawing's file and its program",
      `<image href="data:application/pdf;base64,${PDF}"/><script>1</script>`,
      ["embedded-file ¶2 (image)", "script-event ¶2 (script)"],
    ],
    ["a drawing that acts when it is opened", '<svg onload="go()"/>', ["script-event ¶2 (svg)"]],
    ["one that acts at a key", '<g onkeydown="go()" only="1"/>', ["script-event ¶2 (g)"]],
    ["another schema's attribute", '<g only="1" once="2"/>', []],
    ["a page's script under another name", "<h:script>go()</h:script>", ["script-event ¶2 (h:script)"]],
    [
      "a macro bound to an event",
      '<script:event-listener script:event-name="dom:load" xlink:href="vnd.sun.star.script:S.M.Main"/>',
      ["script-event ¶2 (script:event-listener)"],
    ],
    [
      "OpenDocument's own script",
      '<office:script script:language="JavaScript">go()</office:script>',
      ["script-event ¶2 (office:script)"],
    ],
    [
      "the holder of macros that every program writes",
      '<office:script script:language="ooo:Basic">\n<ooo:libraries xmlns:ooo="o"/></office:script>',
      [],
    ],
    ["a signature", `<ds:SignatureValue>${untold(256)}</ds:SignatureValue>`, []],
    ["what nothing tells", bytes("Data", untold(17_000)), ["unread ¶2 (Data)"]],
  ];
  const root = '<office:document office:mimetype="application/vnd.oasis.opendocument.text">';
  for (const [what, held, want] of cases)
    assert.deepEqual(await activeIn(`<?xml version="1.0"?>${root}\n${held}</office:document>`, "xml"), want, what);
});

test("a file in a plain text, a Markdown file, a calendar or a JSON file is told", async () => {
  const partOf = (length: number, type = "application/x-y; name=s.enc"): string =>
    `Content-Type: ${type}\nContent-Transfer-Encoding: base64\n\n${lines(untold(length))}\n`;
  const cases: [string, C.DocumentFormat, readonly string[]][] = [
    [
      `# Minutes\n\n[file](data:application/pdf;base64,${PDF})\n\n![](data:image/png;base64,${png(9, 9, 90)})`,
      "text",
      ["embedded-file ¶2"],
    ],
    [`Some words\n\n${lines(PDF)}\n`, "text", ["embedded-file ¶2"]],
    [uuencoded(packed(900)), "text", ["embedded-file ¶1"]],
    [`${uuencoded(packed(900)).replace(/^/gm, "> ")}`, "text", ["embedded-file ¶1"]],
    [JSON.stringify({ letter: `See:\n${uuencoded(packed(900))}` }), "json", ["embedded-file ¶1 (letter)"]],
    [`=ybegin line=128 size=900 name=a.pdf\n${"abc=".repeat(32)}\n=yend size=900\n`, "text", ["embedded-file ¶1"]],
    [
      `(This file must be converted with BinHex 4.0)\n\n:${lines("$f*TEQKPH#jdCA0".repeat(30), 64)}:\n`,
      "text",
      ["embedded-file ¶1"],
    ],
    [`-----BEGIN PGP MESSAGE-----\n\n${lines(untold(300), 64)}\n`, "text", ["embedded-file ¶1"]],
    // The words of a text in an encoding of one country, in base64 with no address and in hexadecimal digits.
    [
      JSON.stringify({ name: "s.txt", content: base64(Buffer.from(`§ 12 é ${prose(900)}`, "latin1")) }),
      "json",
      ["embedded-file ¶1 (content)"],
    ],
    // Digits as databases write them.
    [`INSERT (0x${Buffer.from(packed(900)).toString("hex")});`, "text", ["embedded-file ¶1"]],
    [`One\n\n\\x${Buffer.from(packed(900)).toString("hex")}`, "text", ["embedded-file ¶2"]],
    // Bytes as lists of numbers, as Node, a browser and other programs write them.
    [JSON.stringify(Buffer.from(packed(900))), "json", ["embedded-file ¶1 (data)"]],
    [JSON.stringify({ file: new Uint8Array(packed(900)) }), "json", ["embedded-file ¶1 (file)"]],
    [Buffer.from(packed(900)).toString("hex").replace(/../g, "$& "), "text", ["embedded-file ¶1"]],
    [JSON.stringify([...mixed(7000)]), "json", ["unread ¶1"]],
    [JSON.stringify(Array.from({ length: 9000 }, (_, i) => (i * 37) % 1000)), "json", []],
    // A head of a letter's part anywhere in a text, quoted, in a string, or as names and values.
    ...[
      `Hello:\n\n${partOf(3000)}`,
      `One\n\nTwo\n${partOf(160).replace(/^/gm, "> ")}`,
      `${"Words that go on.\n\n".repeat(9)}--B\n${partOf(3000)}`,
    ].map((text): [string, C.DocumentFormat, readonly string[]] => [
      text,
      "text",
      [`embedded-file ¶${text.trim().split("\n\n").length}`],
    ]),
    [JSON.stringify({ raw: partOf(3000) }), "json", ["embedded-file ¶1 (raw)"]],
    [
      JSON.stringify({ headers: [{ name: "Content-Transfer-Encoding", value: "base64" }], data: untold(160) }),
      "json",
      ["embedded-file ¶1 (data)"],
    ],
    [partOf(3000, "application/pkcs7-signature"), "text", []],
    // What is only written about.
    ["Write `Content-Transfer-Encoding: base64` first.\n\nThen the digits: `JVBERi0xLjcK`.", "text", []],
    [
      `{"file": "data:application/pdf;base64,JVBERi0xLjQK...", "sha256": "${"0123456789abcdef".repeat(4)}"}`,
      "json",
      [],
    ],
    ["begin 644 name\nThe data follow it. M and so on\nend\n", "text", []],
    ["It opens with\n\n-----BEGIN PGP MESSAGE-----\n\nand the data follow.", "text", []],
    ["# Parts\n\n```\n--B\nContent-Type: application/json\n\n{}\n```\n", "text", []],
    [
      `-----BEGIN PGP PUBLIC KEY BLOCK-----\n\n${lines(untold(9000), 64)}\n-----END PGP PUBLIC KEY BLOCK-----`,
      "text",
      [],
    ],
    [
      `BEGIN:VCALENDAR\nATTACH;ENCODING=BASE64:${PDF.slice(0, 12)}\n ${lines(PDF.slice(12), 74).replaceAll("\n", "\n ")}\n`,
      "text",
      ["embedded-file ¶3"],
    ],
    [`{"a": 1, "content": "${PDF.replaceAll("/", "\\/")}"}`, "json", ["embedded-file ¶1 (content)"]],
    [JSON.stringify({ content: lines(PDF) }), "json", ["embedded-file ¶1 (content)"]],
    [`{"text": "${base64("A standard says so. ".repeat(60))}"}`, "json", ["embedded-file ¶1 (text)"]],
    [
      `{"token": "${base64('{"alg":"RS256","typ":"JWT","kid":"a key of some length"}')}", "of": "data: 5, 6"}`,
      "json",
      [],
    ],
  ];
  // Two that follow each other are two; a list of sums is no file, however long.
  const whole = PDF.slice(0, PDF.length - (PDF.length % 4) - 4);
  cases.push(
    [`One\n\n${png(9, 9, 99)}\n${whole}\n${whole}\n`, "text", ["embedded-file ¶2", "embedded-file ¶2"]],
    [`${"0123456789abcdef".repeat(4)}\n`.repeat(500), "text", []],
    [`${"ACGT".repeat(20)}\n`.repeat(500), "text", []],
  );
  for (const [text, format, want] of cases) assert.deepEqual(await activeIn(text, format), want, text.slice(0, 60));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a file is told however a program wrote its characters, and one in pieces or printed is said to be unread", async () => {
  // A ZIP, whose bytes give each digit of base64, the two that programs write by number among the first.
  const zip = Buffer.concat([Buffer.from("PK\u0003\u0004\u0014\0\b\b\b\0"), mixed(3000)]);
  const digits = base64(zip);
  const as = (plus: string, slash: string, end = ""): string =>
    lines(digits, end === "" ? digits.length : 76)
      .replaceAll("+", plus)
      .replaceAll("/", slash)
      .replaceAll("\n", end);
  for (const [plus, slash, end] of [
    ["\\u002B", "/"],
    ["\\\\u002B", "\\\\\\/"],
    ["+", "\\u002f"],
    ["+", "\\/", "\\r\\n"],
    ["+", "/", "\\\\r\\\\n"],
    ["+", "/", "\\u000d\\u000a"],
    ["%2B", "%2F"],
    ["%252B", "%252F"],
  ] as const)
    assert.deepEqual(await activeIn(`{"f":"${as(plus, slash, end)}"}`, "json"), ["embedded-file ¶1 (f)"], plus + slash);
  for (const [plus, slash, end] of [
    ["&#x2B;", "/"],
    ["&#43;", "&#x2F;"],
    ["&amp;#43;", "&#47;"],
    ["+", "/", "&#x0D;&#x0A;"],
  ] as const)
    for (const format of ["html", "xml"] as const)
      assert.deepEqual(await activeIn(`<f>${as(plus, slash, end)}</f>`, format), ["embedded-file ¶1 (f)"], plus);

  const pieces = lines(digits).split("\n");
  const inPieces: [string, C.DocumentFormat, string][] = [
    [JSON.stringify({ f: pieces }), "json", "¶1 (f)"],
    [`x = (b'${pieces.join("'\n     b'")}')`, "text", "¶1"],
    [pieces.map((piece) => `s = s & "${piece}"`).join("\n"), "text", "¶1"],
    [`<table>${pieces.map((p, i) => `<tr><td>${i}<td>${p}`).join("")}</table>`, "html", "¶1 (td)"],
    [`One\n\n${pieces.join("\n\n")}`, "text", "¶2"],
    [`n,d\n${pieces.map((p, i) => `${i},${p}`).join("\n")}`, "delimited", "csv!2:2"],
    [`u = "data:application/zip;base64,${pieces.join('", "')}"`, "text", "¶1"],
  ];
  for (const [text, format, at] of inPieces) assert.deepEqual(await activeIn(text, format), [`unread ${at}`], text);

  // As programs print bytes.
  const hex = (n: number, width: number, base = 16): string => n.toString(base).padStart(width, "0");
  const printed = (line: (row: Buffer, at: number) => string): string =>
    Array.from({ length: Math.ceil(zip.length / 16) }, (_, i) => line(zip.subarray(i * 16, i * 16 + 16), i * 16)).join(
      "\n",
    );
  const string = Array.from(zip, (b) =>
    b === 10 ? "\\n" : b < 32 || b > 126 || b === 92 ? `\\x${hex(b, 2)}` : String.fromCharCode(b),
  );
  for (const text of [
    `${string.join("").replaceAll("'", "\\'").repeat(3)}`,
    printed((row, at) => `${hex(at, 8)}: ${row.toString("hex").replace(/.{4}/g, "$& ")} ................`),
    printed((row, at) => `${hex(at, 8)}  ${row.toString("hex").replace(/../g, "$& ")} |................|`),
    printed(
      (row, at) => `${hex(at, 7, 8)} ${Array.from({ length: 8 }, (_, i) => hex(row[2 * i] ?? 0, 6, 8)).join(" ")}`,
    ),
    `<~${'87cURD]i,"Ebo80'.repeat(100)}~>`,
  ])
    assert.match((await activeIn(`One\n\n${text}`, "text")).join(), /^unread ¶2(?:,unread ¶2)*$/, text.slice(0, 80));
  const patch = "diff --git a/a.pdf b/a.pdf\nGIT binary patch\nliteral 3010\nzcmV+&?EB}\n";
  assert.deepEqual(await activeIn(patch, "text"), ["embedded-file ¶2"]);
  assert.deepEqual(await activeIn(patch.replace("literal", "delta"), "text"), ["unread ¶2"]);
  // One that is deleted: what comes of it is empty, and what it was follows.
  const deleted = patch.replace("literal", "literal 0\nHcmV?d00001\n\nliteral");
  assert.deepEqual(await activeIn(deleted, "text"), ["embedded-file ¶1"]);

  // What begins with many remarks costs no more than its length.
  const remarks = `<?xml version="1.0"?>${"<!-- a -->".repeat(300)}<r>${prose(900)}</r>`;
  assert.deepEqual(await activeIn(JSON.stringify({ f: base64(remarks) }), "json"), ["embedded-file ¶1 (f)"]);
  // Nor does BinHex whose line ends, as a program writes them, might be its digits too.
  const ends = `(This file must be converted with BinHex${":".repeat(64)}${"\\n".repeat(103)}~`;
  assert.deepEqual(await activeIn(ends.repeat(300), "text"), []);
});

test("a list of amounts or of sums is no file, whatever its length", async () => {
  const some = (low: number, high: number): string =>
    JSON.stringify(Array.from(mixed(8000), (b, i) => low + ((b * 256 + i) % (high - low + 1))));
  for (const [low, high] of [
    [55, 120],
    [0, 100],
    [-5, 35],
    [25, 33],
    [97, 122],
  ] as const) {
    assert.deepEqual(await activeIn(some(low, high), "json"), [], `${low} to ${high}`);
    assert.deepEqual(await activeIn(`<p>One</p><b data-x="${some(low, high)}">`, "html"), []);
  }
  const words = JSON.stringify([...Buffer.from(`§ é ${prose(900)}`, "latin1")]);
  assert.deepEqual(await activeIn(words, "json"), ["embedded-file ¶1"]);
  const sums = Array.from({ length: 400 }, (_, i) => Buffer.from(mixed(32 * 400)).subarray(i * 32, i * 32 + 32));
  assert.deepEqual(await activeIn(sums.map((sum, i) => `${sum.toString("hex")}  file${i}`).join("\n"), "text"), []);
  // Hours, each in ten minutes, are no places in a file.
  const hours = Array.from(
    { length: 900 },
    (_, i) => `${`${Math.floor(i / 6)}`.padStart(2, "0")}${i % 6}0 ${"12 ".repeat(9)}`,
  );
  assert.deepEqual(await activeIn(hours.join("\n"), "text"), []);
});

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("a picture whose bytes stand in a text is said to be unread where it stands, however small", async () => {
  const strip = png(1700, 480, 60_000);
  const at = { kind: "doc-para", ref: "¶2", para: 1 } as const;
  for (const [text, format, more] of [
    [`<?xml version="1.0"?><svg>\n<image href="data:image/png;base64,${strip}"/></svg>`, "xml", { at }],
    [`<?xml version="1.0"?><o>\n<office:binary-data>${lines(strip)}</office:binary-data></o>`, "xml", { at }],
    [
      `# Logos\n\n![](data:image/png;base64,${png(9, 9, 90)}) ![](data:image/gif;base64,R0lGODlhCQAJAAAA)`,
      "text",
      { at, count: 2 },
    ],
    [`# Seen\n\n![](data:image/gif;base64,R0lGODlhAQABAAAA)`, "text", null],
  ] as const) {
    const structure = await (await open(text, format)).structure();
    assert.ok(structure.ok);
    assert.deepEqual(
      [structure.active, structure.unread],
      [[], more === null ? [] : [statedOf("picture-unread", more)]],
      text.slice(0, 60),
    );
  }
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a mailbox's attachments are told, and Apple's letters' and those of a letter whose head is gone", async () => {
  const head = "From: a@a.example\nSubject: Hi\nMIME-Version: 1.0\nContent-Type: multipart/mixed; boundary=B\n\n";
  const body = "--B\nContent-Type: text/plain\n\nThe words\n";
  const part = (said: string, held: string): string => `--B\n${said}\n\n${held}\n`;
  const coded = (type: string, held: string): string =>
    part(`Content-Type: ${type}\nContent-Transfer-Encoding: base64`, lines(held));
  const cases: [string, readonly string[]][] = [
    [body, []],
    [body + coded('application/pdf;\n name="a.pdf"', PDF), ["embedded-file ¶4"]],
    // What is told by its head is told once, however long it is.
    [body + coded("application/octet-stream", untold(200_000)), ["embedded-file ¶4"]],
    [body + coded("text/plain; charset=utf-8", base64("Words nobody can read here")), ["embedded-file ¶4"]],
    [body + coded("image/png", png(80, 20, 600)), []],
    // The name of its encoding may stand in marks, after a remark, or be one that nobody knows.
    ...['"base64"', "(of its own) base64", "x-own"].map((way): [string, readonly string[]] => [
      body + part(`Content-Type: text/plain\nContent-Transfer-Encoding: ${way}`, untold(160)),
      ["embedded-file ¶4"],
    ]),
    [body + part("Content-Type: text/plain\nContent-Transfer-Encoding: 8bit", "Words"), []],
    // A page in a letter is written quoted, and its lines end in the middle of an address.
    [
      body +
        part(
          "Content-Type: text/html\nContent-Transfer-Encoding: quoted-printable",
          lines(`<img src=3D"data:image/png;base64,${png(1240, 1754, 30_000).replaceAll("=", "=3D")}">`, 74).replaceAll(
            "\n",
            "=\n",
          ),
        ),
      ["embedded-file ¶4"],
    ],
    [body + coded("application/pkcs7-signature; name=smime.p7s", untold(300)), []],
    [
      body +
        part("Content-Disposition: attachment; filename=a.txt", "one\n\ntwo") +
        coded("application/zip", "UEsDBA=="),
      ["embedded-file ¶4", "embedded-file ¶6"],
    ],
  ];
  for (const [parts, want] of cases)
    for (const [opening, before] of [
      ["From a@a.example Mon Jan  5 10:00:00 2026\n", 1],
      ["312\n", 1],
      ["", 0],
    ] as const) {
      const text = before === 0 ? parts : opening + head + parts;
      const at = want.map((w) => w.replace(/\d+/, (n) => `${Number(n) - 1 + before}`));
      const got = await activeIn(text, "text");
      assert.deepEqual(got, at, `${opening}${parts.slice(0, 200)}`);
    }
  // The marks that most programs write between parts begin with dashes themselves, and words may stand before them.
  const sent = body + coded('application/pdf; name="a.pdf"', PDF);
  for (const mark of ["----=_NextPart_000_0000_01D9", "------------0604030201"])
    assert.deepEqual(await activeIn(sent.replaceAll("--B", `--${mark}`), "text"), ["embedded-file ¶3"], mark);
  for (const said of ["This is a message in MIME format.", "This is a MIME-encapsulated message"])
    assert.deepEqual(await activeIn(`${said}\n\n${sent}`, "text"), ["embedded-file ¶4"], said);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
test("of a text of very many files, one a line, so many are told and then that there may be more", async () => {
  const [told, more] = [200_000, 10];
  const doc = await open("data:image/gif;base64,R0lGODlhCQAJAAAA\n".repeat(told + more), "text");
  let pictures = 0;
  const active: C.ActivePart[] = [];
  for (let cursor: C.StructureCursor | null = null; ; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor);
    assert.ok(piece.ok);
    for (const one of piece.lists.unread) pictures += ("count" in one ? one.count : null) ?? 1;
    active.push(...piece.lists.active);
    if (piece.end !== null) break;
    cursor = piece.next;
  }
  assert.equal(pictures, told);
  assert.deepEqual(active, [{ kind: "unread", part: `¶${told + 1}`, code: "part-undecodable" }]);
});
