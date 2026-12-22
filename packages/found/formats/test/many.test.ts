// Documents of more changes, links, boxes, notes and tables than are held at once, read whole by pieces in the memory a
// Worker has.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as D from "./support/doc.ts";
import { DOCX_MAIN, opc } from "./support/files.ts";
import { type Many, manyWithin } from "./support/small-heap.ts";

const readMany = async (
  bytes: Uint8Array,
  format: "docx" | "odt" | "doc" | "pptx" | "odp" | "xlsx" | "ods" | "xls",
) => {
  const came = await manyWithin(128, { bytes, format });
  assert.ok("kinds" in came, JSON.stringify(came).slice(0, 500));
  // No two things have one place, and all that hang in the body say where.
  assert.deepEqual([came.alike, came.unanchored, came.beside.alike, came.beside.astray], [0, 0, 0, 0], format);
  return came satisfies Many;
};

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const times = (count: number, one: (n: number) => string): string =>
  Array.from({ length: count }, (_, n) => one(n)).join("");

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a Word document of more changes, links, boxes, tables and comments than are held at once is read whole", async () => {
  const COUNT = 40_000;
  const signed = 'w:author="A Clerk" w:date="2024-01-01T00:00:00Z"';
  const run = (words: string): string => `<w:r><w:t>${words}</w:t></w:r>`;
  const body = times(COUNT, (n) =>
    [
      `<w:p><w:bookmarkStart w:name="b${n}"/><w:ins ${signed}>${run(`added ${n}`)}</w:ins>`,
      `<w:del ${signed}><w:r><w:delText>struck ${n}</w:delText></w:r></w:del>`,
      `<w:hyperlink w:anchor="b${COUNT - 1 - n}">${run("there")}</w:hyperlink>`,
      `<w:r><w:pict><w:txbxContent><w:p>${run(`boxed ${n}`)}</w:p></w:txbxContent></w:pict></w:r>`,
      `<w:r><w:commentReference w:id="${n}"/></w:r></w:p>`,
      `<w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>`,
    ].join(""),
  );
  const comments = times(COUNT, (n) => `<w:comment w:id="${n}" ${signed}><w:p>${run(`said ${n}`)}</w:p></w:comment>`);
  const relationship = `<Relationship Id="c" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>`;
  const bytes = opc(
    DOCX_MAIN,
    "word/document.xml",
    [
      { name: "word/comments.xml", data: `<w:comments ${W}>${comments}</w:comments>` },
      {
        name: "word/_rels/document.xml.rels",
        data: `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${relationship}</Relationships>`,
      },
    ],
    `<w:document ${W}><w:body>${body}</w:body></w:document>`,
  );
  const { kinds, beside } = await readMany(bytes, "docx");
  assert.deepEqual(kinds, { body: COUNT, "tracked-deletion": COUNT, "text-box": COUNT, comment: COUNT });
  const { items, end } = beside;
  assert.deepEqual([items.tables, items.links, items.envelope], [COUNT, COUNT, 3 * COUNT]);
  assert.deepEqual([end.facts.tables, end.facts.paragraphs], [COUNT, 3 * COUNT]);
});

// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a Word document from before 2007 of more changes and links than are held at once is read whole", async () => {
  const COUNT = 105_000;
  const struck = D.deletedBy(0, D.time(2001, 2, 3, 4, 5));
  const { bytes } = D.doc({
    stories: {
      body: Array.from({ length: COUNT }, (_, n) =>
        D.p([`struck ${n}`, struck], `\u0013 HYPERLINK "http://x.org/${n}" \u0014there\u0015`),
      ),
    },
  });
  const { kinds, beside } = await readMany(bytes, "doc");
  assert.deepEqual(kinds, { body: COUNT, "tracked-deletion": COUNT });
  assert.deepEqual([beside.items.links, beside.items.envelope], [COUNT, COUNT]);
  assert.equal(beside.end.facts.tables, 0);
});
