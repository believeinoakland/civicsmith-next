// What every reader of a document stands on: pieces and their cursors, the scanner of office parts, links, active
// content and windows of text. The promises are the contract's; they are proved here on the shared code itself, since
// each reader answers through it and none proves the rest of its uses.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { type Container, type PartName, readContainer } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type * as C from "../contract.ts";
import { readCursor, writeCursor } from "../src/cursor.ts";
import { activeParts } from "../src/office/active.ts";
import { embeddedLinks, outsideLink } from "../src/office/links.ts";
import { Gathered, readRelationships, resolveTarget, scanPart, scanSidePart, textOver } from "../src/office/parts.ts";
import { readProperties, titleOf } from "../src/office/properties.ts";
import { type Attributes, oneBranch, type PartReader, Scanner } from "../src/office/scan.ts";
import { pagerOf } from "../src/pager.ts";
import type { OfficeFile, OfficeOpened, Section, TextPiece } from "../src/reader.ts";
import { containerOf, fileOf } from "../src/source.ts";
import { type Element, PartPlaces, paraPlace, slidePlace, unitsOf, unread } from "../src/units.ts";
import { afterLast, decodeWindow, encodingOf, wholeCharacters } from "../src/windows.ts";
import { cat, DOCX_MAIN, noise, opc, served } from "./support/files.ts";
import { enc, type Member, REL, rels, zip } from "./support/zip.ts";

const ROOM = readBounds.reading.unit_chars.standard;

// ---- pieces ----

const body = (para: number, text: string): Element => ({ kind: "body", place: paraPlace(para), text });

/** An opened file of these sections, counting how often each is read. */
function openedOf(sections: readonly (readonly Element[])[], reads: number[] = []): OfficeOpened {
  return {
    ok: true,
    title: null,
    unread: [unread("links-unread", { part: "a.rels" })],
    sections: sections.map(
      (elements, k): Section => ({
        bytes: 100 * (k + 1),
        read: async () => {
          reads.push(k);
          return {
            ok: true,
            elements,
            unread: [unread("picture-unread", { part: `part ${k}` })],
            ...(k === 0 ? { paragraphs: elements.length } : {}),
          };
        },
      }),
    ),
    structure: async () => assert.fail(),
  };
}

/** Every piece under a budget, the file opened again for each, each state carried as a cursor's text. */
async function pieces(open: () => OfficeOpened, budget?: C.PieceBudget): Promise<TextPiece[]> {
  const out: TextPiece[] = [];
  let cursor: C.UnitsCursor | null = null;
  do {
    const state = cursor === null ? null : readCursor("file", cursor);
    assert.notEqual(state, undefined);
    const piece = await pagerOf(open())(state ?? null, budget);
    assert.ok(piece.ok);
    out.push(piece);
    cursor = piece.next === null ? null : writeCursor("file", piece.next);
  } while (cursor !== null);
  return out;
}

const SECTIONS: readonly (readonly Element[])[] = [
  [
    body(0, "First paragraph."),
    body(1, " \u200b"),
    body(2, "word ".repeat(ROOM / 2)),
    { ...body(3, "Cell"), kind: "table-cell", hidden: true },
  ],
  [],
  [{ kind: "footnote", place: new PartPlaces().place("notes.xml", "footnote 3"), text: "note ".repeat(ROOM / 3) }],
  [{ kind: "comment", place: new PartPlaces().place("comments.xml", "comment 1"), text: "Why?", anchor: paraPlace(0) }],
];

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
test("the pieces of a document are its one reading, whatever the budget and however often it is opened again", async () => {
  const [whole, ...rest] = await pieces(() => openedOf(SECTIONS));
  assert.ok(whole !== undefined);
  assert.equal(rest.length, 0);
  assert.equal(new Set(whole.units.map((u) => JSON.stringify(u.place))).size, whole.units.length);
  // One `seq` an element, whichever run or section it is in; an element that shows nothing has none.
  assert.deepEqual([...new Set(whole.units.map((u) => u.seq))], [0, 1, 2, 3, 4]);
  assert.deepEqual(whole.totals, {
    paragraphs: 4,
    rows: null,
    words: 2 + ROOM / 2 + 1 + Math.floor(ROOM / 3) + 1,
    setAside: 0,
  });
  for (const budget of [{ units: 1 }, { units: 3 }, { bytes: 1 }, { bytes: 200_000 }, { units: 0, bytes: -5 }]) {
    const parts = await pieces(() => openedOf(SECTIONS), budget);
    const label = JSON.stringify(budget);
    assert.ok(parts.length > 1, label);
    assert.deepEqual(
      parts.flatMap((p) => p.units),
      whole.units,
      label,
    );
    assert.deepEqual(
      parts.flatMap((p) => p.unread),
      whole.unread,
      `${label}: each thing unread is stated once`,
    );
    assert.deepEqual(parts.at(-1)?.totals, whole.totals, label);
    assert.ok(parts.slice(0, -1).every((p) => p.totals === null && p.units.length > 0));
    let through = -1;
    for (const p of parts) {
      assert.ok(p.through >= through && p.through <= p.total, label);
      through = p.through;
    }
    assert.equal(through, whole.total, label);
  }
});

