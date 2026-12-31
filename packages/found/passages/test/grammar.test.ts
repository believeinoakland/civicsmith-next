import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  canonicalExtent,
  citedAs,
  type Extent,
  type ExtentKind,
  extentCovers,
  extentRelation,
  readExtent,
} from "../contract.ts";

const H = "a".repeat(64);
const read = (value: unknown) => readExtent(value);
const extentOf = (value: unknown): Extent => {
  const r = readExtent(value);
  assert.equal(r.ok, true, JSON.stringify(value));
  return (r as { readonly extent: Extent }).extent;
};
const canon = (value: unknown): string => canonicalExtent(extentOf(value));

// canon:3sz03j — Extent
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("every one of the ten kinds reads, with its fields and its human form", () => {
  const good: readonly Record<string, unknown>[] = [
    { kind: "document", ref: "the whole document" },
    { kind: "pdf-page", ref: "page 1", page: 0 },
    { kind: "pdf-page", ref: "page 1", page: 0, rect: [0, 0, 1, 1], space: "user", run: 2 },
    { kind: "sheet-cell", ref: "S!B2", sheet: "S", cell: "B2" },
    { kind: "sheet-range", ref: "S!A1:B2", sheet: "S", range: "A1:B2", run: 0 },
    { kind: "slide-shape", ref: "slide 1", slide: 1, shape: 0, run: 1 },
    { kind: "doc-para", ref: "¶1", para: 0, run: 0 },
    { kind: "doc-table", ref: "table 1", table: 0, cell: "B3" },
    { kind: "image", ref: "image", part: H, citedAs: "bytes" },
    { kind: "image", ref: "image on page 1", page: 0, rect: [0, 0, 5, 5], citedAs: "text" },
    { kind: "doc-part", ref: "footnote 3", part: "word/footnotes.xml", element: "footnote 3" },
    {
      kind: "envelope",
      ref: "envelope: comment",
      item: "comment",
      part: "word/comments.xml",
      at: null,
      name: null,
      n: 0,
    },
  ];
  const kinds = new Set<ExtentKind>();
  for (const value of good) {
    const extent = extentOf(value);
    kinds.add(extent.kind);
    assert.deepEqual(extent, value, JSON.stringify(value));
  }
  assert.equal(kinds.size, 10);
});

// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
test("a value that is not an object, or whose kind is none of the grammar's, is unreadable", () => {
  for (const bad of [
    null,
    undefined,
    "document",
    7,
    [],
    [{ kind: "document" }],
    {},
    { kind: "chapter", ref: "x" },
    { kind: 3, ref: "x" },
    { kind: "constructor", ref: "x" },
    { kind: "toString", ref: "x" },
  ])
    assert.deepEqual(read(bad), { ok: false, code: "extent_unreadable" }, JSON.stringify(bad));
  const throwing = {
    get kind(): string {
      throw new Error("no");
    },
  };
  assert.deepEqual(read(throwing), { ok: false, code: "extent_unreadable" });
});

// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
test("a region of a web page is refused by its kind's name, before any of its fields is read", () => {
  assert.deepEqual(read({ kind: "dom", selector: "p" }), { ok: false, code: "extent_unproduced", kind: "dom" });
  assert.deepEqual(read({ kind: "dom", ref: "x", rect: "junk" }), {
    ok: false,
    code: "extent_unproduced",
    kind: "dom",
  });
});

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("an extent with no form a person can read is refused, whatever else it states", () => {
  for (const ref of [undefined, null, "", "   ", 4, ["page 1"]])
    assert.deepEqual(read({ kind: "pdf-page", page: 0, ref }), { ok: false, code: "extent_ref_missing" }, String(ref));
  assert.deepEqual(read({ kind: "document" }), { ok: false, code: "extent_ref_missing" });
});

test("a rectangle stated in a space other than user space is refused by name before any number in it is read", () => {
  for (const kind of ["pdf-page", "image"]) {
    assert.deepEqual(read({ kind, ref: "r", page: 0, rect: [0, 0, 5, 5], space: "image-px" }), {
      ok: false,
      code: "extent_not_user_space",
      space: "image-px",
    });
    assert.deepEqual(read({ kind, ref: "r", page: 0, rect: "junk", space: "device" }), {
      ok: false,
      code: "extent_not_user_space",
      space: "device",
    });
  }
  for (const space of ["", "  ", "User", 0, 7, true])
    assert.equal(
      (read({ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 5, 5], space }) as { code?: string }).code,
      "extent_not_user_space",
      JSON.stringify(space),
    );
  assert.equal(read({ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 5, 5], space: "user" }).ok, true);
  assert.equal(
    read({ kind: "image", ref: "r", page: 0, rect: [0, 0, 5, 5], space: null }).ok,
    true,
    "null is unstated",
  );
});

