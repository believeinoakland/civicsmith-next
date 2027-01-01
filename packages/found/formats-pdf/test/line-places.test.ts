// Where the lines of a page's text stand, for whoever cites one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readPdfRange } from "../contract.ts";
import { doc } from "./support/pdf.ts";

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("each line of a page's text has the rectangle it stands in, a blank one none, and a page has none where one isn't known", async () => {
  const pages = [
    // Each letter of `/F1` is half its size wide. The space after "ab" is no part of where that line stands.
    "/F1 10 Tf BT 72 700 Td (ab ) Tj ET BT 72 680 Td ( ) Tj ET BT 72 660 Td (c) Tj 30 0 Td (d) Tj ET",
    "/F1 10 Tf BT 0 1 -1 0 300 100 Tm (ab) Tj ET",
    "/F1 10 Tf BT 72 700 Td (ab) Tj ET /F2 10 Tf BT 72 680 Td (cd) Tj ET",
  ];
  const read = await readPdfRange(doc(pages.map((content) => ({ content }))), { from: 0 });
  assert.ok(read.ok);
  const { text } = read;
  assert.deepEqual(
    text.pages.map((page) => page.text),
    ["ab \n \nc d", "ab", "ab\ncd"],
  );
  assert.deepEqual(text.lines, [
    [[72, 697.5, 82, 707.5], null, [72, 657.5, 107, 667.5]],
    [[292.5, 100, 302.5, 110]],
    // `/F2` states no widths, so nobody knows how far its line goes.
    null,
  ]);
});
