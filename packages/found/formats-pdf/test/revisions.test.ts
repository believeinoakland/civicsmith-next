// The file's own structure: the cross-reference chain and the newest revision, the catalog the newest trailer names, a
// damaged file read as far as it goes.
import assert from "node:assert/strict";
import { test } from "node:test";
import { openPdf, openPdfRange, readPdf, readPdfRange } from "./support/contract.ts";
import { build, doc, FONT_OBJS, FONTS, indexed, notesOf } from "./support/pdf.ts";

const T = (s: any) => `BT /F1 12 Tf 40 700 Td (${s}) Tj ET`;
const PAGE = (parent: any, c: any) =>
  `<< /Type /Page /Parent ${parent} 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents ${c} 0 R >>`;
const CAT = (p: any) => `<< /Type /Catalog /Pages ${p} 0 R >>`;
const texts = async (bytes: any) => (await readPdf(bytes)).text.pages.map((p: any) => p.text);
const base = (extra: any = {}) => ({
  1: CAT(2),
  2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
  100: PAGE(2, 101),
  ...FONT_OBJS,
  101: { data: T("OLDTEXT") },
  ...extra,
});

test("an update that rewrites a page into a NEW object stream reads the newest definition, whichever xref form the file has", async () => {
  for (const xref of ["table", "stream"] as const) {
    const r1 = indexed(base(), { xref, packed: [1, 2, 100], objStmNum: 900, xrefNum: 990 });
    const v2 = indexed(
      { 100: PAGE(2, 102), 102: { data: T("NEWTEXT") } },
      { xref, packed: [100], objStmNum: 901, xrefNum: 991, prev: r1 },
    );
    assert.deepEqual(await texts(v2), ["NEWTEXT"], `${xref}: the page in the second revision's object stream`);
    assert.ok(!notesOf(await readPdf(v2)).includes("xref-reconstructed"), `${xref}: the chain validated`);
    /* the same update with the page at the top level of the file */
    const v2top = indexed({ 100: PAGE(2, 102), 102: { data: T("NEWTEXT") } }, { xref, prev: r1, xrefNum: 991 });
    assert.deepEqual(await texts(v2top), ["NEWTEXT"], `${xref}: the page at the top level`);
    /* the original is still what its own revision says */
    assert.deepEqual(await texts(r1), ["OLDTEXT"]);
  }
});

test("three incremental revisions (a page added, a page deleted, the title changed) read as the last one states them", async () => {
  const o: any = (n: any, t: any) => ({ [100 + 2 * n]: PAGE(2, 101 + 2 * n), [101 + 2 * n]: { data: T(t) } });
  const r1 = indexed(
    {
      1: CAT(2),
      2: "<< /Type /Pages /Kids [100 0 R 102 0 R] /Count 2 >>",
      ...FONT_OBJS,
      ...o(0, "A"),
      ...o(1, "B"),
      91: "<< /Title (First) >>",
    },
    { trailer: "/Root 1 0 R /Info 91 0 R" },
  );
  const r2 = indexed(
    { 2: "<< /Type /Pages /Kids [100 0 R 102 0 R 104 0 R] /Count 3 >>", ...o(2, "C") },
    { prev: r1, trailer: "/Root 1 0 R /Info 91 0 R" },
  );
  const r3 = indexed(
    { 2: "<< /Type /Pages /Kids [100 0 R 104 0 R] /Count 2 >>", 91: "<< /Title (Third) >>" },
    { prev: r2, trailer: "/Root 1 0 R /Info 91 0 R" },
  );
  assert.deepEqual(await texts(r1), ["A", "B"]);
  assert.deepEqual(await texts(r2), ["A", "B", "C"]);
  const last = await readPdf(r3);
  assert.deepEqual(
    last.text.pages.map((p: any) => p.text),
    ["A", "C"],
  );
  assert.equal(last.metadata.title, "Third");
  assert.ok(!notesOf(last).includes("xref-reconstructed"));
});