test("a budget above the ceiling is the ceiling, and a piece resumed reads no section before its own", async () => {
  const many = [Array.from({ length: 5000 }, (_, i) => body(i, `p${i}`)), [body(5000, "last")]];
  const [first] = await pieces(() => openedOf(many), { units: 1e9, bytes: Number.POSITIVE_INFINITY });
  assert.equal(first?.units.length, readBounds.reading.piece_units.standard);
  const reads: number[] = [];
  const last = (await pieces(() => openedOf(many), { units: 4096 })).at(-1);
  assert.equal(last?.units.at(-1)?.text, "last");
  const later = await pagerOf(openedOf(many, reads))([1, 0, false, 5000, 5000, 5000], undefined);
  assert.ok(later.ok && later.next === null);
  assert.deepEqual(reads, [1]);
});

test("a section that cannot be read refuses the document, and what was given before is no reading of it", async () => {
  const refusal = { ok: false, code: "part-malformed", part: "b.xml", detail: null } as const;
  const opened = openedOf([[body(0, "text")]]);
  const sections = [...opened.sections, { bytes: 1, read: async () => refusal }];
  assert.deepEqual(await pagerOf({ ...opened, sections })(null, undefined), refusal);
});

test("a cursor of another file, a changed one, and one naming no place in the file are refused", async () => {
  const cursor = writeCursor("file", [0, 1, true, 1, 2, 4]);
  assert.deepEqual(readCursor("file", cursor), [0, 1, true, 1, 2, 4]);
  assert.equal(readCursor("other file", cursor), undefined);
  for (const bad of ["", "x", cursor.slice(0, -1), cursor.replace("[0,1", "[0,2"), `${cursor}${" ".repeat(2000)}`])
    assert.equal(readCursor("file", bad as C.UnitsCursor), undefined, bad.slice(0, 40));
  const differs = { ok: false, code: "cursor-differs", detail: null };
  const units = pagerOf(openedOf(SECTIONS));
  for (const state of [
    [4, 0, false, 0, 0, null],
    [0, 99, true, 0, 0, null],
    [0, -1, true, 0, 0, null],
    [0, 0.5, true, 0, 0, null],
    [0, 0, 1, 0, 0, null],
    [0, 0, true, 0, 0],
    "0",
  ])
    assert.deepEqual(await units(state, undefined), differs, JSON.stringify(state));
});

test("runs outside the body are named in their element, and pieces a part names alike are told apart", () => {
  const places = new PartPlaces();
  const names = ["comment 1", "comment 1", "comment 1 #2", "comment 1", null, " "].map(
    (e) => places.place("c.xml", e).element,
  );
  assert.deepEqual(names, ["comment 1", "comment 1 #2", "comment 1 #2 #2", "comment 1 #3", "c.xml", "c.xml #2"]);
  assert.equal(places.place("d.xml", "comment 1").element, "comment 1");
  const long = unitsOf({ kind: "footnote", place: places.place("n.xml", "footnote 3"), text: "ab ".repeat(ROOM) }, 0);
  assert.deepEqual(
    long.map((u) => u.place.kind === "doc-part" && u.place.element),
    ["footnote 3, part 1", "footnote 3, part 2", "footnote 3, part 3", "footnote 3, part 4"].slice(0, long.length),
  );
});

// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
test("a run of a long piece shares its place with no other piece of its part, whatever the file names it and in either order", () => {
  const long = "ab ".repeat(ROOM);
  const names = ["¶3", "¶3 run 2", "¶3, part 2", "¶3"];
  for (const order of [names, [...names].reverse()]) {
    const places = new PartPlaces();
    const given = order.flatMap((name, k) =>
      unitsOf({ kind: "text-box", place: places.place("d.xml", name), text: long }, k).map((u) => u.place.ref),
    );
    assert.equal(new Set(given).size, given.length, order.join("; "));
  }
  // A deletion keeps its own name beside a box of its paragraph.
  const places = new PartPlaces();
  assert.deepEqual(
    names.slice(0, 2).map((n) => places.place("d.xml", n).element),
    ["¶3", "¶3 run 2"],
  );
});

test("a run that shows nothing is no unit, and the runs after it keep their numbers", () => {
  const units = unitsOf(body(0, `a${" ".repeat(300_000)}b`), 0);
  assert.deepEqual(
    units.map((u) => u.place.kind === "doc-para" && u.place.run),
    [0, 2],
  );
});

// canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
test("a block of rows cut into runs keeps the row number of each line", () => {
  const line = "x".repeat(1023);
  const rows = Array.from({ length: 300 }, (_, i) => 2 * i + 5);
  const element: Element = {
    kind: "sheet-rows",
    place: { kind: "sheet-range", ref: "S!A5:A603", sheet: "S", range: "A5:A603" },
    text: rows.map(() => line).join("\n"),
    lineRows: rows,
    lead: "Name",
  };
  const units = unitsOf(element, 0);
  assert.ok(units.length > 1);
  assert.equal(units[0]?.lead, "Name");
  for (const u of units) assert.equal(u.lineRows?.length, u.text.split("\n").length - (u.text.endsWith("\n") ? 1 : 0));
  assert.deepEqual(
    units.flatMap((u) => u.lineRows ?? []),
    rows,
  );
});