test("each field is refused by its path and why: missing, not whole, not A1, not a rectangle, blank, not listed, unknown", () => {
  const cases: readonly [unknown, string, string][] = [
    [{ kind: "pdf-page", ref: "r" }, "page", "missing"],
    [{ kind: "pdf-page", ref: "r", page: -1 }, "page", "not_whole"],
    [{ kind: "pdf-page", ref: "r", page: 1.5 }, "page", "not_whole"],
    [{ kind: "pdf-page", ref: "r", page: "2" }, "page", "not_whole"],
    [{ kind: "pdf-page", ref: "r", page: 0, run: -2 }, "run", "not_whole"],
    [{ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 1] }, "rect", "not_rect"],
    [{ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 1, Number.NaN] }, "rect", "not_rect"],
    [{ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 1, "4"] }, "rect", "not_rect"],
    [{ kind: "pdf-page", ref: "r", page: 0, citedAs: "bytes" }, "citedAs", "unknown"],
    [{ kind: "pdf-page", ref: "r", page: 0, cited_as: "text" }, "cited_as", "unknown"],
    [{ kind: "document", ref: "r", page: 3 }, "page", "unknown"],
    [{ kind: "sheet-cell", ref: "r", sheet: "S" }, "cell", "missing"],
    [{ kind: "sheet-cell", ref: "r", cell: "A1" }, "sheet", "missing"],
    [{ kind: "sheet-cell", ref: "r", sheet: "  ", cell: "A1" }, "sheet", "blank"],
    [{ kind: "sheet-cell", ref: "r", sheet: 3, cell: "A1" }, "sheet", "blank"],
    [{ kind: "sheet-cell", ref: "r", sheet: "S", cell: "1A" }, "cell", "not_a1"],
    [{ kind: "sheet-cell", ref: "r", sheet: "S", cell: 5 }, "cell", "not_a1"],
    [{ kind: "sheet-range", ref: "r", sheet: "S", range: "A1:" }, "range", "not_a1"],
    [{ kind: "sheet-range", ref: "r", sheet: "S", range: "A:C" }, "range", "not_a1"],
    [{ kind: "sheet-range", ref: "r", sheet: "S" }, "range", "missing"],
    [{ kind: "slide-shape", ref: "r", slide: 0 }, "slide", "not_whole"],
    [{ kind: "slide-shape", ref: "r", slide: 1, shape: -1 }, "shape", "not_whole"],
    [{ kind: "doc-para", ref: "r", para: 1.5 }, "para", "not_whole"],
    [{ kind: "doc-table", ref: "r", table: -1 }, "table", "not_whole"],
    [{ kind: "doc-table", ref: "r", table: 0, cell: "B" }, "cell", "not_a1"],
    [{ kind: "image", ref: "r" }, "part", "missing"],
    [{ kind: "image", ref: "r", part: H, page: 0 }, "page", "unknown"],
    [{ kind: "image", ref: "r", part: H, rect: [0, 0, 1, 1] }, "rect", "unknown"],
    [{ kind: "image", ref: "r", part: "  " }, "part", "blank"],
    [{ kind: "image", ref: "r", part: H, citedAs: "envelope" }, "citedAs", "not_listed"],
    [{ kind: "doc-part", ref: "r", element: "fn1" }, "part", "missing"],
    [{ kind: "doc-part", ref: "r", part: "word/footnotes.xml", element: "" }, "element", "blank"],
    [{ kind: "envelope", ref: "r", part: "p", n: 0 }, "item", "missing"],
    [{ kind: "envelope", ref: "r", item: "formula", part: "p", n: 0 }, "item", "not_listed"],
    [{ kind: "envelope", ref: "r", item: "comment", part: "", n: 0 }, "part", "blank"],
    [{ kind: "envelope", ref: "r", item: "comment", part: "p" }, "n", "missing"],
    [{ kind: "envelope", ref: "r", item: "comment", part: "p", n: -1 }, "n", "not_whole"],
    [{ kind: "envelope", ref: "r", item: "core-property", part: "docProps/core.xml", n: 0 }, "name", "missing"],
    [
      {
        kind: "envelope",
        ref: "r",
        item: "comment",
        part: "p",
        n: 0,
        at: { kind: "sheet-cell", ref: "a", sheet: "S", cell: "A1" },
      },
      "at",
      "not_listed",
    ],
    [{ kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, at: "¶1" }, "at", "not_listed"],
    [
      { kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, at: { kind: "doc-para", ref: "a", para: -1 } },
      "at.para",
      "not_whole",
    ],
    [
      { kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, at: { kind: "doc-para", para: 1 } },
      "at.ref",
      "missing",
    ],
    [{ kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, citedAs: "text" }, "citedAs", "unknown"],
  ];
  for (const [value, field, fault] of cases)
    assert.deepEqual(read(value), { ok: false, code: "extent_field_invalid", field, fault }, JSON.stringify(value));
});

