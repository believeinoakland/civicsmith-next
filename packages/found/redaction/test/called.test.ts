import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, redactFile } from "../contract.ts";
import { changed, copied, fixture, holds, line, pages, refused, textOf, unzip } from "./support.ts";

const named = (field: string): Place => ({ at: "metadata", field });

/** A PDF whose own list states `info`, and its second record `second`. */
const stating = (info: string, second = ""): Uint8Array =>
  pages(
    [{ content: line(100, 700, "Page one") }],
    {
      100: `<<${info}>>`,
      101: {
        dict: "/Type /Metadata /Subtype /XML",
        data: `<x:xmpmeta><rdf:RDF><rdf:Description ${second}</rdf:Description></rdf:RDF></x:xmpmeta>`,
      },
    },
    "/Metadata 101 0 R",
    "/Info 100 0 R",
  );

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a PDF's property named as its second record has it goes from its own list too, and nothing beside it", async () => {
  const file = stating(
    "/Author (Maria Gonzalez) /Creator (Quillwright) /Title (Harbour lease) /Checked (M. Gonzalez) /CreationDate (D:20260102030405Z)",
    'xmp:CreateDate="2026-01-02"><dc:creator><rdf:li>M. Gonzalez</rdf:li></dc:creator><dc:title>Harbour</dc:title>',
  );
  const gone = async (...fields: string[]) => {
    const all = holds(copied(await redactFile(file, fields.map(named))).bytes);
    assert.doesNotMatch(all, /xmpmeta/);
    return ["Gonzalez", "Quillwright", "Harbour", "D:2026"].filter((words) => !all.includes(words));
  };
  assert.deepEqual(await gone("creator"), ["Gonzalez"]);
  assert.deepEqual(await gone("Creator"), ["Quillwright"]);
  assert.deepEqual(await gone("CreateDate"), ["D:2026"]);
  // Two places may name one property. What the second record alone says is looked for in the list as well (`Checked`).
  assert.deepEqual(await gone("title", "Author", "creator"), ["Gonzalez", "Harbour"]);
});

test("a PDF's property is found by its reading's name where the file has no second record", async () => {
  const file = stating("/Author (Maria Gonzalez) /Creator (Quillwright) /CreationDate (D:20260102030405Z)");
  const kept = async (field: string) => holds(copied(await redactFile(file, [named(field)])).bytes);
  assert.doesNotMatch(await kept("creator"), /Gonzalez/);
  assert.match(await kept("creator"), /Quillwright/);
  assert.doesNotMatch(await kept("created"), /D:2026/);
  const program = stating("/Creator (Quillwright)");
  assert.equal(refused(await redactFile(program, [named("creator")])), "place_unknown/place_absent/0");
});

test("a word that is no name of a PDF's, and a name it gives to one of two things, refuse the copy", async () => {
  const second = 'xmp:CreatorTool="Quillwright"><dc:subject>zoning</dc:subject> the owner ';
  const file = stating("/Subject (Complaint) /Keywords (zoning)", second);
  for (const field of ["owner", "subject"])
    assert.equal(refused(await redactFile(file, [named(field)])), "place_unknown/place_absent/0", field);
  // `Creator` is the second record's `CreatorTool`.
  copied(await redactFile(file, [named("Creator")]));
  const all = holds(copied(await redactFile(file, [named("Subject")])).bytes);
  assert.doesNotMatch(all, /Complaint/);
  assert.match(all, /zoning/);
});

test("an OpenDocument file's creator goes with its author, whom the reading calls so, and from what is embedded", async () => {
  const file = changed(fixture("payments.ods"), {
    "meta.xml": (s) =>
      s.replace(
        ">openpyxl</meta:initial-creator>",
        ">Ann Petrov</meta:initial-creator><dc:creator>Lee Okafor</dc:creator>" +
          '<meta:user-defined meta:name="Author">A. Petrov</meta:user-defined>',
      ),
    "Object 1/meta.xml": (s) => s.replace("<meta:generator>", "<dc:creator>Kim Sorley</dc:creator><meta:generator>"),
  });
  const copy = copied(await redactFile(file, [named("creator")]));
  // That more went than one is told.
  assert.ok(copy.leftOut.includes("hidden_words"));
  const all = holds(copy.bytes);
  assert.doesNotMatch(all, /Petrov|Okafor|Sorley/);
  assert.match(all, /<dc:date>/);
  const one = holds(copied(await redactFile(file, [named("initial-creator")])).bytes);
  assert.doesNotMatch(one, /Petrov/);
  assert.match(one, /Okafor/);
  const last = holds(copied(await redactFile(file, [named("lastModifiedBy")])).bytes);
  assert.doesNotMatch(last, /Okafor|Sorley/);
  assert.match(last, /Ann Petrov/);
});

test("an office file's author goes from its own properties and from a member's, wherever the package keeps them", async () => {
  const core = textOf(unzip(fixture("report.docx"))["docProps/core.xml"]!);
  const file = changed(fixture("report.docx"), {
    "docProps/core.xml": null,
    "about/Core.xml": core,
    "docProps/custom.xml":
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/custom-properties" xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      '<property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="2" name="Author"><vt:lpwstr>Ann Petrov</vt:lpwstr></property>' +
      '<property fmtid="{D5CDD505-2E9C-101B-9397-08002B2CF9AE}" pid="3" name="Client"><vt:lpwstr>Lee Okafor</vt:lpwstr></property></Properties>',
    "_rels/.rels": (s) =>
      s
        .replace("docProps/core.xml", "about/core.xml")
        .replace(
          "</Relationships>",
          '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/custom-properties" Target="docProps/custom.xml"/></Relationships>',
        ),
    "[Content_Types].xml": (s) => s.replace("/docProps/core.xml", "/about/Core.xml"),
  });
  for (const field of ["Author", "creator"]) {
    const copy = copied(await redactFile(file, [named(field)]));
    assert.ok(copy.leftOut.includes("hidden_words"));
    const all = holds(copy.bytes);
    assert.doesNotMatch(all, /Jane Doe|Petrov/, field);
    assert.match(all, /Okafor/);
  }
});
