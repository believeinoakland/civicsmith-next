// A word-processing document as long as may be kept, read in the memory a Worker has.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { odf } from "./support/odf.ts";
import { readWithin } from "./support/small-heap.ts";

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a text of 400,000 paragraphs and near as many characters as may be kept is read in a small heap", async () => {
  const COUNT = 400_000;
  const words = "The clerk read the item into the record. ".repeat(4).slice(0, 155);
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