test("a cell or range is A1 notation, $ markers and either case allowed; every other spelling is refused", () => {
  for (const cell of ["A1", "b14", "$B$14", "$b14", "B$14", "ZZZ9999999", "xfd1048576", " c3 "])
    assert.equal(read({ kind: "sheet-cell", ref: "r", sheet: "S", cell }).ok, true, cell);
  for (const cell of ["", "A", "1", "A0", "A01", "AAAA1", "A10000000", "1A", "A1:B2", "$$A1", "A$$1", "A-1", "Ä1"])
    assert.equal(read({ kind: "sheet-cell", ref: "r", sheet: "S", cell }).ok, false, cell);
  for (const range of ["A1:B2", "$a$1:c$10", "C3:B2", "B3:B3", "B3"])
    assert.equal(read({ kind: "sheet-range", ref: "r", sheet: "S", range }).ok, true, range);
  for (const range of ["A1:", ":B2", "A1:B2:C3", "A:C", "2:5", "A1-B2", "A1 : B2", "A0:B1"])
    assert.equal(read({ kind: "sheet-range", ref: "r", sheet: "S", range }).ok, false, range);
});

test("a rectangle is read with its corners ordered", () => {
  assert.deepEqual(
    (extentOf({ kind: "pdf-page", ref: "r", page: 0, rect: [10, 20, 1, 2] }) as { rect?: unknown }).rect,
    [1, 2, 10, 20],
  );
});

test("the canonical form is byte for byte the form imported content addresses were taken over, for every kind", () => {
  const fixture = JSON.parse(readFileSync(new URL("./fixtures/imported-canonical.json", import.meta.url), "utf8")) as [
    unknown,
    string,
  ][];
  assert.equal(new Set(fixture.map(([e]) => (e as { kind: string }).kind)).size, 10);
  for (const [value, taken] of fixture) assert.equal(canon(value), taken, JSON.stringify(value));
});

test("two spellings of one passage give one canonical form; the human form and an unstated user space take no part", () => {
  const same: readonly [unknown, unknown][] = [
    [
      { kind: "pdf-page", ref: "a", page: 2, rect: [10, 20, 1, 2] },
      { kind: "pdf-page", ref: "b", page: 2, rect: [1, 2, 10, 20] },
    ],
    [
      { kind: "pdf-page", ref: "a", page: 0, rect: [0, 0, 5, 5], space: "user" },
      { kind: "pdf-page", ref: "b", page: 0, rect: [0, 0, 5, 5] },
    ],
    [
      { kind: "sheet-cell", ref: "a", sheet: "S", cell: "$b$14" },
      { kind: "sheet-cell", ref: "b", sheet: "S", cell: "B14" },
    ],
    [
      { kind: "sheet-range", ref: "a", sheet: "S", range: "$C$10:a1" },
      { kind: "sheet-range", ref: "b", sheet: "S", range: "A1:C10" },
    ],
    [
      { kind: "sheet-range", ref: "a", sheet: "S", range: "B3" },
      { kind: "sheet-range", ref: "b", sheet: "S", range: "B3:B3" },
    ],
    [
      { kind: "image", ref: "a", part: H.toUpperCase() },
      { kind: "image", ref: "b", part: H, citedAs: "bytes" },
    ],
    [
      { kind: "doc-table", ref: "a", table: 1, cell: "$a$2" },
      { kind: "doc-table", ref: "b", table: 1, cell: "A2" },
    ],
  ];
  for (const [a, b] of same) assert.equal(canon(a), canon(b), JSON.stringify(a));
  const apart: readonly [unknown, unknown][] = [
    [
      { kind: "sheet-cell", ref: "a", sheet: "s", cell: "A1" },
      { kind: "sheet-cell", ref: "a", sheet: "S", cell: "A1" },
    ],
    [
      { kind: "slide-shape", ref: "a", slide: 2, shape: 1 },
      { kind: "slide-shape", ref: "a", slide: 2 },
    ],
    [
      { kind: "pdf-page", ref: "a", page: 2, run: 1 },
      { kind: "pdf-page", ref: "a", page: 2, run: 0 },
    ],
    [
      { kind: "pdf-page", ref: "a", page: 2, run: 0 },
      { kind: "pdf-page", ref: "a", page: 2 },
    ],
    [
      { kind: "doc-part", ref: "a", part: "word/footnotes.xml", element: "fn1" },
      { kind: "doc-part", ref: "a", part: "word/footnotes.xml", element: "fn2" },
    ],
    [
      { kind: "image", ref: "a", page: 0, citedAs: "text" },
      { kind: "image", ref: "a", page: 0 },
    ],
  ];
  for (const [a, b] of apart) assert.notEqual(canon(a), canon(b), JSON.stringify(a));
  const env = {
    kind: "envelope",
    ref: "a",
    item: "comment",
    part: "word/comments.xml",
    at: { kind: "doc-para", ref: "¶3", para: 2 },
    n: 0,
  };
  assert.notEqual(canon(env), canon({ ...env, n: 1 }), "two comments on one paragraph are two items");
  assert.notEqual(canon(env), canon({ ...env, item: "tracked-change" }));
  assert.equal(canon(env), canon({ ...env, at: { ...env.at, ref: "another form" } }));
  assert.match(canon(env), /"cited_as":"envelope"/);
});

