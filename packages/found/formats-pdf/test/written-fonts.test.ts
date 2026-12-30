// Fonts written where they are named, and not as objects of their own: each page and each form may write another under
// the same name.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdf } from "../contract.ts";
import { type Body, doc } from "./support/pdf.ts";

/** A font that shows "A" as the letter of the map `n`. */
const font = (n: number): string =>
  `<< /Type /Font /Subtype /TrueType /FirstChar 65 /Widths [500] /ToUnicode ${n} 0 R >>`;
const map = (to: string): Body => ({
  data: `1 begincodespacerange <00> <FF> endcodespacerange 1 beginbfchar <41> <00${to}> endbfchar`,
});
const OBJS: Record<number, Body> = { 20: map("78"), 21: map("79"), 22: map("7A") };

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a font written on a page is read by its own letters, where an earlier page wrote another of its name", async () => {
  const page = (own: number, ofState: number) => ({
    content: "/F1 10 Tf BT 0 700 Td (A) Tj ET /S gs BT 0 680 Td (A) Tj ET",
    resources: `/Font << /F1 ${font(own)} >> /ExtGState << /S << /Font [${font(ofState)} 10] >> >>`,
  });
  const read = await readPdf(doc([page(20, 21), page(21, 22)], { objs: OBJS }));
  assert.ok(read.ok);
  assert.deepEqual(
    read.text.pages.map(({ text }) => text),
    ["x\ny", "y\nz"],
  );
});
