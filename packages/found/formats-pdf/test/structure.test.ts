// The whole reading's shape, its refusals of bytes that are not a PDF, the link graph in its partitions, and how
// objects and pages are found.

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { readPdf } from "./support/contract.ts";

import { build, bytesOf, doc, flate, notesOf } from "./support/pdf.ts";

const sha = (u8: any) => createHash("sha256").update(u8).digest("hex");
const PARTITIONS = ["anchor", "intra", "deferred", "refused", "undetermined"];

/** A one-page document whose page carries the given annotation dicts (objects 30+). */
function annotated(annots: any, { objs = {}, catalog = "", pages = 1 }: any = {}) {
  const refs = annots.map((_: any, i: any) => `${30 + i} 0 R`).join(" ");
  const all: any = { ...objs };
  annots.forEach((a: any, i: any) => {
    all[30 + i] = a;
  });
  const ps = Array.from({ length: pages }, (_, i) =>
    i === 0 ? { content: "", extra: `/Annots [${refs}]` } : { content: "" },
  );
  return doc(ps, { objs: all, catalog });
}
const link = (inner: any, rect = "/Rect [10 20 110 40]") => `<< /Type /Annot /Subtype /Link ${rect} ${inner} >>`;

test("not bytes is not-bytes; no %PDF- signature in the first 1,024 bytes is not-a-pdf", async () => {
  for (const v of [undefined, null, "%PDF-1.7", [37, 80], new ArrayBuffer(8), Buffer.from("%PDF-1.7").buffer, 42]) {
    assert.deepEqual(await readPdf(v), { ok: false, code: "not-bytes" });
  }
  assert.deepEqual(await readPdf(bytesOf("hello")), { ok: false, code: "not-a-pdf" });
  assert.deepEqual(await readPdf(new Uint8Array(0)), { ok: false, code: "not-a-pdf" });
  const late = build({}, { header: " ".repeat(1024) + "%PDF-1.7\n" });
  assert.deepEqual(await readPdf(late), { ok: false, code: "not-a-pdf" });
  const within = build({}, { header: " ".repeat(1000) + "%PDF-1.4\n" });
  const r = await readPdf(within);
  assert.equal(r.ok, true);
  assert.equal(r.version, "1.4");
});

test("the ok shape — version, pages, links, counts, text, images at the top level, metadata, notes", async () => {
  const r = await readPdf(doc([{ content: "BT /F1 10 Tf (Hi) Tj ET" }, { content: "" }], { header: "%PDF-1.6\n" }));
  assert.deepEqual(Object.keys(r).sort(), [
    "active",
    "counts",
    "images",
    "links",
    "metadata",
    "notes",
    "ok",
    "pageBoxes",
    "pages",
    "text",
    "version",
  ]);
  assert.equal(r.ok, true);
  assert.equal(r.version, "1.6");
  assert.equal(r.pages, 2);
  assert.ok(Array.isArray(r.links));
  assert.deepEqual(Object.keys(r.text).sort(), ["counts", "document", "pages", "producer", "undetermined"]);
  assert.deepEqual(r.images, []);
  assert.ok(Array.isArray(notesOf(r)));
  // imagesWhy appears exactly when images is null
  const bad = await readPdf(doc([{ content: "/Missing Do" }]));
  assert.equal(bad.images, null);
  assert.deepEqual(bad.imagesWhy, { code: "xobject-unresolvable", page: 0, name: "Missing" });
});

test("never throws, on any byte sequence (truncations, random bytes after a signature)", async () => {
  const good = doc([{ content: "BT /F1 10 Tf (Hello) Tj ET", extra: "/Annots [30 0 R]" }], {
    objs: { 30: link("/A << /S /URI /URI (https://example.org/) >>") },
  });
  for (let n = 0; n <= good.length; n += 7) {
    const r = await readPdf(good.subarray(0, n));
    assert.equal(typeof r.ok, "boolean");
  }
  let seed = 7;
  const rnd = () => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) & 0xff;
  for (let k = 0; k < 40; k++) {
    const junk = new Uint8Array(400).map(rnd);
    const u = new Uint8Array(9 + junk.length);
    u.set(bytesOf("%PDF-1.7\n"));
    u.set(junk, 9);
    const r = await readPdf(u);
    assert.equal(r.ok, true);
  }
});