// ---- the scanner ----

type Told = { readonly heard: string; readonly text: string; readonly scanner: Scanner };

/** What a scan of `xml` in pieces of `size` characters tells, its runs of text joined. */
function scan(xml: string, size = xml.length || 1, wrap: (r: PartReader) => PartReader = (r) => r): Told {
  let heard = "";
  let text = "";
  const scanner = new Scanner(
    wrap({
      open: (name, attrs, empty) => {
        heard += `<${name}${attrs.all().map((a) => ` ${a.name}=${JSON.stringify(a.value)}`)}${empty ? "/" : ""}>`;
      },
      close: (name) => {
        heard += `</${name}>`;
      },
      text: (t) => {
        heard += t;
        text += t;
      },
    }),
  );
  for (let at = 0; at < xml.length; at += size) scanner.push(xml.slice(at, at + size), false);
  scanner.push("", true);
  return { heard, text, scanner };
}

test("a part tells the same wherever its pieces end", () => {
  const xml =
    '\uFEFF<?xml version="1.0"?><!-- a > <b> --><w:p w:a="1 &gt; 0" b=\'&#x41;"\'><w:t>A&#66;&amp;&unknown; c < d</w:t>' +
    "<![CDATA[x < y ]] > &amp;]]><w:br/><é/><!DOCTYPE z></w:p>";
  const whole = scan(xml);
  assert.equal(
    whole.heard,
    '\uFEFF<p w:a="1 > 0", b="A\\"">' + "<t>AB&&unknown; c < d</t>x < y ]] > &amp;<br/><é/></p>",
  );
  for (let size = 1; size < 40; size++) assert.equal(scan(xml, size).heard, whole.heard, `pieces of ${size}`);
});

test("damaged markup is read to where it breaks, and each fault is told", () => {
  const kept = "<w:t>kept</w:t>";
  const shapes: [string, string, { over?: boolean; open?: boolean }][] = [
    ["a tag that never closes", `${kept}<w:comment ${"x".repeat(1000)}`, { open: true }],
    ["a comment that never closes", `${kept}<!--${"-".repeat(300_000)}`, { open: true }],
    ["a section that never closes", `${kept}<![CDATA[`, { open: true }],
    ["a run of less-than signs", `${kept}${"<".repeat(300_000)}`, {}],
    ["many declarations", `${kept}${"<!x>".repeat(100_000)}`, {}],
    ["many quotes that never close", `${kept}${'<a b="'.repeat(40_000)}`, { over: true, open: true }],
  ];
  for (const [what, xml, faults] of shapes)
    for (const size of [xml.length, 65_536]) {
      const { text, scanner } = scan(xml, size);
      assert.ok(text.startsWith("kept"), what);
      assert.equal(scanner.unterminated, faults.open ?? false, what);
      assert.equal(scanner.tagsOver > 0, faults.over ?? false, what);
    }
  for (const bad of ["&#x110000;", "&#99999999999;", "&#xD800;", "&#0;", "&#12ab;", "&#;"]) {
    assert.equal(scan(`<t>a ${bad} b</t>`).scanner.badReference, true, bad);
    assert.equal(scan(`<t a="${bad}"/>`).scanner.badReference, true, `${bad} in an attribute`);
  }
  assert.equal(scan("<t>A&#x41;&#66;&#x1F600; &amp; &lt;</t>").text, "AAB\u{1f600} & <");
  // Zeros may lead a reference, however many, and a piece's end cuts none.
  const zeros = "0".repeat(60);
  for (let size = 1; size < 90; size++) {
    const { text, scanner } = scan(`<t>&#00000000065;&#x${zeros}42; &#x &${"a".repeat(40)}</t>`, size);
    assert.equal(text, `AB &#x &${"a".repeat(40)}`, `pieces of ${size}`);
    assert.equal(scanner.badReference, false);
    assert.equal(scan(`<t>&#x${zeros}zz;</t>`, size).scanner.badReference, true, `pieces of ${size}`);
  }
  const over = `&#${"0".repeat(readBounds.xml.tag.standard)}65;`;
  for (const size of [over.length + 7, 50_000]) assert.equal(scan(`<t>${over}</t>`, size).text, over);
});

