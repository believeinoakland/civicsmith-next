// Every place a file can act when opened, found by its keys and never run, with where it sits.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readPdf, readPdfRange } from "./support/contract.ts";

import { build, bytesOf, cat, doc, flate, indexed } from "./support/pdf.ts";

const at = (kind: any, object: any, page: any, key: any, detail: any = null) => ({
  kind,
  where: { object, page, key },
  detail,
});
const unread = (detail: any) => ({ kind: "unread", where: null, detail });
const activeOf = async (bytes: any) => (await readPdf(bytes)).active;
const ENC = "<< /Filter /Standard /V 1 /R 2 /O (o) /U (u) /P -4 >>";

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("every kind is found where it sits, with its object, page and key, in object-number then key order", async () => {
  const r = await readPdf(
    doc([{ content: "", extra: "/AA << /O 49 0 R >> /Annots [50 0 R 51 0 R 52 0 R]" }], {
      catalog:
        "/OpenAction 40 0 R /AA << /WC 41 0 R >> /Names << /JavaScript 42 0 R /EmbeddedFiles 43 0 R >> /AcroForm << /Fields [] /XFA 44 0 R >>",
      objs: {
        40: "<< /S /JavaScript /JS (app.alert(1)) >>",
        41: "<< /S /Launch /F (calc.exe) >>",
        42: "<< /Names [(init) 45 0 R] >>",
        43: "<< /Names [(a.txt) 46 0 R] >>",
        44: { data: "<xdp:xdp/>" },
        45: "<< /S /JavaScript /JS 47 0 R >>",
        46: "<< /Type /Filespec /F (a.txt) /EF << /F 48 0 R >> >>",
        47: { data: "this.exportDataObject({ cName: 'a.txt', nLaunch: 2 });" },
        48: { dict: "/Type /EmbeddedFile", data: "hello" },
        49: "<< /S /JavaScript /JS (1) >>",
        50: "<< /Type /Annot /Subtype /Link /Rect [0 0 10 10] /A << /S /Launch /Win << /F (cmd.exe) >> >> >>",
        51: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /Contents (att) /FS 46 0 R >>",
        52: "<< /Type /Annot /Subtype /RichMedia /Rect [0 0 1 1] /RichMediaContent << >> /AA << /PO 49 0 R /PC 49 0 R >> >>",
      },
    }),
  );
  assert.deepEqual(r.active, [
    at("open-action", 1, null, "OpenAction", "JavaScript"),
    at("additional-actions", 1, null, "AA", ["/WC"]),
    at("javascript", 1, null, "JavaScript"),
    at("xfa", 1, null, "XFA"),
    at("javascript", 40, null, "S"),
    at("launch", 41, null, "S", "calc.exe"),
    at("embedded-file", 43, null, "Names", "a.txt"),
    at("javascript", 45, null, "S"),
    at("javascript", 49, null, "S"),
    at("launch", 50, 0, "S", "cmd.exe"),
    at("embedded-file", 51, 0, "FS", "att"),
    at("rich-media", 52, 0, "Subtype"),
    at("additional-actions", 52, 0, "AA", ["/PO", "/PC"]),
    at("additional-actions", 100, 0, "AA", ["/O"]),
  ]);
  // beside images, at the top level: tier 2's replacement of `text` keeps it
  assert.ok(!("active" in r.text));
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("names are compared after their #xx escapes are decoded", async () => {
  const active = await activeOf(
    doc([{ content: "" }], {
      catalog: "/#4F#70enAction [100 0 R /Fit]",
      objs: {
        40: "<< /#53 /J#61vaScript /J#53 (x) >>",
        41: "<< /S /#4caunch >>",
        42: "<< /#41A << /O 40 0 R >> >>",
        43: "<< /#58FA [] >>",
        44: "<< /Subtype /Rich#4Dedia >>",
        45: "<< /Rich#4DediaContent << >> >>",
        46: "<< /Names << /J#61vaScript 40 0 R >> >>",
        47: "<< /Fil#74er /St#61ndard /R 4 >>",
      },
    }),
  );
  assert.deepEqual(active, [
    at("open-action", 1, null, "OpenAction", "destination"),
    at("javascript", 40, null, "S"),
    at("launch", 41, null, "S"),
    at("additional-actions", 42, null, "AA", ["/O"]),
    at("xfa", 43, null, "XFA"),
    at("rich-media", 44, null, "Subtype"),
    at("rich-media", 45, null, "RichMediaContent"),
    at("javascript", 46, null, "JavaScript"),
    at("encryption", 47, null, "Filter", 4),
    unread("encrypted"),
  ]);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("every object the open reaches is examined: off the page tree, in an object stream, defined late in the file", async () => {
  const annot = "<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /JavaScript /JS (x) >> >>";
  const action = "<< /S /Launch /F << /Type /Filespec /UF (run.cmd) >> >>";
  const header = `60 0 61 ${annot.length + 1} `;
  const objstm = {
    dict: `/Type /ObjStm /N 2 /First ${header.length} /Filter /FlateDecode`,
    data: flate(header + annot + " " + action),
  };
  const active = await activeOf(
    doc([{ content: "", extra: "/Annots [60 0 R]" }], {
      objs: { 70: objstm, 80: "<< /S /JavaScript >>" },
      tail: "5 0 obj\n<< /XFA 6 0 R >>\nendobj\n",
    }),
  );
  assert.deepEqual(active, [
    at("xfa", 5, null, "XFA"), // defined last in the file, listed by its number
    at("javascript", 60, 0, "S"), // inside the object stream, an annotation of page 0
    at("launch", 61, null, "S", "run.cmd"), // inside the object stream, reached by nothing
    at("javascript", 80, null, "S"), // reached by nothing
  ]);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("one item per dictionary per kind; nested direct dictionaries are their own; an embedded file is one item per file", async () => {
  const active = await activeOf(
    doc([{ content: "" }], {
      catalog: "/OpenAction << /S /JavaScript /JS (a) /Next << /S /JavaScript /JS (b) >> >>",
      objs: {
        40: "<< /JS (a) /S /JavaScript /JavaScript 41 0 R >>",
        41: "<< /Subtype /RichMedia /RichMediaContent << >> /S /Launch /Win << /F (w.exe) >> /S /Launch >>",
      },
    }),
  );
  assert.deepEqual(active, [
    at("open-action", 1, null, "OpenAction", "JavaScript"),
    at("javascript", 1, null, "S"),
    at("javascript", 1, null, "S"),
    at("javascript", 40, null, "JS"),
    at("rich-media", 41, null, "Subtype"),
    at("launch", 41, null, "S", "w.exe"),
  ]);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("embedded-file is each embedded file's link, intra or undetermined, its detail the link's name", async () => {
  const r = await readPdf(
    doc([{ content: "", extra: "/Annots [50 0 R 51 0 R 52 0 R]" }], {
      catalog: "/Names << /EmbeddedFiles 43 0 R >>",
      objs: {
        43: "<< /Kids [44 0 R] >>",
        44: "<< /Names [(x.csv) 46 0 R () 47 0 R (z.bin) 99 0 R] >>",
        46: "<< /Type /Filespec /F (x.csv) /EF << /F 48 0 R >> >>",
        47: "<< /Type /Filespec /UF (from-spec.txt) /F (f.txt) >>",
        48: { data: "1,2" },
        50: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /FS 46 0 R >>",
        51: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /Contents (no spec) >>",
        52: "<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 1 1] /FS << /Type /Filespec /F (inline.doc) /EF << /F 98 0 R >> >> >>",
      },
    }),
  );
  const files = r.active.filter((a: any) => a.kind === "embedded-file");
  assert.deepEqual(files, [
    at("embedded-file", 44, null, "Names", "x.csv"),
    at("embedded-file", 44, null, "Names", "from-spec.txt"),
    at("embedded-file", 44, null, "Names", "z.bin"),
    at("embedded-file", 50, 0, "FS", "x.csv"),
    at("embedded-file", 51, 0, "FS", "no spec"),
    at("embedded-file", 52, 0, "FS", "inline.doc"),
  ]);
  const records = r.links.filter((l: any) => l.partition === "intra" || /^embedded-/.test(l.target.why ?? ""));
  assert.deepEqual(
    records.map((l: any) => l.partition),
    ["intra", "undetermined", "undetermined", "intra", "undetermined", "undetermined"],
  );
  assert.deepEqual(files.map((f) => f.detail).sort(), records.map((l: any) => l.target.name).sort());
  assert.equal(r.active.length, files.length);
});

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
test("a file is told wherever its specification stands, as an embedded file and as a link by its hash, once", async () => {
  const SPEC = "<< /Type /Filespec /F (s.pdf) /EF << /F 60 0 R >> >>";
  const rows: readonly {
    readonly way: string;
    readonly catalog?: string;
    readonly page?: string;
    readonly objs?: Record<number, any>;
    readonly tail?: string;
    readonly trailer?: string;
    readonly told: readonly (readonly [object: number | null, page: number | null, key: string, name: string | null])[];
    /** What each is the hash of, or why there is none. */
    readonly holds?: readonly string[];
  }[] = [
    { way: "/AF of the catalog", catalog: "/AF [50 0 R]", told: [[50, null, "EF", "s.pdf"]] },
    {
      way: "/AF of the page, written in place",
      page: `/AF [${SPEC}]`,
      objs: { 50: null },
      told: [[100, 0, "EF", "s.pdf"]],
    },
    {
      way: "/AF of a structure element, in an object stream",
      objs: {
        50: null,
        70: { dict: "/Type /ObjStm /N 1 /First 5", data: `71 0 << /Type /StructElem /AF ${SPEC} >>` },
      },
      told: [[71, null, "EF", "s.pdf"]],
    },
    {
      way: "the target of an action",
      page: "/Annots [51 0 R]",
      objs: {
        50: null,
        51: `<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /GoToR /D [0 /Fit] /F ${SPEC} >> >>`,
      },
      told: [[51, 0, "EF", "s.pdf"]],
    },
    {
      way: "rich media",
      objs: { 51: "<< /RichMediaContent << /Assets << /Names [(s.pdf) 50 0 R] >> >> >>" },
      told: [[50, null, "EF", "s.pdf"]],
    },
    { way: "/F of a movie", objs: { 51: "<< /Movie << /F 50 0 R >> >>" }, told: [[50, null, "EF", "s.pdf"]] },
    {
      way: "an attachment annotation on no page",
      objs: { 51: "<< /Type /Annot /Subtype /FileAttachment /Contents (a) /FS 50 0 R >>" },
      told: [[51, null, "FS", "a"]],
    },
    { way: "a specification nothing names", told: [[50, null, "EF", "s.pdf"]] },
    {
      way: "a stream that calls itself a file, and nothing names",
      objs: { 50: null, 60: { dict: "/Type /EmbeddedFile", data: "a standard" } },
      told: [[60, null, "Type", null]],
    },
    {
      way: "the list, with a second stream and a related file",
      catalog: "/Names << /EmbeddedFiles << /Names [(n) 50 0 R] >> >>",
      objs: {
        50: "<< /Type /Filespec /F (s.pdf) /EF << /F 60 0 R /UF 61 0 R >> /RF << /F [(r.xsd) 62 0 R] >> >>",
        61: { data: "another" },
        62: { data: "related" },
      },
      told: [
        [1, null, "Names", "n"],
        [50, null, "EF", "s.pdf"],
        [50, null, "RF", "r.xsd"],
      ],
      holds: ["a standard", "another", "related"],
    },
    {
      way: "a specification that a later saving replaced",
      tail: "50 0 obj\n<< /Type /Filespec /F (s.pdf) >>\nendobj\n",
      told: [[50, null, "EF", "s.pdf"]],
    },
    {
      way: "a file whose own stream a later saving replaced",
      objs: { 60: { dict: "/Type /EmbeddedFile", data: "a standard" } },
      tail: "60 0 obj\n<< /Length 3 >>\nstream\nnew\nendstream\nendobj\n",
      told: [
        [50, null, "EF", "s.pdf"],
        [50, null, "EF", "s.pdf"],
      ],
      holds: ["new", "a standard"],
    },
    {
      way: "a file whose own stream, which doesn't call itself one, a later saving replaced",
      tail: "60 0 obj\n<< /Length 3 >>\nstream\nnew\nendstream\nendobj\n",
      told: [
        [50, null, "EF", "s.pdf"],
        [50, null, "EF", "s.pdf"],
      ],
      holds: ["new", "a standard"],
    },
    {
      way: "a file whose stream a later saving took away",
      tail: "60 0 obj\nnull\nendobj\n",
      told: [[50, null, "EF", "s.pdf"]],
    },
    {
      way: "a file that a later saving took away with its specification",
      tail: "50 0 obj\nnull\nendobj\n60 0 obj\nnull\nendobj\n",
      told: [[50, null, "EF", "s.pdf"]],
    },
    {
      way: "a stream whose type another object states",
      objs: { 50: null, 60: { dict: "/Type 61 0 R", data: "a standard" }, 61: "/EmbeddedFile" },
      told: [[60, null, "Type", null]],
    },
    {
      way: "a replaced specification alone in an object stream that ends in other bytes",
      objs: {
        50: "null",
        70: {
          dict: "/Type /ObjStm /N 1 /First 5 /Filter /FlateDecode",
          data: cat([flate(`50 0 ${SPEC}`), bytesOf("xy")]),
        },
      },
      told: [[50, null, "EF", "s.pdf"]],
    },
    {
      way: "a specification in an object stream that a later saving replaced",
      objs: { 50: null, 70: { dict: "/Type /ObjStm /N 1 /First 5", data: `50 0 ${SPEC}` } },
      tail: "70 0 obj\nnull\nendobj\n",
      told: [[50, null, "EF", "s.pdf"]],
    },
    ...["/Desc (see 77 0 obj there)", "/UF (Part 1 0 obj.pdf)", "% 77 0 obj\n"].map((text) => ({
      way: `a specification with what reads as an object's header in it: ${text}`,
      objs: { 50: SPEC.replace("/EF", `${text} /EF`) },
      told: [[50, null, "EF", text.startsWith("/UF") ? "Part 1 0 obj.pdf" : "s.pdf"]] as const,
    })),
    ...["/Type 61 0 R", "", "/Type /ObjectStream"].map((type) => ({
      way: `a specification in an object stream that says of its type: "${type}"`,
      objs: {
        50: null,
        61: "/ObjStm",
        70: { dict: `${type} /N 1 /First 5 /Filter /FlateDecode`, data: flate(`50 0 ${SPEC}`) },
      },
      told: [[50, null, "EF", "s.pdf"]] as const,
    })),
    {
      way: "a specification in an object stream after more types than any program has",
      objs: {
        ...Object.fromEntries(Array.from({ length: 65_536 }, (_, i) => [1000 + i, `<< /Type /T${i} >>`])),
        50: null,
        90_000: { dict: "/Type /ObjStm /N 1 /First 5", data: `50 0 ${SPEC}` },
      },
      told: [[50, null, "EF", "s.pdf"]],
    },
    {
      way: "a trailer",
      objs: { 50: null },
      trailer: `trailer\n<< /Root 1 0 R /Own ${SPEC} >>\n`,
      told: [[null, null, "EF", "s.pdf"]],
    },
    {
      way: "a specification whose stream isn't there",
      catalog: "/AF [50 0 R]",
      objs: { 60: null },
      told: [[50, null, "EF", "s.pdf"]],
      holds: ["embedded-stream-absent"],
    },
    {
      way: "a specification replaced with the stream it names",
      tail: "50 0 obj\nnull\nendobj\n60 0 obj\n<< /Length 3 >>\nstream\nnew\nendstream\nendobj\n",
      told: [
        [50, null, "EF", "s.pdf"],
        [50, null, "EF", "s.pdf"],
      ],
      holds: ["embedded-filespec-unresolved", "a standard"],
    },
  ];
  for (const {
    way,
    catalog = "",
    page = "",
    objs = {},
    tail = "",
    trailer,
    told,
    holds = told.map(() => "a standard"),
  } of rows) {
    const bytes = doc([{ content: "", extra: page }], {
      catalog,
      objs: { 50: SPEC, 60: { data: "a standard" }, ...objs },
      tail,
      ...(trailer === undefined ? {} : { trailer }),
    });
    const r = await readPdf(bytes);
    assert.deepEqual(
      r.active.filter((one: any) => one.kind === "embedded-file"),
      told.map(([object, on, key, name]) => at("embedded-file", object, on, key, name)),
      way,
    );
    const files = r.links.filter((one: any) => one.source === null);
    assert.deepEqual(
      files.map((one: any) => one.target.sha256 ?? one.target.why),
      holds.map((held) => (held.startsWith("embedded-") ? held : createHash("sha256").update(held).digest("hex"))),
      way,
    );
    assert.ok(!r.active.some((one: any) => one.kind === "unread"), way);
    const range = await readPdfRange(bytes, { from: 0, count: 1 });
    assert.deepEqual([range.links, range.active], [r.links, r.active], way);
  }
  // The hash of a file in a locked PDF would be that of its locked bytes.
  const locked = await readPdf(
    doc([{ content: "" }], {
      catalog: "/Names << /EmbeddedFiles << /Names [(n) 50 0 R] >> >>",
      objs: { 50: SPEC, 60: { data: "locked" }, 90: ENC },
    }),
  );
  assert.deepEqual(locked.links, []);
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
test("bytes that are no part of the PDF are told, before its header and after any end of it, and a file as programs write one has none", async () => {
  const page = { 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] /Count 0 >>" };
  const file = indexed(page);
  const zip = bytesOf("PK\x03\x04 a standard PK\x05\x06");
  const attached = { ...page, 9: { dict: "/Type /EmbeddedFile", data: file } };
  const joined = (key: string) => at("joined-bytes", null, null, key);
  for (const [way, bytes, told] of [
    ["a ZIP after the end", cat([file, zip]), [joined("%%EOF")]],
    ["a second PDF after it", cat([file, file]), [joined("%%EOF")]],
    ["a ZIP before a later saving", indexed(page, { prev: cat([file, zip]) }), [joined("%%EOF")]],
    ...["xref", "trailer", "startxref", "endstream", "endobj"].map(
      (word) => [`${word} and a ZIP after the end`, cat([file, bytesOf(`${word} `), zip]), [joined("%%EOF")]] as const,
    ),
    [
      "a ZIP after the end of a file whose last stream has none",
      cat([build({ ...page, 9: { data: "x", length: null, noEnd: true } }), zip]),
      [joined("%%EOF")],
    ],
    ...["(Part \\) >>", "<< /Title (a"].map(
      (open) =>
        [
          `a ZIP after a last object left open: ${open}`,
          cat([indexed({ ...page, 9: open }), zip]),
          [joined("%%EOF")],
        ] as const,
    ),
    ["a ZIP after the last object, with no end between", placed(page, zip), [unread("unaccounted")]],
    [
      "a ZIP after the last object, with no end at all",
      cat([bytesOf("%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n"), zip]),
      [unread("unaccounted")],
    ],
    ["a ZIP before the header", cat([zip, bytesOf("\n"), file]), [joined("%PDF-")]],
    ["white space about it", cat([bytesOf("\r\n"), file, bytesOf("\r\n\0")]), []],
    ["a UTF-8 mark before it, and a Ctrl-Z after", cat([bytesOf("\xef\xbb\xbf"), file, bytesOf("\x1a\r\n")]), []],
    ["more than a mark before it", cat([bytesOf("\xef\xbb\xbfMZ"), file]), [joined("%PDF-")]],
    ["a ZIP after a Ctrl-Z", cat([file, bytesOf("\x1a"), zip]), [joined("%%EOF")]],
    ["two savings, with a comment between", indexed(page, { prev: cat([file, bytesOf("%BeginUpdate\n")]) }), []],
    ["a stream index", indexed(page, { xref: "stream", prev: indexed(page, { xref: "stream" }) }), []],
    ["cut short", file.subarray(0, file.length - 20), []],
    ["a PDF attached as it is", indexed(attached), [at("embedded-file", 9, null, "Type")]],
  ] as const)
    assert.deepEqual(await activeOf(bytes), told, way);
});

/** A file whose index, a stream, places object `num` in object stream `stm`, and every other where it stands. */
function placedIn(stm: number, num: number, objs: Record<number, any>): Uint8Array {
  const whole = Buffer.from(indexed(objs)).toString("latin1");
  const body = whole.slice(0, whole.lastIndexOf("xref\n0 1"));
  const rows = Object.keys(objs).map(Number);
  const row = (n: number): number[] => {
    const at = body.indexOf(`\n${n} 0 obj`) + 1;
    return n === num ? [2, 0, stm, 0] : [1, at >> 8, at & 255, 0];
  };
  const dict = `/Type /XRef /Size 99 /W [1 2 1] /Index [${rows.map((n) => `${n} 1`).join(" ")}] /Root 1 0 R`;
  const index = build({ 98: { dict, data: Uint8Array.from(rows.flatMap(row)) } }, { header: "", trailer: "" });
  return cat([bytesOf(body), index.subarray(0, -6), bytesOf(`startxref\n${body.length}\n%%EOF\n`)]);
}

/** A file indexed by a table, with `more` after its last object, and the table naming each of `also` where its text
 *  begins. */
function placed(objs: Record<number, any>, more: Uint8Array | string, also: Record<number, string> = {}): Uint8Array {
  const file = Buffer.from(indexed(objs)).toString("latin1");
  const at = file.lastIndexOf("xref\n0 1");
  const body = `${file.slice(0, at)}${Buffer.from(bytesOf(more)).toString("latin1")}\n`;
  const rows = Object.entries(also).map(
    ([num, text]) => `${num} 1\n${String(body.indexOf(text)).padStart(10, "0")} 00000 n \n`,
  );
  return bytesOf(
    body +
      file
        .slice(at)
        .replace("f \n", `f \n${rows.join("")}`)
        .replace(/startxref\n\d+/, `startxref\n${body.length}`),
  );
}

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("a file that a PDF names where the reader passed over it is told by the file's index, or the PDF is said not to be looked through; and one that names none is not", async () => {
  const SPEC = "<< /Type /Filespec /F (s.pdf) /EF << /F 60 0 R >> >>";
  const base = { 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] /Count 0 >>", 60: { data: "x" } };
  const told = [at("embedded-file", 50, null, "EF", "s.pdf")];
  const untold = [unread("unaccounted")];
  const packed = (dict: string, data: string) =>
    indexed({ ...base, 70: { dict: `${dict} /Filter /FlateDecode`, data: flate(data) } });
  const notRead = [unread("objstm-undecodable")];
  const PACKED = flate(`50 0 ${SPEC}`);
  const stale = (dict: string, data: Uint8Array) =>
    placedIn(70, 50, { ...base, 50: "<< >>", 70: { dict: `/Type /ObjStm /N 1 /First 5 ${dict}`, data } });
  const INNER = `50 0 obj\n${SPEC}\nendobj`;
  const inString = placed({ ...base, 70: `(${INNER})` }, "", { 50: "50 0 obj" });
  const spaced = bytesOf(
    Buffer.from(inString)
      .toString("latin1")
      .replace(/0(\d{9}) 00000 n /g, "$1  00000 n "),
  );
  for (const [way, bytes, active] of [
    ["in a stream's data", placed({ ...base, 70: { data: `x\n50 0 obj\n${SPEC}` } }, "", { 50: "50 0 obj" }), told],
    [
      "a comment in its header",
      placed(base, `50 % \n0 obj\n${SPEC}\nendobj\n51 0 obj\n1\nendobj`, { 50: "50 % " }),
      told,
    ],
    ["a NUL in its header", placed(base, `50\0 0 obj\n${SPEC}\nendobj\n51 0 obj\n1\nendobj`, { 50: "50\0" }), told],
    ["a comment in its header, and in no index", build({ ...base, 51: `1\nendobj\n50 % \n0 obj\n${SPEC}` }), untold],
    ["in a stream's data, and in no index", indexed({ ...base, 70: { data: `x\n50 0 obj\n${SPEC}` } }), untold],
    ["named by the index and not there", placed(base, "", { 50: "<< /Type" }), untold],
    ["after a value that breaks off", indexed({ ...base, 50: SPEC.replace("/EF", "/X what /#45#46") }), untold],
    ["with a key stated again", indexed({ ...base, 50: SPEC.replace(/>>$/, "/EF null >>") }), untold],
    ["in a comment", indexed({ ...base, 50: `<< /A 1 % ${SPEC}\n >>` }), untold],
    ["with what is no stream", indexed({ ...base, 50: SPEC, 60: "<< >>" }), untold],
    ["in an object stream that counts it out", packed("/Type /ObjStm /N 1 /First 10", `51 0 50 2 1 ${SPEC}`), untold],
    [
      "in an object stream with no count",
      packed("/Type /ObjStm /First 5", `50 0 ${SPEC}`),
      [unread("objstm-undecodable")],
    ],
    // An earlier object of the same number isn't the one that the index places, and what holds an object hasn't read it.
    [
      "in an object stream whose filters aren't read",
      stale("/Filter [/FlateDecode /FlateDecode]", flate(PACKED)),
      notRead,
    ],
    ["in an object stream whose filter is stated twice", stale("/Filter /FlateDecode /Filter null", PACKED), notRead],
    ["named in an object stream that doesn't hold it", stale("", bytesOf("51 0 << >>")), untold],
    ["in an object stream whose filter is stated by its short key", stale("/F /FlateDecode", PACKED), told],
    [
      "in one that reads as nothing it counts, and in no index",
      indexed({ ...base, 70: { dict: "/Type /ObjStm /N 1 /First 5", data: PACKED } }),
      notRead,
    ],
    [
      "in a string, the index not used",
      placed({ ...base, 70: `(${INNER})` }, "", { 50: "50 0 obj", 1: "<< /Type /Catalog" }),
      untold,
    ],
    [
      "in a stream's data, with a NUL in its header, the index not used",
      placed({ ...base, 70: { data: INNER.replace(" ", "\0") } }, "", { 50: "50\0", 1: "<< /Type /Catalog" }),
      untold,
    ],
    ["in a string, the index's rows spaced another way", spaced, untold],
    [
      "with a NUL in its names",
      indexed({ ...base, 50: SPEC.replace("/EF", "/E#46#00").replace("/F 60", "/F#00 60") }),
      told,
    ],
    [
      "nested past what can be read",
      indexed({ ...base, 50: `${"[".repeat(20_000)}${SPEC}${"]".repeat(20_000)}` }),
      [unread("over-bound"), ...untold],
    ],
    // And none of these names one.
    ["an address and a text", indexed({ ...base, 50: "<< /URI (https://example.org/EF/a) /T (a /EF b) >>" }), []],
    ["what a signature permits", indexed({ ...base, 50: "<< /Type /TransformParams /EF [/Create /Delete] >>" }), []],
    ["a page's own words", indexed({ ...base, 50: { data: "BT (a) Tj /EF gs ET" } }), []],
    ["an object with no value", build({ ...base, 50: "" }), []],
  ] as const) {
    const r = await readPdf(bytes);
    assert.deepEqual(r.active, active, way);
    const isUntold = active.some(({ kind }) => kind === "unread");
    assert.equal(
      r.notes.some(({ code }: any) => code === "links-unread"),
      isUntold,
      way,
    );
    assert.equal(r.links.length, active === told ? 1 : 0, way);
    const range = await readPdfRange(bytes, { from: 0, count: 1 });
    assert.deepEqual([range.links, range.active], [r.links, r.active], way);
  }
});

// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("a 3D model's script is a script, and a value nested too deep to be walked is said to be unread", async () => {
  const deep = `${"[".repeat(300)}<< /S /JavaScript >>${"]".repeat(300)}`;
  assert.deepEqual(
    await activeOf(
      doc([{ content: "" }], {
        objs: { 40: { dict: "/Type /3D /Subtype /U3D /OnInstantiate 41 0 R" }, 41: { data: "x" }, 42: deep },
      }),
    ),
    [at("javascript", 40, null, "OnInstantiate"), unread("over-bound")],
  );
  // So is one that a later saving replaced.
  assert.deepEqual(await activeOf(doc([{ content: "" }], { objs: { 42: deep }, tail: "42 0 obj\nnull\nendobj\n" })), [
    unread("over-bound"),
  ]);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a small file that opens into very many dictionaries is read through once, not at each look, and what acts among them is told", async () => {
  const many = `[${"<</A 1>>".repeat(120_000)}]`;
  const acting = ["<< /S 50 0 R >>", "<< /Subtype 51 0 R >>", "[[<< /JS (x) >>]]"];
  const held = [many, many, many, ...acting];
  const pairs = held.map((_, i) => `${100 + i} ${held.slice(0, i).reduce((sum, one) => sum + one.length + 1, 0)}`);
  const head = `${pairs.join(" ")} `;
  const file = doc([{ content: "" }], {
    objs: {
      49: {
        dict: `/Type /ObjStm /N ${held.length} /First ${head.length} /Filter /FlateDecode`,
        data: flate(`${head}${held.join(" ")}`),
      },
      50: "/JavaScript",
      51: "/RichMedia",
    },
  });
  // What the reader parses it first makes characters of: that many bytes is the work counted here.
  let read = 0;
  const made = String.fromCharCode;
  String.fromCharCode = (...codes: number[]) => {
    read += codes.length;
    return made(...codes);
  };
  try {
    assert.deepEqual(await activeOf(file), [
      at("javascript", 103, null, "S"),
      at("rich-media", 104, null, "Subtype"),
      at("javascript", 105, null, "JS"),
    ]);
  } finally {
    String.fromCharCode = made;
  }
  assert.ok(read < 2 * held.join(" ").length, `${read} bytes read`);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("open-action's detail is the action's /S, \"destination\" for a bare destination, else null", async () => {
  const detail = async (v: any) =>
    (await activeOf(doc([{ content: "" }], { catalog: `/OpenAction ${v}`, objs: { 40: "[100 0 R /Fit]" } })))[0];
  assert.deepEqual(await detail("[100 0 R /Fit]"), at("open-action", 1, null, "OpenAction", "destination"));
  assert.deepEqual(await detail("40 0 R"), at("open-action", 1, null, "OpenAction", "destination"));
  assert.deepEqual(await detail("/chapter"), at("open-action", 1, null, "OpenAction", "destination"));
  assert.deepEqual(await detail("(chapter)"), at("open-action", 1, null, "OpenAction", "destination"));
  assert.deepEqual(await detail("<< /S /GoTo /D [100 0 R /Fit] >>"), at("open-action", 1, null, "OpenAction", "GoTo"));
  assert.deepEqual(await detail("<< /Type /Action >>"), at("open-action", 1, null, "OpenAction", null));
  assert.deepEqual(await detail("99 0 R"), at("open-action", 1, null, "OpenAction", null));
  // an /AA that resolves to no dictionary lists no trigger keys
  assert.deepEqual(await activeOf(doc([{ content: "" }], { catalog: "/AA 99 0 R" })), [
    at("additional-actions", 1, null, "AA", []),
  ]);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("what could not be read is stated: an undecodable object stream, an encrypted document; its unencrypted dictionaries are still examined", async () => {
  const bad = { dict: "/Type /ObjStm /N 1 /First 4 /Filter /FlateDecode", data: "junk" };
  assert.deepEqual(await activeOf(doc([{ content: "" }], { objs: { 70: bad, 71: { ...bad } } })), [
    unread("objstm-undecodable"),
  ]);
  const enc = await readPdf(
    doc([{ content: "BT /F1 10 Tf (x) Tj ET", extra: "/AA << /C 40 0 R >>" }], {
      objs: { 40: "<< /S /Launch /F (x.exe) >>", 70: bad, 90: ENC },
      trailer: "trailer\n<< /Root 1 0 R /Encrypt 90 0 R >>\n",
    }),
  );
  assert.deepEqual(enc.active, [
    at("launch", 40, null, "S", "x.exe"),
    at("encryption", 90, null, "Filter", 2),
    at("additional-actions", 100, 0, "AA", ["/C"]),
    unread("objstm-undecodable"),
    unread("encrypted"),
  ]);
  // the security handler is a /Standard filter beside a numeric /R; without the number it is not one
  assert.deepEqual(await activeOf(doc([{ content: "" }], { objs: { 90: "<< /Filter /Standard /R (2) >>" } })), []);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("[] only when nothing was found and nothing went unread; a link, a form, an image or text acts on nothing", async () => {
  assert.deepEqual(await activeOf(doc([{ content: "" }])), []);
  assert.deepEqual(
    await activeOf(build({ 1: "<< /Type /Catalog /Pages 2 0 R >>", 2: "<< /Type /Pages /Kids [] >>" })),
    [],
  );
  const quiet = await readPdf(
    doc(
      [
        {
          content: "BT /F1 10 Tf (Hello) Tj ET q 10 0 0 10 0 0 cm /I Do Q /Fm Do",
          resources: "/Font << /F1 10 0 R >> /XObject << /I 20 0 R /Fm 21 0 R >>",
          extra: "/Annots [30 0 R 31 0 R]",
        },
      ],
      {
        objs: {
          20: {
            dict: "/Type /XObject /Subtype /Image /Width 1 /Height 1 /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode",
            data: flate("\x80"),
          },
          21: { dict: "/Type /XObject /Subtype /Form /BBox [0 0 1 1]", data: "" },
          30: "<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /URI /URI (javascript:alert(1)) >> >>",
          31: "<< /Type /Annot /Subtype /Link /Rect [0 0 1 1] /A << /S /GoTo /D [100 0 R /Fit] >> >>",
        },
      },
    ),
  );
  assert.equal(quiet.text.document, "Hello");
  assert.deepEqual(quiet.active, []);
});

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
test("read, never executed: a script's text is neither run nor carried, and nothing is fetched or timed", async () => {
  const bytes = doc([{ content: "" }], {
    catalog: "/OpenAction 40 0 R",
    objs: {
      40: "<< /S /JavaScript /JS (globalThis.__pdfScriptRan = true; app.launchURL\\('https://example.org/'\\)) /Next 41 0 R >>",
      41: "<< /S /Launch /F (calc.exe) /NewWindow true >>",
    },
  });
  const saved = { fetch: globalThis.fetch, now: Date.now, perf: performance.now };
  const boom = () => {
    throw new Error("executed or impure");
  };
  globalThis.fetch = boom;
  Date.now = boom;
  performance.now = boom;
  let active;
  try {
    active = await activeOf(bytes);
  } finally {
    globalThis.fetch = saved.fetch;
    Date.now = saved.now;
    performance.now = saved.perf;
  }
  assert.equal((globalThis as any).__pdfScriptRan, undefined);
  assert.deepEqual(active, [
    at("open-action", 1, null, "OpenAction", "JavaScript"),
    at("javascript", 40, null, "S"),
    at("launch", 41, null, "S", "calc.exe"),
  ]);
  assert.ok(!JSON.stringify(active).includes("__pdfScriptRan"));
});
