import assert from "node:assert/strict";
import { test } from "node:test";
import {
  type Extent,
  extentCovers,
  extentRelation,
  extentsBeside,
  type Passage,
  passageWithin,
  readExtent,
} from "../contract.ts";

const x = (value: Record<string, unknown>): Extent => {
  const r = readExtent({ ref: "r", ...value });
  assert.equal(r.ok, true, JSON.stringify(value));
  return (r as { readonly extent: Extent }).extent;
};
const DOC = x({ kind: "document" });
const P = (page: number, rect?: number[], run?: number) =>
  x({ kind: "pdf-page", page, ...(rect ? { rect } : {}), ...(run === undefined ? {} : { run }) });
const C = (cell: string, sheet = "S") => x({ kind: "sheet-cell", sheet, cell });
const R = (range: string, sheet = "S", run?: number) =>
  x({ kind: "sheet-range", sheet, range, ...(run === undefined ? {} : { run }) });
const T = (table: number, cell?: string) => x({ kind: "doc-table", table, ...(cell ? { cell } : {}) });
const both = (outer: Extent, inner: Extent, rel: string, back: string) => {
  assert.equal(extentRelation(outer, inner), rel, `${JSON.stringify(outer)} / ${JSON.stringify(inner)}`);
  assert.equal(extentRelation(inner, outer), back, `${JSON.stringify(inner)} / ${JSON.stringify(outer)}`);
};

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("two extents are the same, narrower, wider or disjoint; the whole document holds every other", () => {
  both(P(1), P(1), "same", "same");
  both(P(1), x({ kind: "pdf-page", ref: "another form", page: 1 }), "same", "same");
  for (const e of [P(1), P(1, [0, 0, 1, 1]), C("B3"), R("A1:C3"), T(0), T(0, "B3"), x({ kind: "doc-para", para: 1 })])
    both(DOC, e, "narrower", "wider");
  both(DOC, x({ kind: "envelope", item: "comment", part: "word/comments.xml", n: 0 }), "narrower", "wider");
  both(DOC, x({ kind: "doc-part", part: "word/footnotes.xml", element: "fn1" }), "narrower", "wider");
  both(DOC, x({ kind: "image", part: "a".repeat(64) }), "narrower", "wider");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("a page holds its regions and runs, a paragraph its runs, a slide its shapes and a shape its runs", () => {
  both(P(1), P(1, [0, 0, 5, 5]), "narrower", "wider");
  both(P(1, [0, 0, 10, 10]), P(1, [1, 1, 5, 5]), "narrower", "wider");
  both(P(1, [0, 0, 10, 10]), P(1, [10, 10, 0, 0]), "same", "same");
  both(P(1, [0, 0, 5, 5]), P(1, [4, 4, 9, 9]), "disjoint", "disjoint");
  both(P(1), P(1, undefined, 2), "narrower", "wider");
  both(P(1, [0, 0, 5, 5]), P(1, [0, 0, 5, 5], 2), "narrower", "wider");
  both(P(1, undefined, 1), P(1, undefined, 2), "disjoint", "disjoint");
  both(P(1, [0, 0, 5, 5]), P(1, undefined, 2), "disjoint", "disjoint");
  const para = (p: number, run?: number) => x({ kind: "doc-para", para: p, ...(run === undefined ? {} : { run }) });
  both(para(1), para(1, 2), "narrower", "wider");
  both(para(1, 1), para(1, 2), "disjoint", "disjoint");
  const slide = (s: number, shape?: number, run?: number) =>
    x({
      kind: "slide-shape",
      slide: s,
      ...(shape === undefined ? {} : { shape }),
      ...(run === undefined ? {} : { run }),
    });
  both(slide(2), slide(2, 0), "narrower", "wider");
  both(slide(2), slide(2, 0, 1), "narrower", "wider");
  both(slide(2, 0), slide(2, 0, 1), "narrower", "wider");
  both(slide(2, 0), slide(2, 1), "disjoint", "disjoint");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("a moved citation (another page, paragraph, slide, sheet or table) is disjoint, never narrower", () => {
  both(P(1), P(2), "disjoint", "disjoint");
  both(P(1), P(2, [0, 0, 1, 1]), "disjoint", "disjoint");
  both(x({ kind: "doc-para", para: 1 }), x({ kind: "doc-para", para: 2, run: 0 }), "disjoint", "disjoint");
  both(x({ kind: "slide-shape", slide: 1 }), x({ kind: "slide-shape", slide: 2, shape: 0 }), "disjoint", "disjoint");
  both(R("A1:Z100"), C("B3", "T"), "disjoint", "disjoint");
  both(T(0), T(1, "B3"), "disjoint", "disjoint");
  both(P(1), x({ kind: "doc-para", para: 1 }), "disjoint", "disjoint");
  both(P(0), x({ kind: "image", page: 0, rect: [0, 0, 1, 1] }), "disjoint", "disjoint");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("a sheet's cells and ranges, and a table's cells, are related by the cells they name", () => {
  for (const cell of ["B2", "B10", "D2", "D10", "C5", "$c$5", "d10"]) both(R("B2:D10"), C(cell), "narrower", "wider");
  both(R("D10:B2"), C("C5"), "narrower", "wider");
  for (const cell of ["A5", "E5", "C1", "C11", "A1", "Z99"]) both(R("B2:D10"), C(cell), "disjoint", "disjoint");
  both(R("C5:C5"), C("C5"), "same", "same");
  both(R("C5"), C("$C$5"), "same", "same");
  both(R("B2:D10"), R("$D$10:b2"), "same", "same");
  both(R("A1:Z100"), R("B2:D10"), "narrower", "wider");
  both(R("B2:D10"), R("B2:D9"), "narrower", "wider");
  both(R("B2:D10"), R("C1:C10"), "disjoint", "disjoint");
  both(R("B2:D10"), R("C5:E12"), "disjoint", "disjoint");
  both(R("B2:D10"), R("B2:D10", "S", 1), "narrower", "wider");
  both(R("A1:Z100"), R("B2:D10", "S", 1), "narrower", "wider");
  both(R("B2:D10", "S", 0), R("B2:D10", "S", 1), "disjoint", "disjoint");
  both(T(0), T(0, "B3"), "narrower", "wider");
  both(T(0, "B3"), T(0, "$b$3"), "same", "same");
  both(T(0, "B3"), T(0, "B4"), "disjoint", "disjoint");
  both(T(0, "B3"), C("B3"), "disjoint", "disjoint");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("an envelope item or a part outside the body holds only itself", () => {
  const env = x({
    kind: "envelope",
    item: "comment",
    part: "word/comments.xml",
    at: { kind: "doc-para", ref: "¶1", para: 0 },
    n: 0,
  });
  both(
    env,
    x({
      kind: "envelope",
      item: "comment",
      part: "word/comments.xml",
      at: { kind: "doc-para", ref: "x", para: 0 },
      n: 0,
    }),
    "same",
    "same",
  );
  both(
    env,
    x({
      kind: "envelope",
      item: "comment",
      part: "word/comments.xml",
      at: { kind: "doc-para", ref: "x", para: 0 },
      n: 1,
    }),
    "disjoint",
    "disjoint",
  );
  both(x({ kind: "doc-para", para: 0 }), env, "disjoint", "disjoint");
  const part = x({ kind: "doc-part", part: "word/footnotes.xml", element: "fn1" });
  both(part, x({ kind: "doc-part", part: "word/footnotes.xml", element: "fn2" }), "disjoint", "disjoint");
  both(part, env, "disjoint", "disjoint");
});

// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
test("what the grammar cannot place is unreadable and never covered, whichever side it is on", () => {
  const casts = [
    { kind: "dom", ref: "r" },
    { kind: "chapter", ref: "r" },
    { kind: "pdf-page", ref: "r" },
    { kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 1, 1], space: "image-px" },
    { kind: "sheet-range", ref: "r", range: "A1:B2" },
    { kind: "sheet-cell", ref: "r", sheet: "S", cell: "1A" },
    { kind: "doc-table", ref: "r", cell: "A1" },
    null,
  ] as unknown as Extent[];
  for (const bad of casts)
    for (const ok of [DOC, P(0), R("A1:Z100"), T(0)]) {
      both(ok, bad, "unreadable", "unreadable");
      assert.equal(extentCovers(ok, bad), false);
      assert.equal(extentCovers(bad, ok), false);
    }
  // Two images on one page, one an image anywhere on it and one a region: the grammar holds no answer.
  both(x({ kind: "image", page: 0 }), x({ kind: "image", page: 0, rect: [0, 0, 1, 1] }), "unreadable", "unreadable");
  both(x({ kind: "image", page: 0 }), x({ kind: "image", page: 1 }), "disjoint", "disjoint");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("the first covers the second exactly when they are the same or the second is narrower", () => {
  assert.equal(extentCovers(P(1), P(1)), true);
  assert.equal(extentCovers(P(1), P(1, [0, 0, 1, 1])), true);
  assert.equal(extentCovers(P(1, [0, 0, 1, 1]), P(1)), false);
  assert.equal(extentCovers(P(1), P(2)), false);
  assert.equal(extentCovers(DOC, C("A1")), true);
});

// canon:fgppdq — A portion's passage must be part of the norm's held text
test("a passage lies within held text when one held passage of the same document covers it", () => {
  const held: Passage[] = [
    { document: "doc-a", extent: P(1) },
    { document: "doc-b", extent: DOC },
  ];
  assert.equal(passageWithin({ document: "doc-a", extent: P(1, [0, 0, 5, 5]) }, held), true);
  assert.equal(passageWithin({ document: "doc-a", extent: P(1) }, held), true);
  assert.equal(passageWithin({ document: "doc-b", extent: C("A1") }, held), true);
  assert.equal(passageWithin({ document: "doc-a", extent: P(2) }, held), false, "another page of a held document");
  assert.equal(passageWithin({ document: "doc-a", extent: DOC }, held), false, "the whole of a document held in part");
  assert.equal(passageWithin({ document: "doc-c", extent: P(1) }, held), false, "another document");
  assert.equal(passageWithin({ document: "doc-a", extent: P(1) }, []), false);
});

// canon:fgppdq — A portion's passage must be part of the norm's held text
test("a passage lies within held text when held cells of a sheet or regions of a page cover it together", () => {
  const on = (extent: Extent, document = "doc-a"): Passage => ({ document, extent });
  const cells = [on(R("A1:A5")), on(R("A6:A10"))];
  assert.equal(passageWithin(on(R("A3:A8")), cells), true);
  assert.equal(passageWithin(on(R("A3:A8", "S", 1)), cells), true, "a run of cells held is held");
  assert.equal(passageWithin(on(C("A6")), cells), true);
  assert.equal(passageWithin(on(R("A3:B8")), cells), false, "a column not held");
  assert.equal(passageWithin(on(R("A3:A11")), cells), false, "a row past the held cells");
  assert.equal(passageWithin(on(R("A3:A8")), [on(R("A1:A5")), on(R("A7:A10"))]), false, "a gap at A6");
  assert.equal(passageWithin(on(R("A3:A8")), [on(R("A1:A5")), on(R("A6:A10", "T"))]), false, "another sheet");
  assert.equal(passageWithin(on(R("A3:A8")), [on(R("A1:A5")), on(R("A6:A10"), "doc-b")]), false, "another document");
  assert.equal(passageWithin(on(R("A3:A8")), [on(R("A1:A5")), on(R("A6:A10", "S", 0))]), false, "a held run");
  assert.equal(passageWithin(on(R("B2:C3")), [on(C("B2")), on(C("C2")), on(C("B3")), on(C("C3"))]), true, "four cells");
  const regions = [on(P(1, [0, 0, 5, 10])), on(P(1, [5, 0, 10, 10]))];
  assert.equal(passageWithin(on(P(1, [2, 2, 8, 8])), regions), true);
  assert.equal(passageWithin(on(P(1, [2, 2, 8, 11])), regions), false);
  assert.equal(passageWithin(on(P(1, [2, 2, 8, 8])), [on(P(1, [0, 0, 4, 10])), on(P(1, [5, 0, 10, 10]))]), false);
  assert.equal(passageWithin(on(P(1)), regions), false, "the whole page, its box unknown");
  assert.equal(passageWithin(on(P(2, [2, 2, 8, 8])), regions), false, "another page");
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("the extents beside one, asked together, are those the one relation gives, in their order", () => {
  const para = (n: number, run?: number) => x({ kind: "doc-para", para: n, ...(run === undefined ? {} : { run }) });
  const slide = (n: number, shape?: number) =>
    x({ kind: "slide-shape", slide: n, ...(shape === undefined ? {} : { shape }) });
  const held = [
    ...[P(1), P(1, [0, 0, 5, 5]), P(1, [1, 1, 2, 2]), P(1, undefined, 2), P(2), P(1), DOC],
    ...[C("B2"), C("B2", " S "), C("B2", "Other"), R("A1:C3"), R("B2:B2"), R("A1:C3", "S", 1)],
    ...[para(1), para(1, 2), para(2, 2), slide(1), slide(1, 0), slide(2, 0), T(0), T(0, "B3"), T(1, "B3")],
    x({ kind: "image", part: "A.jpg" }),
    x({ kind: "image", page: 1, rect: [0, 0, 5, 5], space: "user" }),
    x({ kind: "image", part: "a.jpg", citedAs: "text" }),
    x({ kind: "doc-part", part: "word/footnotes.xml", element: "fn1" }),
    { kind: "nothing", ref: "r" } as unknown as Extent,
  ];
  const beside = extentsBeside(held);
  for (const one of held)
    assert.deepEqual(
      beside(one),
      held.flatMap((other, place) =>
        ["same", "narrower", "wider"].includes(extentRelation(one, other)) ? [place] : [],
      ),
      JSON.stringify(one),
    );
});
