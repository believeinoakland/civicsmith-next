// What of a covered passage is looked for by itself, and what a file says of itself and of its writers, which no copy
// keeps.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Place, type RedactOptions, redactFile } from "../contract.ts";
import {
  area,
  changed,
  copied,
  FONT,
  fixture,
  holds,
  line,
  pages,
  para,
  refused,
  textOf,
  unzip,
  utf8,
} from "./support.ts";

const SHOWN = "removal_unproven/still_shown/null";

// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
test("an address, a number and a name of a covered line stop the copy where they stand by themselves, and its other words don't", async () => {
  const make = (covered: string, elsewhere: string, options: RedactOptions = {}) =>
    redactFile(utf8(`${covered}\n\n${elsewhere}`), [para(0)], options);
  const home = "9 Lantern Steps, Port Ellery";
  for (const [covered, elsewhere] of [
    [home, "I live at 9 Lantern Steps."],
    [home, "at 9 Lan-\ntern Steps"],
    ["4 Mast Lane", "She left 4 Mast Ln. in May"],
    ["Nils Hart, clerk", "Hart, Nils"],
    ["Call 510-555-0147 or write", "My number is 555-0147"],
    ["Case 24-00113, fee $1,250", "see 24-00113"],
    ["SSN 123-45-6789, on file", "no. 123-45-6789"],
    ["Hart, Nils: 4 berths", "So said Nils Hart."],
    ["J. Hart, a clerk", "signed J. Hart"],
    ["i live at 4 mast lane now", "at 4 Mast Ln."],
    ["123 SE 4th Avenue, Oakland", "at 123 Southeast 4th Ave."],
    ["100 West Street, Oakland", "at 100 W. Street"],
    ["4 Mast Lane Nils Hart", "Nils Hart came"],
    ["4 Mast Lane, Nils Hart", "Nils Hart came"],
    ["12 1/2 Mast Lane, Oakland", "at 12½ Mast Ln."],
    ["1950 Broadway, Oakland", "at 1950 Broadway"],
    ["Nils Hart, clerk", "Mr Hart left"],
    ["Nils Hart\n9 Lantern Steps\nOakland, CA 94607", "Nils Hart came"],
    ["Nils Hart Oakland, CA 94607", "Mr Hart left"],
    ["4 Mast Lane, Nils Hart, MD", "Nils Hart came"],
    ["Badge: Nils Hart ID 44321", "Mr Hart left"],
    ["Room 4 Nils Hart\nCourt clerk", "Nils Hart came"],
    ["Told by April Jones, a clerk", "April Jones came"],
    ["Told by Nils Ward, a clerk", "Nils Ward came"],
  ] as const)
    assert.equal(refused(await make(covered, elsewhere)), SHOWN, elsewhere);
  for (const [covered, elsewhere] of [
    [home, "She came to Port Ellery from 19 Lantern Steps."],
    ["Nils Hart, the Town Clerk", "The Town Clerk spoke in 2027."],
    ["Filed 05/04/2027, fee $1,250", "On 05/04/2027 he paid $1,250."],
    ["It took 5 days in court, she said", "He spent 5 days in court."],
    ["He lives in Oakland, California", "The Oakland, California port"],
    ["4 Mast Lane, Walnut Creek, CA 94596", "She left Walnut Creek."],
  ] as const)
    assert.deepEqual(copied(await make(covered, elsewhere)).stillShown, [], elsewhere);

  // A name's last word that is a word of the language too is told of, and stops nothing.
  const told = copied(await make("Nils Rose", "Mr Rose left."));
  assert.deepEqual(
    told.stillShown.map((one) => one.kind === "doc-para" && one.para),
    [1],
  );
  for (const [covered, elsewhere] of [
    ["Told by Mr West.", "West came."],
    ["Jose Garcia Lopez", "Mr Garcia left."],
    ["Gabriel Jose Garcia Marquez", "Mr Garcia left."],
  ] as const)
    assert.equal(copied(await make(covered, elsewhere)).stillShown.length, 1, elsewhere);
  // What may be read nowhere else stops the copy, whatever else is allowed.
  const allow = { shownElsewhere: "allow" } as const;
  assert.equal(copied(await make(home, "I live at 9 Lantern Steps.", allow)).stillShown.length, 1);
  assert.equal(refused(await make(home, "I live at 9 Lantern Steps.", { ...allow, neverStand: [0] })), SHOWN);
  // One word is answered for at once, however it is written; that it stays is no word for another, nor for the address.
  const spoken = `${home}, Nils Hart`;
  const no = await make(spoken, "Nils Hart came. Hart, Nils: 9 Lantern Steps. Mr Hart left.", { neverStand: [0] });
  assert.deepEqual(!no.ok && [...no.stands].sort((a, b) => (a.key < b.key ? -1 : 1)), [
    { key: "9lanternsteps", says: "9 Lantern Steps", mayStay: false, at: [0], many: 1 },
    { key: "nilshart", says: "Nils Hart", mayStay: true, at: [0], many: 1 },
    { key: "~hart", says: "Hart", mayStay: true, at: [0], many: 1 },
  ]);
  const named = "Nils Hart came. Hart, Nils: Mr Hart left.";
  assert.equal(refused(await make(spoken, named, { stays: ["nilshart"] })), SHOWN);
  assert.equal(copied(await make(spoken, named, { stays: ["nilshart", "~hart"] })).stillShown.length, 1);
  const stays = { stays: ["9lanternsteps"] };
  assert.equal(copied(await make(home, "at 9 Lantern Steps", stays)).stillShown.length, 1);
  assert.equal(refused(await make(home, "at 9 Lantern Steps", { ...stays, neverStand: [0] })), SHOWN);
  // That binds the address and not the name beside it.
  const both = `Nils Hart, ${home}`;
  assert.equal(copied(await make(both, "Nils Hart came", { ...allow, neverStand: [0] })).stillShown.length, 1);
  // A part that the caller lets stand is told of, and the passage whole still stops the copy.
  const parts = { namesMayStand: [0], homesMayStand: [0] };
  assert.equal(copied(await make(both, `${home} is Nils Hart's`, parts)).stillShown.length, 1);
  assert.equal(refused(await make(both, both, parts)), SHOWN);
  assert.equal(refused(await make(both, home, { namesMayStand: [0] })), SHOWN);
});

// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
test("a house number and its street in two cells are one address, where they are covered and where they still stand", async () => {
  const cell = (at: string): Place => ({
    at: "extent",
    extent: { kind: "sheet-cell", ref: `csv!${at}`, sheet: "csv", cell: at },
  });
  const make = (rows: string, covers: readonly string[], options: RedactOptions = {}) =>
    redactFile(utf8(rows), covers.map(cell), { declaredType: "text/csv", ...options });
  const beside = await make("No,Street,Note\n9,Lantern Steps,x\n7,Mast Lane,at 9 Lantern Steps\n", ["A2", "B2"]);
  const parted = "Home,No,Street\n9 Lantern Steps,9,Lantern Steps\n7 Mast Lane,7,Mast Lane\n";
  for (const [no, at] of [
    [beside, "C3"],
    [await make(parted, ["A2"]), "C2"],
  ] as const) {
    assert.equal(refused(no), SHOWN);
    assert.deepEqual(!no.ok && no.shownAt.map((one) => one.kind === "sheet-cell" && one.cell), [at]);
  }
  assert.equal(copied(await make(parted, ["A2"], { stays: ["9lanternsteps"] })).stillShown.length, 1);
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a PDF's copy keeps nothing that the file says of itself, and names the page where an address still stands", async () => {
  const more = {
    100: "<</Author (Ivo Tamblyn) /Subject (Moorings) /Title (A letter)>>",
    101: "<</Type /Outlines /First 102 0 R /Last 102 0 R /Count 1>>",
    102: "<</Title (Of I. Tamblyn) /Parent 101 0 R /Dest [10 0 R /Fit]>>",
  };
  const file = (rest: string) =>
    pages(
      [{ content: line(100, 700, "9 Lantern Steps, Port Ellery") + line(100, 600, rest) }],
      more,
      "/Outlines 101 0 R",
      "/Info 100 0 R",
    );
  const address = [area(0, 99, 90, 300, 103)];
  const no = await redactFile(file("I live at 9 Lantern Steps."), address);
  assert.equal(refused(no), SHOWN);
  assert.deepEqual(!no.ok && no.shownAt, [{ kind: "pdf-page", ref: "page 1", page: 0 }]);
  const copy = copied(await redactFile(file("It is about the moorings"), address));
  assert.doesNotMatch(holds(copy.bytes), /Tamblyn|Moorings|A letter|Lantern/);
  assert.ok(copy.leftOut.includes("file_details") && copy.leftOut.includes("hidden_words"));

  // Of a page taken out whole an address stops the copy, and a name does until it is said to stay.
  const source = { content: line(100, 700, "Vera Colt") + line(100, 600, "31 Capstan Rise") };
  const whole: Place[] = [{ at: "page", page: 0 }];
  const other = (words: string) => pages([source, { content: line(100, 700, words) }]);
  assert.equal(refused(await redactFile(other("at 31 Capstan Rise"), whole)), SHOWN);
  assert.equal(refused(await redactFile(other("Vera Colt came"), whole)), SHOWN);
  assert.deepEqual(copied(await redactFile(other("Vera Colt came"), whole, { stays: ["veracolt"] })).stillShown, [
    { kind: "pdf-page", ref: "page 2", page: 1 },
  ]);

  // Nor does a font go on being called by who was covered.
  const font = { 90: String(FONT[90]).replace("/Helvetica", "/VeraColt-Regular") };
  const hand = pages([{ content: line(100, 700, "Vera Colt") + line(100, 600, "wrote it") }], font);
  assert.doesNotMatch(holds(copied(await redactFile(hand, [area(0, 99, 90, 300, 103)])).bytes), /Colt/);
});