test("content written twice for older programs is told once, the producer's branch first", () => {
  const box = (t: string): string => `<x>${t}</x>`;
  const xml = `<p><mc:AlternateContent><mc:Choice Requires="wps">${box("new")}<mc:AlternateContent><mc:Choice>${box("in")}</mc:Choice><mc:Fallback>${box("no")}</mc:Fallback></mc:AlternateContent></mc:Choice><mc:Choice>${box("no")}</mc:Choice><mc:Fallback><mc:Fallback/>${box("old")}<mc:Fallback>${box("old")}</mc:Fallback></mc:Fallback></mc:AlternateContent>${box("after")}</p>`;
  assert.equal(scan(xml, 7, oneBranch).text, "newinafter");
  assert.equal(
    scan("<AlternateContent><Fallback><x>only</x></Fallback></AlternateContent>", 100, oneBranch).text,
    "only",
  );
  // A branch that holds nothing is not the content.
  for (const blank of ["<Choice/>", "<Choice></Choice>", "<Choice> \n</Choice><Choice/>"])
    assert.equal(
      scan(`<AlternateContent>${blank}<Fallback><x>old</x></Fallback></AlternateContent>`, 100, oneBranch).text.trim(),
      "old",
      blank,
    );
  const held = "<AlternateContent><Choice>new</Choice><Fallback>old</Fallback></AlternateContent>";
  assert.equal(scan(held, 100, oneBranch).text, "new");
});

test("an attribute is found by its local name, and a relationship's id beside a plain one", () => {
  let seen: Attributes | null = null;
  const scanner = new Scanner({ open: (_n, attrs) => (seen ??= attrs) && undefined, close() {}, text() {} });
  scanner.push('<p:sldId id="256" r:id="rId2" bare=1 empty=""/>', true);
  const attrs = seen as Attributes | null;
  assert.ok(attrs !== null);
  assert.equal(attrs.element, "p:sldId");
  assert.deepEqual(
    [attrs.get("id"), attrs.prefixed("id"), attrs.get("bare"), attrs.get("empty"), attrs.get("none")],
    ["256", "rId2", "1", "", null],
  );
});

// ---- office parts ----

/** An OPC package opened by its directory, served by ranges. */
async function office(members: readonly Member[], content?: string | Uint8Array): Promise<OfficeFile> {
  const bytes =
    typeof content === "string" || content === undefined
      ? opc(DOCX_MAIN, "word/document.xml", members, content)
      : zip([...members, { name: "word/document.xml", data: content }]);
  const source = served(bytes);
  const file = fileOf(source);
  assert.ok(file !== null);
  const container = await containerOf(file);
  assert.ok(container?.ok);
  return {
    format: "docx",
    variant: null,
    source,
    container,
    mainPart: "word/document.xml" as PartName,
    breathe: async () => {},
  };
}

const MAIN = "word/document.xml";
const gather = (): PartReader & { got: string } => ({
  got: "",
  open() {},
  close() {},
  text(t) {
    this.got += t;
  },
});

/** A plain ZIP made ZIP64: its end record's fields `ones` are all ones, and the ZIP64 record states them. `spare` bytes
 * stand between that record and its locator; `off` is added to where the directory is said to start. */
function wide(plain: Uint8Array, ones: readonly number[], spare = 0, off = 0): Uint8Array {
  const at = plain.length - 22;
  const end = plain.slice(at);
  const e = new DataView(end.buffer);
  const record = new Uint8Array(56 + spare);
  const r = new DataView(record.buffer);
  r.setUint32(0, 0x06064b50, true);
  r.setBigUint64(4, 44n, true);
  r.setBigUint64(24, BigInt(e.getUint16(8, true)), true);
  r.setBigUint64(32, BigInt(e.getUint16(10, true)), true);
  r.setBigUint64(40, BigInt(e.getUint32(12, true)), true);
  r.setBigUint64(48, BigInt(e.getUint32(16, true) + off), true);
  const locator = new Uint8Array(20);
  const l = new DataView(locator.buffer);
  l.setUint32(0, 0x07064b50, true);
  l.setBigUint64(8, BigInt(at), true);
  l.setUint32(16, 1, true);
  for (const f of ones)
    if (f < 12) e.setUint16(f, 0xffff, true);
    else e.setUint32(f, 0xffffffff, true);
  return cat(plain.subarray(0, at), record, locator, end);
}

test("a container's directory read by ranges is the one read from the whole file, with a comment and over the limits", async () => {
  const plain = opc(DOCX_MAIN, MAIN, [{ name: "media/a.bin", data: noise(200_000), stored: true }]);
  const commented = cat(plain, enc("an archive comment"));
  new DataView(commented.buffer).setUint16(plain.length - 2, 18, true);
  const lying = plain.slice();
  new DataView(lying.buffer).setUint32(plain.length - 6, 0x7fffff00, true);
  const huge = plain.slice();
  new DataView(huge.buffer).setUint32(plain.length - 10, readBounds.archive.directory.standard + 1, true);
  const facts = (c: ReturnType<typeof readContainer> | null): unknown =>
    c?.ok ? { entries: c.entries, names: [...c.byName.keys()] } : c;
  const noRecord = plain.slice();
  new DataView(noRecord.buffer).setUint16(plain.length - 12, 0xffff, true);
  const wides = [[8], [10], [12], [16], [8, 10, 12, 16]].map((ones) => wide(plain, ones));
  const wrong = [wide(plain, [16], 4), wide(plain, [16], 0, 1), wide(plain, [16], 0, 1e9), noRecord];
  for (const bytes of [plain, commented, lying, huge, enc("PK"), noise(70_000), ...wides, ...wrong]) {
    const source = served(bytes);
    const file = fileOf(source);
    assert.ok(file !== null);
    assert.deepEqual(facts(await containerOf(file)), facts(readContainer(bytes)));
  }
  for (const bytes of [plain, ...wides, ...wrong]) {
    const source = served(bytes);
    const file = fileOf(source);
    assert.ok(file !== null);
    await containerOf(file);
    assert.ok(source.asked.reduce((n, [, l]) => n + l, 0) < 70_000, "the members were not read");
  }
  assert.ok(wides.every((bytes) => readContainer(bytes).ok));
});