test("an image is cited as its bytes unless stated as text, an envelope item as the envelope, and every other kind as text", () => {
  assert.equal(citedAs(extentOf({ kind: "image", ref: "r", part: H })), "bytes");
  assert.equal(citedAs(extentOf({ kind: "image", ref: "r", page: 0, citedAs: "text" })), "text");
  assert.equal(citedAs(extentOf({ kind: "envelope", ref: "r", item: "comment", part: "p", n: 0 })), "envelope");
  for (const value of [
    { kind: "document", ref: "r" },
    { kind: "pdf-page", ref: "r", page: 0 },
    { kind: "sheet-cell", ref: "r", sheet: "S", cell: "A1" },
    { kind: "sheet-range", ref: "r", sheet: "S", range: "A1" },
    { kind: "slide-shape", ref: "r", slide: 1 },
    { kind: "doc-para", ref: "r", para: 0 },
    { kind: "doc-table", ref: "r", table: 0 },
    { kind: "doc-part", ref: "r", part: "p", element: "e" },
  ])
    assert.equal(citedAs(extentOf(value)), "text", value.kind);
});

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
test("an extent the types allow is one the grammar reads, and the shapes it refuses do not compile", () => {
  const whole: Extent = { kind: "document", ref: "whole" };
  const typed: readonly Extent[] = [
    { kind: "envelope", ref: "title", item: "core-property", part: "docProps/core.xml", at: null, name: "title", n: 0 },
    { kind: "image", ref: "image", part: H },
    { kind: "image", ref: "image on page 1", page: 0, rect: [0, 0, 1, 1] },
  ];
  for (const e of typed) {
    assert.equal(readExtent(e).ok, true, JSON.stringify(e));
    assert.equal(extentRelation(e, e), "same", JSON.stringify(e));
    assert.equal(extentCovers(whole, e), true, JSON.stringify(e));
  }
  const untyped: readonly Extent[] = [
    // @ts-expect-error an envelope item names the part its bytes sit in
    { kind: "envelope", ref: "title", item: "core-property", part: null, at: null, name: "title", n: 0 },
    // @ts-expect-error an envelope item has its ordinal
    { kind: "envelope", ref: "title", item: "core-property", part: "docProps/core.xml", at: null, name: "t", n: null },
    // @ts-expect-error an image names a member or a page, never both
    { kind: "image", ref: "image", part: H, page: 0 },
    // @ts-expect-error an image names a member or a page
    { kind: "image", ref: "image" },
  ];
  for (const e of untyped) assert.equal(readExtent(e).ok, false, JSON.stringify(e));
});

// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
test("a value whose reading throws is unreadable, at any depth the grammar reads, and nothing throws", () => {
  const hostile = new Proxy(
    {},
    {
      ownKeys() {
        throw new Error("no");
      },
    },
  );
  const { proxy: revoked, revoke } = Proxy.revocable({}, {});
  revoke();
  for (const v of [
    hostile,
    revoked,
    { kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, at: hostile },
    { kind: "envelope", ref: "r", item: "comment", part: "p", n: 0, at: revoked },
  ])
    assert.deepEqual(read(v), { ok: false, code: "extent_unreadable" });
  assert.deepEqual(read({ kind: "pdf-page", ref: "r", page: 0, rect: [0, 0, 1, 1], space: hostile }), {
    ok: false,
    code: "extent_not_user_space",
    space: "object",
  });
});