test("a URI link is deferred (http, https, bare relative) or refused (any other scheme), their address the target", async () => {
  const uris = [
    "http://example.org/a",
    "https://example.org/b?x=1",
    "docs/page.html",
    "mailto:clerk@example.org",
    "javascript:alert(1)",
    "tel:+15550100",
    "file:///etc/passwd",
    "ftp://example.org/f",
  ];
  const r = await readPdf(annotated(uris.map((u) => link(`/A << /S /URI /URI (${u}) >>`))));
  assert.equal(r.links.length, uris.length);
  uris.forEach((u, i) => {
    const l = r.links[i];
    const deferred = i < 3;
    assert.deepEqual(l, {
      partition: deferred ? "deferred" : "refused",
      target: { url: u },
      source: { page: 0, rect: [10, 20, 110, 40] },
      anchor: { text: null, why: "no-text-in-rect", tier: 1 },
    });
  });
});

test("a URI action with no /URI string is undetermined uri-action-without-uri; a malformed /Rect is null", async () => {
  const r = await readPdf(
    annotated([
      link("/A << /S /URI >>"),
      link("/A << /S /URI /URI 5 >>", "/Rect [1 2 3]"),
      link("/A << /S /URI /URI (https://example.org/) >>", ""),
    ]),
  );
  assert.deepEqual(r.links[0], {
    partition: "undetermined",
    target: { why: "uri-action-without-uri" },
    source: { page: 0, rect: [10, 20, 110, 40] },
    anchor: { text: null, why: "no-text-in-rect", tier: 1 },
  });
  assert.deepEqual(r.links[1], {
    partition: "undetermined",
    target: { why: "uri-action-without-uri" },
    source: { page: 0, rect: null },
    anchor: { text: null, why: "no-rect", tier: 1 },
  });
  assert.equal(r.links[2].source.rect, null);
});

test("GoTo and /Dest resolve through an explicit array, /Root /Dests, and the /Names /Dests tree to an anchor", async () => {
  const objs = {
    40: "<< /Kids [41 0 R] >>",
    41: "<< /Names [(chapter) 42 0 R (other) [102 0 R /Fit]] >>",
    42: "<< /D [102 0 R /XYZ 0 0 0] >>",
    43: "<< /intro [100 0 R /Fit] >>",
  };
  const r = await readPdf(
    annotated(
      [
        link("/A << /S /GoTo /D [102 0 R /Fit] >>"),
        link("/Dest [100 0 R /XYZ 0 800 0]"),
        link("/Dest /intro"),
        link("/A << /S /GoTo /D (chapter) >>"),
        link("/Dest (other)"),
        link("/A << /S /GoTo /D [1 /Fit] >>"),
      ],
      { objs, catalog: "/Dests 43 0 R /Names << /Dests 40 0 R >>", pages: 2 },
    ),
  );
  const want: any[] = [
    [1, null],
    [0, null],
    [0, "intro"],
    [1, "chapter"],
    [1, "other"],
    [1, null],
  ];
  r.links.forEach((l: any, i: any) => {
    const [page, dest] = want[i];
    const fragment = `#page=${page + 1}`;
    assert.deepEqual(
      l,
      {
        partition: "anchor",
        target: { page, fragment, dest },
        source: { page: 0, rect: [10, 20, 110, 40] },
        anchor: { text: null, why: "no-text-in-rect", tier: 1 },
      },
      `link ${i}`,
    );
  });
});

test("an unresolved destination is undetermined, naming which step failed", async () => {
  const r = await readPdf(
    annotated(
      [
        link("/A << /S /GoTo >>"),
        link("/Dest /nowhere"),
        link("/Dest [1 0 R /Fit]"),
        link("/Dest [7 /Fit]"),
        link("/Dest [/Fit 0]"),
        link("/Dest 12.5"),
      ],
      { catalog: "" },
    ),
  );
  const whys = r.links.map((l: any) => l.target.why);
  assert.deepEqual(whys, [
    "dest-absent",
    "named-dest-unresolved",
    "dest-page-not-in-tree",
    "dest-page-out-of-range",
    "dest-first-not-page",
    "dest-shape-unknown",
  ]);
  assert.equal(r.links[1].target.dest, "nowhere");
  for (const l of r.links) {
    assert.equal(l.partition, "undetermined");
  }
});

test("a named destination is followed through as many names as its ceiling, and no further", async () => {
  const most = readBounds.pdf.destination_hops.alpha;
  const chain = (n: number) =>
    `/Dests << ${Array.from({ length: n }, (_, i) => `/n${i} ${i === n - 1 ? "[0 /Fit]" : `/n${i + 1}`}`).join(" ")} >>`;
  const at = async (n: number) => (await readPdf(annotated([link("/Dest /n0")], { catalog: chain(n) }))).links[0];
  assert.equal((await at(most)).target.page, 0);
  assert.equal((await at(most + 1)).target.why, "named-dest-unresolved");
});