test("a part is read in the encoding it declares, and says what of it could not be", async () => {
  const wide = cat(
    [0xff, 0xfe],
    new Uint8Array(new Uint16Array(Array.from("<t>Wide café</t>", (c) => c.charCodeAt(0))).buffer),
  );
  const legacy = Uint8Array.from(Buffer.from('<?xml version="1.0" encoding="windows-1252"?><t>Café</t>', "latin1"));
  for (const [content, text] of [
    [wide, "Wide café"],
    [legacy, "Café"],
  ] as const) {
    const reader = gather();
    assert.deepEqual(await scanPart(await office([], content), MAIN, reader), { ok: true, unread: [] });
    assert.equal(reader.got.replace("\uFEFF", ""), text);
  }
  const damaged = cat("<t>", [0xff, 0xfe, 0xfd, 0xff], "tail</t>");
  assert.deepEqual(await scanPart(await office([], cat(" ", damaged)), MAIN, gather()), {
    ok: true,
    unread: [unread("part-partly-decoded", { part: MAIN, count: 4 })],
  });
  // A mark the file itself spells was read as it stands, in either width.
  const spelled = "<t>a \uFFFD b</t>";
  const wideSpelled = new Uint8Array(new Uint16Array(Array.from(`\uFEFF${spelled}`, (c) => c.charCodeAt(0))).buffer);
  for (const content of [spelled, wideSpelled])
    assert.deepEqual(await scanPart(await office([], content), MAIN, gather()), { ok: true, unread: [] });
  assert.deepEqual(await scanPart(await office([], cat(spelled, [0xff])), MAIN, gather()), {
    ok: true,
    unread: [unread("part-partly-decoded", { part: MAIN, count: 1 })],
  });
  const refusals: [string, string | Uint8Array, C.PartCode][] = [
    ["an encoding not decoded", '<?xml version="1.0" encoding="x-none"?><t/>', "part-undecodable"],
    ["a reference naming no character", "<t>&#0;</t>", "part-malformed"],
  ];
  for (const [what, content, code] of refusals)
    assert.deepEqual(
      await scanPart(await office([], content), MAIN, gather()),
      { ok: false, code, part: MAIN, detail: null },
      what,
    );
  const long = `<t>x</t><a b="${"y".repeat(readBounds.xml.tag.standard)}"/><c `;
  assert.deepEqual(await scanPart(await office([], long), MAIN, gather()), {
    ok: true,
    unread: [unread("tag-over-limit", { part: MAIN, count: 1 }), unread("markup-unterminated", { part: MAIN })],
  });
});

