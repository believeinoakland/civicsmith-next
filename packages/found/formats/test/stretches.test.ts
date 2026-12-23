// Documents read by stretches: that each is as one reading of the whole would give it, however it is cut.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import * as C from "../contract.ts";
import * as D from "./support/doc.ts";
import { cat, DOCX_MAIN, opc } from "./support/files.ts";
import { odf } from "./support/odf.ts";
import { pptx, rel, shape } from "./support/pptx.ts";
import { type Many, manyWithin } from "./support/small-heap.ts";
import * as X from "./support/xls.ts";
import { ods, REL, rels, sheet, xlsx } from "./support/zip.ts";

const times = (count: number, one: (n: number) => string): string =>
  Array.from({ length: count }, (_, n) => one(n)).join("");

const within = async (bytes: Uint8Array, format: C.DocumentFormat): Promise<Many> => {
  const came = await manyWithin(128, { bytes, format });
  assert.ok("kinds" in came, JSON.stringify(came).slice(0, 500));
  assert.deepEqual([came.alike, came.beside.misnumbered], [0, 0], format);
  return came;
};

const open = async (bytes: Uint8Array, format: C.DocumentFormat): Promise<C.OpenedDocument> => {
  const doc = await C.openDocument(bytes, format);
  assert.ok(doc.ok);
  return doc;
};
/** The pieces of a document's structure, each with the cursor it was asked by. */
const piecesOf = async (doc: C.OpenedDocument, budget?: C.PieceBudget) => {
  const pieces: { readonly cursor: C.StructureCursor | null; readonly piece: C.StructurePiece }[] = [];
  for (let cursor: C.StructureCursor | null = null; ; ) {
    const piece: C.StructurePiece | C.DocumentRefusal = await doc.structurePiece(cursor, budget);
    assert.ok(piece.ok, JSON.stringify(piece));
    pieces.push({ cursor, piece });
    if (piece.next === null) return pieces;
    cursor = piece.next;
  }
};

const W =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const run = (words: string): string => `<w:r><w:t>${words}</w:t></w:r>`;
const docx = (body: string, parts: readonly { name: string; data: string | Uint8Array }[] = []): Uint8Array =>
  opc(DOCX_MAIN, "word/document.xml", parts, `<w:document ${W}><w:body>${body}</w:body></w:document>`);
const relsOf = (list: Parameters<typeof rels>[0]) => ({ name: "word/_rels/document.xml.rels", data: rels(list) });

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("notes and comments in no order of the text are numbered among those at their anchor, whatever stretch they are in", async () => {
  const COUNT = 30_000;
  const HALF = COUNT / 2;
  const long = "said at length ".repeat(100);
  // Two notes, each with a change, and two comments at a paragraph; the second of each is in another stretch. Every
  // third comment is marked in a note, some are marked nowhere, and some have no name.
  const isLost = (n: number): boolean => n % 1000 === 0;
  const inNote = (n: number): boolean => n % 3 === 0;
  const mark = (n: number): string => (isLost(n) ? "" : `<w:r><w:commentReference w:id="${n}"/></w:r>`);
  const body = times(HALF, (n) =>
    [
      `<w:p>${run("said")}`,
      ...[n, n + HALF].flatMap((k) => [`<w:r><w:footnoteReference w:id="${k}"/></w:r>`, inNote(k) ? "" : mark(k)]),
      "</w:p>",
    ].join(""),
  );
  const notes = times(
    COUNT,
    (n) =>
      `<w:footnote w:id="${n}"><w:p><w:ins w:author="A">${run(long)}</w:ins>${inNote(n) ? mark(n) : ""}</w:p></w:footnote>`,
  );
  const comments = times(COUNT, (n) => `<w:comment w:id="${n}"><w:p>${run(long)}</w:p></w:comment>`);
  const bytes = docx(body, [
    { name: "word/footnotes.xml", data: `<w:footnotes ${W}>${notes}</w:footnotes>` },
    { name: "word/comments.xml", data: `<w:comments ${W}>${comments}</w:comments>` },
    relsOf([
      { id: "n", type: `${REL}/footnotes`, target: "footnotes.xml" },
      { id: "c", type: `${REL}/comments`, target: "comments.xml" },
    ]),
  ]);
  const { beside, unanchored } = await within(bytes, "docx");
  assert.deepEqual([beside.items.envelope, unanchored], [2 * COUNT, COUNT / 1000]);
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a change in a note of an older Word document is numbered after those of the paragraph it hangs at", async () => {
  const cut = ["cut", D.DELETED] as const;
  const note = D.p(["\u0002", D.SPECIAL], "Note ", [...cut]);
  const length = D.doc({ stories: { body: [note] } }).text.length;
  const { bytes } = D.doc({
    stories: { body: [D.p("a", [...cut], ["\u0002", D.SPECIAL])], footnotes: [note, D.p("")] },
    tables: { footnoteMarks: D.plc([4, 6], D.u16(1)), footnoteTexts: D.u32(0, length, length + 1) },
  });
  const structure = await (await open(bytes, "doc")).structure();
  assert.ok(structure.ok);
  assert.deepEqual(
    structure.envelope.map(({ place, at, text }) => [text, at?.ref, place?.n]),
    [
      ["cut", "¶1", 0],
      ["cut", "¶1", 1],
    ],
  );
});

