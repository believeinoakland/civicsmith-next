// The document's /Info title, decoded exactly or stated undecodable, and none where there is none.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "./support/contract.ts";

import { doc, hex, notesOf } from "./support/pdf.ts";

const ENC = "<< /Filter /Standard /V 1 /R 2 /O (owner) /U (user) /P -4 >>";
const TRAILER = "trailer\n<< /Root 1 0 R /Info 91 0 R >>\n";
const withInfo = (info: any, opts: any = {}) =>
  doc([{ content: "" }], { objs: { 91: info }, trailer: TRAILER, ...opts });
const read = (info: any) => readPdf(withInfo(info));
const utf16 = (s: any, bom: any = true) =>
  "<" + (bom ? "FEFF" : "") + Buffer.from(s, "utf16le").swap16().toString("hex") + ">";

test("a literal /Title is stated exactly, with its source, beside images (top level)", async () => {
  const r = await read("<< /Title (Housing Notice) /Producer (Writer) >>");
  assert.deepEqual(r.metadata, { title: "Housing Notice", source: "/Info" });
  assert.deepEqual(Object.keys(r.metadata), ["title", "source"]);
  assert.ok(!notesOf(r).includes("title-undecodable"));
  const escaped = await read("<< /Title (Notice \\(Draft\\) \\101) >>");
  assert.equal(escaped.metadata.title, "Notice (Draft) A");
});

test("a UTF-16BE title reads its non-ASCII letters, drops the mark and skips a language tag", async () => {
  const r = await read(`<< /Title ${utf16("Café Étude — Ωmega 😀")} >>`);
  assert.equal(r.metadata.title, "Café Étude — Ωmega 😀");
  const tagged = await read("<< /Title <FEFF001B0065006E001B00480069> >>");
  assert.deepEqual(tagged.metadata, { title: "Hi", source: "/Info" });
});

test("a PDFDocEncoding title decodes each byte by that table (0x80 is a bullet, not a euro)", async () => {
  const r = await read(`<< /Title ${hex("\x80 List \x84 \xe9 \xa0")} >>`);
  assert.equal(r.metadata.title, "• List — é €");
  assert.deepEqual(
    notesOf(r).filter((n) => n.startsWith("title")),
    [],
  );
});

test("no /Title, an empty, whitespace-only or null /Title has no title key and no note", async () => {
  for (const info of [
    "<< /Producer (W) >>",
    "<< /Title () >>",
    "<< /Title (   ) >>",
    "<< /Title null >>",
    `<< /Title ${utf16("  ")} >>`,
    "<< /Title <FEFF> >>",
  ]) {
    const r = await read(info);
    assert.deepEqual(r.metadata, { source: "/Info" }, info);
    assert.ok(!("title" in r.metadata), info);
    assert.ok(!notesOf(r).includes("title-undecodable"), info);
  }
});

test("a title undecodable, not found or no text is no title and notes title-undecodable, nothing replaced", async () => {
  for (const info of [
    "<< /Title <FEFF004800> >>",
    "<< /Title <FEFFD83D> >>",
    "<< /Title <FEFFDE00> >>",
    "<< /Title <FEFF001B0065006E0048> >>",
    `<< /Title ${hex("a\x7fb")} >>`,
    `<< /Title ${hex("a\x9fb")} >>`,
    `<< /Title ${hex("a\xadb")} >>`,
    `<< /Title ${hex("a\x01b")} >>`,
    "<< /Title 12 >>",
    "<< /Title /Name >>",
    "<< /Title 99 0 R >>",
  ]) {
    const r = await read(info);
    assert.deepEqual(r.metadata, { source: "/Info" }, info);
    assert.ok(notesOf(r).includes("title-undecodable"), info);
  }
});

test("metadata is null with no /Info, a dangling /Info, or an encrypted document", async () => {
  assert.equal((await readPdf(doc([{ content: "" }]))).metadata, null);
  assert.equal((await readPdf(doc([{ content: "" }], { trailer: TRAILER }))).metadata, null);
  const enc = await readPdf(
    withInfo("<< /Title (Secret) >>", {
      objs: { 90: ENC, 91: "<< /Title (Secret) >>" },
      trailer: "trailer\n<< /Root 1 0 R /Encrypt 90 0 R /Info 91 0 R >>\n",
    }),
  );
  assert.equal(enc.metadata, null);
  assert.ok(!notesOf(enc).includes("title-undecodable"));
});

test("the title comes from the /Info the producer is read from (the last candidate, falling back past a dangling one)", async () => {
  const two = "trailer\n<< /Root 1 0 R /Info 91 0 R >>\n",
    later = "trailer\n<< /Root 1 0 R /Info 92 0 R >>\n";
  const objs = { 91: "<< /Title (Old) >>", 92: "<< /Title (New) >>" };
  assert.equal((await readPdf(doc([{ content: "" }], { objs, trailer: two + later }))).metadata.title, "New");
  const dangling = await readPdf(
    doc([{ content: "" }], { objs, trailer: two + "trailer\n<< /Root 1 0 R /Info 99 0 R >>\n" }),
  );
  assert.equal(dangling.metadata.title, "Old");
});

test("never throws on a damaged /Info", async () => {
  for (const info of ["<< /Title (unterminated", "<< /Title <FEFF00", "[ /Title (x) ]", "<< /Title 91 0 R >>"]) {
    const r = await read(info);
    assert.equal(r.ok, true, info);
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an author or a date that is there and cannot be given is noted by its name", async () => {
  const r = await read("<< /Author /Clerk /CreationDate 99 0 R /ModDate 12 >>");
  assert.deepEqual(r.metadata, { source: "/Info" });
  assert.deepEqual(
    r.notes.flatMap((note: any) => (note.code === "property-undecodable" ? [note.property] : [])),
    ["author", "created", "modified"],
  );
});