test("a side part that cannot be read is stated and the document goes on; a lost source refuses it", async () => {
  const file = await office([{ name: "word/bad.xml", data: "<t>&#0;</t>" }]);
  const into: C.Unread[] = [];
  assert.equal(await scanSidePart(file, "word/bad.xml", gather(), into), false);
  assert.equal(await scanSidePart(file, "word/none.xml", gather(), into), false);
  assert.equal(await scanSidePart(file, MAIN, gather(), into), true);
  assert.deepEqual(into, [
    unread("part-malformed", { part: "word/bad.xml" }),
    unread("part-unreadable", { part: "word/none.xml", detail: "part-absent" }),
  ]);
  const lost = {
    ...file,
    source: {
      size: 5000,
      read: async (): Promise<Uint8Array> => {
        throw new Error("lost");
      },
    },
  };
  const refusal = { ok: false, code: "source-unreadable", detail: null };
  assert.deepEqual(await scanSidePart(lost, MAIN, gather(), []), refusal);
  assert.deepEqual(
    await readRelationships({ ...(await office([{ name: "_rels/.rels", data: rels([]) }])), source: lost.source }),
    refusal,
  );
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("what a reading gathers is held to the office limits, and a part's declared text before it is inflated", async () => {
  const { retained_objects: objects, decoded_chars: chars, streamed_text_bytes: declared } = readBounds.office;
  const file = await office([], `<b>${"<p/>".repeat(objects.standard + 1)}</b>`);
  const gathered = new Gathered();
  const reader: PartReader = {
    open: (name) => {
      if (name === "p") gathered.object();
    },
    close() {},
    text() {},
  };
  const over = (key: string, limit: number): unknown => ({
    ok: false,
    code: "over-limit",
    key,
    limit,
    size: limit + 1,
  });
  assert.deepEqual(await scanPart(file, MAIN, reader, gathered), over(objects.key, objects.standard));
  // A part over a limit of its container names the limit; beside a document that stands without it, it is unread.
  const ratio = readBounds.archive.ratio;
  const packed = await office([{ name: "word/big.xml", data: "zzzz", declaredSize: 5 * 1_048_576 }]);
  assert.deepEqual(await scanPart(packed, "word/big.xml", gather()), {
    ok: false,
    code: "over-limit",
    key: ratio.key,
    limit: ratio.standard,
    size: 5 * 1_048_576,
  });
  const into: C.Unread[] = [];
  assert.equal(await scanSidePart(packed, "word/big.xml", gather(), into), false);
  assert.deepEqual(into, [unread("part-unreadable", { part: "word/big.xml", detail: "over-limit" })]);
  const words = new Gathered();
  words.text(chars.standard);
  assert.equal(words.refusal, null);
  words.text(1);
  assert.deepEqual(words.refusal, over(chars.key, chars.standard));
  const large = zip([{ name: MAIN, data: "<x/>", declaredSize: declared.standard + 1 }]);
  const container = readContainer(large) as Container;
  assert.deepEqual(
    textOver({ ...file, container }, (n) => n === MAIN),
    over(declared.key, declared.standard),
  );
  assert.equal(
    textOver({ ...file, container }, (n) => n !== MAIN),
    null,
  );
});

// ---- links, properties and what can act ----

// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
test("a web address is deferred and one of any other scheme refused, as written", () => {
  const of = (url: string): string => outsideLink(url, null).partition;
  for (const url of ["https://a.example/x", "HTTP://a.example", "minutes/2026.htm", "//a.example"])
    assert.equal(of(url), "deferred", url);
  for (const url of ["mailto:a@a.example", "file:///C:/x", "javascript:void 0", " javascript:x", "", " "])
    assert.equal(of(url), "refused", url);
  // As a browser reads them.
  for (const url of [
    "java\nscript:x",
    "java\tscript:x",
    "\u0001javascript:x",
    "\\\\server\\share\\x",
    " \\\\server\\x",
  ])
    assert.equal(of(url), "refused", JSON.stringify(url));
  assert.equal(of("ht\ntps://a.example"), "deferred");
  assert.deepEqual(outsideLink("https://a.example", slidePlace(2)), {
    partition: "deferred",
    url: "https://a.example",
    from: slidePlace(2),
  });
  assert.equal(resolveTarget("word/document.xml", "../media/./a.png"), "media/a.png");
  assert.equal(resolveTarget("word/document.xml", "/ppt/a.xml"), "ppt/a.xml");
  assert.equal(resolveTarget("word/document.xml", "../../../a.xml"), "a.xml");
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("an embedded file is a link by its hash, and one that cannot be read whole says so", async () => {
  const payload = noise(300_000);
  const file = await office([
    { name: "word/embeddings/ok.bin", data: payload },
    { name: "word/embeddings/ratio.bin", data: "zzzz", declaredSize: 5 * 1_048_576 },
  ]);
  const names = ["word/embeddings/ok.bin", "word/embeddings/ratio.bin", "word/embeddings/none.bin"];
  const unreadable = (target: string) => ({
    partition: "undetermined",
    why: "embedded-unreadable",
    target,
    from: null,
  });
  const answer = await embeddedLinks(file, names, (p) => (p === names[0] ? paraPlace(4, 1) : null));
  assert.ok(answer.ok);
  assert.deepEqual(answer.links, [
    {
      partition: "intra",
      sha256: createHash("sha256").update(payload).digest("hex"),
      part: names[0],
      name: "ok.bin",
      from: { kind: "doc-para", ref: "¶5", para: 4, run: 1 },
    },
    unreadable(names[1] ?? ""),
    unreadable(names[2] ?? ""),
  ]);
  const whole = file.source as ReturnType<typeof served>;
  // Bytes the source did not give say nothing of the file, whenever they are lost.
  for (const good of [0, 5]) {
    let asked = 0;
    const read = async (at: number, n: number): Promise<Uint8Array> => {
      if (asked++ >= good) throw new Error("lost");
      return whole.read(at, n);
    };
    const lost = { ...file, source: { size: whole.size, read } };
    assert.deepEqual(await embeddedLinks(lost, names.slice(0, 1), () => null), {
      ok: false,
      code: "source-unreadable",
      detail: null,
    });
    assert.ok(asked > good);
  }
});

const VBA = readFileSync(new URL("./support/vba-sample.bin", import.meta.url));

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("every part that can act is listed in the package's order, a hyperlink and another format's folder left out", async () => {
  const image = `${REL}/image`;
  const file = await office([
    { name: "word/vbaProject.bin", data: VBA },
    { name: "custom/VBAPROJECT.BIN", data: "not a compound file" },
    { name: "word/activeX/activeX1.xml", data: "<x/>" },
    {
      name: "word/activeX/_rels/activeX1.xml.rels",
      data: rels([
        { id: "a", type: image, target: "http://a.example/x.png", external: true },
        { id: "b", type: `${REL}/hyperlink`, target: "http://a.example/", external: true },
        { id: "c", type: image, target: "in.png" },
      ]),
    },
    { name: "word/embeddings/oleObject1.bin", data: "x" },
    { name: "word/embeddings/Book.xlsx", data: "x" },
    { name: "xl/macrosheets/sheet1.xml", data: "<x/>" },
    { name: "ppt/activeX/other.xml", data: "<x/>" },
    { name: "docProps/_rels/app.xml.rels", data: "<notRels/>" },
  ]);
  const relationships = await readRelationships(file);
  assert.ok("of" in relationships);
  const found = await activeParts(file, relationships, "word/");
  assert.ok(found.ok);
  const [project, broken, ...others] = found.active;
  assert.ok(project?.kind === "macros" && broken?.kind === "macros");
  assert.deepEqual(project.macros.modules, ["ThisDocument", "Module1"]);
  assert.deepEqual(project.macros.autoRun, ["AutoOpen"]);
  assert.ok(project.macros.suspicious.includes("Shell"));
  assert.deepEqual(project.macros.unread, []);
  assert.deepEqual(broken.macros.unread, [{ part: "custom/VBAPROJECT.BIN", code: "cfb-invalid" }]);
  assert.deepEqual(others, [
    { kind: "control", part: "word/activeX/activeX1.xml" },
    { kind: "external", link: { part: "word/activeX/activeX1.xml", type: image, target: "http://a.example/x.png" } },
    { kind: "object", part: "word/embeddings/oleObject1.bin" },
    { kind: "embedded-file", part: "word/embeddings/Book.xlsx" },
    { kind: "unread", part: "docProps/_rels/app.xml.rels", code: "rels-unparseable" },
  ]);
  const inSheets = await activeParts(file, relationships, "xl/");
  assert.ok(inSheets.ok && inSheets.active.some((a) => a.kind === "macro-sheet"));
});

test("a part that can act is found by the relationship that names it or its content type, whatever it is called", async () => {
  const strict = "http://purl.oclc.org/ooxml/officeDocument/relationships";
  const types = "application/vnd.ms-office.activeX+xml";
  const main = `<Types><Override PartName="/${MAIN}" ContentType="${DOCX_MAIN}"/><Override PartName="/word/Typed.bin" ContentType="application/vnd.ms-office.vbaProject"/><Default Extension="ctl" ContentType="${types}"/></Types>`;
  const base = await office([
    {
      name: "word/_rels/document.xml.rels",
      data: rels([
        { id: "a", type: "http://schemas.microsoft.com/office/2006/relationships/vbaProject", target: "Evil%2Ebin" },
        { id: "b", type: `${REL}/oleObject`, target: "stuff/o.bin" },
        { id: "c", type: `${strict}/control`, target: "/word/ctl/x.xml" },
        { id: "d", type: `${REL}/package`, target: "../misc/book.xlsx" },
        { id: "e", type: `${REL}/image`, target: "media/a.png" },
      ]),
    },
    { name: "word/evil.bin", data: VBA },
    { name: "word/stuff/o.bin", data: "x" },
    { name: "word/ctl/x.xml", data: "<x/>" },
    { name: "misc/book.xlsx", data: "x" },
    { name: "word/media/a.png", data: "x" },
    { name: "word/EMBEDDINGS/oleObject1.bin", data: "x" },
  ]);
  const found = async (file: OfficeFile) => {
    const relationships = await readRelationships(file);
    assert.ok("of" in relationships);
    const active = await activeParts(file, relationships, "word/");
    assert.ok(active.ok);
    return active.active.map((a) => [a.kind, "part" in a ? a.part : ""]);
  };
  assert.deepEqual(await found(base), [
    ["macros", "word/evil.bin"],
    ["object", "word/stuff/o.bin"],
    ["control", "word/ctl/x.xml"],
    ["embedded-file", "misc/book.xlsx"],
    ["object", "word/EMBEDDINGS/oleObject1.bin"],
  ]);
  const typed = await office(
    [
      { name: "[Content_Types].xml", data: main },
      { name: "word/typed.bin", data: VBA },
      { name: "word/a.ctl", data: "<x/>" },
    ],
    enc("<x/>"),
  );
  assert.deepEqual(await found(typed), [
    ["macros", "word/typed.bin"],
    ["control", "word/a.ctl"],
  ]);
});

// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("a file's properties are as it writes them, absent ones null, unreadable ones stated", async () => {
  const core = (inner: string): Member => ({
    name: "docProps/core.xml",
    data: `<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/">${inner}</cp:coreProperties>`,
  });
  const readIn = async (members: readonly Member[]) => {
    const file = await office(members);
    const relationships = await readRelationships(file);
    assert.ok("of" in relationships);
    return readProperties(file, relationships);
  };
  const stated = {
    ok: true,
    properties: {
      creator: "City Clerk",
      lastModifiedBy: null,
      created: null,
      modified: null,
      title: null,
      revision: null,
    },
    unread: null,
  };
  const clerk = core("<dc:creator>City Clerk</dc:creator>");
  assert.deepEqual(await readIn([clerk]), stated);
  assert.deepEqual(await readIn([]), { ok: true, properties: null, unread: null });
  // The part is the one the package names, whatever it is called.
  const type = "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties";
  const elsewhere = "package/services/metadata/core-properties/0a1b.psmdcp";
  const names: Member = { name: "_rels/.rels", data: rels([{ id: "p", type, target: `/${elsewhere}` }]) };
  assert.deepEqual(await readIn([names, { ...clerk, name: elsewhere }]), stated);
  assert.deepEqual(await readIn([names]), {
    ok: true,
    properties: null,
    unread: unread("properties-unread", { part: elsewhere, detail: "part-absent" }),
  });
  assert.deepEqual(await readIn([{ name: "_rels/.rels", data: "<notRels/>" }]), {
    ok: true,
    properties: null,
    unread: unread("properties-unread", { part: "_rels/.rels", detail: "rels-unparseable" }),
  });
  const bad = await readIn([{ name: "docProps/core.xml", data: "<other/>" }]);
  assert.deepEqual(bad, {
    ok: true,
    properties: null,
    unread: unread("properties-unread", { part: "docProps/core.xml" }),
  });
  assert.equal(titleOf("  Agenda\n for   May "), "Agenda for May");
  assert.equal(titleOf(" \u200b "), null);
  assert.equal(titleOf("\u{1f600}".repeat(500)), "\u{1f600}".repeat(200));
});

// ---- windows of text ----

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a text's encoding is what states it, else what its bytes are, and then assumed", () => {
  const latin = Uint8Array.from(Buffer.from("Café résumé", "latin1"));
  assert.deepEqual(encodingOf(enc("Café"), null, "text", false), { encoding: "utf-8", assumed: true, replaced: 0 });
  assert.deepEqual(encodingOf(latin, null, "text", false), { encoding: "windows-1252", assumed: true, replaced: 0 });
  assert.deepEqual(encodingOf(latin, "windows-1252", "text", false), {
    encoding: "windows-1252",
    assumed: false,
    replaced: 0,
  });
  // A first window that ends inside a character is judged without it, and what a file spells is not replaced.
  const cut = cat("a".repeat(99), "é").subarray(0, 100);
  assert.deepEqual(encodingOf(cut, null, "text", true), { encoding: "utf-8", assumed: true, replaced: 0 });
  assert.deepEqual(encodingOf(cat("é".repeat(10), cut), null, "text", true), {
    encoding: "utf-8",
    assumed: true,
    replaced: 0,
  });
  assert.equal((encodingOf(cut, null, "text", false) as C.TextEncodingRead).encoding, "windows-1252");
  const utf16 = cat([0xff, 0xfe], [0x41, 0, 0x3d, 0xd8]);
  assert.deepEqual(encodingOf(utf16, null, "text", true), { encoding: "utf-16le", assumed: false, replaced: 0 });
  assert.deepEqual(encodingOf(enc("a\uFFFDb"), null, "text", false), { encoding: "utf-8", assumed: true, replaced: 0 });
  const refusal = (detail: string) => ({ ok: false, code: "encoding-unsupported", detail });
  assert.deepEqual(encodingOf(enc("x"), "x-none", "text", false), refusal("x-none"));
  assert.deepEqual(encodingOf(enc('<meta charset="x-odd">'), null, "html", false), refusal("x-odd"));
});