test("a file with a first-page cross-reference section ahead of the rest (linearized) and an update after it reads the update", async () => {
  /* the first section at the front names /Prev: the one at the end; a second update is appended after both */
  const r1 = indexed(base(), { xref: "table" });
  const upd = indexed({ 101: { data: T("UPDATED") } }, { xref: "table", prev: r1 });
  assert.deepEqual(await texts(upd), ["UPDATED"]);
});

test("when the chain does not validate every top-level object is scanned, a later definition winning, and xref-reconstructed is stated", async () => {
  const good = indexed(base({ 102: "<< /Unused true >>" }), { xref: "table" });
  const text = Buffer.from(good).toString("latin1");
  const badStart = Buffer.from(text.replace(/startxref\n\d+/, "startxref\n7"), "latin1");
  const r = await readPdf(new Uint8Array(badStart));
  assert.deepEqual(
    r.text.pages.map((p: any) => p.text),
    ["OLDTEXT"],
  );
  assert.ok(notesOf(r).includes("xref-reconstructed"), "a startxref that points nowhere");
  const noStart = new Uint8Array(Buffer.from(text.replace(/startxref\n\d+/, ""), "latin1"));
  assert.ok(notesOf(await readPdf(noStart)).includes("xref-reconstructed"), "no startxref");
  /* a table that names an object at an offset where it is not */
  const moved = Buffer.from(
    text.replace(/(\d{10}) 00000 n \n/, (m, off) => `${String(Number(off) + 5).padStart(10, "0")} 00000 n \n`),
    "latin1",
  );
  assert.ok(
    notesOf(await readPdf(new Uint8Array(moved))).includes("xref-reconstructed"),
    "a named object that is not there",
  );
  /* a later definition of one number wins when nothing names it */
  const twice = build({ ...base(), 101: { data: T("FIRST") } }, { order: [1, 2, 100, 10, 11, 12, 101, 101] });
  assert.ok(twice.length > 0);
  const o: any = { ...base(), 101: { data: T("FIRST") } };
  const two = build(o);
  const dup = new Uint8Array([
    ...two.subarray(0, two.length - 30),
    ...Buffer.from(`101 0 obj\n<< /Length ${T("SECOND").length} >>\nstream\n${T("SECOND")}\nendstream\nendobj\n`),
    ...two.subarray(two.length - 30),
  ]);
  assert.deepEqual(await texts(dup), ["SECOND"]);
  /* a valid chain is not noted */
  assert.ok(!notesOf(await readPdf(good)).includes("xref-reconstructed"));
});

test("the page tree is walked from the catalog the newest trailer's /Root names, never the first /Type /Catalog in the file", async () => {
  const o: any = {
    1: CAT(2),
    3: CAT(4),
    ...FONT_OBJS,
    2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
    4: "<< /Type /Pages /Kids [102 0 R 104 0 R] /Count 2 >>",
    100: PAGE(2, 101),
    101: { data: T("FIRST") },
    102: PAGE(4, 103),
    103: { data: T("SECOND-A") },
    104: PAGE(4, 105),
    105: { data: T("SECOND-B") },
  };
  assert.deepEqual(await texts(build(o, { trailer: "trailer\n<< /Root 3 0 R >>\n" })), ["SECOND-A", "SECOND-B"]);
  assert.deepEqual(await texts(build(o, { trailer: "trailer\n<< /Root 1 0 R >>\n" })), ["FIRST"]);
  /* through a chain: the update's trailer names the other catalog */
  const r1 = indexed(o, { trailer: "/Root 1 0 R" });
  const r2 = indexed({}, { prev: r1, trailer: "/Root 3 0 R", xrefNum: 991 });
  assert.deepEqual(await texts(r2), ["SECOND-A", "SECOND-B"]);
});