test("an attached or embedded file with decodable bytes is intra, content-addressed", async () => {
  const body = "a,b\n1,2\n";
  const objs = {
    50: "<< /Type /Filespec /F (data.csv) /EF << /F 51 0 R >> >>",
    51: { dict: "/Type /EmbeddedFile /Filter /FlateDecode", data: flate(body) },
    52: "<< /Type /Filespec /UF (tree.txt) /EF << /F 53 0 R >> >>",
    53: { dict: "/Type /EmbeddedFile", data: "plain" },
    54: "<< /Names [(key-name) 52 0 R] >>",
  };
  const r = await readPdf(
    annotated(
      [
        `<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 10 10] /Contents (the data) /FS 50 0 R >>`,
        `<< /Type /Annot /Subtype /FileAttachment /Rect [0 0 10 10] /FS 50 0 R >>`,
      ],
      { objs, catalog: "/Names << /EmbeddedFiles 54 0 R >>" },
    ),
  );
  const s1 = sha(bytesOf(body)),
    s2 = sha(bytesOf("plain"));
  assert.deepEqual(r.links[0], {
    partition: "intra",
    target: { sha256: s1, name: "the data", bytes: body.length },
    source: { page: 0, rect: [0, 0, 10, 10] },
    anchor: { text: null, why: "no-text-in-rect", tier: 1 },
  });
  assert.equal(r.links[1].target.name, "data.csv");
  assert.deepEqual(r.links[2], {
    partition: "intra",
    target: { sha256: s2, name: "key-name", bytes: 5 },
    source: null,
    anchor: { text: null, why: "no-rect", tier: 1 },
  });
});

test("an embedded file that cannot be resolved is undetermined, naming the step and the file", async () => {
  const objs = {
    50: "<< /Type /Filespec /F (nobytes.pdf) >>",
    51: "<< /Type /Filespec /F (opaque.jpg) /EF << /F 52 0 R >> >>",
    52: { dict: "/Filter /DCTDecode", data: "\xff\xd8" },
  };
  const r = await readPdf(
    annotated(
      [
        `<< /Subtype /FileAttachment /Rect [0 0 1 1] /FS 99 0 R >>`,
        `<< /Subtype /FileAttachment /Rect [0 0 1 1] /FS 50 0 R >>`,
        `<< /Subtype /FileAttachment /Rect [0 0 1 1] /FS 51 0 R >>`,
      ],
      { objs },
    ),
  );
  assert.deepEqual(
    r.links.map((l: any) => [l.partition, l.target.why, l.target.name]),
    [
      ["undetermined", "embedded-filespec-unresolved", null],
      ["undetermined", "embedded-stream-absent", "nobytes.pdf"],
      ["undetermined", "embedded-stream-undecodable", "opaque.jpg"],
    ],
  );
});

test("GoToR, Launch and other actions, or a Link with neither action nor /Dest, are undetermined by name", async () => {
  const r = await readPdf(
    annotated([
      link("/A << /S /GoToR /F (other.pdf) /D [0 /Fit] >>"),
      link("/A << /S /Launch /F (run.exe) >>"),
      link("/A << /S /JavaScript /JS (x) >>"),
      link(""),
      link("/A << /Type /Action >>"),
    ]),
  );
  assert.deepEqual(
    r.links.map((l: any) => [l.target.why, l.target.action]),
    [
      ["unsupported-action", "GoToR"],
      ["unsupported-action", "Launch"],
      ["unsupported-action", "JavaScript"],
      ["link-without-action-or-dest", undefined],
      ["link-without-action-or-dest", undefined],
    ],
  );
  for (const l of r.links) assert.equal(l.partition, "undetermined");
});

test("counts carries all five partitions, each the number of links of that partition", async () => {
  const empty = await readPdf(doc([{ content: "" }]));
  assert.deepEqual(empty.counts, { anchor: 0, intra: 0, deferred: 0, refused: 0, undetermined: 0 });
  const r = await readPdf(
    annotated([
      link("/A << /S /URI /URI (https://a.example/) >>"),
      link("/A << /S /URI /URI (https://b.example/) >>"),
      link("/A << /S /URI /URI (mailto:x@example.org) >>"),
      link("/Dest [100 0 R /Fit]"),
      link(""),
    ]),
  );
  assert.deepEqual(r.counts, { anchor: 1, intra: 0, deferred: 2, refused: 1, undetermined: 1 });
  for (const k of PARTITIONS) assert.equal(r.counts[k], r.links.filter((l: any) => l.partition === k).length);
});

