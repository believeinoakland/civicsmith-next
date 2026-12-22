import assert from "node:assert/strict";
import { test } from "node:test";
import { mergePdfWorker, mergePictures, needsPdfWorker, picturePages } from "../src/rules/tiers.ts";
import { mark, missing, pg } from "./rules-support.ts";

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
test("the PDF worker is asked when undecoded markers outnumber the pages' glyphs, never their characters", () => {
  const good = pg(1, "Item 3.1");
  assert.equal(needsPdfWorker([pg(0, "", ...missing(0, 8)), good]), true, "8 markers against 7 glyphs, 8 characters");
  assert.equal(needsPdfWorker([pg(0, "", ...missing(0, 7)), good]), false);
  assert.equal(needsPdfWorker([good]), false);
  assert.equal(needsPdfWorker([]), false);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("the PDF worker is never asked for pictures: a scan asks nothing of it, and images beside text weigh nothing", () => {
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "no-text-layer")), pg(1, "", mark(1, "no-text-layer"))]), false);
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "image-content-unread"), mark(0, "image-unread"))]), false);
  const images = Array.from({ length: 20 }, () => mark(0, "image-unread"));
  assert.equal(needsPdfWorker([pg(0, "a chart", mark(0, "unmapped-code", 1), ...images)]), false);
  // A document part scan, part undecoded text, still asks.
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "no-text-layer")), pg(1, "a", mark(1, "no-tounicode", 9))]), true);
  // An encrypted document has no text here, and the worker may open it.
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "encrypted"))]), true);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
// canon:vv43kp — A page has a text layer when something on it shows text
test("the OCR worker is asked for the pages that are pictures, ascending, and none of an encrypted document", () => {
  const pages = [
    pg(4, "12", mark(4, "image-content-unread"), mark(4, "image-unread")),
    pg(0, "", mark(0, "no-text-layer")),
    pg(1, ""),
    pg(2, "a chart's title", mark(2, "image-content-undetermined"), mark(2, "image-unread")),
    pg(3, "", mark(3, "no-tounicode", 5)),
  ];
  assert.deepEqual(picturePages(pages), [0, 4]);
  assert.deepEqual(picturePages([...pages, pg(5, "", mark(5, "encrypted"))]), []);
});

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:0mw9ck — A character count never promotes a page; it may only prevent a worse reading replacing it
test("tier 2 wins a page only with strictly fewer undetermined characters and strictly more glyphs", () => {
  for (const u1 of [0, 1, 3])
    for (const u2 of [0, 1, 3])
      for (const g1 of [0, 2, 4])
        for (const g2 of [0, 2, 4]) {
          const base = pg(0, " x".repeat(g1), ...(u1 ? [mark(0, "unmapped-code", u1)] : []));
          const text = "y\n".repeat(g2) + "\ufffd".repeat(u2);
          const merged = mergePdfWorker([base], [{ page: 0, text }]);
          const wins = u2 < u1 && g2 > g1;
          assert.deepEqual(
            [merged.tier1, merged.tier2],
            wins ? [[], [0]] : [[0], []],
            JSON.stringify([u1, u2, g1, g2]),
          );
          assert.deepEqual(merged.pages, [wins ? { page: 0, text, undetermined: [] } : base]);
        }
});

// canon:e9yzxn — Why a character count never promotes a page
test("a page tier 1 read better keeps tier 1 though tier 2 admits no failure, and white space moves no award", () => {
  const better = pg(0, "x".repeat(647), mark(0, "unmapped-code", 1));
  assert.deepEqual(mergePdfWorker([better], [{ page: 0, text: "x".repeat(580) }]).tier1, [0]);
  assert.deepEqual(
    mergePdfWorker([pg(0, "ab", mark(0, "unmapped-code", 1))], [{ page: 0, text: " a \n b " }]).tier1,
    [0],
  );
});

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
test("every page of both is in the merge once, in page order: those tier 2 did not answer kept, those tier 1 lacks taken", () => {
  const merged = mergePdfWorker(
    [pg(1, "", ...missing(1, 2)), pg(3, "kept"), pg(5, "", ...missing(5, 1))],
    [
      { page: 4, text: "four" },
      { page: 1, text: "one" },
      { page: 3, text: "kept, and more" },
      { page: 0, text: "zero" },
    ],
  );
  assert.deepEqual(
    merged.pages.map((p) => [p.page, p.text]),
    [
      [0, "zero"],
      [1, "one"],
      [3, "kept"],
      [4, "four"],
      [5, ""],
    ],
  );
  assert.deepEqual(
    [merged.tier1, merged.tier2],
    [
      [3, 5],
      [0, 1, 4],
    ],
  );
  // An encrypted document gives tier 1 no page at all.
  assert.deepEqual(mergePdfWorker([], [{ page: 0, text: "opened" }]).tier2, [0]);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a page tier 2 wins keeps what tier 1 said of its pictures and is still asked of the OCR worker", () => {
  const filled = mark(0, "image-content-unread", 0, { imageShare: 0.9, glyphs: 2 });
  const image = mark(0, "image-unread", 0, { rect: [0, 0, 500, 600], areaShare: 0.8 });
  const merged = mergePdfWorker([pg(0, "", ...missing(0, 1), filled, image)], [{ page: 0, text: "12" }]);
  assert.deepEqual(merged.pages, [pg(0, "12", filled, image)]);
  assert.deepEqual(picturePages(merged.pages), [0]);
});

// canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
test("a picture's text fills a page of no glyph and follows a page number, and the page is no longer a picture", () => {
  const pages = [
    pg(0, "Staff report"),
    pg(1, "   ", mark(1, "no-text-layer")),
    pg(2, "12", mark(2, "image-content-unread"), mark(2, "image-unread"), mark(2, "unmapped-code", 1)),
  ];
  const merged = mergePictures(
    pages,
    [
      { page: 1, text: "Notice of hearing" },
      { page: 2, text: "Exhibit A" },
    ],
    [1, 2],
  );
  assert.deepEqual(merged, {
    pages: [pages[0], pg(1, "Notice of hearing"), pg(2, "12\nExhibit A", mark(2, "unmapped-code", 1))],
    filled: [1, 2],
    appended: [2],
    refused: [],
  });
  // Merged once: a page filled holds text, so a second reading of it is refused and adds nothing.
  const again = mergePictures(merged.pages, [{ page: 2, text: "Exhibit A" }], [2]);
  assert.deepEqual([again.pages, again.refused], [merged.pages, [{ page: 2, why: "holds-text" }]]);
});

test("a picture's text is not merged into a page that does not exist, was not asked for, or holds text of its own", () => {
  const pages = [pg(0, "Staff report"), pg(1, "", mark(1, "no-text-layer")), pg(2, "", mark(2, "no-text-layer"))];
  const read = [7, 1, 0].map((page) => ({ page, text: "read" }));
  const merged = mergePictures(pages, read, [0, 2]);
  assert.deepEqual(merged, {
    pages,
    filled: [],
    appended: [],
    refused: [
      { page: 7, why: "no-such-page" },
      { page: 1, why: "not-asked" },
      { page: 0, why: "holds-text" },
    ],
  });
});

// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
test("a reading that found no glyph fills nothing, and the page stays a picture to be read", () => {
  const pages = [pg(0, "", mark(0, "no-text-layer"))];
  const merged = mergePictures(pages, [{ page: 0, text: " \n" }], [0]);
  assert.deepEqual([merged.pages, merged.filled], [pages, []]);
  assert.deepEqual(picturePages(merged.pages), [0]);
});