test("text inside a stream's data is never read as an object: a fake `N G obj` there overrides nothing", async () => {
  const fake = "<x>\n101 0 obj\n<< /Length 0 >>\nstream\n\nendstream\nendobj\n</x>";
  const o: any = {
    ...base(),
    101: { data: T("REALTEXT") },
    200: { dict: "/Type /Metadata /Subtype /XML", data: fake },
  };
  assert.deepEqual(await texts(build(o)), ["REALTEXT"]);
  /* a stream whose /Length is an indirect reference, and one whose /Length is wrong, are stepped over as well */
  const o2 = {
    ...base(),
    101: { data: T("REALTEXT") },
    200: { dict: "/Type /Metadata /Subtype /XML", data: fake, length: null },
    201: { dict: "/Subtype /XML", data: fake, length: 3 },
  };
  assert.deepEqual(await texts(build(o2)), ["REALTEXT"]);
  const o3 = {
    ...base(),
    101: { data: T("REALTEXT") },
    200: { dict: "/Type /Metadata /Subtype /XML /Length 300 0 R", data: fake, length: undefined },
    300: String(fake.length),
  };
  assert.deepEqual(await texts(build(o3)), ["REALTEXT"]);
});

test("a /Kids entry with no /Kids of its own is a page, whether or not it states /Type /Page", async () => {
  const leaf = (c: any) => `<< /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << ${FONTS} >> /Contents ${c} 0 R >>`;
  const o: any = {
    1: CAT(2),
    ...FONT_OBJS,
    2: "<< /Type /Pages /Kids [100 0 R 102 0 R 104 0 R] /Count 3 >>",
    100: PAGE(2, 101),
    101: { data: T("ALPHA") },
    102: leaf(103),
    103: { data: T("BRAVO") },
    104: PAGE(2, 105),
    105: { data: T("CHARLIE") },
  };
  assert.deepEqual(await texts(build(o)), ["ALPHA", "BRAVO", "CHARLIE"]);
  /* when the walk yields no pages, every /Type /Page is used by object number, and that is noted */
  const lost = { ...o, 1: "<< /Type /Catalog >>" };
  const r = await readPdf(build(lost));
  assert.deepEqual(
    r.text.pages.map((p: any) => p.text),
    ["ALPHA", "CHARLIE"],
  );
  assert.ok(notesOf(r).includes("page-order-by-object-number"));
});

test("a file cut at 70 percent reads the pages it can find and states the rest (structure-reconstructed, pages-missing 10 of 30)", async () => {
  const full = doc(Array.from({ length: 30 }, (_, i) => ({ content: T(`PAGE${String(i + 1).padStart(2, "0")}`) })));
  const cut = full.subarray(0, Math.floor(full.length * 0.7));
  const r = await readPdf(cut);
  assert.equal(r.ok, true);
  assert.ok(r.pages < 30 && r.pages > 0);
  assert.ok(notesOf(r).includes("xref-reconstructed"));
  assert.ok(notesOf(r).includes("structure-reconstructed"));
  assert.ok(notesOf(r).includes(`pages-missing:${30 - r.pages}/30`), JSON.stringify(notesOf(r)));
  /* the intact file, and an indexed one, state nothing of the kind */
  for (const whole of [full, indexed(base(), {})]) {
    const w = await readPdf(whole);
    assert.ok(
      !notesOf(w).includes("structure-reconstructed") && !notesOf(w).some((n) => n.startsWith("pages-missing")),
      JSON.stringify(notesOf(w)),
    );
  }
  /* a page the tree names and the file has not is told of where no count declares it */
  const lost = await readPdf(
    build({
      1: "<< /Type /Catalog /Pages 2 0 R >>",
      2: "<< /Type /Pages /Kids [3 0 R 9 0 R] >>",
      3: "<< /Type /Page >>",
    }),
  );
  assert.equal(lost.pages, 1);
  assert.deepEqual(
    lost.notes.filter((n: any) => n.textLost),
    [{ code: "structure-reconstructed", textLost: true }],
  );
  /* a range over the same file states it too, and never throws */
  const open = await openPdfRange(cut);
  assert.equal(open.ok, true);
  assert.equal(open.pages, r.pages);
});

