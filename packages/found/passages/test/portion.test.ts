import assert from "node:assert/strict";
import { test } from "node:test";
import {
  checkPortion,
  type Extent,
  type Passage,
  type Portion,
  type PortionPath,
  parsePortionPath,
  portionPathMax,
  readExtent,
} from "../contract.ts";

const x = (value: Record<string, unknown>): Extent => {
  const r = readExtent({ ref: "r", ...value });
  assert.equal(r.ok, true, JSON.stringify(value));
  return (r as { readonly extent: Extent }).extent;
};

test("a portion path is text, non-blank once trimmed, of at most 200 characters, held trimmed", () => {
  assert.equal(
    parsePortionPath("x".repeat(portionPathMax)).ok,
    true,
    "the bound the contract states is the bound read",
  );
  assert.equal(parsePortionPath("x".repeat(portionPathMax + 1)).ok, false);
  for (const v of ["12(a)", "a", "x".repeat(200), "§".repeat(200), "😀".repeat(200), ` ${"x".repeat(200)} `])
    assert.equal(parsePortionPath(v).ok, true, JSON.stringify(v).slice(0, 40));
  assert.deepEqual(parsePortionPath(" 3 "), { ok: true, path: "3" });
  const cyclic: { self?: unknown } = {};
  cyclic.self = cyclic;
  for (const v of [
    "",
    " ",
    "\t\n",
    "x".repeat(201),
    "😀".repeat(201),
    null,
    undefined,
    12,
    true,
    ["12(a)"],
    { path: "12" },
    cyclic,
    Symbol("p"),
    () => "12",
    new String("12"),
  ])
    assert.deepEqual(
      parsePortionPath(v),
      { ok: false, code: "portion_path_invalid" },
      typeof v === "string" ? JSON.stringify(v).slice(0, 40) : typeof v,
    );
});

const path = (p: string): PortionPath => (parsePortionPath(p) as { path: PortionPath }).path;
const held: Passage[] = [
  { document: "doc-a", extent: x({ kind: "pdf-page", page: 1 }) },
  { document: "doc-a", extent: x({ kind: "pdf-page", page: 2 }) },
];
const at = (page: number, rect?: number[]): Passage => ({
  document: "doc-a",
  extent: x({ kind: "pdf-page", page, ...(rect ? { rect } : {}) }),
});

// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
test("a portion is accepted when its passage and every requirement's quoted passage lie within the held text", () => {
  const portion: Portion = {
    path: path("12(a)"),
    passage: at(1),
    requires: [{ quoted: at(1, [0, 0, 5, 5]) }, { quoted: at(2) }],
  };
  assert.deepEqual(checkPortion(portion, held), { ok: true, portion });
  assert.deepEqual(checkPortion({ ...portion, requires: [] }, held), {
    ok: true,
    portion: { ...portion, requires: [] },
  });
});

// canon:fgppdq — A portion's passage must be part of the norm's held text
test("a portion whose passage runs across two held passages is part of the held text", () => {
  const range = (r: string): Passage => ({
    document: "doc-a",
    extent: x({ kind: "sheet-range", sheet: "S", range: r }),
  });
  const portion: Portion = { path: path("2"), passage: range("A3:A8"), requires: [{ quoted: range("A5:A6") }] };
  assert.deepEqual(checkPortion(portion, [range("A1:A5"), range("A6:A10")]), { ok: true, portion });
  assert.deepEqual(checkPortion(portion, [range("A1:A5"), range("A7:A10")]), {
    ok: false,
    code: "portion_not_in_text",
    which: "passage",
  });
});

// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
test("a portion is refused naming the first of its passage and its requirements that is not part of the held text", () => {
  const portion: Portion = { path: path("12(a)"), passage: at(3), requires: [{ quoted: at(4) }] };
  assert.deepEqual(checkPortion(portion, held), { ok: false, code: "portion_not_in_text", which: "passage" });
  const second: Portion = {
    path: path("12(a)"),
    passage: at(1),
    requires: [{ quoted: at(2) }, { quoted: at(5) }, { quoted: at(6) }],
  };
  assert.deepEqual(checkPortion(second, held), { ok: false, code: "portion_not_in_text", which: 1 });
  const otherDocument: Portion = {
    path: path("1"),
    passage: { document: "doc-b", extent: x({ kind: "pdf-page", page: 1 }) },
    requires: [],
  };
  assert.deepEqual(checkPortion(otherDocument, held), { ok: false, code: "portion_not_in_text", which: "passage" });
  assert.deepEqual(checkPortion({ path: path("1"), passage: at(1), requires: [] }, []), {
    ok: false,
    code: "portion_not_in_text",
    which: "passage",
  });
});