const NAMED = "<dc:creator>A Clerk</dc:creator><dc:date>2024-01-01T00:00:00</dc:date>";
const remark = `<office:annotation>${NAMED}<text:p>r</text:p></office:annotation>`;

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:8ghvb1 — Undetermined is a first-class answer
test("a text of one place that is very full is read on in long stretches, and says once what was not read", {
  timeout: 300_000,
}, async () => {
  const DENSE = 75_000;
  const COUNT = 20_000;
  // A comment that stands in no paragraph hangs nowhere.
  const loose = `<text:section>${remark.repeat(3)}</text:section>`;
  const bytes = odf(
    "odt",
    `${loose}<text:p>\uf0a8 a${remark.repeat(DENSE)}</text:p>${times(COUNT, () => `<text:p>b${remark}</text:p>`)}${loose}`,
  );
  const { kinds, unread, beside } = await within(bytes, "odt");
  assert.equal(kinds.comment, DENSE + COUNT + 6);
  assert.equal(beside.items.envelope, DENSE + COUNT + 6);
  const symbols = { code: "symbols-unread", part: "content.xml", at: null, detail: null, count: 1 };
  assert.deepEqual([unread, beside.unread], [[symbols], [symbols]]);

  // A piece is the same in a new opening, and by no cursor but its own.
  const doc = await open(bytes, "odt");
  const pieces = await piecesOf(doc);
  const last = pieces.findLast(({ piece }) => piece.next !== null);
  assert.ok(last !== undefined && last.cursor !== null && pieces.length > 3);
  assert.deepEqual(await (await open(bytes, "odt")).structurePiece(last.cursor), last.piece);
  const differs = { ok: false, code: "cursor-differs", detail: null };
  const other = await open(odf("odt", "<text:p>a</text:p>"), "odt");
  assert.deepEqual(await other.structurePiece(last.cursor), differs);
  const changed = last.cursor.replace(/\d(?=\D*$)/, (d) => `${(Number(d) + 1) % 10}`) as C.StructureCursor;
  assert.notEqual(changed, last.cursor);
  assert.deepEqual(await doc.structurePiece(changed), differs);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a deck of few notes that are long is read a stretch at a time, and no one answer holds them all", async () => {
  const COUNT = 1000;
  const bytes = pptx({
    slides: Array.from({ length: COUNT }, (_, n) => ({
      file: `s${n}.xml`,
      shapes: shape("said"),
      notes: `${n} ${"noted ".repeat(16_667)}`,
    })),
  });
  const { beside } = await within(bytes, "pptx");
  assert.equal(beside.items.envelope, COUNT);
  const all = await (await open(bytes, "pptx")).structure();
  assert.ok(!all.ok && all.code === "over-limit");
  assert.equal(all.key, readBounds.office.decoded_chars.key);
});

