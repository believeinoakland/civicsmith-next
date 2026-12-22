import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkExtentBounds,
  type DocumentFacts,
  type Extent,
  type ExtentBounds,
  type Rect,
  readExtent,
  type SheetFacts,
} from "../contract.ts";

const x = (value: Record<string, unknown>): Extent => {
  const r = readExtent({ ref: "r", ...value });
  assert.equal(r.ok, true, JSON.stringify(value));
  return (r as { readonly extent: Extent }).extent;
};
const NONE: DocumentFacts = {
  container: null,
  pages: null,
  pageBoxes: null,
  paragraphs: null,
  slides: null,
  shapes: null,
  tables: null,
  sheets: null,
  parts: null,
  pageImages: null,
};
const facts = (some: Partial<DocumentFacts>): DocumentFacts => ({ ...NONE, ...some });
const check = (e: Record<string, unknown>, f: Partial<DocumentFacts> = {}): ExtentBounds =>
  checkExtentBounds(x(e), facts(f));
const INSIDE = { ok: true, within: "inside" };
const unchecked = (level: string, why = "not_held") => ({ ok: true, within: "undetermined", level, why });
const outside = (field: string, value: string | number, figure: number | null) => ({
  ok: false,
  code: "extent_outside",
  field,
  value,
  figure,
});
const sheets = (entries: Record<string, SheetFacts>) => new Map(Object.entries(entries));
const XLSX: SheetFacts = { formatRows: 1048576, formatColumns: 16384, usedRange: "A1:B2" };
const PART = "a".repeat(64);

// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
test("an extent inside its document is accepted, a cell outside the used range but inside the grid included", () => {
  assert.deepEqual(check({ kind: "document" }), INSIDE);
  assert.deepEqual(check({ kind: "pdf-page", page: 2 }, { pages: 3 }), INSIDE);
  assert.deepEqual(check({ kind: "sheet-cell", sheet: "S", cell: "Z900" }, { sheets: sheets({ S: XLSX }) }), INSIDE);
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "S", cell: "XFD1048576" }, { sheets: sheets({ S: XLSX }) }),
    INSIDE,
  );
  assert.deepEqual(check({ kind: "doc-para", para: 3 }, { paragraphs: 4 }), INSIDE);
  assert.deepEqual(
    check({ kind: "slide-shape", slide: 2, shape: 1 }, { slides: 2, shapes: new Map([[2, 2]]) }),
    INSIDE,
  );
  assert.deepEqual(check({ kind: "doc-table", table: 0 }, { tables: 1 }), INSIDE);
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("an extent outside its document is refused naming the field, its value and the figure, every bound inclusive", () => {
  assert.deepEqual(check({ kind: "pdf-page", page: 3 }, { pages: 3 }), outside("page", 3, 3));
  assert.deepEqual(check({ kind: "pdf-page", page: 0 }, { pages: 0 }), outside("page", 0, 0), "a held zero is a count");
  assert.deepEqual(check({ kind: "image", page: 5 }, { pages: 3 }), outside("page", 5, 3));
  assert.deepEqual(check({ kind: "doc-para", para: 4 }, { paragraphs: 4 }), outside("para", 4, 4));
  assert.deepEqual(check({ kind: "slide-shape", slide: 3 }, { slides: 2 }), outside("slide", 3, 2));
  assert.deepEqual(
    check({ kind: "slide-shape", slide: 1, shape: 2 }, { slides: 1, shapes: new Map([[1, 2]]) }),
    outside("shape", 2, 2),
  );
  assert.deepEqual(check({ kind: "doc-table", table: 1 }, { tables: 1 }), outside("table", 1, 1));
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "Nope", cell: "A1" }, { sheets: sheets({ S: XLSX }) }),
    outside("sheet", "Nope", null),
  );
  const small: SheetFacts = { formatRows: 10, formatColumns: 5, usedRange: null };
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "S", cell: "A11" }, { sheets: sheets({ S: small }) }),
    outside("cell", "A11", 10),
  );
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "S", cell: "F1" }, { sheets: sheets({ S: small }) }),
    outside("cell", "F1", 5),
  );
  assert.deepEqual(check({ kind: "sheet-cell", sheet: "S", cell: "E10" }, { sheets: sheets({ S: small }) }), INSIDE);
  assert.deepEqual(
    check({ kind: "sheet-range", sheet: "S", range: "A1:B11" }, { sheets: sheets({ S: small }) }),
    outside("range", "A1:B11", 10),
  );
  assert.deepEqual(
    check({ kind: "image", part: PART }, { container: "word-processing", parts: ["b".repeat(64)] }),
    outside("part", PART, null),
  );
  assert.deepEqual(
    check({ kind: "image", part: PART.toUpperCase() }, { container: "word-processing", parts: [PART] }),
    INSIDE,
  );
  assert.deepEqual(
    check({ kind: "doc-part", part: "word/endnotes.xml", element: "e1" }, { parts: ["word/footnotes.xml"] }),
    outside("part", "word/endnotes.xml", null),
  );
});

// canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
test("a sheet is bounded by the format's grid, never the used range; a dimension the format leaves unbounded is stated", () => {
  const used: SheetFacts = { formatRows: 1048576, formatColumns: 16384, usedRange: "A1:A2" };
  assert.deepEqual(check({ kind: "sheet-cell", sheet: "S", cell: "C40" }, { sheets: sheets({ S: used }) }), INSIDE);
  const ods: SheetFacts = { formatRows: null, formatColumns: null, usedRange: "A1:C3" };
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "O", cell: "ZZZ9999999" }, { sheets: sheets({ O: ods }) }),
    unchecked("sheet_grid", "format_unbounded"),
  );
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "Nope", cell: "A1" }, { sheets: sheets({ O: ods }) }),
    outside("sheet", "Nope", null),
    "an unknown sheet is still refused",
  );
  const rowsOnly: SheetFacts = { formatRows: 10, formatColumns: null, usedRange: null };
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "S", cell: "A11" }, { sheets: sheets({ S: rowsOnly }) }),
    outside("cell", "A11", 10),
    "the bound held is checked",
  );
});

// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
test("a bound the record does not hold is admitted as undetermined, naming its level, in one shape", () => {
  const cases: readonly [Record<string, unknown>, Partial<DocumentFacts>, string][] = [
    [{ kind: "pdf-page", page: 99 }, {}, "page_count"],
    [{ kind: "pdf-page", page: 0, rect: [0, 0, 1, 1] }, { pages: 2 }, "page_box"],
    [
      { kind: "pdf-page", page: 1, rect: [0, 0, 1, 1] },
      { pages: 2, pageBoxes: new Map([[0, [0, 0, 612, 792] as Rect]]) },
      "page_box",
    ],
    [{ kind: "image", page: 0 }, { pages: 2 }, "page_images"],
    [{ kind: "image", page: 0 }, {}, "page_count"],
    [{ kind: "image", part: PART }, {}, "container_kind"],
    [{ kind: "image", part: PART }, { container: "presentation" }, "part_list"],
    [{ kind: "sheet-cell", sheet: "Any", cell: "ZZ9" }, {}, "sheet_list"],
    [{ kind: "doc-para", para: 99 }, {}, "paragraph_count"],
    [{ kind: "slide-shape", slide: 99 }, {}, "slide_count"],
    [{ kind: "slide-shape", slide: 1, shape: 0 }, { slides: 2 }, "shape_list"],
    [{ kind: "slide-shape", slide: 2, shape: 0 }, { slides: 2, shapes: new Map([[1, 4]]) }, "shape_list"],
    [{ kind: "doc-table", table: 99 }, {}, "table_count"],
    [{ kind: "doc-table", table: 0, cell: "A1" }, { tables: 1 }, "table_grid"],
    [{ kind: "doc-part", part: "word/footnotes.xml", element: "fn1" }, {}, "part_list"],
    [
      { kind: "doc-part", part: "word/footnotes.xml", element: "fn1" },
      { parts: ["word/footnotes.xml"] },
      "part_elements",
    ],
    [{ kind: "doc-part", part: "p", element: "nonexistent" }, { parts: ["p"] }, "part_elements"],
    [{ kind: "doc-para", para: 0, run: 9999 }, { paragraphs: 1 }, "run_count"],
    [{ kind: "pdf-page", page: 0, run: 3 }, { pages: 1 }, "run_count"],
    [
      { kind: "pdf-page", page: 0, rect: [0, 0, 1, 1], run: 3 },
      { pages: 1, pageBoxes: new Map([[0, [0, 0, 612, 792] as Rect]]) },
      "run_count",
    ],
    [{ kind: "slide-shape", slide: 1, shape: 0, run: 2 }, { slides: 1, shapes: new Map([[1, 1]]) }, "run_count"],
    [{ kind: "slide-shape", slide: 1, run: 2 }, { slides: 1 }, "run_count"],
    [{ kind: "sheet-range", sheet: "S", range: "A1:B2", run: 1 }, { sheets: sheets({ S: XLSX }) }, "run_count"],
    [{ kind: "image", page: 1 }, { pages: 2, pageImages: new Map([[0, [[0, 0, 1, 1] as Rect]]]) }, "page_images"],
    [
      {
        kind: "envelope",
        item: "comment",
        part: "word/comments.xml",
        n: 0,
        at: { kind: "doc-para", ref: "¶2", para: 1 },
      },
      {},
      "paragraph_count",
    ],
    [
      {
        kind: "envelope",
        item: "comment",
        part: "word/comments.xml",
        n: 0,
        at: { kind: "doc-para", ref: "¶2", para: 1 },
      },
      { paragraphs: 3 },
      "part_list",
    ],
    [
      {
        kind: "envelope",
        item: "comment",
        part: "word/comments.xml",
        n: 0,
        at: { kind: "doc-para", ref: "¶2", para: 1, run: 4 },
      },
      { paragraphs: 3, parts: ["word/comments.xml"] },
      "run_count",
    ],
    [
      { kind: "envelope", item: "comment", part: "word/comments.xml", n: 0 },
      { parts: ["word/comments.xml"] },
      "envelope_items",
    ],
  ];
  for (const [e, f, level] of cases) assert.deepEqual(check(e, f), unchecked(level), JSON.stringify([e, level]));
  assert.deepEqual(
    check({ kind: "pdf-page", page: 0 }, { pages: 1 }),
    INSIDE,
    "page set held, no rect: nothing unheld",
  );
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("a bound held is refused even where an earlier bound is undetermined", () => {
  assert.deepEqual(
    check({ kind: "slide-shape", slide: 1, shape: 5 }, { shapes: new Map([[1, 2]]) }),
    outside("shape", 5, 2),
  );
  assert.deepEqual(
    check(
      {
        kind: "envelope",
        item: "comment",
        part: "word/comments.xml",
        n: 0,
        at: { kind: "doc-para", ref: "¶10", para: 9 },
      },
      { paragraphs: 5 },
    ),
    outside("at.para", 9, 5),
    "an envelope item's anchor is an address",
  );
  assert.deepEqual(
    check({ kind: "envelope", item: "comment", part: "word/other.xml", n: 0 }, { parts: ["word/comments.xml"] }),
    outside("part", "word/other.xml", null),
  );
});

test("a region of a page is bounded by that page's box, to a thousandth of a point", () => {
  const boxes = new Map<number, Rect>([
    [0, [0, 0, 612, 792]],
    [1, [0, 0, 100, 100]],
  ]);
  const f = { pages: 3, pageBoxes: boxes };
  assert.deepEqual(
    check({ kind: "pdf-page", page: 0, rect: [0, 0, 999999, 999999] }, f),
    outside("rect", "[0,0,999999,999999]", null),
  );
  assert.deepEqual(
    check({ kind: "pdf-page", page: 1, rect: [50, 50, 101, 60] }, f),
    outside("rect", "[50,50,101,60]", null),
    "overlapping is off the page",
  );
  assert.deepEqual(check({ kind: "pdf-page", page: 0, rect: [612.0005, 0, 0, 792] }, f), INSIDE, "flush to 0.001 pt");
  assert.deepEqual(check({ kind: "pdf-page", page: 1, rect: [10, 10, 20, 20] }, f), INSIDE);
  assert.deepEqual(check({ kind: "pdf-page", page: 2, rect: [0, 0, 9e9, 9e9] }, f), unchecked("page_box"));
});

// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
test("a kind that does not address the document's kind is refused, naming both", () => {
  const wrong = (kind: string, container: string) => ({ ok: false, code: "extent_wrong_container", kind, container });
  assert.deepEqual(
    check({ kind: "pdf-page", page: 0 }, { container: "word-processing", pages: 3 }),
    wrong("pdf-page", "word-processing"),
  );
  assert.deepEqual(
    check({ kind: "image", page: 0 }, { container: "word-processing" }),
    wrong("image", "word-processing"),
  );
  assert.deepEqual(
    check({ kind: "sheet-cell", sheet: "S", cell: "A1" }, { container: "pdf" }),
    wrong("sheet-cell", "pdf"),
  );
  assert.deepEqual(
    check({ kind: "slide-shape", slide: 1 }, { container: "plain-text" }),
    wrong("slide-shape", "plain-text"),
  );
  for (const e of [
    { kind: "pdf-page", page: 0 },
    { kind: "doc-table", table: 0 },
    { kind: "sheet-cell", sheet: "S", cell: "A1" },
    { kind: "slide-shape", slide: 1 },
    { kind: "image", page: 0 },
    { kind: "doc-part", part: "p", element: "e" },
    { kind: "envelope", item: "comment", part: "p", n: 0 },
    { kind: "envelope", item: "comment", part: "p", n: 0, at: { kind: "doc-para", ref: "¶1", para: 0 } },
  ])
    assert.deepEqual(check(e, { container: "web-page" }), wrong(e.kind, "web-page"));
  assert.deepEqual(check({ kind: "document" }, { container: "web-page" }), INSIDE);
  const holds: readonly [string, Record<string, unknown>][] = [
    ["pdf", { kind: "pdf-page", page: 0 }],
    ["word-processing", { kind: "doc-para", para: 0 }],
    ["word-processing", { kind: "doc-table", table: 0 }],
    ["spreadsheet", { kind: "sheet-range", sheet: "S", range: "A1" }],
    ["presentation", { kind: "slide-shape", slide: 1 }],
    ["plain-text", { kind: "doc-para", para: 0 }],
    ["web-page", { kind: "doc-para", para: 0 }],
    ["image", { kind: "pdf-page", page: 0 }],
  ];
  for (const [container, e] of holds)
    assert.equal(check(e, { container: container as DocumentFacts["container"] }).ok, true, `${container} ${e.kind}`);
});

// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("a paragraph of a web page is a place, bounded by the page's paragraphs as any document's are", () => {
  const web = { container: "web-page" as const, paragraphs: 4 };
  assert.deepEqual(check({ kind: "doc-para", para: 3 }, web), INSIDE);
  assert.deepEqual(check({ kind: "doc-para", para: 4 }, web), outside("para", 4, 4));
  assert.deepEqual(check({ kind: "doc-para", para: 3, run: 1 }, web), unchecked("run_count"));
  assert.deepEqual(check({ kind: "doc-para", para: 0 }, { container: "web-page" }), unchecked("paragraph_count"));
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a standalone image is one page, page 0, whether or not a page count is held", () => {
  const photo = { container: "image" as const };
  assert.deepEqual(check({ kind: "pdf-page", page: 0 }, photo), INSIDE);
  assert.deepEqual(check({ kind: "pdf-page", page: 0, run: 2 }, photo), unchecked("run_count"));
  for (const pageBoxes of [null, new Map<number, Rect>([[0, [0, 0, 9, 9]]])])
    assert.deepEqual(
      check({ kind: "pdf-page", page: 0, rect: [1, 1, 0, 0] }, { ...photo, pageBoxes }),
      outside("rect", "[0,0,1,1]", null),
      "no region: a photo has no user space",
    );
  for (const pages of [null, 0, 3])
    assert.deepEqual(check({ kind: "pdf-page", page: 1 }, { ...photo, pages }), outside("page", 1, 1), `${pages}`);
  for (const e of [
    { kind: "doc-para", para: 0 },
    { kind: "doc-table", table: 0 },
    { kind: "sheet-cell", sheet: "S", cell: "A1" },
    { kind: "sheet-range", sheet: "S", range: "A1:B2" },
    { kind: "slide-shape", slide: 1 },
    { kind: "image", page: 0 },
  ])
    assert.deepEqual(check(e, photo), {
      ok: false,
      code: "extent_wrong_container",
      kind: e.kind,
      container: "image",
    });
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("a part outside the body and an envelope item are refused in a plain text and a standalone image, which hold none", () => {
  for (const container of ["plain-text", "image"] as const)
    for (const e of [
      { kind: "doc-part", part: "p", element: "e" },
      { kind: "envelope", item: "comment", part: "p", n: 0 },
      { kind: "envelope", item: "core-property", part: "p", name: "creator", n: 0 },
    ])
      assert.deepEqual(check(e, { container }), {
        ok: false,
        code: "extent_wrong_container",
        kind: e.kind,
        container,
      });
});

test("an image named by a member of a document that holds no members is refused", () => {
  for (const container of ["pdf", "web-page", "image", "plain-text"] as const)
    assert.deepEqual(
      check({ kind: "image", part: PART }, { container }),
      { ok: false, code: "extent_not_a_container" },
      container,
    );
});

// canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
test("an image cited on a page is refused where the record holds that the page paints no image there", () => {
  const painted = new Map<number, readonly Rect[]>([
    [0, []],
    [1, [[0, 0, 1, 1]]],
  ]);
  const f = { container: "pdf" as const, pages: 2, pageImages: painted };
  assert.deepEqual(check({ kind: "image", page: 0, rect: [0, 0, 1, 1] }, f), {
    ok: false,
    code: "extent_no_image_painted",
    page: 0,
  });
  assert.deepEqual(check({ kind: "image", page: 0 }, f), { ok: false, code: "extent_no_image_painted", page: 0 });
  assert.deepEqual(check({ kind: "image", page: 1, rect: [0, 0, 2, 2] }, f), {
    ok: false,
    code: "extent_no_image_painted",
    page: 1,
  });
  assert.deepEqual(
    check({ kind: "image", page: 1, rect: [1.0005, 1, 0, 0] }, f),
    INSIDE,
    "the crop's equality, corners ordered",
  );
  assert.deepEqual(check({ kind: "image", page: 1 }, f), INSIDE);
  assert.deepEqual(
    check({ kind: "image", page: 1 }, { ...f, pageImages: new Map([[0, []]]) }),
    unchecked("page_images"),
    "a page the map holds no entry for is undetermined, never read as painting none",
  );
});

// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
test("an envelope item's anchor of a kind the document does not hold is refused as the wrong container", () => {
  const wrong = (kind: string, container: string) => ({ ok: false, code: "extent_wrong_container", kind, container });
  const comment = (at: Record<string, unknown>) => ({ kind: "envelope", item: "comment", part: "p", n: 0, at });
  assert.deepEqual(
    check(comment({ kind: "slide-shape", ref: "slide 1", slide: 1 }), { container: "word-processing" }),
    wrong("slide-shape", "word-processing"),
  );
  assert.deepEqual(
    check(comment({ kind: "doc-para", ref: "¶1", para: 0 }), { container: "presentation", paragraphs: 0 }),
    wrong("doc-para", "presentation"),
  );
  assert.deepEqual(
    check(comment({ kind: "slide-shape", ref: "slide 1", slide: 1 }), {
      container: "presentation",
      slides: 1,
      parts: ["p"],
    }),
    unchecked("envelope_items"),
  );
});

test("a value cast to an extent that the grammar cannot read is refused, never admitted", () => {
  for (const cast of [{ kind: "dom", ref: "r" }, { kind: "pdf-page", ref: "r" }, null] as unknown as Extent[]) {
    const r = checkExtentBounds(cast, NONE);
    assert.equal(r.ok, false, JSON.stringify(cast));
  }
});

// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
test("an extent that does not read is refused as the grammar refuses it, never as outside its document", () => {
  const typed: Extent = { kind: "document", ref: "" };
  assert.deepEqual(checkExtentBounds(typed, NONE), { ok: false, code: "extent_ref_missing" });
  const negative: Extent = { kind: "pdf-page", ref: "p", page: -1 };
  assert.deepEqual(checkExtentBounds(negative, facts({ pages: 3 })), {
    ok: false,
    code: "extent_field_invalid",
    field: "page",
    fault: "not_whole",
  });
  assert.deepEqual(checkExtentBounds({ kind: "dom", ref: "r" } as unknown as Extent, NONE), {
    ok: false,
    code: "extent_unproduced",
    kind: "dom",
  });
  assert.deepEqual(checkExtentBounds(null as unknown as Extent, NONE), { ok: false, code: "extent_unreadable" });
});
