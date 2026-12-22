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
  assert.equal(needsPdfWorker([pg(0, "", mark(0, "no-text-layer")), pg(1, "a", ...missing(1, 2))]), true);
  // The scanned pages weigh nothing beside a page that was read but for one code.
  const scans = Array.from({ length: 60 }, (_, i) => pg(i + 1, "", mark(i + 1, "no-text-layer")));
  const besides = [mark(0, "unmapped-code", 1), mark(0, "image-content-undetermined"), mark(0, "image-content-unread")];
  assert.equal(needsPdfWorker([pg(0, "Item", ...besides), ...scans]), false);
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
    pg(5, " \n ", mark(5, "image-content-undetermined"), mark(5, "word-gap-undetermined", 1)),
    pg(6, " ", mark(6, "image-unread"), mark(6, "unmapped-code", 1)),
  ];
  assert.deepEqual(picturePages(pages), [0, 4, 5]);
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
          const merged = mergePdfWorker([base], [{ page: 0, text, undetermined: 0 }]);
          const wins = u2 < u1 && g2 > g1;
          assert.deepEqual(
            [merged.tier1, merged.tier2],
            wins ? [[], [0]] : [g1 > 0 ? [0] : [], []],
            JSON.stringify([u1, u2, g1, g2]),
          );
          const undetermined = u2 ? [mark(0, "unmapped-code", u2)] : [];
          assert.deepEqual(merged.pages, [wins ? { page: 0, text, undetermined } : base]);
        }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("what tier 2 could not decode is marked on the page it wins and on the page it alone has", () => {
  const merged = mergePdfWorker(
    [pg(0, "", ...missing(0, 1))],
    [
      { page: 0, text: "abc\ufffd\0", undetermined: 0 },
      { page: 1, text: "\ufffd\ufffd", undetermined: 0 },
    ],
  );
  assert.deepEqual(merged.pages, [
    pg(0, "abc\ufffd\0", mark(0, "unmapped-code", 2)),
    pg(1, "\ufffd\ufffd", mark(1, "unmapped-code", 2)),
  ]);
  // canon:brst8e — Text on a page is counted in glyphs, and a page of whitespace holds no text
  assert.deepEqual([merged.tier1, merged.tier2], [[], [0]], "a page of no glyph is neither tier's");
});

// canon:e9yzxn — Why a character count never promotes a page
test("word gaps tier 1 could not judge are no undetermined characters, and win tier 2 nothing", () => {
  const gaps = pg(0, "abc", mark(0, "word-gap-undetermined", 5));
  assert.deepEqual(mergePdfWorker([gaps], [{ page: 0, text: "abcd\ufffd\ufffd", undetermined: 0 }]).pages, [gaps]);
});

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a page tier 1 read nothing of, its mark counting no character, is won by any text; one it called blank is not", () => {
  const answer = [{ page: 0, text: "Notice of hearing\ufffd", undetermined: 0 }];
  for (const reason of [
    "page-unreadable",
    "content-stream-undecodable",
    "content-stream-unresolvable",
    "text-extraction-error",
    "page-over-bound",
    "form-stream-undecodable",
  ] as const) {
    assert.deepEqual(mergePdfWorker([pg(0, "", mark(0, reason))], answer).tier2, [0], reason);
    assert.deepEqual(mergePdfWorker([pg(0, "12", mark(0, reason))], answer).tier1, [0], `${reason} beside text`);
    assert.deepEqual(
      mergePdfWorker([pg(0, "", mark(0, reason))], [{ page: 0, text: " \ufffd", undetermined: 0 }]).tier2,
      [],
    );
  }
  for (const page of [pg(0, ""), pg(0, "", mark(0, "no-text-layer"))])
    assert.deepEqual(mergePdfWorker([page], answer).pages, [page]);
});

// canon:e9yzxn — Why a character count never promotes a page
test("a page tier 1 read better keeps tier 1 though tier 2 admits no failure, and white space moves no award", () => {
  const better = pg(0, "x".repeat(647), mark(0, "unmapped-code", 1));
  assert.deepEqual(mergePdfWorker([better], [{ page: 0, text: "x".repeat(580), undetermined: 0 }]).tier1, [0]);
  assert.deepEqual(
    mergePdfWorker([pg(0, "ab", mark(0, "unmapped-code", 1))], [{ page: 0, text: " a \n b ", undetermined: 0 }]).tier1,
    [0],
  );
});

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
// canon:e9yzxn — Why a character count never promotes a page
test("what tier 2 left out of its text weighs as what it marked, and a count it cannot tell wins only a page tier 1 lost whole", () => {
  const page = pg(0, "ab", mark(0, "unmapped-code", 3));
  const tier2 = (base: typeof page, undetermined: number | null) =>
    mergePdfWorker([base], [{ page: 0, text: "abcd\ufffd", undetermined }]).tier2;
  assert.deepEqual(tier2(page, 1), [0], "2 against 3");
  assert.deepEqual(tier2(page, 2), [], "a tie keeps tier 1");
  assert.deepEqual(tier2(page, null), []);
  assert.deepEqual(tier2(pg(0, "", mark(0, "page-unreadable")), null), [0]);
});

// canon:0aqrrp — Tiers merge page by page, and tier 2 wins a page only when it admits fewer undetermined characters and decodes more glyphs
test("every page of both is in the merge once, in page order: those tier 2 did not answer kept, those tier 1 lacks taken", () => {
  const merged = mergePdfWorker(
    [pg(1, "", ...missing(1, 2)), pg(3, "kept"), pg(5, "", ...missing(5, 1))],
    [
      { page: 4, text: "four", undetermined: 0 },
      { page: 1, text: "one", undetermined: 0 },
      { page: 3, text: "kept, and more", undetermined: 0 },
      { page: 0, text: "zero", undetermined: 0 },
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
  assert.deepEqual([merged.tier1, merged.tier2], [[3], [0, 1, 4]]);
  // An encrypted document gives tier 1 no page at all.
  assert.deepEqual(mergePdfWorker([], [{ page: 0, text: "opened", undetermined: 0 }]).tier2, [0]);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a page tier 2 wins keeps what tier 1 said of its pictures and is still asked of the OCR worker", () => {
  const filled = mark(0, "image-content-unread", 0, { imageShare: 0.9, glyphs: 2 });
  const image = mark(0, "image-unread", 0, { rect: [0, 0, 500, 600], areaShare: 0.8 });
  const merged = mergePdfWorker(
    [pg(0, "", ...missing(0, 1), filled, image)],
    [{ page: 0, text: "12", undetermined: 0 }],
  );
  assert.deepEqual(merged.pages, [pg(0, "12", filled, image)]);
  assert.deepEqual(picturePages(merged.pages), [0]);
});

// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
test("a page tier 2 decoded in full is no picture though tier 1 marked it one, and no picture's text is added to it", () => {
  const filled = mark(0, "image-content-unread");
  const { pages } = mergePdfWorker(
    [pg(0, "", ...missing(0, 1), filled)],
    [{ page: 0, text: "Notice of hearing", undetermined: 0 }],
  );
  assert.deepEqual(pages, [pg(0, "Notice of hearing", filled)]);
  assert.deepEqual(picturePages(pages), []);
  const merged = mergePictures(pages, [{ page: 0, text: "Notice of hearing" }], [0]);
  assert.deepEqual([merged.pages, merged.refused], [pages, [{ page: 0, why: "holds-text" }]]);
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
