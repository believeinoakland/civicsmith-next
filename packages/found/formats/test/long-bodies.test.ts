// A word-processing document as long as may be kept, read in the memory a Worker has.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as D from "./support/doc.ts";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { odf } from "./support/odf.ts";
import { readWithin } from "./support/small-heap.ts";

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a text of near as many paragraphs and characters as may be kept is read in a small heap", async () => {
  const COUNT = 499_000;
  const words = "The clerk read the item into the record. ".repeat(4).slice(0, 134);
  const w = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const docx = opc(
    DOCX_MAIN,
    "word/document.xml",
    [],
    `<w:document ${w}><w:body>${`<w:p><w:r><w:t>${words}</w:t></w:r></w:p>`.repeat(COUNT)}</w:body></w:document>`,
  );
  const odt = odf("odt", `<text:p text:style-name="P1">${words}</text:p>`.repeat(COUNT));
  for (const [format, bytes] of [
    ["docx", docx],
    ["odt", odt],
  ] as const) {
    const came = await readWithin(128, { bytes, format });
    assert.ok("units" in came, JSON.stringify(came));
    assert.deepEqual([came.units, came.chars], [COUNT, COUNT * words.length], format);
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a table of near as many cells and characters as may be kept is read in a small heap", async () => {
  const COUNT = 249_000;
  const words = "The clerk read the item into the record. ".repeat(7).slice(0, 268);
  const w = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const row = `<w:tr><w:tc><w:p><w:r><w:t>${words}</w:t></w:r></w:p></w:tc></w:tr>`;
  const docx = opc(
    DOCX_MAIN,
    "word/document.xml",
    [],
    `<w:document ${w}><w:body><w:tbl>${row.repeat(COUNT)}</w:tbl></w:body></w:document>`,
  );
  const line = `<table:table-row><table:table-cell><text:p>${words}</text:p></table:table-cell></table:table-row>`;
  const odt = odf("odt", `<table:table>${line.repeat(COUNT)}</table:table>`);
  for (const [format, bytes] of [
    ["docx", docx],
    ["odt", odt],
  ] as const) {
    const came = await readWithin(128, { bytes, format });
    assert.ok("units" in came, JSON.stringify(came));
    assert.deepEqual([came.units, came.chars], [COUNT, COUNT * words.length], format);
  }
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a body of more paragraphs, cells and characters than are held at once is read whole in a small heap", async () => {
  const COUNT = 300_000;
  const words = "The clerk read the item into the record. ".repeat(6).slice(0, 240);
  const w = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  const wordRow = `<w:tr><w:tc><w:p><w:r><w:t>${words}</w:t></w:r></w:p></w:tc></w:tr>`;
  const docx = opc(
    DOCX_MAIN,
    "word/document.xml",
    [],
    `<w:document ${w}><w:body><w:tbl>${wordRow.repeat(COUNT)}</w:tbl></w:body></w:document>`,
  );
  const row = `<table:table-row><table:table-cell><text:p>${words}</text:p></table:table-cell></table:table-row>`;
  const odt = odf("odt", `<table:table>${row.repeat(COUNT)}</table:table>`);
  const slide = `<draw:page><draw:frame><draw:text-box>${`<text:p>${words}</text:p>`.repeat(100)}</draw:text-box></draw:frame></draw:page>`;
  const odp = odf("odp", slide.repeat(COUNT / 100));
  const doc = D.longBody(`${words}\r`.repeat(COUNT));
  for (const [format, bytes, units] of [
    ["docx", docx, COUNT],
    ["odt", odt, COUNT],
    ["odp", odp, COUNT / 100],
    ["doc", doc, COUNT],
  ] as const) {
    const came = await readWithin(128, { bytes, format });
    assert.ok("units" in came, JSON.stringify(came));
    // A slide's paragraphs are lines of its one unit.
    assert.deepEqual([came.units, came.chars], [units, COUNT * words.length + COUNT - units], format);
  }
});