test("a later definition of an object wins; object streams fold in without overwriting a top-level object", async () => {
  // Object 100 (the page) is defined twice; the later one carries the text.
  const early = "<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 10 0 R >> >> /Contents 101 0 R >>";
  const late = "<< /Type /Page /Parent 2 0 R /Resources << /Font << /F1 10 0 R >> >> /Contents 102 0 R >>";
  const inner1 = "<< /Type /Font /Subtype /TrueType /BaseFont /FromObjStm >>";
  const inner2 = "<< /Type /Font /Subtype /TrueType /BaseFont /Compressed /ToUnicode 11 0 R >>";
  const header = `60 0 61 ${inner1.length + 1} `;
  const objstm = {
    dict: `/Type /ObjStm /N 2 /First ${header.length} /Filter /FlateDecode`,
    data: flate(header + inner1 + " " + inner2),
  };
  const bytes = build(
    {
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
      10: "<< /Type /Font /Subtype /TrueType /BaseFont /TopLevel /ToUnicode 11 0 R >>",
      11: { data: "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange" },
      60: "<< /Type /Font /Subtype /TrueType /BaseFont /TopLevel60 >>",
      70: objstm,
      100: early,
      101: { data: "BT /F1 10 Tf (early) Tj ET" },
      102: { data: "BT /F1 10 Tf (late) Tj /F9 10 Tf (x) Tj ET" },
    },
    { tail: `100 0 obj\n${late}\nendobj\n` },
  );
  const r = await readPdf(bytes);
  assert.equal(r.text.document, "late");
  // object 61 exists only in the object stream and resolves; 60 keeps its top-level definition
  const r2 = await readPdf(
    doc([{ content: "BT /A 10 Tf (ok) Tj /B 10 Tf (no) Tj ET", resources: "/Font << /A 61 0 R /B 60 0 R >>" }], {
      objs: { 60: "<< /Type /Font /Subtype /TrueType /BaseFont /TopLevel60 >>", 70: objstm },
    }),
  );
  assert.equal(r2.text.document, "ok");
  assert.deepEqual(
    r2.text.undetermined.map((m: any) => [m.reason, m.font]),
    [["no-tounicode", "TopLevel60"]],
  );
});

test("pages follow /Root /Pages /Kids; with no walkable tree, every /Type /Page by object number, noted", async () => {
  const kidsOrder = build({
    1: "<< /Type /Catalog /Pages 2 0 R >>",
    2: "<< /Type /Pages /Kids [3 0 R 9 0 R] >>",
    3: "<< /Type /Pages /Kids [20 0 R 8 0 R] >>",
    8: "<< /Type /Page /Contents 18 0 R /Resources << /Font << /F1 10 0 R >> >> >>",
    9: "<< /Type /Page /Contents 19 0 R /Resources << /Font << /F1 10 0 R >> >> >>",
    20: "<< /Type /Page /Contents 30 0 R /Resources << /Font << /F1 10 0 R >> >> >>",
    10: "<< /Type /Font /Subtype /TrueType /ToUnicode 11 0 R >>",
    11: { data: "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange" },
    18: { data: "BT /F1 1 Tf (B) Tj ET" },
    19: { data: "BT /F1 1 Tf (C) Tj ET" },
    30: { data: "BT /F1 1 Tf (A) Tj ET" },
  });
  const r = await readPdf(kidsOrder);
  assert.deepEqual(
    r.text.pages.map((p: any) => p.text),
    ["A", "B", "C"],
  );
  assert.ok(!notesOf(r).includes("page-order-by-object-number"));
  const noRoot = build(
    {
      8: "<< /Type /Page /Contents 18 0 R /Resources << /Font << /F1 10 0 R >> >> >>",
      5: "<< /Type /Page /Contents 19 0 R /Resources << /Font << /F1 10 0 R >> >> >>",
      10: "<< /Type /Font /Subtype /TrueType /ToUnicode 11 0 R >>",
      11: { data: "1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfrange <20> <7E> <0020> endbfrange" },
      18: { data: "BT /F1 1 Tf (eight) Tj ET" },
      19: { data: "BT /F1 1 Tf (five) Tj ET" },
    },
    { order: [8, 5, 10, 11, 18, 19], trailer: "" },
  );
  const f = await readPdf(noRoot);
  assert.equal(f.pages, 2);
  assert.deepEqual(
    f.text.pages.map((p: any) => p.text),
    ["five", "eight"],
  );
  assert.ok(notesOf(f).includes("page-order-by-object-number"));
});