test("what a field drew of an office file's properties stays on the page, as plain text, when these go", async () => {
  const run = "<w:r><w:t>City of Oakland</w:t></w:r>";
  const part = (type: string) => `<w:r><w:fldChar w:fldCharType="${type}"/></w:r>`;
  const fields = [
    `<w:fldSimple w:instr=" TITLE \\* MERGEFORMAT ">${run}</w:fldSimple>`,
    `${part("begin")}<w:r><w:instrText> DOCPROPERTY Title </w:instrText></w:r>${part("separate")}${run}${part("end")}`,
  ];
  const words = fields.map((field) =>
    changed(fixture("report.docx"), { "word/header1.xml": (s) => s.replace(run, () => field) }),
  );
  const open = changed(fixture("report.odt"), {
    "styles.xml": (s) => s.replace(">City of Oakland<", "><text:title>City of Oakland</text:title><"),
  });
  for (const [file, name] of [
    ...words.map((one) => [one, "word/header1.xml"] as const),
    [open, "styles.xml"] as const,
  ]) {
    const head = textOf(unzip(copied(await redactFile(file, [para(2)])).bytes)[name]!);
    assert.match(head, />City of Oakland</);
    assert.doesNotMatch(head, /TITLE|DOCPROPERTY|text:title/);
  }
});

// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
test("a Word file's copy keeps no property and no writer's name, and a web page's no title", async () => {
  const file = changed(fixture("report.docx"), {
    "word/document.xml": (s) =>
      s.replace(
        "<w:sectPr",
        '<w:p><w:ins w:id="9" w:author="Nils Hart"><w:r><w:t>added</w:t></w:r></w:ins></w:p><w:sectPr',
      ),
    "word/people.xml":
      '<w15:people xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"><w15:person w15:author="Nils Hart"><w15:presenceInfo w15:providerId="AD" w15:userId="nils@x.org"/></w15:person></w15:people>',
  });
  const copy = copied(await redactFile(file, [para(2)]));
  assert.doesNotMatch(holds(copy.bytes), /Nils|nils@|Jane Doe/);
  const parts = unzip(copy.bytes);
  assert.ok(!("word/people.xml" in parts));
  assert.match(textOf(parts["word/document.xml"]!), /w:author="Author"/);
  assert.doesNotMatch(textOf(parts["docProps/core.xml"]!), /<dc:|<cp:lastModifiedBy/);
  const page = utf8(
    "<!doctype html><html><head><title>Hearing of a neighbor</title></head><body><main><p>Maria Gonzalez spoke.</p></main></body></html>",
  );
  const web = copied(await redactFile(page, [para(0, [0, 14])], { declaredType: "text/html" }));
  assert.match(textOf(web.bytes), /<title><\/title>/);
});