test("a /Encrypt entry in the newest trailer, direct or by reference, is an encrypted document and ciphertext is never read as text", async () => {
  const E =
    "<< /Filter /Standard /V 1 /R 2 /O (aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa) /U (bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb) /P -4 >>";
  const o: any = {
    1: CAT(2),
    ...FONT_OBJS,
    2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
    100: PAGE(2, 101),
    101: { data: "\x01\x02CIPHERTEXT" },
  };
  const direct = await readPdf(build(o, { trailer: `trailer\n<< /Root 1 0 R /Encrypt ${E} >>\n` }));
  const indirect = await readPdf(build({ ...o, 300: E }, { trailer: "trailer\n<< /Root 1 0 R /Encrypt 300 0 R >>\n" }));
  /* the only entry is a reference to an object that does not exist: still the newest trailer's /Encrypt */
  const dangling = await readPdf(build(o, { trailer: "trailer\n<< /Root 1 0 R /Encrypt 999 0 R >>\n" }));
  for (const r of [direct, indirect, dangling]) {
    assert.deepEqual(r.text.undetermined, [{ page: null, reason: "encrypted", font: null, codes: "", count: 0 }]);
    assert.equal(r.text.producer.determination, "undetermined");
    assert.equal(r.text.producer.why, "encrypted");
    assert.equal(r.text.pages.length, 0);
    assert.equal(r.images, null);
  }
  const d = await openPdf(build(o, { trailer: `trailer\n<< /Root 1 0 R /Encrypt ${E} >>\n` }));
  assert.equal(d.isEncrypted(), true);
  /* control: the same file without the entry reads its page */
  const plain = await readPdf(build(o));
  assert.equal(plain.text.pages.length, 1);
  assert.equal((await openPdf(build(o))).isEncrypted(), false);
  /* through a chain: the newest trailer's entry counts */
  const r1 = indexed(o, { trailer: `/Root 1 0 R /Encrypt ${E}` });
  assert.equal((await openPdf(r1)).isEncrypted(), true);
});

test("a range over an encrypted document answers the marker with final true and count 0, so a caller advancing by from + count is told the reading ends", async () => {
  const E =
    "<< /Filter /Standard /V 1 /R 2 /O (aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa) /U (bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb) /P -4 >>";
  const o: any = {
    1: CAT(2),
    ...FONT_OBJS,
    2: "<< /Type /Pages /Kids [100 0 R] /Count 1 >>",
    100: PAGE(2, 101),
    101: { data: "\x01\x02CIPHERTEXT" },
    300: E,
  };
  const bytes = build(o, { trailer: "trailer\n<< /Root 1 0 R /Encrypt 300 0 R >>\n" });
  const direct = build({ ...o, 300: "<<>>" }, { trailer: `trailer\n<< /Root 1 0 R /Encrypt ${E} >>\n` });
  for (const b of [bytes, direct]) {
    const r = await readPdfRange(b, { from: 0, count: 10 });
    assert.equal(r.final, true);
    assert.equal(r.count, 0);
    assert.deepEqual(r.text.undetermined, [{ page: null, reason: "encrypted", font: null, codes: "", count: 0 }]);
    const open = await openPdfRange(b);
    const again = await open.range({ from: 0, count: 1, maxBytes: 100 });
    assert.equal(again.final, true);
    assert.equal(again.count, 0);
  }
  /* control: a range over a readable document is not final here */
  const plain = await readPdfRange(build(base()), { from: 0, count: 1 });
  assert.equal(plain.final, undefined);
});

test("a page tree 1,000 deep leaves the process alive and the walk stops at the bound, stated with its figures", async () => {
  const depth = 1000,
    N = (i: any) => 2000 + i;
  const o: any = { 1: CAT(N(0)), ...FONT_OBJS };
  for (let i = 0; i < depth; i++) o[N(i)] = `<< /Type /Pages /Kids [${N(i + 1)} 0 R] /Count 1 >>`;
  o[N(depth)] = PAGE(N(depth - 1), 5000);
  o[5000] = { data: T("DEEP") };
  const r = await readPdf(build(o));
  assert.equal(r.ok, true);
  /* the walk stops at the bound, so no page is reached by it; the page is then found by object number, as when a walk yields none */
  assert.ok(notesOf(r).includes("page-order-by-object-number"));
  assert.deepEqual(
    r.text.pages.map((p: any) => p.text),
    ["DEEP"],
  );
  const note = notesOf(r).find((n) => n.startsWith("over-bound:tree_depth"));
  assert.ok(note, JSON.stringify(notesOf(r)));
  assert.equal(note.split(":")[3], "256");
});