test("windows cut between characters or after a line give the text whole, in every width of encoding", () => {
  const text = "\uFEFFOne é line\nTwo \u6771\u4eac \u{1f600} lines\nand 3";
  const wide = (big: boolean): Uint8Array =>
    Uint8Array.from(
      Array.from({ length: text.length }, (_, i) => text.charCodeAt(i)).flatMap((c) =>
        big ? [c >> 8, c & 255] : [c & 255, c >> 8],
      ),
    );
  const all: [string, Uint8Array][] = [
    ["utf-8", enc(text)],
    ["utf-16le", wide(false)],
    ["utf-16be", wide(true)],
  ];
  for (const [encoding, bytes] of all) {
    for (let size = 4; size < 24; size++) {
      let out = "";
      for (let at = 0; at < bytes.length; ) {
        const window = bytes.subarray(at, at + size);
        const cut = at + size >= bytes.length ? window.length : wholeCharacters(window, encoding);
        assert.ok(cut > 0);
        const read = decodeWindow(window.subarray(0, cut), encoding, at === 0);
        assert.equal(read.replaced, 0);
        out += read.text;
        at += cut;
      }
      assert.equal(out, text.slice(1), `${encoding} by ${size}`);
    }
    const line = afterLast(bytes, encoding, "\n");
    assert.equal(decodeWindow(bytes.subarray(line), encoding, false).text, "and 3", encoding);
    assert.equal(afterLast(bytes, encoding, "|"), 0);
  }
  assert.deepEqual(decodeWindow(Uint8Array.from([0x61, 0xff, 0x62]), "utf-8", false), {
    text: "a\uFFFDb",
    replaced: 1,
  });
  assert.equal(decodeWindow(cat("a\uFFFD", [0xef, 0xbf], "\uFFFDb"), "utf-8", false).replaced, 1);
});