test("a piece's bytes count the addresses that can act and the names in a macro project", async () => {
  const field = (code: string): string =>
    `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText>${code}</w:instrText></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  const COUNT = 10;
  const doc = await open(docx(`<w:p>${times(COUNT, (n) => field(`DDE ${n}${"x".repeat(2000)}`))}</w:p>`), "docx");
  const pieces = await piecesOf(doc, { bytes: 1000 });
  assert.deepEqual(
    pieces.flatMap(({ piece }) => (piece.lists.active.length > 0 ? [piece.lists.active.length] : [])),
    Array.from({ length: COUNT }, () => 1),
  );

  // A macro project's names fill a piece as an address does.
  const vba = readFileSync(new URL("./support/vba-sample.bin", import.meta.url));
  const acting = await open(docx(`<w:p>${field("DDE x")}</w:p>`, [{ name: "word/vbaProject.bin", data: vba }]), "docx");
  const active = (await piecesOf(acting, { bytes: 1 })).flatMap(({ piece }) => piece.lists.active);
  const named = active.find((a) => a.kind === "macros");
  assert.ok(named !== undefined && named.macros.modules.length > 0);
  const names = [...named.macros.modules, ...named.macros.autoRun, ...named.macros.suspicious].join("").length;
  const lists = (await piecesOf(acting, { bytes: names })).map(({ piece }) => piece.lists.active.length);
  assert.deepEqual(
    lists.filter((n) => n > 0),
    [1, 1],
  );
});

/** The links of a structure by what they are and where they are made. */
const linksOf = async (doc: C.OpenedDocument): Promise<ReadonlyMap<string, number>> => {
  const links = new Map<string, number>();
  for (const { piece } of await piecesOf(doc)) {
    assert.deepEqual(piece.lists.unread, []);
    for (const link of piece.lists.links) {
      const to = link.partition === "deferred" ? link.url : JSON.stringify(link);
      const shape =
        link.from?.kind === "slide-shape" && link.from.shape !== undefined ? ` shape ${link.from.shape}` : "";
      const key = `${to} ${link.from?.ref ?? "-"}${shape}`;
      links.set(key, (links.get(key) ?? 0) + 1);
    }
  }
  return links;
};
/** What of one count another differs in, no more than a few: a difference of thousands is not to be printed. */
const differing = (told: ReadonlyMap<string, number>, wanted: ReadonlyMap<string, number>): readonly string[] =>
  [...new Set([...told.keys(), ...wanted.keys()])].filter((key) => told.get(key) !== wanted.get(key)).slice(0, 4);
const LONG = "a-page-of-the-city-that-has-a-long-address-as-many-of-its-pages-do";
const page = (n: number): string => `https://example.org/${LONG}/${n}`;

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:2c79mb — Every link is put in one of four partitions
test("links to more web addresses than one relationships part is read at once for are all given, those no text uses too", async () => {
  const COUNT = 50_000;
  const UNUSED = 5;
  const links = Array.from({ length: COUNT + UNUSED }, (_, n) => ({
    id: `r${n}`,
    type: `${REL}/hyperlink`,
    target: page(n),
    external: true,
  }));
  assert.ok(rels(links).length > readBounds.office.structural_part_bytes.standard);
  const expected = (from: (n: number) => string): ReadonlyMap<string, number> =>
    new Map(links.map((_, n) => [`${page(n)} ${n < COUNT ? from(n) : "-"}`, 1]));

  const comment = { id: "c", type: `${REL}/comments`, target: "comments.xml" };
  const word = docx(
    times(COUNT, (n) => `<w:p><w:hyperlink r:id="r${n}">${run("there")}</w:hyperlink></w:p>`),
    [
      { name: "word/comments.xml", data: `<w:comments ${W}><w:comment w:id="1"><w:p/></w:comment></w:comments>` },
      relsOf([...links, comment]),
    ],
  );
  assert.deepEqual(
    differing(
      await linksOf(await open(word, "docx")),
      expected((n) => `¶${n + 1}`),
    ),
    [],
  );

  const made = `<hyperlinks>${times(COUNT, (n) => `<hyperlink ref="A${n + 1}" r:id="r${n}"/>`)}</hyperlinks>`;
  const book = xlsx({
    sheets: [{ name: "S", xml: sheet('<row r="1"><c r="A1"><v>1</v></c></row>', "", made), rels: rels(links) }],
  });
  assert.deepEqual(
    differing(
      await linksOf(await open(book, "xlsx")),
      expected((n) => `S!A${n + 1}`),
    ),
    [],
  );

  const deck = pptx({
    slides: [
      {
        file: "a.xml",
        shapes: times(COUNT, (n) => shape("there", `r${n}`)),
        rels: links.map((l) => rel(l.id, "hyperlink", l.target, true)),
      },
    ],
  });
  assert.deepEqual(
    differing(
      await linksOf(await open(deck, "pptx")),
      new Map([...expected((n) => `slide 1 shape ${n}`)].map(([key, n]) => [key.replace(/ -$/, " slide 1"), n])),
    ),
    [],
  );
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a workbook of more named ranges than are held at once gives each, and a link to one finds it", async () => {
  const COUNT = 260_000;
  const link = (to: string): string => `<text:p><text:a xlink:href="#${to}">1</text:a></text:p>`;
  const cells = [`n${COUNT - 1}`, "absent"].map((to) => `<table:table-cell>${link(to)}</table:table-cell>`).join("");
  const names = times(
    COUNT,
    (n) => `<table:named-range table:name="N${n}" table:cell-range-address="$S.$A$${n + 1}"/>`,
  );
  const bytes = ods(
    `<table:table table:name="S"><table:table-row>${cells}</table:table-row></table:table><table:named-expressions>${names}</table:named-expressions>`,
  );
  const { beside } = await within(bytes, "ods");
  assert.deepEqual([beside.items.named, beside.items.links, beside.astray], [COUNT, 2, 1]);
});

/** Very many records, a thousand to each of what is given. */
const records = (count: number, one: (n: number) => Uint8Array): readonly Uint8Array[] =>
  Array.from({ length: Math.ceil(count / 1000) }, (_, k) =>
    cat(...Array.from({ length: Math.min(1000, count - 1000 * k) }, (_, n) => one(1000 * k + n))),
  );
const object = (id: number, type = 0x19): Uint8Array =>
  X.rec(0x005d, X.u16(0x15, 0x12, type, id), new Uint8Array(14), X.u32(0));
const words = (text: string): readonly Uint8Array[] => [
  X.rec(0x01b6, X.u16(0, 0, 0, 0, 0, text.length, 0), X.u32(0)),
  X.rec(0x003c, X.chars(text)),
];

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("one sheet of a workbook from before 2007 with more notes and boxes than are held at once is read whole", async () => {
  const LINKS = 20_000;
  const BOXES = 135_000;
  const NOTES = 60_000;
  const LOST = 10;
  const HAS_PLACE = 8;
  const link = (n: number): Uint8Array => {
    const place = `S!B${(n % 60_000) + 1}\u0000`;
    const said = [X.u32(place.length), X.wide(place)];
    return X.rec(
      0x01b8,
      X.u16(n % 65_536, n % 65_536, n >> 16, n >> 16),
      new Uint8Array(16),
      X.u32(2, HAS_PLACE),
      ...said,
    );
  };
  const note = (n: number): Uint8Array => X.rec(0x001c, X.u16(n % 65_536, 1, 0, n + 1), X.long("A Clerk"), [0]);
  // The words of ten more notes, whose records are not there.
  const bytes = X.xls({
    sheets: [
      {
        name: "S",
        records: [
          X.num(0, 0, 1),
          ...records(NOTES + LOST, (n) => cat(object(n + 1), ...words(`noted ${n}`))),
          ...records(BOXES, (n) => cat(object(1, 6), ...words(`boxed ${n}`))),
          ...records(LINKS, link),
          ...records(NOTES, note),
        ],
      },
    ],
  });
  const { kinds, unread, unanchored, beside } = await within(bytes, "xls");
  assert.deepEqual([kinds["cell-note"], kinds["text-box"], unread], [NOTES + LOST, BOXES, []]);
  assert.equal(unanchored, LOST);
  assert.deepEqual([beside.items.links, beside.items.envelope, beside.astray], [LINKS, NOTES + LOST, 0]);
  assert.deepEqual(beside.unread, []);

  // Each note has its own words, those of its object, in the stretch it is in.
  const doc = await open(bytes, "xls");
  const notes = (await piecesOf(doc)).flatMap(({ piece }) => piece.lists.envelope);
  assert.ok(
    notes.every(({ text, at }, n) => text === `noted ${n}` && at?.ref === (n < NOTES ? `S!B${n + 1}` : undefined)),
  );
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
// One test for each format, each with a time limit of its own: together they take minutes, and longer beside others.
{
  const stated = (unread: readonly C.Unread[]): number =>
    unread.reduce((n, { code, count }) => n + (code === "picture-unread" ? (count ?? 1) : 0), 0);

  const COUNT = 40_000;
  const signed = 'w:author="A"';
  const blip = '<w:r><w:drawing><a:blip xmlns:a="a" r:embed="p"/></w:drawing></w:r>';
  const docxBytes = () =>
    docx(
      times(
        COUNT,
        () =>
          `<w:p>${blip}<w:ins ${signed}>${run("in")}</w:ins><w:del ${signed}>${run("out")}</w:del><w:r><w:pict><w:txbxContent><w:p>${run("box")}</w:p></w:txbxContent></w:pict></w:r></w:p><w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>`,
      ),
    );

  const image = '<draw:frame><draw:image xlink:href="Pictures/a.png"/></draw:frame>';
  const gone = (n: number): string =>
    `<text:changed-region text:id="d${n}"><text:deletion><office:change-info>${NAMED}</office:change-info><text:p>${image}gone${remark}</text:p></text:deletion></text:changed-region>`;
  const odtBytes = () =>
    odf(
      "odt",
      `<text:tracked-changes>${times(COUNT, gone)}${gone(-1)}</text:tracked-changes>${times(
        COUNT,
        (n) => `<text:p>a${image}<text:change text:change-id="d${n}"/>${remark}</text:p>`,
      )}`,
    );

  const odpBytes = () =>
    odf(
      "odp",
      times(
        COUNT,
        () =>
          `<draw:page>${image}${remark}<presentation:notes><draw:frame><draw:text-box><text:p>n</text:p></draw:text-box></draw:frame>${image}</presentation:notes></draw:page>`,
      ),
    );

  const MANY = 140_000;
  const odsBytes = () =>
    ods(
      `<table:table table:name="S">${times(
        MANY,
        (n) =>
          `<table:table-row><table:table-cell><text:p><text:a xlink:href="#S.B${n + 1}">1</text:a></text:p>${remark}${image}</table:table-cell></table:table-row>`,
      )}</table:table>`,
    );

  // More of them than may be held, beside as many words said of them.
  const xdr = 'xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"';
  const drawn = (n: number): string =>
    `<xdr:oneCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:row>${n}</xdr:row></xdr:from><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="${n}" name="" descr="said"/></xdr:nvPicPr><a:blip r:embed="p"/></xdr:pic></xdr:oneCellAnchor>`;
  const PICS = 300_000;
  const xlsxBytes = () =>
    xlsx({
      sheets: [
        {
          name: "S",
          xml: sheet('<row r="1"><c r="A1"><v>1</v></c></row>'),
          rels: rels([{ id: "d", type: `${REL}/drawing`, target: "../drawings/drawing1.xml" }]),
        },
      ],
      extra: [
        {
          name: "xl/drawings/drawing1.xml",
          data: `<xdr:wsDr ${xdr} xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="${REL}">${times(PICS, drawn)}</xdr:wsDr>`,
        },
      ],
    });

  for (const [format, bytes, pictures] of [
    ["docx", docxBytes, COUNT],
    // One in each paragraph, one in each deletion, and one in the deletion no mark places.
    ["odt", odtBytes, 2 * COUNT + 1],
    ["odp", odpBytes, 2 * COUNT],
    ["ods", odsBytes, MANY],
    ["xlsx", xlsxBytes, PICS],
  ] as const) {
    const name = `the pictures of a document read by stretches are each stated, and each once: ${format}`;
    test(name, { timeout: 300_000 }, async () => {
      const { unread, kinds } = await within(bytes(), format);
      assert.equal(stated(unread), pictures, format);
      // A comment on deleted words is given once too, with their change.
      if (format === "odt") assert.equal(kinds.comment, 2 * COUNT + 1);
    });
  }
}
